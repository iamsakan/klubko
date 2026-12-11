-- =====================================================================================
-- Klubko – DOGODKI
-- Dogodki ekip (treningi, tekme …), potrjevanje udeležbe (starši) in prisotnost (trener).
-- Tabele uporabljajo moduli: "koledar in dogodki", "potrjevanje udeležbe", "prisotnost".
-- =====================================================================================


-- -------------------------------------------------------------------------------------
-- 1. TABELE
-- -------------------------------------------------------------------------------------

create type public.event_type as enum ('trening', 'tekma', 'turnir', 'sestanek', 'drugo');
create type public.attendance_status as enum ('prisoten', 'zamuda', 'opravicen', 'odsoten');

-- Dogodek vedno pripada eni ekipi.
create table public.events (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null,
  team_id uuid not null,
  type public.event_type not null default 'trening',
  title text not null check (char_length(title) between 2 and 80),
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text check (char_length(location) <= 120),
  notes text check (char_length(notes) <= 1000),
  -- odpovedan dogodek ostane v koledarju (prečrtan), da starši vidijo, da ga ni
  cancelled boolean not null default false,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at),
  -- ekipa mora biti iz istega kluba; ob izbrisu ekipe se izbrišejo tudi njeni dogodki
  foreign key (team_id, club_id) references public.teams (id, club_id) on delete cascade
);
create index events_team_starts_idx on public.events (team_id, starts_at);

-- Odgovor na vabilo: ali igralec pride ali ne (+ razlog). Odgovori starš (ali trener namesto njega).
create table public.event_responses (
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  coming boolean not null,
  reason text check (char_length(reason) <= 200), -- npr. "bolezen", "šola"
  responded_by uuid default auth.uid() references auth.users (id) on delete set null,
  responded_at timestamptz not null default now(),
  primary key (event_id, player_id)
);
create index event_responses_player_idx on public.event_responses (player_id);

-- Dejanska prisotnost na dogodku – vpiše jo trener (lahko se razlikuje od odgovora!).
create table public.attendance (
  event_id uuid not null references public.events (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  status public.attendance_status not null,
  note text check (char_length(note) <= 200),
  recorded_by uuid default auth.uid() references auth.users (id) on delete set null,
  recorded_at timestamptz not null default now(),
  primary key (event_id, player_id)
);
create index attendance_player_idx on public.attendance (player_id);


-- -------------------------------------------------------------------------------------
-- 2. POMOŽNA FUNKCIJA
-- -------------------------------------------------------------------------------------

-- Ali sme prijavljeni uporabnik upravljati dogodek? Da, če je admin kluba ali trener ekipe dogodka.
create function public.can_manage_event(p_event_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.events e
    where e.id = p_event_id
      and (public.is_club_admin(e.club_id) or public.is_coach_of_team(e.team_id))
  )
$$;


-- -------------------------------------------------------------------------------------
-- 3. RLS
-- -------------------------------------------------------------------------------------

alter table public.events enable row level security;
alter table public.event_responses enable row level security;
alter table public.attendance enable row level security;

-- ---------- events ----------
-- BERE: kdor vidi ekipo, vidi njene dogodke (admin, trener ekipe, starši igralcev ekipe).
-- Podpoizvedba na teams upošteva RLS za teams, zato pravil ne ponavljamo.
create policy events_select on public.events for select to authenticated using (
  exists (select 1 from public.teams t where t.id = events.team_id)
);
-- DODA / UREJA / BRIŠE: admin kluba ali trener te ekipe.
create policy events_insert on public.events for insert to authenticated
  with check (public.is_club_admin(club_id) or public.is_coach_of_team(team_id));
create policy events_update on public.events for update to authenticated
  using (public.is_club_admin(club_id) or public.is_coach_of_team(team_id))
  with check (public.is_club_admin(club_id) or public.is_coach_of_team(team_id));
create policy events_delete on public.events for delete to authenticated
  using (public.is_club_admin(club_id) or public.is_coach_of_team(team_id));

-- ---------- event_responses ----------
-- BERE: starš odgovore za svoje otroke; admin in trener vse odgovore za svoje dogodke.
create policy event_responses_select on public.event_responses for select to authenticated
  using (public.is_guardian_of_player(player_id) or public.can_manage_event(event_id));
-- DODA / UREJA: starš za svojega otroka ali admin/trener dogodka; igralec mora biti
-- v ekipi dogodka (da ne moreš "prijaviti" otroka na dogodek tuje ekipe).
create policy event_responses_insert on public.event_responses for insert to authenticated with check (
  (public.is_guardian_of_player(player_id) or public.can_manage_event(event_id))
  and exists (
    select 1 from public.events e join public.players p on p.team_id = e.team_id
    where e.id = event_responses.event_id and p.id = event_responses.player_id
  )
);
create policy event_responses_update on public.event_responses for update to authenticated
  using (public.is_guardian_of_player(player_id) or public.can_manage_event(event_id))
  with check (
    (public.is_guardian_of_player(player_id) or public.can_manage_event(event_id))
    and exists (
      select 1 from public.events e join public.players p on p.team_id = e.team_id
      where e.id = event_responses.event_id and p.id = event_responses.player_id
    )
  );
-- BRIŠE (umakne odgovor): starš za svojega otroka ali admin/trener dogodka.
create policy event_responses_delete on public.event_responses for delete to authenticated
  using (public.is_guardian_of_player(player_id) or public.can_manage_event(event_id));

-- ---------- attendance ----------
-- BERE: admin/trener dogodka; starš prisotnost svojih otrok.
create policy attendance_select on public.attendance for select to authenticated
  using (public.can_manage_event(event_id) or public.is_guardian_of_player(player_id));
-- DODA / UREJA: samo admin/trener dogodka, in samo za igralce ekipe dogodka.
create policy attendance_insert on public.attendance for insert to authenticated with check (
  public.can_manage_event(event_id)
  and exists (
    select 1 from public.events e join public.players p on p.team_id = e.team_id
    where e.id = attendance.event_id and p.id = attendance.player_id
  )
);
create policy attendance_update on public.attendance for update to authenticated
  using (public.can_manage_event(event_id))
  with check (
    public.can_manage_event(event_id)
    and exists (
      select 1 from public.events e join public.players p on p.team_id = e.team_id
      where e.id = attendance.event_id and p.id = attendance.player_id
    )
  );
-- BRIŠE: admin/trener dogodka.
create policy attendance_delete on public.attendance for delete to authenticated
  using (public.can_manage_event(event_id));

-- =====================================================================================
-- Klubko – OBVESTILA, NAPREDEK, RAČUNI
-- Tabele uporabljajo moduli: "obvestila", "napredek igralcev", "računi".
-- =====================================================================================


-- -------------------------------------------------------------------------------------
-- 1. OBVESTILA
-- -------------------------------------------------------------------------------------

-- Nabiralnik: ena vrstica = eno obvestilo ENEMU prejemniku.
-- Ko trener pošlje obvestilo ekipi, aplikacija vstavi po eno vrstico za vsakega starša.
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade, -- prejemnik
  title text not null check (char_length(title) between 1 and 120),
  body text not null default '' check (char_length(body) <= 2000),
  event_id uuid references public.events (id) on delete set null, -- neobvezno: obvestilo o dogodku
  read_at timestamptz, -- null = neprebrano
  created_by uuid default auth.uid() references auth.users (id) on delete set null, -- pošiljatelj
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- Žetoni naprav za push obvestila (Expo push token). En uporabnik ima lahko več naprav.
-- Push sporočila pošilja strežnik (Edge Function s service_role ključem), ne aplikacija.
create table public.push_tokens (
  user_id uuid not null references auth.users (id) on delete cascade,
  token text not null check (char_length(token) between 10 and 300),
  platform text not null check (platform in ('ios', 'android', 'web')),
  created_at timestamptz not null default now(),
  primary key (user_id, token)
);


-- -------------------------------------------------------------------------------------
-- 2. NAPREDEK IGRALCEV
-- -------------------------------------------------------------------------------------

-- Vaja/test, ki ga klub meri, npr. "Šprint 30 m" v sekundah (manjše je boljše).
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  unit text not null check (char_length(unit) between 1 and 16), -- npr. 's', 'cm', 'št. zadetkov'
  higher_is_better boolean not null default true,
  description text check (char_length(description) <= 500),
  created_at timestamptz not null default now(),
  unique (club_id, name)
);

-- Ena meritev igralca pri eni vaji na določen dan.
create table public.exercise_results (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  value numeric(10, 2) not null,
  measured_on date not null default current_date,
  note text check (char_length(note) <= 200),
  recorded_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index exercise_results_player_idx on public.exercise_results (player_id, exercise_id, measured_on);


-- -------------------------------------------------------------------------------------
-- 3. RAČUNI
-- -------------------------------------------------------------------------------------

create type public.invoice_status as enum ('odprt', 'placan', 'preklican');

-- Račun (npr. članarina) za igralca; plača ga starš. Zneske hranimo v CENTIH (integer),
-- da se izognemo napakam zaokroževanja pri decimalnih številih.
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  description text not null check (char_length(description) between 2 and 160), -- npr. 'Članarina oktober'
  amount_cents integer not null check (amount_cents > 0),
  due_on date not null,
  status public.invoice_status not null default 'odprt',
  paid_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  -- plačan račun ima datum plačila, neplačan ga nima
  check ((status = 'placan') = (paid_at is not null))
);
create index invoices_club_idx on public.invoices (club_id, due_on);
create index invoices_player_idx on public.invoices (player_id);


-- -------------------------------------------------------------------------------------
-- 4. RLS
-- -------------------------------------------------------------------------------------

alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_results enable row level security;
alter table public.invoices enable row level security;

-- ---------- notifications ----------
-- BERE: prejemnik svoja obvestila; pošiljatelj obvestila, ki jih je poslal.
create policy notifications_select on public.notifications for select to authenticated
  using (user_id = auth.uid() or created_by = auth.uid());
-- POŠLJE: admin ali trener kluba, samo članom tega kluba, in samo v svojem imenu.
create policy notifications_insert on public.notifications for insert to authenticated with check (
  created_by = auth.uid()
  and exists (
    select 1 from public.club_members
    where club_id = notifications.club_id and user_id = auth.uid() and role in ('admin', 'trener')
  )
  and exists (
    select 1 from public.club_members
    where club_id = notifications.club_id and user_id = notifications.user_id
  )
);
-- UREJA (označi kot prebrano): samo prejemnik.
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
-- BRIŠE: samo prejemnik (iz svojega nabiralnika).
create policy notifications_delete on public.notifications for delete to authenticated
  using (user_id = auth.uid());

-- ---------- push_tokens ----------
-- BERE / DODA / BRIŠE: vsak samo svoje žetone.
create policy push_tokens_select on public.push_tokens for select to authenticated
  using (user_id = auth.uid());
create policy push_tokens_insert on public.push_tokens for insert to authenticated
  with check (user_id = auth.uid());
create policy push_tokens_delete on public.push_tokens for delete to authenticated
  using (user_id = auth.uid());

-- ---------- exercises ----------
-- BERE: vsi člani kluba (starš mora vedeti, kaj pomeni meritev).
create policy exercises_select on public.exercises for select to authenticated
  using (public.is_club_member(club_id));
-- DODA / UREJA / BRIŠE: admin ali trener kluba.
create policy exercises_insert on public.exercises for insert to authenticated with check (
  exists (
    select 1 from public.club_members
    where club_id = exercises.club_id and user_id = auth.uid() and role in ('admin', 'trener')
  )
);
create policy exercises_update on public.exercises for update to authenticated
  using (
    exists (
      select 1 from public.club_members
      where club_id = exercises.club_id and user_id = auth.uid() and role in ('admin', 'trener')
    )
  )
  with check (
    exists (
      select 1 from public.club_members
      where club_id = exercises.club_id and user_id = auth.uid() and role in ('admin', 'trener')
    )
  );
create policy exercises_delete on public.exercises for delete to authenticated using (
  exists (
    select 1 from public.club_members
    where club_id = exercises.club_id and user_id = auth.uid() and role in ('admin', 'trener')
  )
);

-- ---------- exercise_results ----------
-- BERE: admin/trener igralca in starš igralca.
create policy exercise_results_select on public.exercise_results for select to authenticated
  using (public.can_manage_player(player_id) or public.is_guardian_of_player(player_id));
-- DODA / UREJA: admin ali trener igralca; vaja mora biti iz istega kluba kot igralec.
create policy exercise_results_insert on public.exercise_results for insert to authenticated with check (
  public.can_manage_player(player_id)
  and exists (
    select 1 from public.exercises e join public.players p on p.club_id = e.club_id
    where e.id = exercise_results.exercise_id and p.id = exercise_results.player_id
  )
);
create policy exercise_results_update on public.exercise_results for update to authenticated
  using (public.can_manage_player(player_id))
  with check (
    public.can_manage_player(player_id)
    and exists (
      select 1 from public.exercises e join public.players p on p.club_id = e.club_id
      where e.id = exercise_results.exercise_id and p.id = exercise_results.player_id
    )
  );
-- BRIŠE: admin ali trener igralca.
create policy exercise_results_delete on public.exercise_results for delete to authenticated
  using (public.can_manage_player(player_id));

-- ---------- invoices ----------
-- BERE: admin kluba vse račune; starš račune svojih otrok. Trener računov NE vidi.
create policy invoices_select on public.invoices for select to authenticated
  using (public.is_club_admin(club_id) or public.is_guardian_of_player(player_id));
-- DODA / UREJA / BRIŠE: samo admin kluba; igralec mora biti iz istega kluba.
create policy invoices_insert on public.invoices for insert to authenticated with check (
  public.is_club_admin(club_id)
  and exists (select 1 from public.players p where p.id = invoices.player_id and p.club_id = invoices.club_id)
);
create policy invoices_update on public.invoices for update to authenticated
  using (public.is_club_admin(club_id))
  with check (
    public.is_club_admin(club_id)
    and exists (select 1 from public.players p where p.id = invoices.player_id and p.club_id = invoices.club_id)
  );
create policy invoices_delete on public.invoices for delete to authenticated
  using (public.is_club_admin(club_id));

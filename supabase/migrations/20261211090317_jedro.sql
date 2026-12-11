-- =====================================================================================
-- Klubko – JEDRO
-- Uporabniki (profili), klubi, člani in vloge, kode za pridružitev, ekipe, trenerji,
-- igralci, starši. Pomožne funkcije za RLS, RPC-ji za onboarding in RLS pravila.
--
-- Pravilo ekipe: te datoteke NE spreminjamo več. Vsaka sprememba baze = nova migracija
-- (npx supabase migration new <ime>).
-- =====================================================================================


-- -------------------------------------------------------------------------------------
-- 1. TABELE
-- -------------------------------------------------------------------------------------

-- Vloga uporabnika v klubu. En uporabnik ima v enem klubu natanko eno vlogo.
create type public.club_role as enum ('admin', 'trener', 'stars');

-- Profil = javni podatki o uporabniku. Vrstico ustvari trigger ob registraciji (glej spodaj).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null default '',
  phone text check (char_length(phone) <= 30),
  created_at timestamptz not null default now()
);

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  city text check (char_length(city) <= 80),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.club_members (
  club_id uuid not null references public.clubs (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.club_role not null,
  created_at timestamptz not null default now(),
  primary key (club_id, user_id)
);
create index club_members_user_idx on public.club_members (user_id);

-- Kode za pridružitev klubu: ena vrstica = ena koda za eno vlogo (trener ali stars).
-- Admina koda ne ustvari – admin je tisti, ki klub ustvari.
-- Kode so v svoji tabeli (ne kot stolpca v clubs), ker RLS skriva cele vrstice, ne stolpcev:
-- tako lahko trenerju pokažemo samo kodo za starše, staršu pa nobene.
create table public.club_join_codes (
  code text primary key default upper(encode(extensions.gen_random_bytes(5), 'hex')), -- npr. 'A3F9C01B7E'
  club_id uuid not null references public.clubs (id) on delete cascade,
  role public.club_role not null check (role in ('trener', 'stars')),
  created_at timestamptz not null default now(),
  unique (club_id, role)
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 60),
  age_group text check (char_length(age_group) <= 20), -- npr. 'U12'
  color text not null default '#138A5E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  -- potrebno za tuji ključ (team_id, club_id) v tabeli players
  unique (id, club_id)
);
create index teams_club_idx on public.teams (club_id);

-- Kdo trenira katero ekipo (ekipa ima lahko več trenerjev, trener več ekip).
create table public.team_coaches (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (team_id, user_id)
);
create index team_coaches_user_idx on public.team_coaches (user_id);

-- Igralec je (mladoleten) član kluba, praviloma BREZ lastnega računa – zanj skrbijo starši.
-- Igralec z lastnim računom je preprosto "starš samega sebe" v player_guardians.
create table public.players (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs (id) on delete cascade,
  team_id uuid, -- null = igralec še ni razporejen v ekipo
  first_name text not null check (char_length(first_name) between 1 and 60),
  last_name text not null check (char_length(last_name) between 1 and 60),
  birth_date date,
  jersey_number integer check (jersey_number between 0 and 999),
  created_at timestamptz not null default now(),
  -- ekipa mora biti iz ISTEGA kluba kot igralec; ob izbrisu ekipe igralec ostane brez ekipe
  foreign key (team_id, club_id) references public.teams (id, club_id) on delete set null (team_id)
);
create index players_club_idx on public.players (club_id);
create index players_team_idx on public.players (team_id);

-- Povezava starš–igralec (starš vidi samo igralce, s katerimi je povezan).
create table public.player_guardians (
  player_id uuid not null references public.players (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_id, user_id)
);
create index player_guardians_user_idx on public.player_guardians (user_id);


-- -------------------------------------------------------------------------------------
-- 2. PROFIL OB REGISTRACIJI
-- -------------------------------------------------------------------------------------

-- Ob vsaki registraciji (insert v auth.users) ustvarimo vrstico v profiles.
-- Ime pride iz metapodatkov, ki jih pošlje aplikacija pri signUp ({ data: { full_name } }).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120), coalesce(new.email, ''));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();


-- -------------------------------------------------------------------------------------
-- 3. POMOŽNE FUNKCIJE ZA RLS
-- Vse so "security definer": tečejo s pravicami lastnika in zato same NE sprožijo RLS.
-- Brez tega bi politika na club_members, ki bere club_members, klicala samo sebe
-- (neskončna rekurzija). "stable" pove Postgresu, da lahko rezultat v poizvedbi ponovno uporabi.
-- -------------------------------------------------------------------------------------

-- Ali je prijavljeni uporabnik član kluba (s katerokoli vlogo)?
create function public.is_club_member(p_club_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.club_members
    where club_id = p_club_id and user_id = auth.uid()
  )
$$;

-- Ali je prijavljeni uporabnik admin kluba?
create function public.is_club_admin(p_club_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.club_members
    where club_id = p_club_id and user_id = auth.uid() and role = 'admin'
  )
$$;

-- Ali je prijavljeni uporabnik trener te ekipe?
create function public.is_coach_of_team(p_team_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.team_coaches
    where team_id = p_team_id and user_id = auth.uid()
  )
$$;

-- Ali je prijavljeni uporabnik starš (skrbnik) tega igralca?
create function public.is_guardian_of_player(p_player_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.player_guardians
    where player_id = p_player_id and user_id = auth.uid()
  )
$$;

-- Ali sme prijavljeni uporabnik UREJATI igralca? Da, če je admin igralčevega kluba
-- ali trener igralčeve ekipe. (Uporabljajo jo tudi prisotnost, napredek …)
create function public.can_manage_player(p_player_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.players p
    where p.id = p_player_id
      and (public.is_club_admin(p.club_id) or public.is_coach_of_team(p.team_id))
  )
$$;


-- -------------------------------------------------------------------------------------
-- 4. RPC (funkcije, ki jih aplikacija kliče s supabase.rpc('ime', { ... }))
-- Uporabimo jih tam, kjer mora operacija narediti več stvari naenkrat ali kjer
-- navaden uporabnik sam ne bi smel pisati v tabelo (npr. dodati se med člane kluba).
-- -------------------------------------------------------------------------------------

-- Ustvari klub; klicatelj postane admin. Ustvari tudi kodi za trenerje in starše.
create function public.create_club(p_name text, p_city text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_club_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Nisi prijavljen.' using errcode = '42501';
  end if;

  insert into public.clubs (name, city, created_by)
  values (trim(p_name), nullif(trim(coalesce(p_city, '')), ''), auth.uid())
  returning id into v_club_id;

  insert into public.club_members (club_id, user_id, role) values (v_club_id, auth.uid(), 'admin');
  insert into public.club_join_codes (club_id, role) values (v_club_id, 'trener'), (v_club_id, 'stars');

  return v_club_id;
end $$;

-- Pridruži prijavljenega uporabnika klubu s kodo. Vloga je odvisna od kode (trener/stars).
create function public.join_club(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_code public.club_join_codes;
begin
  if auth.uid() is null then
    raise exception 'Nisi prijavljen.' using errcode = '42501';
  end if;

  select * into v_code from public.club_join_codes where code = upper(trim(p_code));
  if v_code.code is null then
    raise exception 'Koda ni veljavna.' using errcode = 'P0001';
  end if;

  if public.is_club_member(v_code.club_id) then
    raise exception 'Že si član tega kluba.' using errcode = 'P0001';
  end if;

  insert into public.club_members (club_id, user_id, role) values (v_code.club_id, auth.uid(), v_code.role);
  return v_code.club_id;
end $$;

-- Poveže starša (po e-pošti) z igralcem. Starš mora biti že član kluba
-- (registriran in pridružen s kodo za starše). Smeta admin kluba in trener igralčeve ekipe.
-- RPC zato, ker trener sam ne sme brskati po vseh uporabnikih po e-pošti.
create function public.link_guardian(p_player_id uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_club_id uuid;
  v_user_id uuid;
begin
  if not public.can_manage_player(p_player_id) then
    raise exception 'Nimaš pravic za urejanje tega igralca.' using errcode = '42501';
  end if;

  select club_id into v_club_id from public.players where id = p_player_id;

  select m.user_id into v_user_id
  from public.club_members m
  join public.profiles pr on pr.id = m.user_id
  where m.club_id = v_club_id and lower(pr.email) = lower(trim(p_email));

  if v_user_id is null then
    raise exception 'Uporabnik s tem e-naslovom ni član kluba. Naj se najprej pridruži s kodo za starše.'
      using errcode = 'P0001';
  end if;

  insert into public.player_guardians (player_id, user_id) values (p_player_id, v_user_id)
  on conflict do nothing;
end $$;

-- RPC-je smejo klicati samo prijavljeni uporabniki (anon = neprijavljen).
revoke execute on function public.create_club, public.join_club, public.link_guardian from public, anon;
grant execute on function public.create_club, public.join_club, public.link_guardian to authenticated;


-- -------------------------------------------------------------------------------------
-- 5. RLS (Row Level Security)
-- Ko je RLS vklopljen, uporabnik NE vidi NIČESAR, razen kar dovoli neka politika.
--   using (...)      = katere OBSTOJEČE vrstice uporabnik vidi / sme spremeniti ali izbrisati
--   with check (...) = kakšne NOVE/SPREMENJENE vrstice sme zapisati
-- Vse politike veljajo samo za prijavljene ("to authenticated"); anon nima dostopa nikamor.
-- -------------------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.club_join_codes enable row level security;
alter table public.teams enable row level security;
alter table public.team_coaches enable row level security;
alter table public.players enable row level security;
alter table public.player_guardians enable row level security;

-- ---------- profiles ----------
-- BERE: vsak svoj profil; v skupnem klubu admin/trener vidi vse člane,
-- starši pa vidijo admine in trenerje (ne pa drugih staršev).
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid()
  or exists (
    select 1
    from public.club_members me
    join public.club_members them on them.club_id = me.club_id
    where me.user_id = auth.uid()
      and them.user_id = profiles.id
      and (me.role in ('admin', 'trener') or them.role in ('admin', 'trener'))
  )
);
-- UREJA: samo svoj profil. (Vstavlja trigger, briše se skupaj z računom.)
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------- clubs ----------
-- BERE: člani kluba. (Ustvarjanje samo prek RPC create_club.)
create policy clubs_select on public.clubs for select to authenticated
  using (public.is_club_member(id));
-- UREJA: admin kluba.
create policy clubs_update on public.clubs for update to authenticated
  using (public.is_club_admin(id))
  with check (public.is_club_admin(id));
-- BRIŠE: admin kluba (izbriše tudi vse podatke kluba – on delete cascade).
create policy clubs_delete on public.clubs for delete to authenticated
  using (public.is_club_admin(id));

-- ---------- club_members ----------
-- BERE: člani kluba vidijo seznam članov svojega kluba.
-- (Pridružitev samo prek RPC create_club / join_club.)
create policy club_members_select on public.club_members for select to authenticated
  using (public.is_club_member(club_id));
-- UREJA (spremeni vlogo): admin kluba.
create policy club_members_update on public.club_members for update to authenticated
  using (public.is_club_admin(club_id))
  with check (public.is_club_admin(club_id));
-- BRIŠE: admin odstrani člana; vsak lahko izstopi iz kluba sam.
create policy club_members_delete on public.club_members for delete to authenticated
  using (public.is_club_admin(club_id) or user_id = auth.uid());

-- ---------- club_join_codes ----------
-- BERE: admin vidi obe kodi; trener vidi samo kodo za starše (da lahko povabi starše).
create policy club_join_codes_select on public.club_join_codes for select to authenticated using (
  public.is_club_admin(club_id)
  or (
    role = 'stars'
    and exists (
      select 1 from public.club_members
      where club_id = club_join_codes.club_id and user_id = auth.uid() and role = 'trener'
    )
  )
);
-- UREJA (nova koda, npr. ko stara "uide"): admin kluba.
create policy club_join_codes_update on public.club_join_codes for update to authenticated
  using (public.is_club_admin(club_id))
  with check (public.is_club_admin(club_id));

-- ---------- teams ----------
-- BERE: admin vidi vse ekipe kluba; trener samo ekipe, ki jih trenira;
-- starš samo ekipe, v katerih igrajo njegovi otroci.
create policy teams_select on public.teams for select to authenticated using (
  public.is_club_admin(club_id)
  or public.is_coach_of_team(id)
  or exists (
    select 1 from public.players p
    where p.team_id = teams.id and public.is_guardian_of_player(p.id)
  )
);
-- DODA: admin kluba.
create policy teams_insert on public.teams for insert to authenticated
  with check (public.is_club_admin(club_id));
-- UREJA: admin kluba ali trener te ekipe.
create policy teams_update on public.teams for update to authenticated
  using (public.is_club_admin(club_id) or public.is_coach_of_team(id))
  with check (public.is_club_admin(club_id) or public.is_coach_of_team(id));
-- BRIŠE: admin kluba.
create policy teams_delete on public.teams for delete to authenticated
  using (public.is_club_admin(club_id));

-- ---------- team_coaches ----------
-- BERE: kdor vidi ekipo, vidi tudi njene trenerje (podpoizvedba na teams upošteva RLS za teams).
create policy team_coaches_select on public.team_coaches for select to authenticated using (
  exists (select 1 from public.teams t where t.id = team_coaches.team_id)
);
-- DODA: admin kluba, in samo uporabnika, ki je v tem klubu trener ali admin.
create policy team_coaches_insert on public.team_coaches for insert to authenticated with check (
  exists (
    select 1
    from public.teams t
    join public.club_members m on m.club_id = t.club_id
    where t.id = team_coaches.team_id
      and public.is_club_admin(t.club_id)
      and m.user_id = team_coaches.user_id
      and m.role in ('admin', 'trener')
  )
);
-- BRIŠE: admin kluba.
create policy team_coaches_delete on public.team_coaches for delete to authenticated using (
  exists (select 1 from public.teams t where t.id = team_coaches.team_id and public.is_club_admin(t.club_id))
);

-- ---------- players ----------
-- BERE: admin kluba vse igralce; trener igralce svojih ekip; starš samo svoje otroke.
create policy players_select on public.players for select to authenticated using (
  public.is_club_admin(club_id)
  or public.is_coach_of_team(team_id)
  or public.is_guardian_of_player(id)
);
-- DODA: admin kluba (v katerokoli ekipo ali brez ekipe); trener samo v svojo ekipo.
create policy players_insert on public.players for insert to authenticated
  with check (public.is_club_admin(club_id) or public.is_coach_of_team(team_id));
-- UREJA: admin kluba; trener igralce svoje ekipe in jih sme premakniti samo v svojo ekipo.
create policy players_update on public.players for update to authenticated
  using (public.is_club_admin(club_id) or public.is_coach_of_team(team_id))
  with check (public.is_club_admin(club_id) or public.is_coach_of_team(team_id));
-- BRIŠE: admin kluba.
create policy players_delete on public.players for delete to authenticated
  using (public.is_club_admin(club_id));

-- ---------- player_guardians ----------
-- BERE: starš svoje povezave; admin in trener povezave igralcev, ki jih urejata.
-- (Povezovanje samo prek RPC link_guardian.)
create policy player_guardians_select on public.player_guardians for select to authenticated
  using (user_id = auth.uid() or public.can_manage_player(player_id));
-- BRIŠE (prekine povezavo): admin ali trener igralca.
create policy player_guardians_delete on public.player_guardians for delete to authenticated
  using (public.can_manage_player(player_id));

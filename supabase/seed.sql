-- =====================================================================================
-- Klubko – SEED (testni podatki)
--
-- SAMO ZA LOKALNI RAZVOJ! Datoteko zažene `npm run db:reset` (supabase db reset) na lokalni bazi.
-- `supabase db push` (objava v oblak) seeda NE pošlje – nikoli ne uporabi `--include-seed`,
-- sicer bi v produkciji nastali uporabniki z znanim geslom.
--
-- Testni uporabniki (geslo za vse: Klubko123!)
--   admin@klubko.test   Ana Kovač     admin kluba NK Zvezda Ljubljana
--   trener@klubko.test  Marko Horvat  trener ekipe U10 (ekipe U12 NE vidi)
--   stars@klubko.test   Maja Novak    starš Nika (U10) in Zale (U12); drugih igralcev NE vidi
--
-- Kodi za pridružitev (za preizkus onboardinga z novim uporabnikom):
--   TRENER2026  -> vloga trener
--   STARSI2026  -> vloga stars
--
-- Vse osebe in podatki so izmišljeni. Časi dogodkov so relativni glede na današnji dan,
-- zato so po vsakem `db reset` dogodki v prihodnosti.
-- =====================================================================================


-- -------------------------------------------------------------------------------------
-- Uporabniki
-- V auth.users pišemo neposredno (lokalno to sme samo seed). Trigger handle_new_user
-- ob tem sam ustvari vrstice v public.profiles.
-- Prazni nizi ('') v *_token stolpcih so nujni: GoTrue ne zna prebrati NULL in prijava ne bi delovala.
-- -------------------------------------------------------------------------------------
with u (id, email, full_name) as (
  values
    ('a0000000-0000-4000-8000-000000000001'::uuid, 'admin@klubko.test', 'Ana Kovač'),
    ('a0000000-0000-4000-8000-000000000002'::uuid, 'trener@klubko.test', 'Marko Horvat'),
    ('a0000000-0000-4000-8000-000000000003'::uuid, 'stars@klubko.test', 'Maja Novak')
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
)
select
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email,
  extensions.crypt('Klubko123!', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  jsonb_build_object('full_name', u.full_name),
  now(), now(),
  '', '', '', '', '', '', '', ''
from u;

-- Vsak uporabnik potrebuje še "identiteto" za prijavo z e-pošto.
insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), 'email', now(), now(), now()
from auth.users
where email like '%@klubko.test';

update public.profiles set phone = '+386 41 555 101' where id = 'a0000000-0000-4000-8000-000000000001';
update public.profiles set phone = '+386 40 555 202' where id = 'a0000000-0000-4000-8000-000000000002';
update public.profiles set phone = '+386 31 555 303' where id = 'a0000000-0000-4000-8000-000000000003';


-- -------------------------------------------------------------------------------------
-- Klub, člani, kode
-- -------------------------------------------------------------------------------------
insert into public.clubs (id, name, city, created_by) values
  ('c0000000-0000-4000-8000-000000000001', 'NK Zvezda Ljubljana', 'Ljubljana', 'a0000000-0000-4000-8000-000000000001');

insert into public.club_members (club_id, user_id, role) values
  ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'admin'),
  ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'trener'),
  ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003', 'stars');

insert into public.club_join_codes (code, club_id, role) values
  ('TRENER2026', 'c0000000-0000-4000-8000-000000000001', 'trener'),
  ('STARSI2026', 'c0000000-0000-4000-8000-000000000001', 'stars');


-- -------------------------------------------------------------------------------------
-- Ekipe in trenerji
-- -------------------------------------------------------------------------------------
insert into public.teams (id, club_id, name, age_group, color) values
  ('b0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'Cicibani', 'U10', '#138A5E'),
  ('b0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000001', 'Mlajši dečki', 'U12', '#2563EB');

-- Marko trenira samo U10. Ekipo U12 vodi admin, zato Marko U12 ne vidi.
insert into public.team_coaches (team_id, user_id) values
  ('b0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000002');


-- -------------------------------------------------------------------------------------
-- Igralci (15) in starši
-- -------------------------------------------------------------------------------------
insert into public.players (id, club_id, team_id, first_name, last_name, birth_date, jersey_number) values
  -- U10
  ('d0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Nik', 'Novak', '2016-03-14', 7),
  ('d0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Luka', 'Kranjc', '2016-05-02', 10),
  ('d0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Tim', 'Zupan', '2016-01-21', 3),
  ('d0000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Jaka', 'Potočnik', '2016-09-30', 1),
  ('d0000000-0000-4000-8000-000000000005', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Žan', 'Kos', '2016-07-11', 5),
  ('d0000000-0000-4000-8000-000000000006', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Mark', 'Vidmar', '2016-11-08', 9),
  ('d0000000-0000-4000-8000-000000000007', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Lara', 'Golob', '2016-04-19', 11),
  ('d0000000-0000-4000-8000-000000000008', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'Gal', 'Hribar', '2016-02-27', 4),
  -- U12
  ('d0000000-0000-4000-8000-000000000009', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Zala', 'Novak', '2014-06-05', 8),
  ('d0000000-0000-4000-8000-000000000010', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Ema', 'Kralj', '2014-08-17', 6),
  ('d0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Jan', 'Mlakar', '2014-02-12', 2),
  ('d0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Anže', 'Zajc', '2014-10-23', 14),
  ('d0000000-0000-4000-8000-000000000013', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Filip', 'Turk', '2014-12-01', 12),
  ('d0000000-0000-4000-8000-000000000014', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Maks', 'Erjavec', '2014-03-29', 15),
  ('d0000000-0000-4000-8000-000000000015', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'Nejc', 'Bizjak', '2014-07-07', 1);

-- Maja je starš Nika (U10) in Zale (U12).
insert into public.player_guardians (player_id, user_id) values
  ('d0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003'),
  ('d0000000-0000-4000-8000-000000000009', 'a0000000-0000-4000-8000-000000000003');


-- -------------------------------------------------------------------------------------
-- Dogodki (časi po slovenskem času, relativno na današnji dan)
-- -------------------------------------------------------------------------------------
insert into public.events (id, club_id, team_id, type, title, starts_at, ends_at, location, cancelled, created_by) values
  -- U10: pretekli trening (ima vpisano prisotnost), trije prihodnji
  ('e0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'trening', 'Trening',
    (current_date - 7 + time '17:00') at time zone 'Europe/Ljubljana', (current_date - 7 + time '18:30') at time zone 'Europe/Ljubljana',
    'Športni park Kodeljevo', false, 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'trening', 'Trening',
    (current_date + 1 + time '17:00') at time zone 'Europe/Ljubljana', (current_date + 1 + time '18:30') at time zone 'Europe/Ljubljana',
    'Športni park Kodeljevo', false, 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'trening', 'Trening',
    (current_date + 3 + time '17:00') at time zone 'Europe/Ljubljana', (current_date + 3 + time '18:30') at time zone 'Europe/Ljubljana',
    'Športni park Kodeljevo', false, 'a0000000-0000-4000-8000-000000000002'),
  ('e0000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000010', 'tekma', 'NK Zvezda – NK Svoboda',
    (current_date + 5 + time '10:00') at time zone 'Europe/Ljubljana', (current_date + 5 + time '11:30') at time zone 'Europe/Ljubljana',
    'Stadion ŽAK', false, 'a0000000-0000-4000-8000-000000000002'),
  -- U12: trening in odpovedana tekma
  ('e0000000-0000-4000-8000-000000000005', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'trening', 'Trening',
    (current_date + 2 + time '18:00') at time zone 'Europe/Ljubljana', (current_date + 2 + time '19:30') at time zone 'Europe/Ljubljana',
    'Športni park Kodeljevo', false, 'a0000000-0000-4000-8000-000000000001'),
  ('e0000000-0000-4000-8000-000000000006', 'c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000012', 'tekma', 'NK Olimpija – NK Zvezda',
    (current_date + 6 + time '11:00') at time zone 'Europe/Ljubljana', (current_date + 6 + time '12:30') at time zone 'Europe/Ljubljana',
    'Stožice, pomožno igrišče', true, 'a0000000-0000-4000-8000-000000000001');


-- -------------------------------------------------------------------------------------
-- Nekaj primerov za druge module (da imajo zasloni kaj prikazati)
-- -------------------------------------------------------------------------------------

-- Modul "potrjevanje udeležbe": Maja je odjavila Nika z naslednjega treninga, Luka pride.
insert into public.event_responses (event_id, player_id, coming, reason, responded_by) values
  ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000001', false, 'Bolezen', 'a0000000-0000-4000-8000-000000000003'),
  ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000002', true, null, 'a0000000-0000-4000-8000-000000000002');

-- Modul "prisotnost": prisotnost na preteklem treningu U10.
insert into public.attendance (event_id, player_id, status, recorded_by)
select 'e0000000-0000-4000-8000-000000000001', p.id,
       (case when p.jersey_number = 3 then 'zamuda' when p.jersey_number = 9 then 'opravicen' else 'prisoten' end)::public.attendance_status,
       'a0000000-0000-4000-8000-000000000002'
from public.players p
where p.team_id = 'b0000000-0000-4000-8000-000000000010';

-- Modul "napredek igralcev": dve vaji in nekaj meritev za Nika in Luko.
insert into public.exercises (id, club_id, name, unit, higher_is_better, description) values
  ('f0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'Šprint 30 m', 's', false, 'Čas teka na 30 m z visokim startom.'),
  ('f0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000001', 'Žongliranje', 'dotikov', true, 'Število zaporednih dotikov žoge brez padca.');

insert into public.exercise_results (exercise_id, player_id, value, measured_on, recorded_by) values
  ('f0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 5.62, current_date - 60, 'a0000000-0000-4000-8000-000000000002'),
  ('f0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 5.41, current_date - 7, 'a0000000-0000-4000-8000-000000000002'),
  ('f0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000001', 18, current_date - 60, 'a0000000-0000-4000-8000-000000000002'),
  ('f0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000001', 31, current_date - 7, 'a0000000-0000-4000-8000-000000000002'),
  ('f0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002', 5.20, current_date - 7, 'a0000000-0000-4000-8000-000000000002');

-- Modul "računi": odprt, plačan in zapadel račun.
insert into public.invoices (club_id, player_id, description, amount_cents, due_on, status, paid_at, created_by) values
  ('c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 'Članarina (tekoči mesec)', 3500, current_date + 10, 'odprt', null, 'a0000000-0000-4000-8000-000000000001'),
  ('c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000009', 'Članarina (tekoči mesec)', 3500, current_date + 10, 'placan', now() - interval '2 days', 'a0000000-0000-4000-8000-000000000001'),
  ('c0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000002', 'Članarina (prejšnji mesec)', 3500, current_date - 5, 'odprt', null, 'a0000000-0000-4000-8000-000000000001');

-- Modul "obvestila": Marko je Maji poslal obvestilo o treningu.
insert into public.notifications (club_id, user_id, title, body, event_id, created_by) values
  ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003', 'Jutri trening na Kodeljevem',
    'Prosim, da otroci pridejo 15 minut prej. Vzemite bidon z vodo.', 'e0000000-0000-4000-8000-000000000002',
    'a0000000-0000-4000-8000-000000000002');

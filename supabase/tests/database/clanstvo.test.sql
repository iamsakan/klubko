-- =====================================================================================
-- Test (pgTAP): pravice so vezane na članstvo v klubu.
--   - odstranjen trener ne vidi več ekipe, odstranjen starš ne vidi več otroka
--   - trener, ki postane starš, ne vodi več ekipe
--   - zapis v team_coaches brez članstva ne daje pravic
--   - zadnji admin kluba je zaščiten; brisanje celega kluba še vedno deluje
--
-- Zagon: npm run db:test. Podatke pripravi sam in jih na koncu z rollback pobriše.
-- =====================================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- ---------- priprava (kot postgres) ----------
-- a1 = admin Ana, a2 = admin Bor (doda se kasneje), t1 = trener Tine, t2 = trener Tea,
-- s1 = starš Sara, x1 = Xaver (ni član kluba)
insert into auth.users (id, email) values
  ('f1000000-0000-4000-8000-0000000000a1', 'ana.cl@klubko.test'),
  ('f1000000-0000-4000-8000-0000000000a2', 'bor.cl@klubko.test'),
  ('f1000000-0000-4000-8000-0000000000b1', 'tine.cl@klubko.test'),
  ('f1000000-0000-4000-8000-0000000000b2', 'tea.cl@klubko.test'),
  ('f1000000-0000-4000-8000-0000000000c1', 'sara.cl@klubko.test'),
  ('f1000000-0000-4000-8000-0000000000d1', 'xaver.cl@klubko.test');

insert into public.clubs (id, name) values ('f1000000-0000-4000-8000-000000000c00', 'Klub članstvo');
insert into public.club_members (club_id, user_id, role) values
  ('f1000000-0000-4000-8000-000000000c00', 'f1000000-0000-4000-8000-0000000000a1', 'admin'),
  ('f1000000-0000-4000-8000-000000000c00', 'f1000000-0000-4000-8000-0000000000b1', 'trener'),
  ('f1000000-0000-4000-8000-000000000c00', 'f1000000-0000-4000-8000-0000000000b2', 'trener'),
  ('f1000000-0000-4000-8000-000000000c00', 'f1000000-0000-4000-8000-0000000000c1', 'stars');

insert into public.teams (id, club_id, name) values
  ('f1000000-0000-4000-8000-000000000e00', 'f1000000-0000-4000-8000-000000000c00', 'Ekipa članstvo');
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('f1000000-0000-4000-8000-000000000d00', 'f1000000-0000-4000-8000-000000000c00',
   'f1000000-0000-4000-8000-000000000e00', 'Saran', 'Otrok');

-- Tine in Tea trenirata ekipo, Sara je starš igralca.
-- Xaver ima "pozabljeno" vrstico v team_coaches, čeprav ni član kluba (stari podatki).
insert into public.team_coaches (team_id, user_id) values
  ('f1000000-0000-4000-8000-000000000e00', 'f1000000-0000-4000-8000-0000000000b1'),
  ('f1000000-0000-4000-8000-000000000e00', 'f1000000-0000-4000-8000-0000000000b2'),
  ('f1000000-0000-4000-8000-000000000e00', 'f1000000-0000-4000-8000-0000000000d1');
insert into public.player_guardians (player_id, user_id) values
  ('f1000000-0000-4000-8000-000000000d00', 'f1000000-0000-4000-8000-0000000000c1');

set local role authenticated;

-- ---------- zapis v team_coaches brez članstva ne daje pravic ----------
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000d1", "role": "authenticated"}';
select is((select count(*)::int from public.teams), 0, 'Ne-član z vrstico v team_coaches ne vidi ekipe');

-- ---------- pred odstranitvijo: trener in starš vidita svoje ----------
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000b1", "role": "authenticated"}';
select is((select count(*)::int from public.teams), 1, 'Trener pred odstranitvijo vidi svojo ekipo');

set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000c1", "role": "authenticated"}';
select is((select count(*)::int from public.players), 1, 'Starš pred izstopom vidi svojega otroka');

-- ---------- admin odstrani trenerja Tineta ----------
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000a1", "role": "authenticated"}';
delete from public.club_members where user_id = 'f1000000-0000-4000-8000-0000000000b1';

set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000b1", "role": "authenticated"}';
select is((select count(*)::int from public.teams), 0, 'Odstranjen trener ne vidi več ekipe');
select is((select count(*)::int from public.players), 0, 'Odstranjen trener ne vidi več igralcev');

-- ---------- starš Sara sama izstopi iz kluba ----------
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000c1", "role": "authenticated"}';
delete from public.club_members where user_id = 'f1000000-0000-4000-8000-0000000000c1';
select is((select count(*)::int from public.players), 0, 'Starš po izstopu ne vidi več otroka');

-- ---------- admin trenerki Tei spremeni vlogo v starš ----------
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000a1", "role": "authenticated"}';
update public.club_members set role = 'stars' where user_id = 'f1000000-0000-4000-8000-0000000000b2';

set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000b2", "role": "authenticated"}';
select is((select count(*)::int from public.teams), 0, 'Trener, ki postane starš, ne vidi več ekipe');

-- ---------- vrstice so pospravljene (preverimo kot postgres, mimo RLS) ----------
reset role;
select is(
  (select count(*)::int from public.team_coaches
   where user_id in ('f1000000-0000-4000-8000-0000000000b1', 'f1000000-0000-4000-8000-0000000000b2')),
  0,
  'Odstranjenemu trenerju in trenerju z vlogo starš so izbrisane vrstice v team_coaches'
);
select is(
  (select count(*)::int from public.player_guardians where user_id = 'f1000000-0000-4000-8000-0000000000c1'),
  0,
  'Staršu po izstopu je izbrisana povezava z otrokom'
);

-- ---------- zadnji admin je zaščiten ----------
set local role authenticated;
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000a1", "role": "authenticated"}';
select throws_ok(
  $$ delete from public.club_members where user_id = 'f1000000-0000-4000-8000-0000000000a1' $$,
  'P0001',
  'Klub mora imeti vsaj enega admina. Najprej določite drugega admina ali izbrišite klub.',
  'Zadnji admin ne more izstopiti iz kluba'
);
select throws_ok(
  $$ update public.club_members set role = 'trener' where user_id = 'f1000000-0000-4000-8000-0000000000a1' $$,
  'P0001',
  'Klub mora imeti vsaj enega admina. Najprej določite drugega admina ali izbrišite klub.',
  'Zadnjemu adminu ni mogoče odvzeti vloge'
);

-- z drugim adminom lahko prvi izstopi
reset role;
insert into public.club_members (club_id, user_id, role) values
  ('f1000000-0000-4000-8000-000000000c00', 'f1000000-0000-4000-8000-0000000000a2', 'admin');
set local role authenticated;
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000a1", "role": "authenticated"}';
select lives_ok(
  $$ delete from public.club_members where user_id = 'f1000000-0000-4000-8000-0000000000a1' $$,
  'Admin lahko izstopi, če ima klub še enega admina'
);

-- ---------- brisanje celega kluba deluje (zaščita ne ovira on delete cascade) ----------
set local request.jwt.claims = '{"sub": "f1000000-0000-4000-8000-0000000000a2", "role": "authenticated"}';
select lives_ok(
  $$ delete from public.clubs where id = 'f1000000-0000-4000-8000-000000000c00' $$,
  'Zadnji admin lahko izbriše cel klub'
);
reset role;
select is(
  (select count(*)::int from public.club_members where club_id = 'f1000000-0000-4000-8000-000000000c00'),
  0,
  'Po brisanju kluba ni več njegovih članov'
);

select * from finish();
rollback;

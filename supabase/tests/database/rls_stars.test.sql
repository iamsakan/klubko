-- =====================================================================================
-- Test RLS (pgTAP): starš vidi samo svojega otroka, tujega igralca NE.
--
-- Zagon (lokalna baza mora teči – npm run db:start):  npm run db:test
--
-- Test si sam pripravi podatke (klub, ekipo, tri igralce, dva starša) in jih na koncu
-- z rollback pobriše – ne zanaša se na seed.sql in ničesar ne pusti v bazi.
-- Nov test dodaš kot datoteko supabase/tests/database/<ime>.test.sql po tem vzorcu.
-- =====================================================================================
begin;
create extension if not exists pgtap with schema extensions;
select plan(8); -- koliko preverb bo v testu

-- ---------- priprava podatkov (kot postgres, RLS še ne velja) ----------
-- uporabnika: starš Ana (ima otroka Tima) in starš Bojan (ima otroka Luka)
insert into auth.users (id, email) values
  ('f0000000-0000-4000-8000-0000000000a1', 'ana.test@klubko.test'),
  ('f0000000-0000-4000-8000-0000000000b1', 'bojan.test@klubko.test');

insert into public.clubs (id, name) values ('f0000000-0000-4000-8000-0000000000c1', 'Testni klub');
insert into public.club_members (club_id, user_id, role) values
  ('f0000000-0000-4000-8000-0000000000c1', 'f0000000-0000-4000-8000-0000000000a1', 'stars'),
  ('f0000000-0000-4000-8000-0000000000c1', 'f0000000-0000-4000-8000-0000000000b1', 'stars');

insert into public.teams (id, club_id, name) values
  ('f0000000-0000-4000-8000-0000000000e1', 'f0000000-0000-4000-8000-0000000000c1', 'Testna ekipa');

-- oba otroka sta v ISTI ekipi in ISTEM klubu – starš kljub temu sme videti samo svojega
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('f0000000-0000-4000-8000-0000000000d1', 'f0000000-0000-4000-8000-0000000000c1',
   'f0000000-0000-4000-8000-0000000000e1', 'Tim', 'Anin'),
  ('f0000000-0000-4000-8000-0000000000d2', 'f0000000-0000-4000-8000-0000000000c1',
   'f0000000-0000-4000-8000-0000000000e1', 'Luka', 'Bojanov');

insert into public.player_guardians (player_id, user_id) values
  ('f0000000-0000-4000-8000-0000000000d1', 'f0000000-0000-4000-8000-0000000000a1'),
  ('f0000000-0000-4000-8000-0000000000d2', 'f0000000-0000-4000-8000-0000000000b1');

insert into public.teams (id, club_id, name) values ('f0000000-0000-4000-8000-0000000000e2','f0000000-0000-4000-8000-0000000000c1','Druga ekipa');
insert into public.players (id, club_id, team_id, first_name, last_name)
values ('f0000000-0000-4000-8000-0000000000d3','f0000000-0000-4000-8000-0000000000c1','f0000000-0000-4000-8000-0000000000e2','Eva','Anina');
insert into public.player_guardians (player_id, user_id) values ('f0000000-0000-4000-8000-0000000000d3','f0000000-0000-4000-8000-0000000000a1');
insert into public.events (id, club_id, team_id, title, starts_at)
values ('f0000000-0000-4000-8000-0000000000f1','f0000000-0000-4000-8000-0000000000c1','f0000000-0000-4000-8000-0000000000e1','Trening',now() + interval '1 day');
insert into public.event_responses (event_id, player_id, coming) values ('f0000000-0000-4000-8000-0000000000f1','f0000000-0000-4000-8000-0000000000d2',true);

-- ---------- prijava kot starš Ana ----------
-- Tako kot Supabase API ob zahtevi iz aplikacije: vloga authenticated in "sub" = id uporabnika.
-- Od tu naprej veljajo politike RLS.
set local role authenticated;
set local request.jwt.claims = '{"sub": "f0000000-0000-4000-8000-0000000000a1", "role": "authenticated"}';

select is(
  (select count(*)::int from public.players where id = 'f0000000-0000-4000-8000-0000000000d1'),
  1,
  'Starš vidi svojega otroka'
);

select is(
  (select count(*)::int from public.players where id = 'f0000000-0000-4000-8000-0000000000d2'),
  0,
  'Starš NE vidi tujega igralca, čeprav je v isti ekipi'
);

select is(
  (select count(*)::int from public.players where club_id = 'f0000000-0000-4000-8000-0000000000c1'),
  2,
  'Starš v klubu vidi samo svoja otroka'
);

select lives_ok($$insert into public.event_responses (event_id, player_id, coming)
  values ('f0000000-0000-4000-8000-0000000000f1','f0000000-0000-4000-8000-0000000000d1',true)$$, 'Starš odgovori za svojega otroka');

select lives_ok($$insert into public.event_responses (event_id, player_id, coming, reason)
  values ('f0000000-0000-4000-8000-0000000000f1','f0000000-0000-4000-8000-0000000000d1',false,'Bolezen')
  on conflict (event_id, player_id) do update set coming=excluded.coming, reason=excluded.reason$$,
  'Starš lahko spremeni odgovor');

select results_eq($$select player_id, coming, reason from public.event_responses where event_id='f0000000-0000-4000-8000-0000000000f1'$$,
  $$values ('f0000000-0000-4000-8000-0000000000d1'::uuid,false,'Bolezen'::text)$$, 'Starš vidi samo svoj spremenjeni odgovor');

select throws_ok($$insert into public.event_responses (event_id, player_id, coming)
  values ('f0000000-0000-4000-8000-0000000000f1','f0000000-0000-4000-8000-0000000000d2',false)$$, '42501', null, 'Starš ne more odgovoriti za tujega otroka');

select throws_ok($$insert into public.event_responses (event_id, player_id, coming)
  values ('f0000000-0000-4000-8000-0000000000f1','f0000000-0000-4000-8000-0000000000d3',true)$$, '42501', null, 'Otrok mora biti v ekipi dogodka');

select * from finish();
rollback; -- pobriše vse testne podatke

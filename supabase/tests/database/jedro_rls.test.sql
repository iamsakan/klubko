begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

-- Preverimo dejanske privilegije (tudi prek vloge PUBLIC), ne zgolj politik RLS.
select cmp_ok(
  (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p')),
  '>', 0::bigint, 'Javna shema vsebuje tabele'
);
select is_empty(
  $$select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity$$,
  'Vse tabele v javni shemi imajo vključen RLS'
);
select is_empty(
  $$select c.relname, p.privilege
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'),
                       ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) p(privilege)
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and has_table_privilege('anon', c.oid, p.privilege)$$,
  'Anon nima privilegijev nad nobeno javno tabelo'
);
select is_empty(
  $$select c.relname, p.privilege
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('REFERENCES')) p(privilege)
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and has_any_column_privilege('anon', c.oid, p.privilege)$$,
  'Anon nima privilegijev nad stolpci javnih tabel'
);

create table public.kak1_test_privzete_pravice (id integer);
select is_empty(
  $$select privilege from (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'),
                                 ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) p(privilege)
    where has_table_privilege('anon', 'public.kak1_test_privzete_pravice', p.privilege)$$,
  'Anon nima privzetih pravic nad novo tabelo'
);
drop table public.kak1_test_privzete_pravice;

insert into auth.users (id, email) values
  ('f4000000-0000-4000-8000-000000000001', 'kak1-admin-a@klubko.test'),
  ('f4000000-0000-4000-8000-000000000002', 'kak1-trener@klubko.test'),
  ('f4000000-0000-4000-8000-000000000003', 'kak1-stars-a@klubko.test'),
  ('f4000000-0000-4000-8000-000000000004', 'kak1-stars-b@klubko.test'),
  ('f4000000-0000-4000-8000-000000000005', 'kak1-admin-b@klubko.test');
insert into public.clubs (id, name) values
  ('f4000000-0000-4000-8000-0000000000a1', 'KAK klub A'),
  ('f4000000-0000-4000-8000-0000000000a2', 'KAK klub B');
insert into public.club_members (club_id, user_id, role) values
  ('f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-000000000001', 'admin'),
  ('f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-000000000002', 'trener'),
  ('f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-000000000003', 'stars'),
  ('f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-000000000004', 'stars'),
  ('f4000000-0000-4000-8000-0000000000a2', 'f4000000-0000-4000-8000-000000000005', 'admin');
insert into public.club_join_codes (code, club_id, role) values
  ('KAK1RLSTRENER', 'f4000000-0000-4000-8000-0000000000a1', 'trener'),
  ('KAK1RLSSTARSI', 'f4000000-0000-4000-8000-0000000000a1', 'stars'),
  ('KAK1RLSB', 'f4000000-0000-4000-8000-0000000000a2', 'stars');
insert into public.teams (id, club_id, name) values
  ('f4000000-0000-4000-8000-0000000000b1', 'f4000000-0000-4000-8000-0000000000a1', 'Svoja ekipa'),
  ('f4000000-0000-4000-8000-0000000000b2', 'f4000000-0000-4000-8000-0000000000a1', 'Druga ekipa'),
  ('f4000000-0000-4000-8000-0000000000b3', 'f4000000-0000-4000-8000-0000000000a2', 'Ekipa kluba B');
insert into public.team_coaches (team_id, user_id) values
  ('f4000000-0000-4000-8000-0000000000b1', 'f4000000-0000-4000-8000-000000000002'),
  ('f4000000-0000-4000-8000-0000000000b3', 'f4000000-0000-4000-8000-000000000005');
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('f4000000-0000-4000-8000-0000000000c1', 'f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-0000000000b1', 'KAK', 'Svoj'),
  ('f4000000-0000-4000-8000-0000000000c2', 'f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-0000000000b2', 'KAK', 'Tuj'),
  ('f4000000-0000-4000-8000-0000000000c3', 'f4000000-0000-4000-8000-0000000000a2', 'f4000000-0000-4000-8000-0000000000b3', 'KAK', 'Klub B');
insert into public.player_guardians (player_id, user_id) values
  ('f4000000-0000-4000-8000-0000000000c1', 'f4000000-0000-4000-8000-000000000003'),
  ('f4000000-0000-4000-8000-0000000000c2', 'f4000000-0000-4000-8000-000000000004'),
  ('f4000000-0000-4000-8000-0000000000c3', 'f4000000-0000-4000-8000-000000000005');
insert into public.events (id, club_id, team_id, title, starts_at) values
  ('f4000000-0000-4000-8000-0000000000d1', 'f4000000-0000-4000-8000-0000000000a2',
   'f4000000-0000-4000-8000-0000000000b3', 'Dogodek kluba B', now());
insert into public.event_responses (event_id, player_id, coming) values
  ('f4000000-0000-4000-8000-0000000000d1', 'f4000000-0000-4000-8000-0000000000c3', true);
insert into public.attendance (event_id, player_id, status) values
  ('f4000000-0000-4000-8000-0000000000d1', 'f4000000-0000-4000-8000-0000000000c3', 'prisoten');
insert into public.notifications (id, club_id, user_id, title, created_by) values
  ('f4000000-0000-4000-8000-0000000000e1', 'f4000000-0000-4000-8000-0000000000a2',
   'f4000000-0000-4000-8000-000000000005', 'Obvestilo B', 'f4000000-0000-4000-8000-000000000005');
insert into public.push_tokens (user_id, token, platform) values
  ('f4000000-0000-4000-8000-000000000005', 'kak1-test-token', 'web');
insert into public.exercises (id, club_id, name, unit) values
  ('f4000000-0000-4000-8000-0000000000e2', 'f4000000-0000-4000-8000-0000000000a2', 'Vaja B', 's');
insert into public.exercise_results (id, exercise_id, player_id, value) values
  ('f4000000-0000-4000-8000-0000000000e3', 'f4000000-0000-4000-8000-0000000000e2',
   'f4000000-0000-4000-8000-0000000000c3', 10);
insert into public.invoices (id, club_id, player_id, description, amount_cents, due_on) values
  ('f4000000-0000-4000-8000-0000000000e4', 'f4000000-0000-4000-8000-0000000000a2',
   'f4000000-0000-4000-8000-0000000000c3', 'Račun B', 1000, current_date);

set local role anon;
select throws_ok(
  $$select * from public.players$$, '42501', null,
  'Anon ne more neposredno brati igralcev'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"f4000000-0000-4000-8000-000000000002","role":"authenticated"}';
select is(
  (select count(*)::int from public.teams where id = 'f4000000-0000-4000-8000-0000000000b1'),
  1, 'Trener vidi svojo ekipo'
);
select is(
  (select count(*)::int from public.players where id = 'f4000000-0000-4000-8000-0000000000c1'),
  1, 'Trener vidi igralca svoje ekipe'
);
select is(
  (select count(*)::int from public.teams where id = 'f4000000-0000-4000-8000-0000000000b2'),
  0, 'Trener ne vidi druge ekipe v istem klubu'
);
select is(
  (select count(*)::int from public.players where id = 'f4000000-0000-4000-8000-0000000000c2'),
  0, 'Trener ne vidi igralca druge ekipe v istem klubu'
);
select throws_ok(
  $$insert into public.players (club_id, team_id, first_name, last_name)
    values ('f4000000-0000-4000-8000-0000000000a1', 'f4000000-0000-4000-8000-0000000000b2', 'Nov', 'Igralec')$$,
  '42501', null, 'Trener ne more dodati igralca v tujo ekipo'
);
select throws_ok(
  $$update public.players set team_id = 'f4000000-0000-4000-8000-0000000000b2'
    where id = 'f4000000-0000-4000-8000-0000000000c1'$$,
  '42501', null, 'Trener ne more premakniti svojega igralca v tujo ekipo'
);
select results_eq(
  $$select role::text from public.club_join_codes
    where club_id = 'f4000000-0000-4000-8000-0000000000a1'$$,
  $$values ('stars'::text)$$, 'Trener vidi samo kodo za starše'
);

set local request.jwt.claims = '{"sub":"f4000000-0000-4000-8000-000000000003","role":"authenticated"}';
select is(
  (select count(*)::int from public.players where id = 'f4000000-0000-4000-8000-0000000000c1'),
  1, 'Starš vidi svojega otroka'
);
select is_empty(
  $$update public.players set first_name = 'Spremenjeno'
    where id = 'f4000000-0000-4000-8000-0000000000c1' returning id$$,
  'Starš ne more urejati svojega otroka'
);
select is_empty(
  $$update public.teams set name = 'Spremenjeno'
    where id = 'f4000000-0000-4000-8000-0000000000b1' returning id$$,
  'Starš ne more urejati ekipe svojega otroka'
);
select is(
  (select count(*)::int from public.profiles where id = 'f4000000-0000-4000-8000-000000000004'),
  0, 'Starš ne vidi profila drugega starša v istem klubu'
);
select is(
  (select count(*)::int from public.club_join_codes where club_id = 'f4000000-0000-4000-8000-0000000000a1'),
  0, 'Starš ne vidi nobene kode za pridružitev'
);

set local request.jwt.claims = '{"sub":"f4000000-0000-4000-8000-000000000005","role":"authenticated"}';
select is(
  (select count(*)::int from (
    select id::text from public.clubs where id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select user_id::text from public.club_members where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select code from public.club_join_codes where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select id::text from public.teams where id = 'f4000000-0000-4000-8000-0000000000b3'
    union all select user_id::text from public.team_coaches where team_id = 'f4000000-0000-4000-8000-0000000000b3'
    union all select id::text from public.players where id = 'f4000000-0000-4000-8000-0000000000c3'
    union all select user_id::text from public.player_guardians where player_id = 'f4000000-0000-4000-8000-0000000000c3'
    union all select id::text from public.events where id = 'f4000000-0000-4000-8000-0000000000d1'
    union all select player_id::text from public.event_responses where event_id = 'f4000000-0000-4000-8000-0000000000d1'
    union all select player_id::text from public.attendance where event_id = 'f4000000-0000-4000-8000-0000000000d1'
    union all select id::text from public.notifications where id = 'f4000000-0000-4000-8000-0000000000e1'
    union all select token from public.push_tokens where user_id = 'f4000000-0000-4000-8000-000000000005'
    union all select id::text from public.exercises where id = 'f4000000-0000-4000-8000-0000000000e2'
    union all select id::text from public.exercise_results where id = 'f4000000-0000-4000-8000-0000000000e3'
    union all select id::text from public.invoices where id = 'f4000000-0000-4000-8000-0000000000e4'
    union all select id::text from public.profiles where id = 'f4000000-0000-4000-8000-000000000005'
  ) podatki),
  16, 'Admin kluba B vidi pripravljene podatke svojega kluba'
);

set local request.jwt.claims = '{"sub":"f4000000-0000-4000-8000-000000000001","role":"authenticated"}';
select is(
  (select count(*)::int from public.clubs where id = 'f4000000-0000-4000-8000-0000000000a1'),
  1, 'Admin vidi svoj klub'
);
select is_empty(
  $$select 'klub' from public.clubs where id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select 'clanstvo' from public.club_members where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select 'koda' from public.club_join_codes where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select 'ekipa' from public.teams where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select 'trener' from public.team_coaches where team_id = 'f4000000-0000-4000-8000-0000000000b3'
    union all select 'igralec' from public.players where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select 'skrbnik' from public.player_guardians where player_id = 'f4000000-0000-4000-8000-0000000000c3'
    union all select 'dogodek' from public.events where club_id = 'f4000000-0000-4000-8000-0000000000a2'
    union all select 'odgovor' from public.event_responses where event_id = 'f4000000-0000-4000-8000-0000000000d1'
    union all select 'prisotnost' from public.attendance where event_id = 'f4000000-0000-4000-8000-0000000000d1'
    union all select 'obvestilo' from public.notifications where id = 'f4000000-0000-4000-8000-0000000000e1'
    union all select 'zeton' from public.push_tokens where user_id = 'f4000000-0000-4000-8000-000000000005'
    union all select 'vaja' from public.exercises where id = 'f4000000-0000-4000-8000-0000000000e2'
    union all select 'rezultat' from public.exercise_results where id = 'f4000000-0000-4000-8000-0000000000e3'
    union all select 'racun' from public.invoices where id = 'f4000000-0000-4000-8000-0000000000e4'
    union all select 'profil' from public.profiles where id = 'f4000000-0000-4000-8000-000000000005'$$,
  'Admin kluba A ne vidi podatkov kluba B'
);
select is(
  (select count(*)::int from public.club_join_codes where club_id = 'f4000000-0000-4000-8000-0000000000a1'),
  2, 'Admin vidi obe kodi svojega kluba'
);

select * from finish();
rollback;

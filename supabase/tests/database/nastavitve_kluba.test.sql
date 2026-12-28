begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('f2000000-0000-4000-8000-000000000001', 'admin.settings@klubko.test'),
  ('f2000000-0000-4000-8000-000000000002', 'trener.settings@klubko.test'),
  ('f2000000-0000-4000-8000-000000000003', 'stars.settings@klubko.test');
insert into public.clubs (id, name) values
  ('f2000000-0000-4000-8000-000000000010', 'Klub nastavitve'),
  ('f2000000-0000-4000-8000-000000000011', 'Drug klub');
insert into public.club_members (club_id, user_id, role) values
  ('f2000000-0000-4000-8000-000000000010', 'f2000000-0000-4000-8000-000000000001', 'admin'),
  ('f2000000-0000-4000-8000-000000000010', 'f2000000-0000-4000-8000-000000000002', 'trener'),
  ('f2000000-0000-4000-8000-000000000010', 'f2000000-0000-4000-8000-000000000003', 'stars');
insert into public.teams (id, club_id, name) values
  ('f2000000-0000-4000-8000-000000000020', 'f2000000-0000-4000-8000-000000000010', 'Ekipa');
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('f2000000-0000-4000-8000-000000000030', 'f2000000-0000-4000-8000-000000000010',
   'f2000000-0000-4000-8000-000000000020', 'Ime', 'Priimek');

set local role authenticated;
set local request.jwt.claims = '{"sub":"f2000000-0000-4000-8000-000000000002","role":"authenticated"}';
select results_eq($$ with changed as (update public.clubs set name = 'Drugo ime'
  where id = 'f2000000-0000-4000-8000-000000000010' returning id) select count(*)::int from changed $$,
  $$ values (0) $$, 'Trener ne more spremeniti kluba');
select results_eq($$ with deleted as (delete from public.clubs
  where id = 'f2000000-0000-4000-8000-000000000010' returning id) select count(*)::int from deleted $$,
  $$ values (0) $$, 'Trener ne more izbrisati kluba');

set local request.jwt.claims = '{"sub":"f2000000-0000-4000-8000-000000000003","role":"authenticated"}';
select results_eq($$ with changed as (update public.clubs set name = 'Drugo ime'
  where id = 'f2000000-0000-4000-8000-000000000010' returning id) select count(*)::int from changed $$,
  $$ values (0) $$, 'Starš ne more spremeniti kluba');
select results_eq($$ with deleted as (delete from public.clubs
  where id = 'f2000000-0000-4000-8000-000000000010' returning id) select count(*)::int from deleted $$,
  $$ values (0) $$, 'Starš ne more izbrisati kluba');

set local request.jwt.claims = '{"sub":"f2000000-0000-4000-8000-000000000001","role":"authenticated"}';
select lives_ok(
  $$ update public.clubs set name = 'Novo ime', payment_recipient = 'Klub', iban = 'SI56191000001234438'
     where id = 'f2000000-0000-4000-8000-000000000010' $$,
  'Admin lahko spremeni podatke kluba');
select throws_ok(
  $$ update public.clubs set iban = 'neveljaven'
     where id = 'f2000000-0000-4000-8000-000000000010' $$,
  '23514', null, 'Baza zavrne neveljavno obliko IBAN');
select results_eq($$ with deleted as (delete from public.clubs
  where id = 'f2000000-0000-4000-8000-000000000010' returning id) select count(*)::int from deleted $$,
  $$ values (1) $$, 'Admin lahko izbriše klub');

reset role;
select is((select count(*)::int from public.clubs where id = 'f2000000-0000-4000-8000-000000000010'), 0,
  'Klub je izbrisan');
select is((select count(*)::int from public.club_members where club_id = 'f2000000-0000-4000-8000-000000000010'), 0,
  'Članstva so izbrisana');
select is((select count(*)::int from public.teams where club_id = 'f2000000-0000-4000-8000-000000000010'), 0,
  'Ekipe so izbrisane');
select is((select count(*)::int from public.players where club_id = 'f2000000-0000-4000-8000-000000000010'), 0,
  'Igralci so izbrisani');
select is((select count(*)::int from public.clubs where id = 'f2000000-0000-4000-8000-000000000011'), 1,
  'Drug klub ostane');

select * from finish();
rollback;

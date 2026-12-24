-- Dogodki: trener upravlja samo dogodke svoje ekipe, starš jih samo vidi (ekipe svojih otrok).
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email) values
  ('f4000000-0000-4000-8000-000000000001', 'kol-trener@klubko.test'),
  ('f4000000-0000-4000-8000-000000000002', 'kol-stars@klubko.test');
insert into public.clubs (id, name) values ('f4000000-0000-4000-8000-000000000003', 'Testni klub');
insert into public.club_members (club_id, user_id, role) values
  ('f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000001', 'trener'),
  ('f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000002', 'stars');
insert into public.teams (id, club_id, name) values
  ('f4000000-0000-4000-8000-000000000010', 'f4000000-0000-4000-8000-000000000003', 'U10'),
  ('f4000000-0000-4000-8000-000000000012', 'f4000000-0000-4000-8000-000000000003', 'U12');
insert into public.team_coaches (team_id, user_id) values
  ('f4000000-0000-4000-8000-000000000010', 'f4000000-0000-4000-8000-000000000001');
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('f4000000-0000-4000-8000-000000000020', 'f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000012', 'Zala', 'Novak');
insert into public.player_guardians (player_id, user_id) values
  ('f4000000-0000-4000-8000-000000000020', 'f4000000-0000-4000-8000-000000000002');
insert into public.events (id, club_id, team_id, title, starts_at) values
  ('f4000000-0000-4000-8000-000000000030', 'f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000010', 'Trening U10', now() + interval '1 day'),
  ('f4000000-0000-4000-8000-000000000032', 'f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000012', 'Trening U12', now() + interval '1 day');

-- ---------- trener ekipe U10 ----------
set local role authenticated;
set local request.jwt.claims = '{"sub":"f4000000-0000-4000-8000-000000000001","role":"authenticated"}';

select results_eq($$select title from public.events$$, $$values ('Trening U10'::text)$$,
  'Trener vidi samo dogodke svoje ekipe');
select lives_ok($$insert into public.events (club_id, team_id, title, starts_at) values
  ('f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000010', 'Nov trening', now() + interval '2 days')$$,
  'Trener doda dogodek svoji ekipi');
select throws_ok($$insert into public.events (club_id, team_id, title, starts_at) values
  ('f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000012', 'Tuj trening', now())$$,
  '42501', null, 'Trener ne more dodati dogodka tuji ekipi');
select isnt_empty($$update public.events set cancelled = true
  where id = 'f4000000-0000-4000-8000-000000000030' returning id$$, 'Trener odpove dogodek svoje ekipe');
select is_empty($$update public.events set cancelled = true
  where id = 'f4000000-0000-4000-8000-000000000032' returning id$$, 'Trener ne more urediti dogodka tuje ekipe');
select throws_ok($$update public.events set team_id = 'f4000000-0000-4000-8000-000000000012'
  where id = 'f4000000-0000-4000-8000-000000000030'$$,
  '42501', null, 'Trener ne more premakniti dogodka v tujo ekipo');
select is_empty($$delete from public.events
  where id = 'f4000000-0000-4000-8000-000000000032' returning id$$, 'Trener ne more izbrisati dogodka tuje ekipe');
select isnt_empty($$delete from public.events
  where id = 'f4000000-0000-4000-8000-000000000030' returning id$$, 'Trener izbriše dogodek svoje ekipe');

-- ---------- starš igralke iz U12 ----------
set local request.jwt.claims = '{"sub":"f4000000-0000-4000-8000-000000000002","role":"authenticated"}';

select results_eq($$select title from public.events$$, $$values ('Trening U12'::text)$$,
  'Starš vidi samo dogodke ekip svojih otrok');
select throws_ok($$insert into public.events (club_id, team_id, title, starts_at) values
  ('f4000000-0000-4000-8000-000000000003', 'f4000000-0000-4000-8000-000000000012', 'Starš', now())$$,
  '42501', null, 'Starš ne more dodati dogodka');
select is_empty($$update public.events set cancelled = true returning id$$, 'Starš ne more urediti dogodka');
select is_empty($$delete from public.events returning id$$, 'Starš ne more izbrisati dogodka');

select * from finish();
rollback;

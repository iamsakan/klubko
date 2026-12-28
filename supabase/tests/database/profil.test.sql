begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email) values
  ('f3000000-0000-4000-8000-000000000001', 'admin.profil@klubko.test'),
  ('f3000000-0000-4000-8000-000000000002', 'trener.profil@klubko.test'),
  ('f3000000-0000-4000-8000-000000000003', 'stars.profil@klubko.test');
insert into public.clubs (id, name) values ('f3000000-0000-4000-8000-000000000010', 'Klub profil');
insert into public.club_members (club_id, user_id, role) values
  ('f3000000-0000-4000-8000-000000000010', 'f3000000-0000-4000-8000-000000000001', 'admin'),
  ('f3000000-0000-4000-8000-000000000010', 'f3000000-0000-4000-8000-000000000002', 'trener'),
  ('f3000000-0000-4000-8000-000000000010', 'f3000000-0000-4000-8000-000000000003', 'stars');

set local role authenticated;
set local request.jwt.claims = '{"sub":"f3000000-0000-4000-8000-000000000001","role":"authenticated"}';
select is((select count(*)::int from public.profiles where id = 'f3000000-0000-4000-8000-000000000002'),
  1, 'Admin lahko bere profil trenerja');
select results_eq($$ with changed as (update public.profiles set full_name = 'Tuje ime'
  where id = 'f3000000-0000-4000-8000-000000000002' returning id) select count(*)::int from changed $$,
  $$ values (0) $$, 'Admin ne more urejati tujega profila');
select results_eq($$ with changed as (update public.profiles set full_name = 'Admin Novo', phone = '123'
  where id = 'f3000000-0000-4000-8000-000000000001' returning id) select count(*)::int from changed $$,
  $$ values (1) $$, 'Admin lahko ureja svoj profil');

set local request.jwt.claims = '{"sub":"f3000000-0000-4000-8000-000000000002","role":"authenticated"}';
select results_eq($$ with changed as (update public.profiles set full_name = 'Tuje ime'
  where id = 'f3000000-0000-4000-8000-000000000001' returning id) select count(*)::int from changed $$,
  $$ values (0) $$, 'Trener ne more urejati tujega profila');
select results_eq($$ with changed as (update public.profiles set full_name = 'Trener Novo', phone = null
  where id = 'f3000000-0000-4000-8000-000000000002' returning id) select count(*)::int from changed $$,
  $$ values (1) $$, 'Trener lahko ureja svoj profil');

set local request.jwt.claims = '{"sub":"f3000000-0000-4000-8000-000000000003","role":"authenticated"}';
select results_eq($$ with changed as (update public.profiles set full_name = 'Tuje ime'
  where id = 'f3000000-0000-4000-8000-000000000002' returning id) select count(*)::int from changed $$,
  $$ values (0) $$, 'Starš ne more urejati tujega profila');
select results_eq($$ with changed as (update public.profiles set full_name = 'Starš Novo'
  where id = 'f3000000-0000-4000-8000-000000000003' returning id) select count(*)::int from changed $$,
  $$ values (1) $$, 'Starš lahko ureja svoj profil');

select * from finish();
rollback;

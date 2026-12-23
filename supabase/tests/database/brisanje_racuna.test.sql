-- Izbris iz Supabase Auth mora odstraniti osebne povezave in ohraniti igralce.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email) values
  ('f9000000-0000-4000-8000-000000000001', 'pro2-stars@klubko.test'),
  ('f9000000-0000-4000-8000-000000000002', 'pro2-admin@klubko.test');
insert into public.clubs (id, name) values ('f9000000-0000-4000-8000-000000000003', 'Testni klub');
insert into public.club_members (club_id, user_id, role) values
  ('f9000000-0000-4000-8000-000000000003', 'f9000000-0000-4000-8000-000000000001', 'stars'),
  ('f9000000-0000-4000-8000-000000000003', 'f9000000-0000-4000-8000-000000000002', 'admin');
insert into public.players (id, club_id, first_name, last_name) values
  ('f9000000-0000-4000-8000-000000000004', 'f9000000-0000-4000-8000-000000000003', 'Eva', 'Novak');
insert into public.player_guardians (player_id, user_id) values
  ('f9000000-0000-4000-8000-000000000004', 'f9000000-0000-4000-8000-000000000001');

select throws_ok(
  $$delete from auth.users where id = 'f9000000-0000-4000-8000-000000000002'$$,
  'P0001', null, 'Zadnji član vodstva ne more izbrisati računa'
);

delete from auth.users where id = 'f9000000-0000-4000-8000-000000000001';
select is_empty($$select id from public.profiles where id = 'f9000000-0000-4000-8000-000000000001'$$,
  'Profil starša je izbrisan');
select is_empty($$select 1 from public.club_members where user_id = 'f9000000-0000-4000-8000-000000000001'$$,
  'Članstva starša so izbrisana');
select is_empty($$select 1 from public.player_guardians where user_id = 'f9000000-0000-4000-8000-000000000001'$$,
  'Povezave starša z otroki so izbrisane');
select isnt_empty($$select id from public.players where id = 'f9000000-0000-4000-8000-000000000004'$$,
  'Igralec ostane v klubu');

select * from finish();
rollback;

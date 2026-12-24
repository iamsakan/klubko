-- Soglasja: čas sprejema pogojev ob registraciji in privolitev staršev pri igralcu.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

insert into auth.users (id, email, raw_user_meta_data) values
  ('fa000000-0000-4000-8000-000000000001', 'pra-trener@klubko.test', '{"full_name": "Tina Trener", "terms_accepted": true}'),
  ('fa000000-0000-4000-8000-000000000002', 'pra-stars@klubko.test', '{"full_name": "Stane Starš", "terms_accepted": false}'),
  ('fa000000-0000-4000-8000-000000000003', 'pra-star@klubko.test', null);

select isnt((select terms_accepted_at from public.profiles where id = 'fa000000-0000-4000-8000-000000000001'),
  null, 'Ob soglasju se zapiše čas');
select is((select full_name || ' ' || email from public.profiles where id = 'fa000000-0000-4000-8000-000000000001'),
  'Tina Trener pra-trener@klubko.test', 'Ime in e-pošta se zapišeta kot prej');
select is((select terms_accepted_at from public.profiles where id = 'fa000000-0000-4000-8000-000000000002'),
  null, 'Brez soglasja čas ostane prazen');
select is((select terms_accepted_at from public.profiles where id = 'fa000000-0000-4000-8000-000000000003'),
  null, 'Račun brez metapodatkov (npr. seed) nastane brez časa');

insert into public.clubs (id, name) values ('fa000000-0000-4000-8000-000000000004', 'Testni klub');
insert into public.club_members (club_id, user_id, role) values
  ('fa000000-0000-4000-8000-000000000004', 'fa000000-0000-4000-8000-000000000001', 'trener'),
  ('fa000000-0000-4000-8000-000000000004', 'fa000000-0000-4000-8000-000000000002', 'stars');
insert into public.teams (id, club_id, name) values
  ('fa000000-0000-4000-8000-000000000005', 'fa000000-0000-4000-8000-000000000004', 'U10');
insert into public.team_coaches (team_id, user_id) values
  ('fa000000-0000-4000-8000-000000000005', 'fa000000-0000-4000-8000-000000000001');
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('fa000000-0000-4000-8000-000000000006', 'fa000000-0000-4000-8000-000000000004', 'fa000000-0000-4000-8000-000000000005', 'Nik', 'Novak');
insert into public.player_guardians (player_id, user_id) values
  ('fa000000-0000-4000-8000-000000000006', 'fa000000-0000-4000-8000-000000000002');

set local role authenticated;
set local request.jwt.claims = '{"sub":"fa000000-0000-4000-8000-000000000001","role":"authenticated"}';
select isnt_empty($$insert into public.players (club_id, team_id, first_name, last_name, guardian_consent_at)
  values ('fa000000-0000-4000-8000-000000000004', 'fa000000-0000-4000-8000-000000000005', 'Eva', 'Kos', now())
  returning guardian_consent_at$$, 'Trener doda igralca s potrjeno privolitvijo');
select isnt_empty($$update public.players set guardian_consent_at = now()
  where id = 'fa000000-0000-4000-8000-000000000006' returning id$$, 'Trener privolitev dopolni pri obstoječem igralcu');

set local request.jwt.claims = '{"sub":"fa000000-0000-4000-8000-000000000002","role":"authenticated"}';
select is_empty($$update public.players set guardian_consent_at = null
  where id = 'fa000000-0000-4000-8000-000000000006' returning id$$, 'Starš zapisa kluba ne more spremeniti');

select * from finish();
rollback;

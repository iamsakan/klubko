begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id,email) values
  ('f3000000-0000-4000-8000-000000000001','pri-trener@klubko.test'), ('f3000000-0000-4000-8000-000000000002','pri-stars@klubko.test');
insert into public.clubs (id,name) values ('f3000000-0000-4000-8000-000000000003','Testni klub');
insert into public.club_members (club_id,user_id,role) values
  ('f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000001','trener'), ('f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000002','stars');
insert into public.teams (id,club_id,name) values
  ('f3000000-0000-4000-8000-000000000004','f3000000-0000-4000-8000-000000000003','U10'), ('f3000000-0000-4000-8000-000000000005','f3000000-0000-4000-8000-000000000003','U12');
insert into public.team_coaches (team_id,user_id) values ('f3000000-0000-4000-8000-000000000004','f3000000-0000-4000-8000-000000000001');
insert into public.players (id,club_id,team_id,first_name,last_name) values
  ('f3000000-0000-4000-8000-000000000006','f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000004','Nik','Novak'),
  ('f3000000-0000-4000-8000-000000000007','f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000004','Luka','Kos'),
  ('f3000000-0000-4000-8000-000000000008','f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000005','Zala','Novak');
insert into public.player_guardians (player_id,user_id) values ('f3000000-0000-4000-8000-000000000006','f3000000-0000-4000-8000-000000000002');
insert into public.events (id,club_id,team_id,title,starts_at) values
  ('f3000000-0000-4000-8000-000000000009','f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000004','Trening U10',now()-interval '1 day'),
  ('f3000000-0000-4000-8000-00000000000a','f3000000-0000-4000-8000-000000000003','f3000000-0000-4000-8000-000000000005','Trening U12',now()-interval '1 day');

set local role authenticated;
set local request.jwt.claims = '{"sub":"f3000000-0000-4000-8000-000000000001","role":"authenticated"}';

select lives_ok($$insert into public.attendance (event_id,player_id,status) values
  ('f3000000-0000-4000-8000-000000000009','f3000000-0000-4000-8000-000000000006','prisoten'),
  ('f3000000-0000-4000-8000-000000000009','f3000000-0000-4000-8000-000000000007','odsoten')$$, 'Trener vpiše prisotnost za svojo ekipo');
select lives_ok($$insert into public.attendance (event_id,player_id,status,note)
  values ('f3000000-0000-4000-8000-000000000009','f3000000-0000-4000-8000-000000000006','zamuda','Avtobus')
  on conflict (event_id,player_id) do update set status=excluded.status,note=excluded.note$$,
  'Trener posodobi obstoječi vpis');
select throws_ok($$insert into public.attendance (event_id,player_id,status)
  values ('f3000000-0000-4000-8000-00000000000a','f3000000-0000-4000-8000-000000000008','prisoten')$$, '42501', null, 'Trener ne sme vpisovati na dogodku tuje ekipe');
select throws_ok($$insert into public.attendance (event_id,player_id,status)
  values ('f3000000-0000-4000-8000-000000000009','f3000000-0000-4000-8000-000000000008','prisoten')$$, '42501', null, 'Igralec mora biti v ekipi dogodka');

set local request.jwt.claims = '{"sub":"f3000000-0000-4000-8000-000000000002","role":"authenticated"}';
select results_eq($$select player_id,status::text,note from public.attendance where event_id='f3000000-0000-4000-8000-000000000009'$$,
  $$values ('f3000000-0000-4000-8000-000000000006'::uuid,'zamuda'::text,'Avtobus'::text)$$,
  'Starš vidi samo popravljeno prisotnost svojega otroka');
select throws_ok($$insert into public.attendance (event_id,player_id,status)
  values ('f3000000-0000-4000-8000-000000000009','f3000000-0000-4000-8000-000000000006','odsoten')$$, '42501', null, 'Starš ne more dodajati vpisov');
select is_empty($$update public.attendance set status='odsoten' where event_id='f3000000-0000-4000-8000-000000000009' returning player_id$$,
  'Starš ne more spreminjati vpisov');
select is_empty($$delete from public.attendance where event_id='f3000000-0000-4000-8000-000000000009' returning player_id$$,
  'Starš ne more brisati vpisov');

select * from finish();
rollback;

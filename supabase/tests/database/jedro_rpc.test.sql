begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into auth.users (id, email) values
  ('f5000000-0000-4000-8000-000000000001', 'kak1rpc-admin@klubko.test'),
  ('f5000000-0000-4000-8000-000000000002', 'kak1rpc-trener@klubko.test'),
  ('f5000000-0000-4000-8000-000000000003', 'kak1rpc-stars@klubko.test'),
  ('f5000000-0000-4000-8000-000000000004', 'kak1rpc-zunanji@klubko.test'),
  ('f5000000-0000-4000-8000-000000000005', 'kak1rpc-novi@klubko.test'),
  ('f5000000-0000-4000-8000-000000000006', 'kak1rpc-ustvarjalec@klubko.test');
insert into public.clubs (id, name) values ('f5000000-0000-4000-8000-0000000000a1', 'KAK RPC klub');
insert into public.club_members (club_id, user_id, role) values
  ('f5000000-0000-4000-8000-0000000000a1', 'f5000000-0000-4000-8000-000000000001', 'admin'),
  ('f5000000-0000-4000-8000-0000000000a1', 'f5000000-0000-4000-8000-000000000002', 'trener'),
  ('f5000000-0000-4000-8000-0000000000a1', 'f5000000-0000-4000-8000-000000000003', 'stars');
insert into public.club_join_codes (code, club_id, role) values
  ('KAK1RPCTRENER', 'f5000000-0000-4000-8000-0000000000a1', 'trener'),
  ('KAK1RPCSTARSI', 'f5000000-0000-4000-8000-0000000000a1', 'stars');
insert into public.teams (id, club_id, name) values
  ('f5000000-0000-4000-8000-0000000000b1', 'f5000000-0000-4000-8000-0000000000a1', 'KAK RPC ekipa');
insert into public.team_coaches (team_id, user_id) values
  ('f5000000-0000-4000-8000-0000000000b1', 'f5000000-0000-4000-8000-000000000002');
insert into public.players (id, club_id, team_id, first_name, last_name) values
  ('f5000000-0000-4000-8000-0000000000c1', 'f5000000-0000-4000-8000-0000000000a1',
   'f5000000-0000-4000-8000-0000000000b1', 'KAK', 'RPC');

set local role authenticated;
set local request.jwt.claims = '{"sub":"f5000000-0000-4000-8000-000000000005","role":"authenticated"}';
select throws_ok(
  $$select public.join_club('NEOBSTOJECAKAK1')$$, 'P0001', 'Koda ni veljavna.',
  'join_club zavrne napačno kodo'
);
select lives_ok(
  $$select public.join_club(' kak1rpcstarsi ')$$,
  'join_club sprejme veljavno kodo tudi z malimi črkami in presledki'
);
select is(
  (select role::text from public.club_members
   where club_id = 'f5000000-0000-4000-8000-0000000000a1'
     and user_id = 'f5000000-0000-4000-8000-000000000005'),
  'stars', 'join_club dodeli vlogo kode'
);
select throws_ok(
  $$select public.join_club('KAK1RPCTRENER')$$, 'P0001', 'V tem klubu ste že član.',
  'join_club zavrne uporabnika, ki je že član'
);

set local request.jwt.claims = '{"sub":"f5000000-0000-4000-8000-000000000002","role":"authenticated"}';
select throws_ok(
  $$select public.regenerate_join_code('f5000000-0000-4000-8000-0000000000a1', 'stars')$$,
  '42501', null, 'Trener ne more zamenjati kode'
);
select throws_ok(
  $$select public.link_guardian('f5000000-0000-4000-8000-0000000000c1', 'kak1rpc-zunanji@klubko.test')$$,
  'P0001', 'Uporabnik s tem e-naslovom ni član kluba. Najprej naj se pridruži s kodo za starše.',
  'link_guardian zavrne uporabnika, ki ni član kluba'
);
select lives_ok(
  $$select public.link_guardian('f5000000-0000-4000-8000-0000000000c1', ' KAK1RPC-STARS@KLUBKO.TEST ')$$,
  'Trener lahko poveže člana kluba z igralcem svoje ekipe'
);
select is(
  (select count(*)::int from public.player_guardians
   where player_id = 'f5000000-0000-4000-8000-0000000000c1'
     and user_id = 'f5000000-0000-4000-8000-000000000003'),
  1, 'link_guardian shrani povezavo'
);

set local request.jwt.claims = '{"sub":"f5000000-0000-4000-8000-000000000003","role":"authenticated"}';
select throws_ok(
  $$select public.link_guardian('f5000000-0000-4000-8000-0000000000c1', 'kak1rpc-stars@klubko.test')$$,
  '42501', null, 'Starš brez pravic ne more povezati skrbnika'
);

set local request.jwt.claims = '{"sub":"f5000000-0000-4000-8000-000000000006","role":"authenticated"}';
select lives_ok(
  $$select public.create_club(' KAK ustvarjeni klub ', ' Ljubljana ')$$,
  'create_club ustvari klub'
);
select is(
  (select count(*)::int from public.clubs
   where name = 'KAK ustvarjeni klub' and city = 'Ljubljana'
     and created_by = 'f5000000-0000-4000-8000-000000000006'),
  1, 'create_club shrani ustvarjalca in urejene podatke'
);
select is(
  (select count(*)::int from public.club_members m
   join public.clubs c on c.id = m.club_id
   where c.name = 'KAK ustvarjeni klub'
     and m.user_id = 'f5000000-0000-4000-8000-000000000006' and m.role = 'admin'),
  1, 'Ustvarjalec kluba postane admin'
);
select results_eq(
  $$select jc.role::text from public.club_join_codes jc
    join public.clubs c on c.id = jc.club_id
    where c.name = 'KAK ustvarjeni klub' order by jc.role::text$$,
  $$values ('stars'::text), ('trener'::text)$$,
  'create_club ustvari kodi za starše in trenerje'
);

set local role anon;
select throws_ok(
  $$select public.join_club('KAK1RPCSTARSI')$$,
  '42501', null, 'Anon ne more klicati join_club'
);
select throws_ok(
  $$select public.create_club('Nedovoljen klub')$$,
  '42501', null, 'Anon ne more klicati create_club'
);
select throws_ok(
  $$select public.link_guardian('f5000000-0000-4000-8000-0000000000c1', 'kak1rpc-stars@klubko.test')$$,
  '42501', null, 'Anon ne more klicati link_guardian'
);
select throws_ok(
  $$select public.regenerate_join_code('f5000000-0000-4000-8000-0000000000a1', 'stars')$$,
  '42501', null, 'Anon ne more klicati regenerate_join_code'
);

select * from finish();
rollback;

-- =====================================================================================
-- Ročna preverba RLS na podatkih iz seed.sql (SAMO LOKALNO).
--
-- Zagon:  npm run db:rls   (psql v Docker kontejnerju lokalne baze)
--         (ali vsebino prilepi v Supabase Studio -> SQL Editor -> Run)
--
-- Kako deluje: za vsakega testnega uporabnika nastavimo "kdo je prijavljen" (JWT claim "sub")
-- in vlogo "authenticated" – natanko to naredi Supabase API, ko pride zahteva iz aplikacije.
-- Nato preštejemo, koliko vrstic uporabnik vidi, in primerjamo s pričakovanim.
-- Na koncu dobiš eno tabelo; vsaka vrstica mora imeti ✅.
--
-- Ko dodaš tabelo ali politiko, sem dodaj še svojo preverbo (kopiraj eno vrstico insert).
-- Skripta samo bere, ničesar ne spreminja.
-- =====================================================================================

set client_min_messages = warning; -- brez obvestil "NOTICE" v izpisu
drop table if exists pg_temp.rls_rezultat;
create temp table rls_rezultat (st int, uporabnik text, preverba text, pricakovano bigint, dejansko bigint);
grant select, insert on rls_rezultat to authenticated, anon;


-- ---------- admin@klubko.test (Ana, admin kluba) ----------
set request.jwt.claims = '{"sub": "a0000000-0000-4000-8000-000000000001", "role": "authenticated"}';
set role authenticated;
insert into rls_rezultat values
  (1, 'admin', 'vidi vse igralce kluba', 15, (select count(*) from public.players)),
  (2, 'admin', 'vidi obe ekipi', 2, (select count(*) from public.teams)),
  (3, 'admin', 'vidi obe kodi za pridružitev', 2, (select count(*) from public.club_join_codes)),
  (4, 'admin', 'vidi vse račune', 3, (select count(*) from public.invoices));
reset role;


-- ---------- trener@klubko.test (Marko, trener U10) ----------
set request.jwt.claims = '{"sub": "a0000000-0000-4000-8000-000000000002", "role": "authenticated"}';
set role authenticated;
insert into rls_rezultat values
  (10, 'trener', 'vidi samo svojo ekipo (U10)', 1, (select count(*) from public.teams)),
  (11, 'trener', 'NE vidi tuje ekipe U12', 0, (select count(*) from public.teams where age_group = 'U12')),
  (12, 'trener', 'vidi samo igralce U10', 8, (select count(*) from public.players)),
  (13, 'trener', 'vidi samo dogodke U10', 4, (select count(*) from public.events)),
  (14, 'trener', 'vidi samo kodo za starše', 1, (select count(*) from public.club_join_codes where role = 'stars')),
  (15, 'trener', 'NE vidi kode za trenerje', 0, (select count(*) from public.club_join_codes where role = 'trener')),
  (16, 'trener', 'NE vidi računov', 0, (select count(*) from public.invoices));
reset role;


-- ---------- stars@klubko.test (Maja, starš Nika in Zale) ----------
set request.jwt.claims = '{"sub": "a0000000-0000-4000-8000-000000000003", "role": "authenticated"}';
set role authenticated;
insert into rls_rezultat values
  (20, 'stars', 'vidi samo svoja otroka', 2, (select count(*) from public.players)),
  (21, 'stars', 'NE vidi tujih igralcev', 0, (select count(*) from public.players where last_name <> 'Novak')),
  (22, 'stars', 'vidi ekipi svojih otrok', 2, (select count(*) from public.teams)),
  (23, 'stars', 'vidi profile: sebe, admina, trenerja', 3, (select count(*) from public.profiles)),
  (24, 'stars', 'NE vidi kod za pridružitev', 0, (select count(*) from public.club_join_codes)),
  (25, 'stars', 'vidi samo račune svojih otrok', 2, (select count(*) from public.invoices)),
  (26, 'stars', 'vidi prisotnost samo svojega otroka', 1, (select count(*) from public.attendance)),
  (27, 'stars', 'vidi svoje obvestilo', 1, (select count(*) from public.notifications));
reset role;


-- ---------- neprijavljen uporabnik (anon) ----------
set request.jwt.claims = '{"role": "anon"}';
set role anon;
insert into rls_rezultat values
  (30, 'anon', 'NE vidi igralcev', 0, (select count(*) from public.players)),
  (31, 'anon', 'NE vidi klubov', 0, (select count(*) from public.clubs));
reset role;


-- ---------- rezultat ----------
select
  uporabnik,
  preverba,
  pricakovano,
  dejansko,
  case when pricakovano = dejansko then '✅' else '❌ NAPAKA' end as ok
from rls_rezultat
order by st;

-- Neprijavljeni uporabniki nimajo neposrednih pravic nad tabelami v javni shemi.
revoke all privileges on all tables in schema public from anon, public;

-- Tabele iz naslednjih migracij naj ne dobijo Supabaseovih privzetih pravic za anon.
alter default privileges in schema public revoke all privileges on tables from anon, public;

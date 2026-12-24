-- =====================================================================================
-- Klubko – SOGLASJA (PRA-1)
-- Kdaj je uporabnik sprejel pogoje in politiko zasebnosti ter kdaj je klub potrdil, da ima
-- privolitev staršev za obdelavo podatkov otroka. Vrstice iz časa pred to migracijo imajo null.
-- =====================================================================================

alter table public.profiles add column terms_accepted_at timestamptz;
comment on column public.profiles.terms_accepted_at is
  'Kdaj je uporabnik ob registraciji sprejel pogoje in politiko zasebnosti; null = ni zabeleženo';

alter table public.players add column guardian_consent_at timestamptz;
comment on column public.players.guardian_consent_at is
  'Kdaj je klub potrdil, da ima privolitev staršev za podatke otroka; null = ni zabeleženo';

-- Enako kot v 20261211090317_jedro.sql, le da zapiše še čas soglasja.
-- Aplikacija pri signUp pošlje { data: { full_name, terms_accepted: true } }. Profil nastane tukaj, ker
-- ob potrjevanju e-pošte uporabnik še nima seje. Čas določi strežnik, ne ura na napravi.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email, terms_accepted_at)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120),
    coalesce(new.email, ''),
    case when new.raw_user_meta_data ->> 'terms_accepted' = 'true' then now() end
  );
  return new;
end $$;

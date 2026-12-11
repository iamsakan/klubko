-- =====================================================================================
-- Klubko – nova koda za pridružitev (admin "zamenja" kodo, stara preneha veljati)
-- =====================================================================================

-- pgcrypto (funkcija gen_random_bytes za kode) je na Supabase (lokalno in v oblaku) že
-- nameščen v shemi "extensions". Vrstica samo zapiše to odvisnost; če razširitev obstaja, ne naredi nič.
create extension if not exists pgcrypto with schema extensions;

-- Admin ustvari novo kodo za vlogo 'trener' ali 'stars'. Stara koda takoj preneha veljati,
-- ker jo prepišemo (vsak klub ima za vsako vlogo natanko eno kodo).
-- Vrne novo kodo, da jo aplikacija takoj prikaže.
create function public.regenerate_join_code(p_club_id uuid, p_role public.club_role) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_code text;
begin
  if not public.is_club_admin(p_club_id) then
    raise exception 'Samo admin kluba lahko ustvari novo kodo.' using errcode = '42501';
  end if;

  -- "set code = default" izračuna privzeto vrednost stolpca (nova naključna koda)
  update public.club_join_codes
  set code = default, created_at = now()
  where club_id = p_club_id and role = p_role
  returning code into v_code;

  if v_code is null then
    raise exception 'Za vlogo % koda ne obstaja.', p_role using errcode = 'P0001';
  end if;

  return v_code;
end $$;

revoke execute on function public.regenerate_join_code from public, anon;
grant execute on function public.regenerate_join_code to authenticated;

-- Kodo zdaj menjamo samo prek RPC zgoraj (ki ustvari naključno kodo).
-- Neposredno urejanje odstranimo, sicer bi admin lahko nastavil slabo kodo, npr. '123'.
drop policy club_join_codes_update on public.club_join_codes;

-- =====================================================================================
-- Klubko – sporočila napak v RPC funkcijah poenotena v vikanje
-- Aplikacija ta besedila pokaže uporabniku neposredno (src/lib/errors.ts), zato morajo biti
-- v istem tonu kot ostala aplikacija ("Niste prijavljeni." namesto "Nisi prijavljen.").
--
-- Spremeni se SAMO besedilo napak; logika je enaka kot v migracijah 20261211090317_jedro.sql
-- in 20261211090903_nova_koda.sql. "create or replace" ohrani pravice (grant/revoke) funkcij.
-- =====================================================================================

create or replace function public.create_club(p_name text, p_city text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_club_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Niste prijavljeni.' using errcode = '42501';
  end if;

  insert into public.clubs (name, city, created_by)
  values (trim(p_name), nullif(trim(coalesce(p_city, '')), ''), auth.uid())
  returning id into v_club_id;

  insert into public.club_members (club_id, user_id, role) values (v_club_id, auth.uid(), 'admin');
  insert into public.club_join_codes (club_id, role) values (v_club_id, 'trener'), (v_club_id, 'stars');

  return v_club_id;
end $$;

create or replace function public.join_club(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_code public.club_join_codes;
begin
  if auth.uid() is null then
    raise exception 'Niste prijavljeni.' using errcode = '42501';
  end if;

  select * into v_code from public.club_join_codes where code = upper(trim(p_code));
  if v_code.code is null then
    raise exception 'Koda ni veljavna.' using errcode = 'P0001';
  end if;

  if public.is_club_member(v_code.club_id) then
    raise exception 'V tem klubu ste že član.' using errcode = 'P0001';
  end if;

  insert into public.club_members (club_id, user_id, role) values (v_code.club_id, auth.uid(), v_code.role);
  return v_code.club_id;
end $$;

create or replace function public.link_guardian(p_player_id uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_club_id uuid;
  v_user_id uuid;
begin
  if not public.can_manage_player(p_player_id) then
    raise exception 'Nimate pravic za urejanje tega igralca.' using errcode = '42501';
  end if;

  select club_id into v_club_id from public.players where id = p_player_id;

  select m.user_id into v_user_id
  from public.club_members m
  join public.profiles pr on pr.id = m.user_id
  where m.club_id = v_club_id and lower(pr.email) = lower(trim(p_email));

  if v_user_id is null then
    raise exception 'Uporabnik s tem e-naslovom ni član kluba. Najprej naj se pridruži s kodo za starše.'
      using errcode = 'P0001';
  end if;

  insert into public.player_guardians (player_id, user_id) values (p_player_id, v_user_id)
  on conflict do nothing;
end $$;

create or replace function public.regenerate_join_code(p_club_id uuid, p_role public.club_role) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_code text;
begin
  if not public.is_club_admin(p_club_id) then
    raise exception 'Novo kodo lahko ustvari samo vodstvo kluba.' using errcode = '42501';
  end if;

  update public.club_join_codes
  set code = default, created_at = now()
  where club_id = p_club_id and role = p_role
  returning code into v_code;

  if v_code is null then
    raise exception 'Za vlogo % koda ne obstaja.', p_role using errcode = 'P0001';
  end if;

  return v_code;
end $$;

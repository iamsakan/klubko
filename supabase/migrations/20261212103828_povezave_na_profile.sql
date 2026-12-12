-- =====================================================================================
-- Klubko – tuji ključi na profiles (za imena trenerjev, staršev in članov)
--
-- Stolpci user_id kažejo na auth.users, ki pa ni dostopna aplikaciji. Ime in e-pošta sta v
-- public.profiles (profiles.id = auth.users.id; vrstico ustvari trigger ob registraciji).
-- Z dodatnim tujim ključem na profiles lahko aplikacija ime dobi v ISTI poizvedbi, npr.:
--   supabase.from('team_coaches').select('user_id, profile:profiles(full_name)')
-- Kaj sme kdo videti, še vedno določa RLS na profiles (nevidni profil vrne null).
-- =====================================================================================

alter table public.club_members
  add constraint club_members_profile_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

alter table public.team_coaches
  add constraint team_coaches_profile_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

alter table public.player_guardians
  add constraint player_guardians_profile_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

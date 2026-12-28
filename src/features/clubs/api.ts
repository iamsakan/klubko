// Klubi: ustvarjanje kluba, pridružitev s kodo in kode za pridružitev.
// Vse tri spremembe gredo prek RPC funkcij v bazi (create_club, join_club, regenerate_join_code),
// ker naredijo več korakov naenkrat in preverijo pravice (glej migracijo 20261211090317_jedro.sql).

import type { ClubRole } from '@/features/auth/api';
import { supabase } from '@/lib/supabase';

// Ustvari klub; prijavljeni uporabnik postane njegov admin. Vrne id novega kluba.
export async function createClub(name: string, city: string) {
  const { data, error } = await supabase.rpc('create_club', { p_name: name, p_city: city });
  if (error) throw error;
  return data;
}

// Pridruži se klubu s kodo; vloga (trener ali starš) je odvisna od kode. Vrne id kluba.
export async function joinClub(code: string) {
  const { data, error } = await supabase.rpc('join_club', { p_code: code });
  if (error) throw error;
  return data;
}

// Kodi kluba za trenerje in starše (vidi ju samo admin – tako določa RLS).
export async function fetchJoinCodes(clubId: string) {
  const { data, error } = await supabase
    .from('club_join_codes')
    .select('code, role')
    .eq('club_id', clubId)
    .order('role'); // po vrstnem redu v enumu club_role: najprej 'trener', nato 'stars'
  if (error) throw error;
  return data;
}

// Ustvari novo kodo za vlogo; stara koda takoj preneha veljati.
export async function regenerateJoinCode(clubId: string, role: ClubRole) {
  const { data, error } = await supabase.rpc('regenerate_join_code', { p_club_id: clubId, p_role: role });
  if (error) throw error;
  return data;
}

// Člani izbranega kluba. Podrobnosti profila omeji RLS glede na članstvo.
export async function fetchClubMembers(clubId: string) {
  const { data, error } = await supabase
    .from('club_members')
    .select('user_id, role, created_at, profile:profiles(full_name, email, phone)')
    .eq('club_id', clubId)
    .order('role')
    .order('created_at');
  if (error) throw error;
  return data;
}
export type ClubMember = Awaited<ReturnType<typeof fetchClubMembers>>[number];

// Spremeni vlogo člana; RLS dovoli samo adminu, sprožilec pa ščiti zadnjega admina.
export async function updateClubMemberRole(clubId: string, userId: string, role: ClubRole) {
  const { data, error } = await supabase
    .from('club_members')
    .update({ role })
    .eq('club_id', clubId)
    .eq('user_id', userId)
    .select('user_id')
    .single();
  if (error) throw error;
  return data.user_id;
}

// Admin odstrani drugega člana; vsak uporabnik lahko odstrani tudi svoje članstvo.
export async function removeClubMember(clubId: string, userId: string) {
  const { data, error } = await supabase
    .from('club_members')
    .delete()
    .eq('club_id', clubId)
    .eq('user_id', userId)
    .select('user_id')
    .single();
  if (error) throw error;
  return data.user_id;
}

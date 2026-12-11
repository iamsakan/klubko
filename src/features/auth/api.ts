// Poizvedbe za prijavljenega uporabnika: profil in članstva v klubih.
// Vzorec: vsaka funkcija naredi eno poizvedbo, ob napaki jo VRŽE (throw), sicer vrne podatke.
// TanStack Query (useQuery) napako ujame in jo pokaže zaslonu (isError).

import type { Database } from '@/lib/database.types';
import { supabase } from '@/lib/supabase';

// 'admin' | 'trener' | 'stars' – tip pride iz generiranih tipov baze
export type ClubRole = Database['public']['Enums']['club_role'];

// Profil prijavljenega uporabnika (ime, e-pošta, telefon).
export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

// Klubi, v katerih je uporabnik član, in njegova vloga v vsakem.
// "club:clubs(...)" = podatki iz povezane tabele clubs (prek tujega ključa club_id), shranjeni pod imenom "club".
export async function fetchMemberships(userId: string) {
  const { data, error } = await supabase
    .from('club_members')
    .select('role, club:clubs(id, name, city)')
    .eq('user_id', userId)
    .order('created_at');
  if (error) throw error;
  return data;
}

export type Membership = Awaited<ReturnType<typeof fetchMemberships>>[number];

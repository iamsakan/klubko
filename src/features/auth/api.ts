// Prijava in podatki prijavljenega uporabnika: profil, članstva v klubih, Supabase Auth.
// Vzorec: vsaka funkcija naredi eno poizvedbo, ob napaki jo VRŽE (throw), sicer vrne podatke.
// TanStack Query (useQuery) napako ujame in jo pokaže zaslonu (isError).

import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

import type { ProfileInput } from './schemas';

// 'admin' | 'trener' | 'stars' – tip in imena vlog so v src/lib/roles.ts
export type { ClubRole } from '@/lib/roles';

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

export type ProfileUpdateInput = Pick<ProfileInput, 'fullName'> & Partial<Pick<ProfileInput, 'phone'>>;

export async function updateProfile(userId: string, input: ProfileUpdateInput) {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName,
      ...(input.phone === undefined ? {} : { phone: input.phone || null }),
    })
    .eq('id', userId)
    .select('id, full_name, email, phone')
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

// -------------------------------------------------------------------------------------
// Prijava, registracija, gesla (Supabase Auth)
// -------------------------------------------------------------------------------------

// Kam naj vodi povezava iz e-pošte (potrditev računa, ponastavitev gesla).
// URL gradimo iz TRENUTNE domene, zato deluje lokalno (localhost), na Vercelu in v aplikaciji:
// - web:     https://<domena>/auth/callback
// - telefon: klubko://auth/callback (shema iz app.json)
// Ta naslov mora biti dovoljen v Supabase: Authentication → URL Configuration → Redirect URLs.
export function authRedirectUrl(next?: 'reset'): string {
  const base =
    Platform.OS === 'web' ? `${window.location.origin}/auth/callback` : Linking.createURL('/auth/callback');
  return next ? `${base}?next=${next}` : base;
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

// Vrne needsConfirmation = true, če mora uporabnik najprej potrditi e-pošto
// (v oblaku privzeto vklopljeno; lokalno izklopljeno, zato je takoj prijavljen).
export async function signUp(input: { email: string; password: string; fullName: string }) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      emailRedirectTo: authRedirectUrl(),
      data: { full_name: input.fullName }, // trigger handle_new_user ga zapiše v profiles
    },
  });
  if (error) throw error;
  return { needsConfirmation: !data.session };
}

export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: authRedirectUrl('reset'),
  });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

// Povezava iz e-pošte vsebuje enkratno kodo (?code=...), ki jo zamenjamo za sejo (PKCE).
export async function exchangeCode(code: string) {
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) throw error;
}

// Napake Supabase Auth → sporočilo za uporabnika.
export function authErrorMessage(error: unknown): string {
  const e = error as { code?: string; status?: number; message?: string } | null;
  switch (e?.code) {
    case 'invalid_credentials':
      return 'Napačna e-pošta ali geslo.';
    case 'email_not_confirmed':
      return 'E-pošta še ni potrjena. Preverite nabiralnik.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Račun s to e-pošto že obstaja. Prijavite se.';
    case 'weak_password':
      return 'Geslo je prešibko.';
    case 'same_password':
      return 'Novo geslo mora biti drugačno od starega.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Preveč poskusov. Poskusite znova čez nekaj minut.';
  }
  if (e?.status === 429) return 'Preveč poskusov. Poskusite znova čez nekaj minut.';
  if (e?.message?.includes('fetch')) return 'Ni povezave s strežnikom.';
  return 'Prišlo je do napake. Poskusite znova.';
}

// Funkcija prepozna uporabnika po seji, zato ID-ja ne pošiljamo.
export async function deleteAccount() {
  const { data, error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error?.context?.status === 409) {
    throw { code: 'last_admin' };
  }
  if (error) throw error;
  if (data?.code !== 'deleted') throw new Error('delete_failed');
}

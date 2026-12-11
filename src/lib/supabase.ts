import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Javni vrednosti iz .env (predpona EXPO_PUBLIC_ pomeni, da se vgradita v aplikacijo).
// Anon ključ NI skrivnost – podatke ščitijo RLS pravila v bazi.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Manjka EXPO_PUBLIC_SUPABASE_URL ali EXPO_PUBLIC_SUPABASE_ANON_KEY. Kopiraj .env.example v .env.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Sejo hranimo v AsyncStorage (na webu je to localStorage), da uporabnik ostane prijavljen.
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Na telefonu osvežujemo žeton samo, ko je aplikacija v ospredju (priporočilo Supabase).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

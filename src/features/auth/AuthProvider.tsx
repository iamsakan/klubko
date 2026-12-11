import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

import { fetchMemberships, fetchProfile, type ClubRole, type Membership } from './api';

// Ključ, pod katerim si zapomnimo izbrani klub (uporabnik je lahko član več klubov).
const SELECTED_CLUB_KEY = 'klubko.izbraniKlub';

interface AuthContextValue {
  session: Session | null; // null = nihče ni prijavljen
  userId: string | null;
  profile: Awaited<ReturnType<typeof fetchProfile>> | null;
  memberships: Membership[]; // vsi klubi uporabnika
  club: Membership['club'] | null; // trenutno izbrani klub (null = uporabnik še ni v nobenem klubu)
  role: ClubRole | null; // vloga v izbranem klubu
  loading: boolean; // true, dokler ne vemo, kdo je prijavljen in v katerih klubih je
  error: unknown; // napaka pri nalaganju profila ali članstev
  selectClub: (clubId: string) => void;
  refresh: () => Promise<void>; // ponovno naloži profil in članstva (npr. po ustvarjanju kluba)
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Ovije celo aplikacijo (v src/app/_layout.tsx). Vsak zaslon nato z useAuth() dobi
// prijavljenega uporabnika, izbrani klub in vlogo.
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);

  useEffect(() => {
    // 1) ob zagonu preberemo shranjeno sejo (uporabnik je morda že prijavljen od prej)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoading(false);
    });
    // 2) nato poslušamo spremembe: prijava, odjava, osvežitev žetona
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    // 3) zapomnjeni izbrani klub
    AsyncStorage.getItem(SELECTED_CLUB_KEY).then(setSelectedClubId);

    return () => listener.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  // Poizvedbi tečeta samo, ko je kdo prijavljen (enabled). userId je v ključu, zato
  // ima vsak uporabnik svoje predpomnjene podatke.
  const profileQuery = useQuery({
    queryKey: ['profile', userId],
    queryFn: () => fetchProfile(userId!),
    enabled: !!userId,
  });
  const membershipsQuery = useQuery({
    queryKey: ['memberships', userId],
    queryFn: () => fetchMemberships(userId!),
    enabled: !!userId,
  });

  const memberships = membershipsQuery.data ?? [];
  // izbrani klub; če ga ni (ali uporabnik ni več član), vzamemo prvega
  const current = memberships.find((m) => m.club.id === selectedClubId) ?? memberships[0] ?? null;

  const value: AuthContextValue = {
    session,
    userId,
    profile: profileQuery.data ?? null,
    memberships,
    club: current?.club ?? null,
    role: current?.role ?? null,
    loading: sessionLoading || (!!userId && (profileQuery.isPending || membershipsQuery.isPending)),
    error: profileQuery.error ?? membershipsQuery.error,
    selectClub: (clubId) => {
      setSelectedClubId(clubId);
      AsyncStorage.setItem(SELECTED_CLUB_KEY, clubId);
    },
    refresh: async () => {
      await Promise.all([profileQuery.refetch(), membershipsQuery.refetch()]);
    },
    signOut: async () => {
      await supabase.auth.signOut();
      // počistimo VSE predpomnjene podatke, da naslednji uporabnik na tej napravi
      // ne vidi podatkov prejšnjega
      queryClient.clear();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Uporaba v zaslonu: const { profile, club, role, signOut } = useAuth();
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth je treba uporabiti znotraj <AuthProvider>.');
  return value;
}

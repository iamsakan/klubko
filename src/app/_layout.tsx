import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider } from '@/features/auth/AuthProvider';
import { stackScreenOptions } from '@/features/shell/stackOptions';
import { queryClient } from '@/lib/queryClient';
import { colors } from '@/ui';

// Korenski layout: ovije vse zaslone aplikacije.
// - QueryClientProvider: omogoča useQuery/useMutation na vseh zaslonih
// - AuthProvider: prijavljeni uporabnik, izbrani klub in vloga (useAuth); potrebuje QueryClient, zato je znotraj
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          {/* javni strani imata glavo s puščico nazaj, ker nista v nobenem zavihku */}
          <Stack.Screen name="zasebnost" options={stackScreenOptions} />
          <Stack.Screen name="pogoji" options={stackScreenOptions} />
        </Stack>
      </AuthProvider>
    </QueryClientProvider>
  );
}

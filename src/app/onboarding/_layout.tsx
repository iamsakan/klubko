import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { stackScreenOptions } from '@/features/shell/stackOptions';

// Uvajanje: /onboarding (izbira), /onboarding/create-club, /onboarding/join.
// Sem pride prijavljen uporabnik, ki še ni v nobenem klubu (ali hoče v še enega).
export default function OnboardingLayout() {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (!session) return <Redirect href="/sign-in" />;

  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

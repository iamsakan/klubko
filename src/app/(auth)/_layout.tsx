import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { colors } from '@/ui';

// Skupina zaslonov za NEprijavljene: /sign-in, /sign-up, /forgot-password.
// (Oklepaji v imenu mape pomenijo, da "(auth)" ni del URL-ja.)
// Ko se uporabnik prijavi, ga ta layout sam preusmeri na začetek – zaslonom tega ni treba delati.
export default function AuthGroupLayout() {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (session) return <Redirect href="/" />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
  );
}

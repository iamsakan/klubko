import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/features/shell/stackOptions';

// Sklad zaslonov v zavihku: seznam brez glave, podrobnosti (naslednji zasloni) z glavo in puščico nazaj.
export default function TabStackLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

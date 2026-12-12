import { Stack } from 'expo-router';

import { stackScreenOptions } from '@/features/shell/stackOptions';

// Če kdo odpre podrobnosti neposredno prek povezave (npr. /admin/teams/<id>), je pod njimi
// vseeno seznam – tako "Nazaj" vedno deluje.
export const unstable_settings = { initialRouteName: 'index' };

// Sklad zaslonov v zavihku: seznam brez glave, podrobnosti (naslednji zasloni) z glavo in puščico nazaj.
export default function TabStackLayout() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

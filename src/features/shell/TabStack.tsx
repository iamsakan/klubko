import { Stack } from 'expo-router';

import { stackScreenOptions } from './stackOptions';

// Sklad zaslonov v zavihku (npr. Ekipe, Koledar): prvi zaslon (index) brez glave,
// naslednji (podrobnosti) z glavo in puščico nazaj.
// Uporaba v src/app/<vloga>/<zavihek>/_layout.tsx (ena vrstica):
//   export { TabStack as default, tabStackSettings as unstable_settings } from '@/features/shell/TabStack';
export function TabStack() {
  return (
    <Stack screenOptions={stackScreenOptions}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

// Če kdo odpre podrobnosti neposredno prek povezave (npr. /admin/teams/<id>), je pod njimi
// vseeno prvi zaslon zavihka – tako "Nazaj" vedno deluje.
export const tabStackSettings = { initialRouteName: 'index' };

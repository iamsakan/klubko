import type { ComponentProps } from 'react';
import type { Stack } from 'expo-router';

import { colors } from '@/ui';

// Nastavitve za sklad zaslonov (Stack) znotraj zavihka ali uvajanja: prvi zaslon brez glave,
// naslednji (npr. podrobnosti igralca) z glavo in puščico nazaj. Glava je temna kot ozadje.
export const stackScreenOptions = {
  headerShown: true,
  headerBackTitle: 'Nazaj',
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '700' },
  contentStyle: { backgroundColor: colors.background },
  title: '',
} satisfies ComponentProps<typeof Stack>['screenOptions'];

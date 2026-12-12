import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

// En skupen QueryClient za celo aplikacijo – hrani predpomnjene rezultate poizvedb.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // podatki so 30 s "sveži"; v tem času jih ob vrnitvi na zaslon ne nalagamo znova
      staleTime: 30_000,
      retry: 1,
    },
  },
});

// Ko se uporabnik vrne v aplikacijo (npr. iz druge aplikacije), TanStack Query na novo naloži
// podatke, ki niso več sveži. Na webu to zazna sam (zavihek brskalnika), na telefonu mu povemo
// prek AppState ('active' = aplikacija je v ospredju).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
}

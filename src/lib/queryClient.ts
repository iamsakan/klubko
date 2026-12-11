import { QueryClient } from '@tanstack/react-query';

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

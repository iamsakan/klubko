import { router } from 'expo-router';

import { EmptyState, Screen } from '@/ui';

// Prikaže se za vsak naslov, ki ga ni (npr. tipkarska napaka v URL-ju ali zaslon,
// ki ga vloga nima – trener nima /trener/teams/new).
export default function NotFound() {
  return (
    <Screen safeTop>
      <EmptyState
        icon="compass-outline"
        title="Strani ni"
        message="Te strani ni ali do nje nimate dostopa."
        actionLabel="Na začetek"
        actionIcon="home-outline"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}

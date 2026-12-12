import { router, useLocalSearchParams } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { errorMessage } from '@/lib/errors';
import { Loading, Screen } from '@/ui';

import { PlayerForm } from '../components';
import { useCreatePlayer, useTeams } from '../hooks';

// Nov igralec v ekipi (zaslon odpremo z ekipe, zato je ta ekipa že izbrana).
export function AddPlayerScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { role } = useAuth();
  const teams = useTeams(); // trener dobi samo svoje ekipe (RLS), zato drugih niti ne more izbrati
  const create = useCreatePlayer();

  return (
    <Screen title="Nov igralec" subtitle="Po shranjevanju lahko igralca povežete s staršem.">
      {teams.isPending ? (
        <Loading rows={3} />
      ) : (
        <PlayerForm
          teamOptions={(teams.data ?? []).map((t) => ({ value: t.id, label: t.name }))}
          defaultTeamId={teamId}
          allowNoTeam={role === 'admin'}
          submitLabel="Dodaj igralca"
          submitting={create.isPending}
          error={create.isError ? errorMessage(create.error) : null}
          onSubmit={(input) =>
            create.mutate(input, {
              // odpremo profil novega igralca, kjer ga lahko povežemo s staršem
              onSuccess: (playerId) => router.replace(`/${role}/teams/player/${playerId}`),
            })
          }
        />
      )}
    </Screen>
  );
}

import { router, useLocalSearchParams } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { errorMessage } from '@/lib/errors';
import { EmptyState, ErrorState, Loading, Screen } from '@/ui';

import { playerName } from '../api';
import { PlayerForm } from '../components';
import { usePlayer, useTeams, useUpdatePlayer } from '../hooks';

// Urejanje igralca (admin in trener igralčeve ekipe). Trener ga lahko premakne samo v svojo ekipo.
export function EditPlayerScreen() {
  const { playerId } = useLocalSearchParams<{ playerId: string }>();
  const { role } = useAuth();
  const player = usePlayer(playerId);
  const teams = useTeams();
  const update = useUpdatePlayer(playerId);

  if (player.isPending || teams.isPending) {
    return (
      <Screen title="Uredi igralca">
        <Loading rows={3} />
      </Screen>
    );
  }
  if (player.isError) {
    return (
      <Screen title="Uredi igralca">
        <ErrorState onRetry={() => player.refetch()} />
      </Screen>
    );
  }
  if (!player.data) {
    return (
      <Screen title="Uredi igralca">
        <EmptyState
          icon="search-outline"
          title="Igralca ni"
          message="Igralec ne obstaja ali do njega nimate dostopa."
        />
      </Screen>
    );
  }

  return (
    <Screen title="Uredi igralca" subtitle={playerName(player.data)}>
      <PlayerForm
        player={player.data}
        teamOptions={(teams.data ?? []).map((t) => ({ value: t.id, label: t.name }))}
        allowNoTeam={role === 'admin'}
        submitLabel="Shrani"
        submitting={update.isPending}
        error={update.isError ? errorMessage(update.error) : null}
        onSubmit={(input) =>
          update.mutate(input, {
            // nazaj na profil igralca (dismissTo: če profila ni pod tem zaslonom, ga odpre namesto obrazca)
            onSuccess: () => router.dismissTo(`/${role}/teams/player/${playerId}`),
          })
        }
      />
    </Screen>
  );
}

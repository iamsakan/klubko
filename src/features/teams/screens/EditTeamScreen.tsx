import { router, useLocalSearchParams } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { errorMessage } from '@/lib/errors';
import { EmptyState, ErrorState, Loading, Screen } from '@/ui';

import { TeamForm } from '../components';
import { useCoachCandidates, useTeam, useUpdateTeam } from '../hooks';

// Urejanje ekipe. Trenerje ekipe izbira samo admin; trener ureja ime, skupino in barvo.
export function EditTeamScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { role } = useAuth();
  const isAdmin = role === 'admin';
  const team = useTeam(teamId);
  const candidates = useCoachCandidates();
  const update = useUpdateTeam(teamId);

  if (team.isPending || (isAdmin && candidates.isPending)) {
    return (
      <Screen title="Uredi ekipo">
        <Loading rows={3} />
      </Screen>
    );
  }
  if (team.isError) {
    return (
      <Screen title="Uredi ekipo">
        <ErrorState onRetry={() => team.refetch()} />
      </Screen>
    );
  }
  if (!team.data) {
    return (
      <Screen title="Uredi ekipo">
        <EmptyState
          icon="search-outline"
          title="Ekipe ni"
          message="Ekipa ne obstaja ali do nje nimate dostopa."
        />
      </Screen>
    );
  }

  const coachOptions = isAdmin
    ? (candidates.data ?? []).map((c) => ({
        value: c.user_id,
        label: c.profile?.full_name || c.profile?.email || 'Neznan',
      }))
    : undefined; // trener: brez izbire trenerjev

  return (
    <Screen title="Uredi ekipo" subtitle={team.data.name}>
      <TeamForm
        team={team.data}
        coachOptions={coachOptions}
        submitLabel="Shrani"
        submitting={update.isPending}
        error={update.isError ? errorMessage(update.error) : null}
        onSubmit={(input) =>
          update.mutate(input, {
            // nazaj na ekipo (dismissTo: če ekipe ni pod tem zaslonom, npr. ob odprtju prek povezave,
            // jo odpre namesto obrazca)
            onSuccess: () => router.dismissTo(`/${role}/teams/${teamId}`),
          })
        }
      />
    </Screen>
  );
}

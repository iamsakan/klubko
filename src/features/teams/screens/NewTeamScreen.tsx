import { router } from 'expo-router';

import { errorMessage } from '@/lib/errors';
import { Screen } from '@/ui';

import { TeamForm } from '../components';
import { useCoachCandidates, useCreateTeam } from '../hooks';

// Nova ekipa (samo admin – zaslon obstaja samo v src/app/admin).
export function NewTeamScreen() {
  const create = useCreateTeam();
  const candidates = useCoachCandidates();
  const coachOptions = (candidates.data ?? []).map((c) => ({
    value: c.user_id,
    label: c.profile?.full_name || c.profile?.email || 'Neznan',
  }));

  return (
    <Screen title="Nova ekipa" subtitle="Ime, barva in trenerji ekipe.">
      <TeamForm
        // key: ko se trenerji naložijo, se obrazec na novo pripravi z njimi
        key={candidates.isPending ? 'nalagam' : 'pripravljen'}
        coachOptions={coachOptions}
        submitLabel="Ustvari ekipo"
        submitting={create.isPending}
        error={create.isError ? errorMessage(create.error) : null}
        onSubmit={(input) =>
          create.mutate(input, {
            // namesto obrazca odpremo novo ekipo (replace: "Nazaj" ne vodi nazaj v obrazec)
            onSuccess: (teamId) => router.replace(`/admin/teams/${teamId}`),
          })
        }
      />
    </Screen>
  );
}

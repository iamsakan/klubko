import { router } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { errorMessage } from '@/lib/errors';
import { EmptyState, ErrorState, Loading, Screen } from '@/ui';

import { EventForm } from '../components';
import { useCreateEvents, useManagedTeams } from '../hooks';

// Nov dogodek (vodstvo za vsako ekipo, trener samo za svoje).
export function NewEventScreen() {
  const { role } = useAuth();
  const base = `/${role}/calendar`;
  const teams = useManagedTeams();
  const create = useCreateEvents();

  return (
    <Screen title="Nov dogodek" subtitle="Trening, tekma ali drug dogodek ekipe.">
      {teams.isPending ? (
        <Loading rows={3} />
      ) : !teams.data ? (
        <ErrorState onRetry={() => teams.refetch()} />
      ) : teams.data.length === 0 ? (
        <EmptyState
          icon="shirt-outline"
          title="Še ni ekip"
          message={
            role === 'admin'
              ? 'Najprej dodajte ekipo, nato ji lahko dodate dogodek.'
              : 'Vodstvo kluba vas mora dodati kot trenerja ekipe.'
          }
        />
      ) : (
        <EventForm
          teamOptions={teams.data.map((team) => ({ value: team.id, label: team.name }))}
          submitLabel="Dodaj dogodek"
          submitting={create.isPending}
          error={create.isError ? errorMessage(create.error) : null}
          onSubmit={(input) =>
            create.mutate(input, {
              // en dogodek odpremo, pri ponavljanju pa pokažemo koledar z vsemi termini
              onSuccess: (ids) =>
                ids.length === 1 ? router.replace(`${base}/${ids[0]}`) : router.dismissTo(base),
            })
          }
        />
      )}
    </Screen>
  );
}

import { router, useLocalSearchParams } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { errorMessage } from '@/lib/errors';
import { EmptyState, ErrorState, Loading, Screen } from '@/ui';

import { EventForm } from '../components';
import { useEvent, useUpdateEvent } from '../hooks';
import { canManageTeam } from '../utils';

export function EditEventScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { role, userId } = useAuth();
  const event = useEvent(eventId);
  const update = useUpdateEvent(eventId);

  return (
    <Screen title="Uredi dogodek" subtitle={event.data?.team.name}>
      {event.isPending ? (
        <Loading rows={3} />
      ) : event.isError ? (
        <ErrorState onRetry={() => event.refetch()} />
      ) : !event.data || !canManageTeam(role, userId, event.data.team) ? (
        <EmptyState
          icon="search-outline"
          title="Dogodka ni"
          message="Dogodek ne obstaja ali do njega nimate dostopa."
        />
      ) : (
        <EventForm
          event={event.data}
          submitLabel="Shrani"
          submitting={update.isPending}
          error={update.isError ? errorMessage(update.error) : null}
          onSubmit={(input) =>
            update.mutate(input, { onSuccess: () => router.dismissTo(`/${role}/calendar/${eventId}`) })
          }
        />
      )}
    </Screen>
  );
}

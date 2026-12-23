import { Stack, useLocalSearchParams } from 'expo-router';

import { useAuth } from '@/features/auth/AuthProvider';
import { formatDateTime, isPast } from '@/lib/dates';
import { isStaff } from '@/lib/roles';
import { EmptyState, ErrorState, Loading, Notice, Screen } from '@/ui';

import { AttendanceForm } from '../components';
import { useEventAttendance, useSaveAttendance } from '../hooks';

export function AttendanceScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { role } = useAuth();
  const query = useEventAttendance(eventId);
  const mutation = useSaveAttendance(eventId);
  const event = query.data;
  return (
    <Screen
      title={event?.title}
      subtitle={event ? `${event.team.name} · ${formatDateTime(event.starts_at)}` : undefined}
      onRefresh={() => query.refetch()}
    >
      <Stack.Screen options={{ title: 'Prisotnost' }} />
      {!isStaff(role) ? (
        <Notice tone="info" text="Prisotnost lahko vpisujeta trener in vodstvo kluba." />
      ) : query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : !event ? (
        <EmptyState
          icon="search-outline"
          title="Dogodka ni"
          message="Dogodek ne obstaja ali do njega nimate dostopa."
        />
      ) : !event.team.players.length ? (
        <EmptyState icon="people-outline" title="Ni igralcev" message="Najprej dodajte igralce v ekipo." />
      ) : (
        <>
          {event.cancelled ? (
            <Notice tone="info" text="Dogodek je odpovedan. Vpis prisotnosti ni mogoč." />
          ) : !isPast(event.starts_at) ? (
            <Notice tone="warning" text="Dogodek se še ni začel. Preverite datum pred vpisom prisotnosti." />
          ) : null}
          <AttendanceForm
            key={event.id}
            event={event}
            error={mutation.error}
            submitting={mutation.isPending}
            onSubmit={(entries, done) => mutation.mutate(entries, { onSuccess: done })}
          />
        </>
      )}
    </Screen>
  );
}

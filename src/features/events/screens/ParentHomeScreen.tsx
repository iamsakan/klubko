import { router } from 'expo-router';
import { Fragment } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { ParentResponses } from '@/features/responses/components';
import { formatDayHeading, isPast } from '@/lib/dates';
import { EmptyState, ErrorState, Loading, Screen, SectionTitle } from '@/ui';

import { EventCard } from '../components';
import { useEvents } from '../hooks';

// Domači zaslon starša: naslednji trije dogodki otrok, na katere lahko takoj odgovori.
export function ParentHomeScreen() {
  const { profile } = useAuth();
  const events = useEvents('upcoming');
  const next = (events.data ?? [])
    .filter((event) => !event.cancelled && !isPast(event.starts_at))
    .slice(0, 3);

  return (
    <Screen
      title={`Pozdravljeni, ${profile?.full_name.split(' ')[0] ?? ''}`}
      subtitle="Naslednji dogodki vaših otrok"
      onRefresh={() => events.refetch()}
    >
      {events.isPending ? (
        <Loading />
      ) : events.isError ? (
        <ErrorState onRetry={() => events.refetch()} />
      ) : next.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="Ni dogodkov"
          message="Ko bo ekipa objavila dogodek, ga boste videli tukaj."
        />
      ) : (
        next.map((event) => (
          <Fragment key={event.id}>
            <SectionTitle title={formatDayHeading(event.starts_at)} />
            <EventCard event={event} onPress={() => router.push(`/stars/calendar/${event.id}`)} />
            <ParentResponses event={event} />
          </Fragment>
        ))
      )}
    </Screen>
  );
}

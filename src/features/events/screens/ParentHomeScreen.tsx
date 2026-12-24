import { router } from 'expo-router';
import { Fragment } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { AttendanceOverview, InvoicesOverview, Section } from '@/features/dashboard/components';
import { useOpenInvoices, useRecentAttendance } from '@/features/dashboard/hooks';
import { ParentResponses } from '@/features/responses/components';
import { useMyChildren } from '@/features/teams/hooks';
import { formatDayHeading, isPast } from '@/lib/dates';
import { EmptyState, ErrorState, Loading, Screen, SectionTitle } from '@/ui';

import { EventCard } from '../components';
import { useEvents } from '../hooks';

// Domači zaslon starša: naslednji trije dogodki otrok, na katere lahko takoj odgovori, nato odprti
// računi in prisotnost otrok.
export function ParentHomeScreen() {
  const { profile } = useAuth();
  const events = useEvents('upcoming');
  const children = useMyChildren();
  const invoices = useOpenInvoices();
  const attendance = useRecentAttendance();
  const next = (events.data ?? [])
    .filter((event) => !event.cancelled && !isPast(event.starts_at))
    .slice(0, 3);

  return (
    <Screen
      title={`Pozdravljeni, ${profile?.full_name.split(' ')[0] ?? ''}`}
      subtitle="Pregled za vaše otroke"
      onRefresh={() => Promise.all([events, children, invoices, attendance].map((query) => query.refetch()))}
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

      <InvoicesOverview query={invoices} />
      <Section query={children}>
        {(list) => (
          <AttendanceOverview
            query={attendance}
            items={list.map((child) => ({
              name: `${child.first_name} ${child.last_name}`,
              filter: { playerId: child.id },
            }))}
            emptyText="Klub vas še ni povezal z otrokom"
          />
        )}
      </Section>
    </Screen>
  );
}

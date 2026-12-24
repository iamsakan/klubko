import { router } from 'expo-router';
import { Fragment } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { formatDayHeading } from '@/lib/dates';
import { Button, EmptyState, ErrorState, Loading, Screen, SectionTitle } from '@/ui';

import { EventCard } from '../components';
import { useEvents } from '../hooks';
import { canManageTeam, groupByDay, splitWeek } from '../utils';

const base = '/trener/calendar';

// Domači zaslon trenerja: kaj ga čaka danes (z vpisom prisotnosti) in v naslednjih 7 dneh.
export function CoachHomeScreen() {
  const { profile, role, userId } = useAuth();
  const events = useEvents('upcoming');
  // samo ekipe, ki jih trenira – ekipo svojega otroka (če je trener tudi starš) najde v koledarju
  const own = (events.data ?? []).filter((event) => canManageTeam(role, userId, event.team));
  const { today, week } = splitWeek(own);

  return (
    <Screen
      title={`Pozdravljeni, ${profile?.full_name.split(' ')[0] ?? ''}`}
      subtitle="Dogodki vaših ekip"
      onRefresh={() => events.refetch()}
    >
      {events.isPending ? (
        <Loading />
      ) : events.isError ? (
        <ErrorState onRetry={() => events.refetch()} />
      ) : today.length + week.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="Ta teden nimate dogodkov"
          message="Dodajte trening, tekmo ali drug dogodek."
          actionLabel="Nov dogodek"
          onAction={() => router.push(`${base}/new`)}
        />
      ) : (
        <>
          {today.length > 0 ? <SectionTitle title="Danes" /> : null}
          {today.map((event) => (
            <Fragment key={event.id}>
              <EventCard event={event} showSummary onPress={() => router.push(`${base}/${event.id}`)} />
              {event.cancelled ? null : (
                <Button
                  label="Prisotnost"
                  icon="checkmark-done-outline"
                  accessibilityLabel={`Prisotnost: ${event.title}, ${event.team.name}`}
                  onPress={() => router.push(`${base}/${event.id}/attendance`)}
                />
              )}
            </Fragment>
          ))}
          {groupByDay(week).map((day) => (
            <Fragment key={day.date}>
              <SectionTitle title={formatDayHeading(day.events[0].starts_at)} />
              {day.events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  showSummary
                  onPress={() => router.push(`${base}/${event.id}`)}
                />
              ))}
            </Fragment>
          ))}
        </>
      )}
    </Screen>
  );
}

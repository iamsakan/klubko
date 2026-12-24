import { router } from 'expo-router';
import { Fragment } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { AttendanceOverview } from '@/features/dashboard/components';
import { useRecentAttendance } from '@/features/dashboard/hooks';
import { formatDayHeading } from '@/lib/dates';
import { Button, EmptyState, ErrorState, Loading, Screen, SectionTitle, StatGrid, StatTile } from '@/ui';

import { EventCard } from '../components';
import { useEvents, useManagedTeams } from '../hooks';
import { canManageTeam, groupByDay, splitWeek } from '../utils';

const base = '/trener/calendar';

// Domači zaslon trenerja: njegove ekipe, kaj ga čaka danes (z vpisom prisotnosti) in v naslednjih
// 7 dneh ter prisotnost po ekipah.
export function CoachHomeScreen() {
  const { profile, role, userId } = useAuth();
  const events = useEvents('upcoming');
  const teams = useManagedTeams();
  const attendance = useRecentAttendance();
  // samo ekipe, ki jih trenira – ekipo svojega otroka (če je trener tudi starš) najde v koledarju
  const own = (events.data ?? []).filter((event) => canManageTeam(role, userId, event.team));
  const { today, week } = splitWeek(own);

  return (
    <Screen
      title={`Pozdravljeni, ${profile?.full_name.split(' ')[0] ?? ''}`}
      subtitle="Pregled vaših ekip"
      onRefresh={() => Promise.all([events.refetch(), teams.refetch(), attendance.refetch()])}
    >
      {teams.isPending ? (
        <Loading rows={1} />
      ) : teams.data ? (
        <StatGrid>
          <StatTile label="Ekipe" value={String(teams.data.length)} />
          <StatTile
            label="Igralci"
            value={String(teams.data.reduce((sum, team) => sum + team.player_count, 0))}
          />
        </StatGrid>
      ) : (
        <ErrorState onRetry={() => teams.refetch()} />
      )}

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

      {teams.data ? (
        <AttendanceOverview
          query={attendance}
          items={teams.data.map((team) => ({ name: team.name, filter: { teamId: team.id } }))}
          emptyText="Vodstvo kluba vas še ni dodalo v ekipo"
        />
      ) : null}
    </Screen>
  );
}

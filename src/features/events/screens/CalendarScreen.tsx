import { router } from 'expo-router';
import { Fragment, useState } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { useTeamOptions } from '@/features/teams/hooks';
import { formatDayHeading } from '@/lib/dates';
import { isStaff } from '@/lib/roles';
import { Button, ChipGroup, colors, EmptyState, ErrorState, Loading, Screen, SectionTitle, Text } from '@/ui';

import { PAST_LIMIT, type EventPeriod } from '../api';
import { EventCard } from '../components';
import { useEvents } from '../hooks';
import { groupByDay } from '../utils';

const PERIODS = [
  { value: 'upcoming', label: 'Prihodnji' },
  { value: 'past', label: 'Pretekli' },
];
const ALL_TEAMS = { value: '', label: 'Vse ekipe' };

// Koledar za vse vloge. Kdo vidi katere dogodke, določi RLS.
export function CalendarScreen() {
  const { role } = useAuth();
  const staff = isStaff(role);
  const base = `/${role}/calendar`;
  const [period, setPeriod] = useState<EventPeriod>('upcoming');
  const [teamId, setTeamId] = useState('');
  const teams = useTeamOptions();
  const events = useEvents(period, teamId || undefined);

  const openNew = () => router.push(`${base}/new`);
  const canAdd = staff && period === 'upcoming';

  return (
    <Screen
      title="Koledar"
      subtitle={staff ? 'Treningi, tekme in drugi dogodki' : 'Dogodki ekip vaših otrok'}
      onRefresh={() => events.refetch()}
      right={staff ? <Button label="Nov dogodek" icon="add" size="sm" onPress={openNew} /> : undefined}
    >
      <ChipGroup
        options={PERIODS}
        selected={[period]}
        onToggle={(value) => setPeriod(value as EventPeriod)}
      />
      {staff && teams.data && teams.data.length > 1 ? (
        <ChipGroup
          label="Ekipa"
          options={[ALL_TEAMS, ...teams.data]}
          selected={[teamId]}
          onToggle={setTeamId}
        />
      ) : null}

      {events.isPending ? (
        <Loading />
      ) : events.isError ? (
        <ErrorState onRetry={() => events.refetch()} />
      ) : events.data.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title={period === 'upcoming' ? 'Ni prihodnjih dogodkov' : 'Ni preteklih dogodkov'}
          message={
            canAdd
              ? 'Dodajte trening, tekmo ali drug dogodek.'
              : staff
                ? undefined
                : 'Ko bo trener dodal dogodek, ga boste videli tukaj.'
          }
          actionLabel={canAdd ? 'Nov dogodek' : undefined}
          onAction={canAdd ? openNew : undefined}
        />
      ) : (
        <>
          {groupByDay(events.data).map((day) => (
            <Fragment key={day.date}>
              <SectionTitle title={formatDayHeading(day.events[0].starts_at)} />
              {day.events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  showChildren={role === 'stars'}
                  onPress={() => router.push(`${base}/${event.id}`)}
                />
              ))}
            </Fragment>
          ))}
          {period === 'past' && events.data.length === PAST_LIMIT ? (
            <Text variant="caption" color={colors.textMuted} align="center">
              Prikazanih je zadnjih {PAST_LIMIT} dogodkov.
            </Text>
          ) : null}
        </>
      )}
    </Screen>
  );
}

import { router } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { EventCard } from '@/features/events/components';
import { useNextEvents } from '@/features/events/hooks';
import { groupByDay } from '@/features/events/utils';
import { useTeams } from '@/features/teams/hooks';
import { formatDayHeading } from '@/lib/dates';
import { Button, colors, EmptyState, Screen, SectionTitle, spacing, StatGrid, StatTile, Text } from '@/ui';

import { AttendanceOverview, EmptyCard, InvoicesOverview, Section } from './components';
import { useOpenInvoices, usePlayerCounts, useRecentAttendance } from './hooks';

// Domači zaslon vodstva: ekipe in igralci, naslednji dogodki, odprti računi in prisotnost.
// Pregled trenerja in starša je v CoachHomeScreen in ParentHomeScreen (modul events).
export function AdminHomeScreen() {
  const { profile, club } = useAuth();
  const teams = useTeams();
  const players = usePlayerCounts();
  const events = useNextEvents();
  const invoices = useOpenInvoices();
  const attendance = useRecentAttendance();
  const queries = [teams, players, events, invoices, attendance];
  const hasTeams = teams.data?.length !== 0; // dokler se ekipe nalagajo, praznega stanja ne kažemo

  return (
    <Screen
      title={`Pozdravljeni, ${profile?.full_name.split(' ')[0] ?? ''}`}
      subtitle={club?.name}
      onRefresh={() => Promise.all(queries.map((query) => query.refetch()))}
    >
      <Section query={teams}>
        {(teamList) => (
          <Section query={players}>
            {(count) => (
              <StatGrid>
                <StatTile label="Ekipe" value={String(teamList.length)} />
                <StatTile label="Igralci" value={String(count.all)} />
                <StatTile label="Igralci brez ekipe" value={String(count.withoutTeam)} />
              </StatGrid>
            )}
          </Section>
        )}
      </Section>
      {!hasTeams ? (
        <EmptyState
          icon="shirt-outline"
          title="Še ni ekip"
          message="Dodajte prvo ekipo, nato vanjo vpišite igralce in dogodke."
          actionLabel="Nova ekipa"
          onAction={() => router.push('/admin/teams/new')}
        />
      ) : null}

      <View style={styles.columns}>
        <View style={styles.column}>
          <SectionTitle
            title="Naslednji dogodki"
            action={
              <Button
                label="Koledar"
                variant="ghost"
                size="sm"
                onPress={() => router.push('/admin/calendar')}
              />
            }
          />
          <Section query={events} rows={3}>
            {(list) =>
              list.length === 0 ? (
                <EmptyCard text="Ni prihodnjih dogodkov" />
              ) : (
                groupByDay(list).map((day) => (
                  <Fragment key={day.date}>
                    <Text variant="label" color={colors.textMuted}>
                      {formatDayHeading(day.events[0].starts_at)}
                    </Text>
                    {day.events.map((event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        onPress={() => router.push(`/admin/calendar/${event.id}`)}
                      />
                    ))}
                  </Fragment>
                ))
              )
            }
          </Section>
        </View>

        <View style={styles.column}>
          <InvoicesOverview query={invoices} />
          <Section query={teams}>
            {(teamList) => (
              <AttendanceOverview
                query={attendance}
                items={teamList.map((team) => ({ name: team.name, filter: { teamId: team.id } }))}
                emptyText="Še ni vpisane prisotnosti"
              />
            )}
          </Section>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // stolpca sta drug ob drugem na širokem zaslonu; na telefonu gre drugi pod prvega
  columns: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl, rowGap: spacing.lg },
  column: { flexGrow: 1, flexShrink: 1, flexBasis: 340, minWidth: 0, gap: spacing.md },
});

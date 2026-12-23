import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { formatDateTime } from '@/lib/dates';
import { responseBadge } from '@/lib/labels';
import { Badge, Card, EmptyState, ErrorState, Loading, Screen, Text, spacing } from '@/ui';

import { ParentResponses } from '../components';
import { useResponseEvents } from '../hooks';
import { roster } from '../roster';

export function ParentHomeScreen() {
  return <ResponseCalendarScreen upcoming />;
}

// TODO (modul Koledar in dogodki): ob vključitvi KOL-1 prenesite značke v kartico dogodka.
export function ResponseCalendarScreen({ upcoming = false }: { upcoming?: boolean }) {
  const { profile, role } = useAuth();
  const query = useResponseEvents(upcoming);
  return (
    <Screen
      title={upcoming ? `Pozdravljeni, ${profile?.full_name.split(' ')[0] ?? ''}` : 'Koledar'}
      subtitle={upcoming ? 'Naslednji dogodki vaših otrok' : undefined}
      onRefresh={() => query.refetch()}
    >
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : !query.data.length ? (
        <EmptyState
          icon="calendar-outline"
          title="Ni dogodkov"
          message="Ko bo ekipa objavila dogodek, ga boste videli tukaj."
        />
      ) : (
        query.data.map((event) => (
          <View key={event.id} style={styles.content}>
            <Card onPress={() => router.push(`/${role}/calendar/${event.id}`)}>
              <View style={styles.content}>
                <Text variant="heading">{event.title}</Text>
                <Text>
                  {event.team.name} · {formatDateTime(event.starts_at)}
                </Text>
                {event.cancelled ? <Badge tone="danger" label="Odpovedano" /> : null}
                {role === 'stars' && !upcoming
                  ? roster(event).map((player) => (
                      <View key={player.id} style={styles.row}>
                        <Text>{player.name}</Text>
                        <Badge {...responseBadge(player.answer?.coming)} />
                      </View>
                    ))
                  : null}
              </View>
            </Card>
            {upcoming && role === 'stars' ? <ParentResponses event={event} /> : null}
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

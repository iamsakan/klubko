import { StyleSheet, View } from 'react-native';

import { CANCELLED_BADGE, EVENT_TYPES, responseBadge } from '@/lib/labels';
import { roster } from '@/features/responses/roster';
import { Badge, Card, colors, Icon, radii, spacing, Text } from '@/ui';

import type { ClubEvent } from '../api';
import { formatTimeRange } from '../utils';

// Kartica dogodka v koledarju. Datuma ne kaže – dan je v naslovu nad karticami.
// showChildren: starš vidi, za katerega otroka je dogodek in ali je zanj že odgovoril.
// showSummary: trener vidi, koliko igralcev pride.
export function EventCard({
  event,
  showChildren = false,
  showSummary = false,
  onPress,
}: {
  event: ClubEvent;
  showChildren?: boolean;
  showSummary?: boolean;
  onPress: () => void;
}) {
  const type = EVENT_TYPES[event.type];
  const time = formatTimeRange(event);
  const players = showChildren || showSummary ? roster(event) : [];
  const count = (coming: boolean | undefined) => players.filter((p) => p.answer?.coming === coming).length;
  const label = [event.title, event.team.name, time, event.cancelled ? CANCELLED_BADGE.label : null]
    .filter(Boolean)
    .join(', ');

  return (
    <Card onPress={onPress} accessibilityLabel={label}>
      <View style={styles.row}>
        <View style={[styles.stripe, { backgroundColor: event.team.color }]} />
        <View style={styles.texts}>
          <View style={styles.title}>
            <Icon name={type.icon} size={18} color={colors.onPrimarySoft} />
            <Text
              variant="heading"
              numberOfLines={2}
              style={[styles.flex, event.cancelled && styles.cancelled]}
            >
              {event.title}
            </Text>
          </View>
          <Text>
            {time} · {event.team.name}
          </Text>
          {event.location ? (
            <Text variant="caption" color={colors.textMuted} numberOfLines={2}>
              {event.location}
            </Text>
          ) : null}
          {event.cancelled ? <Badge {...CANCELLED_BADGE} /> : null}
          {showSummary && !event.cancelled && players.length > 0 ? (
            <Text variant="caption" color={colors.textMuted}>
              pride {count(true)} · ne pride {count(false)} · brez odgovora {count(undefined)}
            </Text>
          ) : null}
          {showChildren
            ? players.map((player) => (
                <View key={player.id} style={styles.child}>
                  <Text variant="bodyStrong">{player.name}</Text>
                  {event.cancelled ? null : <Badge {...responseBadge(player.answer?.coming)} />}
                </View>
              ))
            : null}
        </View>
        <Icon name="chevron-forward" size={18} color={colors.textSubtle} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stripe: { width: 6, alignSelf: 'stretch', minHeight: 40, borderRadius: radii.sm },
  texts: { flex: 1, gap: spacing.xs },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cancelled: { textDecorationLine: 'line-through' },
  child: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
});

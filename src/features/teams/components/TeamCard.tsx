import { StyleSheet, View } from 'react-native';

import { Card, colors, Icon, radii, spacing, Text } from '@/ui';

import type { TeamSummary } from '../api';

// Kartica ekipe v seznamu: barvni trak, ime, starostna skupina in trenerji, število igralcev.
export function TeamCard({ team, onPress }: { team: TeamSummary; onPress: () => void }) {
  const coaches = team.coaches.map((c) => c.profile?.full_name).filter(Boolean);
  const details = [team.age_group, coaches.length ? `Trener: ${coaches.join(', ')}` : 'Brez trenerja']
    .filter(Boolean)
    .join(' · ');

  return (
    <Card onPress={onPress} accessibilityLabel={`${team.name}, igralcev: ${team.player_count}`}>
      <View style={styles.row}>
        <View style={[styles.stripe, { backgroundColor: team.color }]} />
        <View style={styles.texts}>
          <Text variant="heading" numberOfLines={1}>
            {team.name}
          </Text>
          <Text variant="caption" color={colors.textMuted} numberOfLines={2}>
            {details}
          </Text>
        </View>
        <View style={styles.count}>
          <Icon name="people-outline" size={16} color={colors.textMuted} />
          <Text variant="bodyStrong">{team.player_count}</Text>
        </View>
        <Icon name="chevron-forward" size={18} color={colors.textSubtle} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stripe: { width: 6, alignSelf: 'stretch', minHeight: 40, borderRadius: radii.sm },
  texts: { flex: 1, gap: 2 },
  count: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});

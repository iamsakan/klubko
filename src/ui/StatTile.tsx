import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { colors, radii, spacing } from './theme';

// Ploščice s številkami (npr. "Igralci 8", "Prisotnost 75 %"), postavljene v mrežo:
//   <StatGrid>
//     <StatTile label="Igralci" value="8" />
//     <StatTile label="Prisotnost" value="75 %" progress={0.75} />
//   </StatGrid>
// Na telefonu sta v vrsti dve ploščici, na širokem zaslonu več.
export function StatGrid({ children }: { children: ReactNode }) {
  return <View style={styles.grid}>{children}</View>;
}

// progress (0–1) = neobvezna vrstica deleža pod številko
export function StatTile({ label, value, progress }: { label: string; value: string; progress?: number }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant="title">{value}</Text>
      <Text variant="caption" color={colors.textMuted} numberOfLines={2}>
        {label}
      </Text>
      {progress !== undefined ? (
        <View style={styles.track}>
          <View
            style={[styles.fill, { width: `${Math.round(Math.min(Math.max(progress, 0), 1) * 100)}%` }]}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: {
    flexGrow: 1,
    flexBasis: 140, // ožje ploščice gredo v novo vrsto
    gap: spacing.xs,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  track: {
    height: 6,
    marginTop: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radii.pill, backgroundColor: colors.primary },
});

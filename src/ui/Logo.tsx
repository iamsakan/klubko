import { StyleSheet, View } from 'react-native';

import { Icon } from './Icon';
import { Text } from './Text';
import { colors, radii, spacing } from './theme';

// Logotip Klubko: limetin kvadrat z nogometno žogo (rahlo zasukan) + napis.
// Uporablja se na temno zeleni podlagi (prijava, stranski meni), zato je napis bel.
// size = velikost kvadrata (40 na prijavi, 36 v stranskem meniju, 32 v zgornji vrstici na telefonu).
// showName = false: samo znak brez napisa "Klubko" (zgornja vrstica, kjer je ob njem ime kluba).
export function Logo({ size = 40, showName = true }: { size?: number; showName?: boolean }) {
  return (
    <View style={styles.row} accessible accessibilityLabel="Klubko">
      <View style={[styles.mark, { width: size, height: size }]}>
        <Icon name="football" size={Math.round(size * 0.55)} color={colors.onAccent} />
      </View>
      {showName ? (
        <Text variant="title" color={colors.onHero}>
          Klubko
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: {
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },
});

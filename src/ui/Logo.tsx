import { StyleSheet, View } from 'react-native';

import { Icon } from './Icon';
import { Text } from './Text';
import { colors, radii, spacing } from './theme';

// Logotip Klubko: limetin kvadrat z nogometno žogo (rahlo zasukan) + napis.
// Uporablja se na temno zeleni podlagi (prijava, stranski meni), zato je napis bel.
export function Logo() {
  return (
    <View style={styles.row} accessible accessibilityLabel="Klubko">
      <View style={styles.mark}>
        <Icon name="football" size={22} color={colors.onAccent} />
      </View>
      <Text variant="title" color={colors.onHero}>
        Klubko
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },
});

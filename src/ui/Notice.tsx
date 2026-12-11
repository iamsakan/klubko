import { StyleSheet, View } from 'react-native';

import { Icon } from './Icon';
import { Text } from './Text';
import { colors, radii, spacing } from './theme';

// Obvestilo v obrazcu: napaka (npr. "Napačna e-pošta ali geslo.") ali uspeh ("Poslali smo povezavo.").
export function Notice({ tone, text }: { tone: 'danger' | 'success'; text: string }) {
  const danger = tone === 'danger';
  return (
    <View
      style={[styles.box, { backgroundColor: danger ? colors.dangerSoft : colors.successSoft }]}
      // bralnik zaslona sporočilo prebere takoj, ko se pojavi
      accessibilityRole={danger ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Icon
        name={danger ? 'alert-circle' : 'checkmark-circle'}
        size={18}
        color={danger ? colors.onDangerSoft : colors.onSuccessSoft}
      />
      <Text style={styles.text} color={danger ? colors.onDangerSoft : colors.onSuccessSoft}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  text: { flex: 1 },
});

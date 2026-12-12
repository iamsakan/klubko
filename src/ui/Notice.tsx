import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { colors, radii, spacing } from './theme';

type Tone = 'danger' | 'warning' | 'info' | 'success';

const tones: Record<Tone, { bg: string; fg: string; icon: IconName }> = {
  danger: { bg: colors.dangerSoft, fg: colors.onDangerSoft, icon: 'alert-circle' }, // napaka
  warning: { bg: colors.warningSoft, fg: colors.onWarningSoft, icon: 'warning' }, // pozor, nekaj manjka
  info: { bg: colors.infoSoft, fg: colors.onInfoSoft, icon: 'information-circle' }, // pojasnilo
  success: { bg: colors.successSoft, fg: colors.onSuccessSoft, icon: 'checkmark-circle' }, // uspelo
};

// Obvestilo v zaslonu ali obrazcu:
// - danger:  napaka ("Napačna e-pošta ali geslo.")
// - warning: pozor ("Ekipa še nima trenerja.", "Dogodek je v prihodnosti.")
// - info:    pojasnilo ("Podatke ureja trener ekipe.")
// - success: uspeh ("Poslali smo povezavo.")
export function Notice({ tone, text }: { tone: Tone; text: string }) {
  const { bg, fg, icon } = tones[tone];
  return (
    <View
      style={[styles.box, { backgroundColor: bg }]}
      // bralnik zaslona napako prebere takoj, ko se pojavi
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Icon name={icon} size={18} color={fg} />
      <Text style={styles.text} color={fg}>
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

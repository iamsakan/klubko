import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { colors, radii, spacing } from './theme';

// Barvni pomen značke: neutral = siva, success = zelena, warning = rumena, danger = rdeča, info = modra
export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const toneColors: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.neutralSoft, fg: colors.onNeutralSoft },
  success: { bg: colors.successSoft, fg: colors.onSuccessSoft },
  warning: { bg: colors.warningSoft, fg: colors.onWarningSoft },
  danger: { bg: colors.dangerSoft, fg: colors.onDangerSoft },
  info: { bg: colors.infoSoft, fg: colors.onInfoSoft },
};

// Majhna oznaka v obliki tabletke, npr. številka dresa "#7" ali stanje računa "Plačan".
export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const { bg, fg } = toneColors[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text variant="caption" color={fg} style={styles.text} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  text: { fontWeight: '700' },
});

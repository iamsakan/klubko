import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { colors, MIN_TOUCH, radii, spacing } from './theme';

export interface ListItemProps {
  title: string;
  subtitle?: string;
  icon?: IconName; // ikona v zelenem kvadratku na levi
  leading?: ReactNode; // namesto ikone poljuben element na levi (npr. številka dresa)
  detail?: ReactNode; // vsebina na desni ZNOTRAJ vrstice, ki ni dejanje (npr. značka "#7")
  onPress?: () => void; // klikljiva vrstica dobi puščico › na desni
  // Dejanja na desni (npr. IconButton za brisanje). So POLEG klikljive vrstice, nikoli v njej.
  trailing?: ReactNode;
}

// Vrstica seznama. Več vrstic damo v <Card padded={false}> in mednje <Divider />.
export function ListItem({ title, subtitle, icon, leading, detail, onPress, trailing }: ListItemProps) {
  const content = (
    <>
      {leading ??
        (icon ? (
          <View style={styles.iconWrap}>
            <Icon name={icon} size={18} color={colors.onPrimarySoft} />
          </View>
        ) : null)}
      <View style={styles.texts}>
        <Text variant="bodyStrong" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color={colors.textMuted} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {detail ? <View style={styles.detail}>{detail}</View> : null}
      {onPress ? <Icon name="chevron-forward" size={18} color={colors.textSubtle} /> : null}
    </>
  );

  const main = onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? colors.surfaceAlt : 'transparent' }]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );

  if (!trailing) return main;
  return (
    <View style={styles.outer}>
      {main}
      <View style={styles.trailing}>{trailing}</View>
    </View>
  );
}

// Tanka črta med vrsticami seznama.
export function Divider() {
  return <View style={styles.divider} />;
}

// Naslov skupine nad seznamom (male tiskane črke), npr. "IGRALCI".
export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="overline" color={colors.textSubtle} accessibilityRole="header">
        {title}
      </Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: MIN_TOUCH + 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  detail: { justifyContent: 'center' },
  outer: { flexDirection: 'row', alignItems: 'center' },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingRight: spacing.md },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 64 },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    minHeight: 28,
  },
});

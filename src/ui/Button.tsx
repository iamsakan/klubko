import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { colors, MIN_TOUCH, radii, spacing } from './theme';

// primary = glavno dejanje (zelen), secondary = drugotno (temen z obrobo),
// ghost = kot povezava (brez ozadja), danger = nevarno dejanje (rdeč, npr. brisanje)
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const variantColors: Record<Variant, { bg: string; bgPressed: string; fg: string; border: string }> = {
  primary: {
    bg: colors.primary,
    bgPressed: colors.primaryPressed,
    fg: colors.onPrimary,
    border: colors.primary,
  },
  secondary: {
    bg: colors.surface,
    bgPressed: colors.surfaceAlt,
    fg: colors.text,
    border: colors.borderStrong,
  },
  ghost: { bg: 'transparent', bgPressed: colors.surfaceAlt, fg: colors.primary, border: 'transparent' },
  danger: { bg: colors.danger, bgPressed: colors.danger, fg: colors.onDanger, border: colors.danger },
};

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: 'lg' | 'md' | 'sm'; // lg = glavni gumb obrazca (prijava), sm = manjši gumb, npr. v glavi zaslona
  icon?: IconName;
  loading?: boolean; // med shranjevanjem: vrtavka namesto ikone, gumb onemogočen
  disabled?: boolean;
  // kaj prebere bralnik zaslona, če napis sam ni dovolj jasen (npr. "Kopiraj kodo za starše")
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const c = variantColors[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: size === 'lg' ? 54 : size === 'sm' ? MIN_TOUCH : 48,
          paddingHorizontal: size === 'sm' ? spacing.md : spacing.xl,
          backgroundColor: pressed ? c.bgPressed : c.bg,
          borderColor: c.border,
          opacity: isDisabled ? 0.55 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={c.fg} size="small" />
        ) : icon ? (
          <Icon name={icon} size={size === 'sm' ? 16 : 18} color={c.fg} />
        ) : null}
        <Text variant={size === 'sm' ? 'label' : 'bodyStrong'} color={c.fg} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

// Okrogel gumb samo z ikono (npr. koš za brisanje ob vrstici seznama).
// accessibilityLabel je OBVEZEN, ker ikona sama ne pove, kaj gumb naredi.
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color = colors.text,
}: {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: pressed ? colors.surfaceAlt : 'transparent' },
      ]}
    >
      <Icon name={icon} size={22} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconButton: {
    minWidth: MIN_TOUCH,
    minHeight: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
  },
});

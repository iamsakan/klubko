import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from './theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void; // če je podan, je kartica klikljiva (npr. odpre podrobnosti)
  accessibilityLabel?: string; // kaj bralnik zaslona prebere za klikljivo kartico
  // Gumbi ob kartici (npr. "Uredi", "Izbriši"). Izrišejo se POLEG klikljivega dela, nikoli v njem:
  // gumb znotraj gumba je na webu neveljaven HTML in ga bralnik zaslona ne doseže.
  actions?: ReactNode;
  padded?: boolean; // false = brez notranjega roba (npr. ko so v kartici vrstice ListItem)
  hero?: boolean; // temno zelena kartica za glavo zaslona (ekipa, igralec); besedilo v njej: colors.onHero
  style?: StyleProp<ViewStyle>;
}

// Temna kartica z zaobljenimi robovi in tanko obrobo.
export function Card({
  children,
  onPress,
  accessibilityLabel,
  actions,
  padded = true,
  hero = false,
  style,
}: CardProps) {
  const padding = padded ? spacing.lg : 0;

  const content = onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.flex, { padding, opacity: pressed ? 0.85 : 1 }]}
    >
      {children}
    </Pressable>
  ) : (
    <View style={[styles.flex, { padding }]}>{children}</View>
  );

  return (
    <View style={[styles.card, hero ? styles.hero : null, actions ? styles.row : null, style]}>
      {content}
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border, // v temni temi kartico loči obroba (senca na temnem ozadju ni vidna)
    overflow: 'hidden',
  },
  hero: { backgroundColor: colors.hero, borderColor: colors.hero },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flexGrow: 1, flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingRight: spacing.md },
});

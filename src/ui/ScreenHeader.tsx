import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Text } from './Text';
import { colors, spacing, WIDE_BREAKPOINT } from './theme';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode; // npr. <Button size="sm" label="Nova ekipa" />
}

// Velik naslov na vrhu zaslona (na širokem zaslonu še večji).
export function ScreenHeader({ title, subtitle, right }: ScreenHeaderProps) {
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  return (
    <View style={styles.header}>
      <View style={styles.texts}>
        <Text variant={wide ? 'display' : 'title'}>{title}</Text>
        {subtitle ? <Text color={colors.textMuted}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.xs },
  texts: { flex: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});

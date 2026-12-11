import { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from './theme';

// Stanje nalaganja: sive "vrstice", ki utripajo, dokler ne pridejo podatki
// (namesto vrtavke – uporabnik takoj vidi, kakšne oblike bo vsebina).
export function Loading({ rows = 4 }: { rows?: number }) {
  // vrednost prosojnosti, ki jo animacija spreminja med 0.5 in 1 (ustvarimo jo samo enkrat)
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    pulse.start();
    return () => pulse.stop(); // ustavi animacijo, ko zaslon zapustimo
  }, [opacity]);

  return (
    <View style={styles.list} accessible accessibilityLabel="Nalaganje" accessibilityRole="progressbar">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={styles.row}>
          <Animated.View style={[styles.circle, { opacity }]} />
          <View style={styles.texts}>
            <Animated.View style={[styles.line, { width: '60%', height: 14, opacity }]} />
            <Animated.View style={[styles.line, { width: '35%', height: 12, opacity }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  circle: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.skeleton },
  texts: { flex: 1, gap: spacing.sm },
  line: { borderRadius: radii.sm, backgroundColor: colors.skeleton },
});

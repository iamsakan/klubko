import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, spacing } from '@/ui';

// Povezavi na javni strani; na prijavi, registraciji in uvodnem zaslonu (sicer so v "Več").
export function LegalLinks() {
  return (
    <View style={styles.links}>
      <Button label="Pogoji uporabe" variant="ghost" size="sm" onPress={() => router.push('/pogoji')} />
      <Button
        label="Politika zasebnosti"
        variant="ghost"
        size="sm"
        onPress={() => router.push('/zasebnost')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
});

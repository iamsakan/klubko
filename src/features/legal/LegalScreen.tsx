import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { formatDate } from '@/lib/dates';
import { Button, colors, Screen, spacing, Text } from '@/ui';

import { LEGAL_DATE, type LegalDocument } from './content';

// Javna stran z besedilom (politika zasebnosti, pogoji uporabe). Odpre jo lahko tudi neprijavljen
// uporabnik, zato tu ne uporabljamo podatkov o prijavi.
export function LegalScreen({ document }: { document: LegalDocument }) {
  return (
    <Screen title={document.title} subtitle={`Velja od ${formatDate(LEGAL_DATE)}`}>
      {document.sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text variant="heading">{section.title}</Text>
          {section.text?.map((paragraph) => (
            <Text key={paragraph} color={colors.textMuted}>
              {paragraph}
            </Text>
          ))}
          {section.items?.map((item) => (
            <View key={item} style={styles.item}>
              <Text color={colors.primary}>•</Text>
              <Text color={colors.textMuted} style={styles.flex}>
                {item}
              </Text>
            </View>
          ))}
        </View>
      ))}
      {/* ob neposredni povezavi ni zaslona, na katerega bi se vrnili, zato odpremo začetek */}
      <Button
        label="Nazaj"
        variant="secondary"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: spacing.sm },
  item: { flexDirection: 'row', gap: spacing.sm },
});

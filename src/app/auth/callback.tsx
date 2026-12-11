import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { exchangeCode } from '@/features/auth/api';
import { Button, colors, spacing, Text } from '@/ui';

// Sem pripelje povezava iz e-pošte (potrditev računa ali ponastavitev gesla):
//   /auth/callback?code=...            → potrditev računa
//   /auth/callback?code=...&next=reset → ponastavitev gesla
// Enkratno kodo zamenjamo za sejo in uporabnika pošljemo naprej.
export default function AuthCallbackScreen() {
  const { code, next } = useLocalSearchParams<{ code?: string; next?: string }>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!code) return;
    exchangeCode(code)
      .then(() => router.replace(next === 'reset' ? '/reset-password' : '/'))
      .catch(() => setFailed(true));
  }, [code, next]);

  return (
    <View style={styles.root}>
      {failed || !code ? (
        <>
          <Text variant="heading" align="center">
            Povezava je neveljavna ali je potekla. Zahtevajte novo.
          </Text>
          <Button label="Nazaj na prijavo" onPress={() => router.replace('/sign-in')} />
        </>
      ) : (
        <>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text color={colors.textMuted}>Prijavljamo vas …</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },
});

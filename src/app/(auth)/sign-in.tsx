import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { authErrorMessage, signIn } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { signInSchema } from '@/features/auth/schemas';
import { LegalLinks } from '@/features/legal/LegalLinks';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, colors, Notice, spacing, Text, TextField } from '@/ui';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<typeof signInSchema>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    // 1) preverimo vnos (Zod); napake se pokažejo pod polji
    const result = validate(signInSchema, { email, password });
    setErrors(result.errors ?? {});
    if (!result.data) return;

    // 2) prijava; ob uspehu nas (auth)/_layout sam preusmeri v aplikacijo
    setLoading(true);
    setFormError(null);
    try {
      await signIn(result.data.email, result.data.password);
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Prijava" subtitle="Dobrodošli nazaj!">
      <TextField
        label="E-pošta"
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        label="Geslo"
        icon="lock-closed-outline"
        password
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoComplete="current-password"
        onSubmitEditing={handleSubmit}
      />
      {formError ? <Notice tone="danger" text={formError} /> : null}
      <Button label="Prijava" size="lg" loading={loading} onPress={handleSubmit} />
      <Button label="Pozabljeno geslo?" variant="ghost" onPress={() => router.push('/forgot-password')} />

      <View style={styles.footer}>
        <Text color={colors.textMuted}>Še nimate računa?</Text>
        <Button label="Ustvari račun" variant="secondary" onPress={() => router.push('/sign-up')} />
        <Text variant="caption" color={colors.textSubtle} align="center">
          Imate kodo kluba? Najprej se prijavite ali ustvarite račun.
        </Text>
        <LegalLinks />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm, marginTop: spacing.md },
});

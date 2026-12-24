import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { authErrorMessage, signUp } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { signUpSchema } from '@/features/auth/schemas';
import { LegalLinks } from '@/features/legal/LegalLinks';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, CheckboxField, colors, Notice, spacing, Text, TextField } from '@/ui';

export default function SignUpScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors<typeof signUpSchema>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // e-pošta, na katero smo poslali povezavo za potrditev (če jo Supabase zahteva)
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit() {
    const result = validate(signUpSchema, { fullName, email, password, confirmPassword, termsAccepted });
    setErrors(result.errors ?? {});
    if (!result.data) return;

    setLoading(true);
    setFormError(null);
    try {
      const { needsConfirmation } = await signUp(result.data);
      // brez potrditve je uporabnik že prijavljen in ga (auth)/_layout preusmeri naprej
      if (needsConfirmation) setSentTo(result.data.email);
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <AuthLayout title="Preverite e-pošto">
        <Notice
          tone="success"
          text={`Na ${sentTo} smo poslali povezavo za potrditev računa. Po potrditvi se lahko prijavite.`}
        />
        <Button label="Nazaj na prijavo" variant="secondary" onPress={() => router.replace('/sign-in')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Nov račun" subtitle="Za vodstvo kluba, trenerje in starše.">
      <TextField
        label="Ime in priimek"
        icon="person-outline"
        value={fullName}
        onChangeText={setFullName}
        error={errors.fullName}
        autoComplete="name"
      />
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
        hint="Vsaj 8 znakov, črke in številke"
        autoComplete="new-password"
      />
      <TextField
        label="Ponovite geslo"
        icon="lock-closed-outline"
        password
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        error={errors.confirmPassword}
        autoComplete="new-password"
        onSubmitEditing={handleSubmit}
      />
      <View style={styles.terms}>
        <CheckboxField
          label="Strinjam se s pogoji in politiko zasebnosti"
          checked={termsAccepted}
          onChange={setTermsAccepted}
          error={errors.termsAccepted}
        />
        <LegalLinks />
      </View>
      {formError ? <Notice tone="danger" text={formError} /> : null}
      <Button label="Ustvari račun" size="lg" loading={loading} onPress={handleSubmit} />

      <View style={styles.footer}>
        <Text color={colors.textMuted}>Že imate račun?</Text>
        <Button label="Prijava" variant="secondary" onPress={() => router.replace('/sign-in')} />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  terms: { gap: spacing.xs },
  footer: { gap: spacing.sm, marginTop: spacing.md },
});

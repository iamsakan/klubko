import { router } from 'expo-router';
import { useState } from 'react';

import { authErrorMessage, sendPasswordReset } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { forgotPasswordSchema } from '@/features/auth/schemas';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, Notice, TextField } from '@/ui';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FieldErrors<typeof forgotPasswordSchema>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit() {
    const result = validate(forgotPasswordSchema, { email });
    setErrors(result.errors ?? {});
    if (!result.data) return;

    setLoading(true);
    setFormError(null);
    try {
      await sendPasswordReset(result.data.email);
      setSentTo(result.data.email);
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Ponastavitev gesla"
      subtitle="Vpišite e-pošto in poslali vam bomo povezavo za novo geslo."
    >
      {sentTo ? (
        // Vedno enako sporočilo (tudi če račun ne obstaja), da ne izdamo, kdo ima račun.
        <Notice
          tone="success"
          text={`Če račun obstaja, smo na ${sentTo} poslali povezavo za ponastavitev gesla.`}
        />
      ) : (
        <>
          <TextField
            label="E-pošta"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            onSubmitEditing={handleSubmit}
          />
          {formError ? <Notice tone="danger" text={formError} /> : null}
          <Button label="Pošlji povezavo" size="lg" loading={loading} onPress={handleSubmit} />
        </>
      )}
      <Button label="Nazaj na prijavo" variant="ghost" onPress={() => router.replace('/sign-in')} />
    </AuthLayout>
  );
}

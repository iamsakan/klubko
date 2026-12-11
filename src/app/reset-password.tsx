import { router } from 'expo-router';
import { useState } from 'react';

import { authErrorMessage, updatePassword } from '@/features/auth/api';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { useAuth } from '@/features/auth/AuthProvider';
import { newPasswordSchema } from '@/features/auth/schemas';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, Notice, TextField } from '@/ui';

// Nastavitev novega gesla. Sem pride uporabnik iz povezave "pozabljeno geslo"
// (/auth/callback ga je že prijavil z enkratno kodo).
export default function ResetPasswordScreen() {
  const { session, loading: authLoading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<typeof newPasswordSchema>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit() {
    const result = validate(newPasswordSchema, { password, confirmPassword });
    setErrors(result.errors ?? {});
    if (!result.data) return;

    setLoading(true);
    setFormError(null);
    try {
      await updatePassword(result.data.password);
      setDone(true);
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  if (authLoading) return null;

  // brez seje (npr. stran odprta neposredno) gesla ni mogoče spremeniti
  if (!session) {
    return (
      <AuthLayout title="Novo geslo">
        <Notice tone="danger" text="Povezava je neveljavna ali je potekla. Zahtevajte novo." />
        <Button
          label="Pozabljeno geslo"
          variant="secondary"
          onPress={() => router.replace('/forgot-password')}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Novo geslo" subtitle="Izberite novo geslo za svoj račun.">
      {done ? (
        <>
          <Notice tone="success" text="Geslo je posodobljeno." />
          <Button label="Naprej" size="lg" onPress={() => router.replace('/')} />
        </>
      ) : (
        <>
          <TextField
            label="Novo geslo"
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
          {formError ? <Notice tone="danger" text={formError} /> : null}
          <Button label="Shrani geslo" size="lg" loading={loading} onPress={handleSubmit} />
        </>
      )}
    </AuthLayout>
  );
}

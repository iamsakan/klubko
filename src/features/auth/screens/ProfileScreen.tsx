import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import {
  authErrorMessage,
  updatePassword,
  updateProfile,
  type ProfileUpdateInput,
} from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  newPasswordSchema,
  PASSWORD_MAX_LENGTH,
  PROFILE_NAME_MAX_LENGTH,
  PROFILE_PHONE_MAX_LENGTH,
  profileSchema,
} from '@/features/auth/schemas';
import { errorMessage } from '@/lib/errors';
import { formatPhoneInput } from '@/lib/phone';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, ErrorState, Loading, Notice, Screen, SectionTitle, TextField } from '@/ui';

export function ProfileScreen() {
  const { profile, userId, loading, refresh } = useAuth();

  if (loading) {
    return (
      <Screen title="Moj profil">
        <Loading rows={4} />
      </Screen>
    );
  }
  if (!profile || !userId) {
    return (
      <Screen title="Moj profil">
        <ErrorState onRetry={refresh} />
      </Screen>
    );
  }
  return (
    <ProfileForm key={userId} userId={userId} initialName={profile.full_name} initialPhone={profile.phone} />
  );
}

function ProfileForm({
  userId,
  initialName,
  initialPhone,
}: {
  userId: string;
  initialName: string;
  initialPhone: string | null;
}) {
  const { refresh } = useAuth();
  const queryClient = useQueryClient();
  const [values, setValues] = useState({ fullName: initialName, phone: initialPhone ?? '' });
  const [profileErrors, setProfileErrors] = useState<FieldErrors<typeof profileSchema>>({});
  const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState<FieldErrors<typeof newPasswordSchema>>({});
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [refreshWarning, setRefreshWarning] = useState(false);

  const saveProfile = useMutation({
    mutationFn: (input: ProfileUpdateInput) => updateProfile(userId, input),
    onSuccess: async (profile) => {
      queryClient.setQueryData(['profile', userId], profile);
      try {
        await Promise.all([
          refresh(),
          queryClient.invalidateQueries({ queryKey: ['teams'] }, { throwOnError: true }),
          queryClient.invalidateQueries({ queryKey: ['players'] }, { throwOnError: true }),
          queryClient.invalidateQueries({ queryKey: ['clubMembers'] }, { throwOnError: true }),
        ]);
        if (
          queryClient.getQueryState(['profile', userId])?.error ||
          queryClient.getQueryState(['memberships', userId])?.error
        ) {
          setRefreshWarning(true);
        }
      } catch {
        setRefreshWarning(true);
      }
    },
  });
  const submitProfile = () => {
    if (values.phone === (initialPhone ?? '')) {
      const result = validate(profileSchema.pick({ fullName: true }), { fullName: values.fullName });
      setProfileErrors(result.errors ?? {});
      if (result.data) {
        setRefreshWarning(false);
        saveProfile.mutate(result.data);
      }
      return;
    }
    const result = validate(profileSchema, values);
    setProfileErrors(result.errors ?? {});
    if (result.data) {
      setRefreshWarning(false);
      saveProfile.mutate(result.data);
    }
  };
  const submitPassword = async () => {
    if (passwordPending) return;
    const result = validate(newPasswordSchema, passwords);
    setPasswordErrors(result.errors ?? {});
    if (!result.data) return;
    setPasswordPending(true);
    setPasswordError(null);
    setPasswordSaved(false);
    try {
      await updatePassword(result.data.password);
      setPasswords({ password: '', confirmPassword: '' });
      setPasswordSaved(true);
    } catch (error) {
      setPasswordError(authErrorMessage(error));
    } finally {
      setPasswordPending(false);
    }
  };

  return (
    <Screen title="Moj profil">
      <TextField
        label="Ime in priimek"
        value={values.fullName}
        onChangeText={(fullName) => {
          setValues({ ...values, fullName });
          saveProfile.reset();
        }}
        error={profileErrors.fullName}
        autoComplete="name"
        maxLength={PROFILE_NAME_MAX_LENGTH}
        editable={!saveProfile.isPending}
      />
      <TextField
        label="Telefon (neobvezno)"
        value={values.phone}
        onChangeText={(phone) => {
          const formatted = formatPhoneInput(phone, values.phone);
          setValues({ ...values, phone: formatted.length <= PROFILE_PHONE_MAX_LENGTH ? formatted : phone });
          saveProfile.reset();
        }}
        error={profileErrors.phone}
        hint="Za tuje številke vnesite mednarodno predpono, npr. +43."
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={PROFILE_PHONE_MAX_LENGTH}
        editable={!saveProfile.isPending}
      />
      {saveProfile.isError ? <Notice tone="danger" text={errorMessage(saveProfile.error)} /> : null}
      {saveProfile.isSuccess ? (
        refreshWarning ? (
          <Notice
            tone="warning"
            text="Profil je shranjen, vendar nekaterih podatkov ni bilo mogoče osvežiti."
          />
        ) : (
          <Notice tone="success" text="Profil je shranjen." />
        )
      ) : null}
      <Button label="Shrani profil" loading={saveProfile.isPending} onPress={submitProfile} />

      <SectionTitle title="Spremeni geslo" />
      <TextField
        label="Novo geslo"
        password
        value={passwords.password}
        onChangeText={(password) => {
          setPasswords({ ...passwords, password });
          setPasswordError(null);
          setPasswordSaved(false);
        }}
        error={passwordErrors.password}
        hint="Vsaj 8 znakov, črke in številke; geslo mora biti drugačno od starega."
        autoComplete="new-password"
        maxLength={PASSWORD_MAX_LENGTH}
        editable={!passwordPending}
      />
      <TextField
        label="Ponovite geslo"
        password
        value={passwords.confirmPassword}
        onChangeText={(confirmPassword) => {
          setPasswords({ ...passwords, confirmPassword });
          setPasswordError(null);
          setPasswordSaved(false);
        }}
        error={passwordErrors.confirmPassword}
        autoComplete="new-password"
        maxLength={PASSWORD_MAX_LENGTH}
        editable={!passwordPending}
        onSubmitEditing={() => void submitPassword()}
      />
      {passwordError ? <Notice tone="danger" text={passwordError} /> : null}
      {passwordSaved ? <Notice tone="success" text="Geslo je posodobljeno." /> : null}
      <Button label="Shrani geslo" loading={passwordPending} onPress={() => void submitPassword()} />
    </Screen>
  );
}

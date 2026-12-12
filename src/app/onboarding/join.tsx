import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { joinClub } from '@/features/clubs/api';
import { joinClubSchema } from '@/features/clubs/schemas';
import { errorMessage } from '@/lib/errors';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, colors, Notice, Screen, Text, TextField } from '@/ui';

export default function JoinClubScreen() {
  const { refresh, selectClub } = useAuth();
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<FieldErrors<typeof joinClubSchema>>({});

  const mutation = useMutation({
    mutationFn: joinClub,
    onSuccess: async (clubId) => {
      // vloga (trener ali starš) je določena s kodo; začetni zaslon nas preusmeri na prave zaslone
      selectClub(clubId);
      await refresh();
      router.replace('/');
    },
  });

  const onSubmit = () => {
    const result = validate(joinClubSchema, { code });
    setErrors(result.errors ?? {});
    if (result.data) mutation.mutate(result.data.code);
  };

  return (
    <Screen title="Pridruži se klubu" subtitle="Vpišite kodo, ki ste jo dobili od vodstva kluba.">
      <TextField
        label="Koda kluba"
        placeholder="npr. STARSI2026"
        icon="key-outline"
        autoCapitalize="characters"
        autoCorrect={false}
        value={code}
        onChangeText={setCode}
        error={errors.code}
        onSubmitEditing={onSubmit}
      />
      <Text variant="caption" color={colors.textSubtle}>
        Koda za trenerje vas doda kot trenerja, koda za starše kot starša.
      </Text>
      {mutation.isError ? <Notice tone="danger" text={errorMessage(mutation.error)} /> : null}
      <Button label="Pridruži se" size="lg" loading={mutation.isPending} onPress={onSubmit} />
    </Screen>
  );
}

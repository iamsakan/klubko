import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { createClub } from '@/features/clubs/api';
import { createClubSchema } from '@/features/clubs/schemas';
import { errorMessage } from '@/lib/errors';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, Notice, Screen, TextField } from '@/ui';

export default function CreateClubScreen() {
  const { refresh, selectClub } = useAuth();
  const [values, setValues] = useState({ name: '', city: '' });
  const [errors, setErrors] = useState<FieldErrors<typeof createClubSchema>>({});

  const mutation = useMutation({
    mutationFn: (input: { name: string; city: string }) => createClub(input.name, input.city),
    onSuccess: async (clubId) => {
      // nov klub izberemo, ponovno naložimo članstva (zdaj smo admin) in gremo na začetek,
      // ki nas preusmeri na zaslone za admina
      selectClub(clubId);
      await refresh();
      router.replace('/');
    },
  });

  const onSubmit = () => {
    const result = validate(createClubSchema, values);
    setErrors(result.errors ?? {});
    if (result.data) mutation.mutate(result.data);
  };

  return (
    <Screen title="Registracija kluba" subtitle="Osnovni podatki kluba. Postali boste član vodstva kluba.">
      <TextField
        label="Ime kluba"
        placeholder="npr. NK Zvezda Ljubljana"
        icon="trophy-outline"
        value={values.name}
        onChangeText={(name) => setValues({ ...values, name })}
        error={errors.name}
      />
      <TextField
        label="Kraj (neobvezno)"
        icon="location-outline"
        value={values.city}
        onChangeText={(city) => setValues({ ...values, city })}
        error={errors.city}
        onSubmitEditing={onSubmit}
      />
      {mutation.isError ? <Notice tone="danger" text={errorMessage(mutation.error)} /> : null}
      <Button label="Registriraj klub" size="lg" loading={mutation.isPending} onPress={onSubmit} />
    </Screen>
  );
}

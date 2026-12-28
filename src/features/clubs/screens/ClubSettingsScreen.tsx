import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { deleteClub, fetchClubSettings, updateClubSettings } from '@/features/clubs/api';
import { clubSettingsSchema, type ClubSettingsInput } from '@/features/clubs/schemas';
import { errorMessage } from '@/lib/errors';
import { validate, type FieldErrors } from '@/lib/validation';
import { Button, ErrorState, Loading, Notice, Screen, TextField, useConfirm } from '@/ui';

export function ClubSettingsScreen() {
  const { club, role } = useAuth();
  if (!club || role !== 'admin') return null;
  return <ClubSettings key={club.id} clubId={club.id} />;
}

function ClubSettings({ clubId }: { clubId: string }) {
  const settings = useQuery({ queryKey: ['clubSettings', clubId], queryFn: () => fetchClubSettings(clubId) });

  if (settings.isPending)
    return (
      <Screen title="Nastavitve kluba">
        <Loading rows={4} />
      </Screen>
    );
  if (settings.isError) {
    return (
      <Screen title="Nastavitve kluba">
        <ErrorState onRetry={() => settings.refetch()} />
      </Screen>
    );
  }
  return <ClubSettingsForm clubId={clubId} settings={settings.data} />;
}

function ClubSettingsForm({
  clubId,
  settings,
}: {
  clubId: string;
  settings: Awaited<ReturnType<typeof fetchClubSettings>>;
}) {
  const { refresh } = useAuth();
  const queryClient = useQueryClient();
  const { confirm, dialog } = useConfirm();
  const [values, setValues] = useState({
    name: settings.name,
    city: settings.city ?? '',
    paymentRecipient: settings.payment_recipient ?? '',
    iban: settings.iban ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors<typeof clubSettingsSchema>>({});

  const update = useMutation({
    mutationFn: (input: ClubSettingsInput) => updateClubSettings(clubId, input),
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['clubSettings', clubId] }), refresh()]);
    },
  });
  const remove = useMutation({
    mutationFn: () => deleteClub(clubId),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      await refresh();
      router.replace('/');
    },
  });

  const submit = () => {
    const result = validate(clubSettingsSchema, values);
    setErrors(result.errors ?? {});
    if (result.data) update.mutate(result.data);
  };
  const onDelete = async () => {
    const ok = await confirm({
      title: 'Izbrišem klub?',
      message: 'Klub in vsi njegovi podatki bodo trajno izbrisani. Tega dejanja ni mogoče razveljaviti.',
      confirmLabel: 'Izbriši klub',
      requireText: settings.name,
    });
    if (ok) remove.mutate();
  };

  return (
    <Screen title="Nastavitve kluba">
      {dialog}
      <TextField
        label="Ime kluba"
        value={values.name}
        onChangeText={(name) => setValues({ ...values, name })}
        error={errors.name}
      />
      <TextField
        label="Kraj (neobvezno)"
        value={values.city}
        onChangeText={(city) => setValues({ ...values, city })}
        error={errors.city}
      />
      <TextField
        label="Prejemnik plačila (neobvezno)"
        value={values.paymentRecipient}
        onChangeText={(paymentRecipient) => setValues({ ...values, paymentRecipient })}
        error={errors.paymentRecipient}
      />
      <TextField
        label="IBAN (neobvezno)"
        value={values.iban}
        onChangeText={(iban) => setValues({ ...values, iban })}
        error={errors.iban}
        hint="Preveri se oblika IBAN, ne pa obstoj računa ali kontrolna vsota."
        autoCapitalize="characters"
        autoCorrect={false}
      />
      {update.isError ? (
        <Notice
          tone="danger"
          text={errorMessage(update.error, { check: 'Preverite podatke, zlasti obliko IBAN.' })}
        />
      ) : null}
      {update.isSuccess ? <Notice tone="success" text="Nastavitve kluba so shranjene." /> : null}
      <Button label="Shrani" loading={update.isPending} disabled={remove.isPending} onPress={submit} />
      {remove.isError ? <Notice tone="danger" text={errorMessage(remove.error)} /> : null}
      <Button
        label="Izbriši klub"
        variant="danger"
        loading={remove.isPending}
        disabled={update.isPending}
        onPress={() => void onDelete()}
      />
    </Screen>
  );
}

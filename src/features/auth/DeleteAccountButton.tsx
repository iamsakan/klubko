import { useMutation } from '@tanstack/react-query';
import { View } from 'react-native';

import { errorMessage } from '@/lib/errors';
import { Button, Notice, spacing, useConfirm } from '@/ui';

import { deleteAccount } from './api';
import { useAuth } from './AuthProvider';

export function DeleteAccountButton() {
  const { signOut } = useAuth();
  const { confirm, dialog } = useConfirm();
  const remove = useMutation({ mutationFn: deleteAccount, onSuccess: signOut });

  async function handleDelete() {
    const confirmed = await confirm({
      title: 'Izbrišem vaš račun?',
      message:
        'Trajno boste izgubili dostop do vseh klubov. Izbrisali se bodo vaš profil, članstva, obvestila in povezave z otroki. Igralci in klubske evidence bodo ostali. Tega dejanja ni mogoče razveljaviti.',
      requireText: 'IZBRIŠI',
    });
    if (confirmed) remove.mutate();
  }

  return (
    <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
      {remove.error ? <Notice tone="danger" text={errorMessage(remove.error)} /> : null}
      <Button
        label="Izbriši račun"
        variant="danger"
        icon="trash-outline"
        loading={remove.isPending}
        onPress={() => void handleDelete()}
      />
      {dialog}
    </View>
  );
}

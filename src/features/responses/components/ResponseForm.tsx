import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/lib/errors';
import { responseBadge } from '@/lib/labels';
import { validate } from '@/lib/validation';
import { Badge, Button, Notice, Text, TextField, spacing } from '@/ui';

import type { roster } from '../roster';
import { responseSchema, type ResponseInput } from '../schemas';

export function ResponseForm({
  player,
  closed,
  onSubmit,
  pendingComing,
  error,
  saved,
}: {
  player: ReturnType<typeof roster>[number];
  closed: boolean;
  onSubmit: (input: ResponseInput) => void;
  pendingComing: boolean | undefined;
  error: unknown;
  saved: boolean;
}) {
  const submitting = pendingComing !== undefined;
  const [draft, setDraft] = useState<string>();
  const [reasonError, setReasonError] = useState<string>();
  const reason = draft ?? player.answer?.reason ?? '';
  function submit(coming: boolean) {
    const result = validate(responseSchema, { coming, reason });
    setReasonError(result.errors?.reason);
    if (result.data) onSubmit(result.data);
  }
  return (
    <View style={styles.content}>
      <Text variant="bodyStrong">{player.name}</Text>
      <Badge {...responseBadge(player.answer?.coming)} />
      <TextField
        label="Razlog (neobvezno)"
        multiline
        value={reason}
        editable={!closed && !submitting}
        onChangeText={setDraft}
        error={reasonError}
      />
      {error ? (
        <Notice tone="danger" text={errorMessage(error)} />
      ) : saved && reason === (player.answer?.reason ?? '') ? (
        <Notice tone="success" text="Odgovor je shranjen." />
      ) : null}
      <View style={styles.row}>
        {[true, false].map((coming) => (
          <Button
            key={String(coming)}
            variant="secondary"
            size="lg"
            label={responseBadge(coming).label}
            disabled={closed || submitting}
            loading={pendingComing === coming}
            onPress={() => submit(coming)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

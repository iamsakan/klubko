import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/lib/errors';
import { ATTENDANCE_STATUS } from '@/lib/labels';
import { validate } from '@/lib/validation';
import { Button, Card, ChipGroup, Notice, Text, TextField, spacing } from '@/ui';

import type { AttendanceEvent } from '../api';
import { attendanceSchema, type AttendanceInput } from '../schemas';

const options = Object.entries(ATTENDANCE_STATUS).map(([value, { label }]) => ({ value, label }));
type Draft = { status: string; note: string };
type Props = {
  event: AttendanceEvent;
  submitting: boolean;
  error: unknown;
  onSubmit: (rows: AttendanceInput[], done: () => void) => void;
};

export function AttendanceForm({ event, submitting, error, onSubmit }: Props) {
  const [changes, setChanges] = useState<Record<string, Draft>>({});
  const [saved, setSaved] = useState(false);
  const players = event.team.players;
  const existing = new Map(event.attendance.map((row) => [row.player_id, row]));
  const rows = players.map((player) => {
    const entry = existing.get(player.id);
    const draft = changes[player.id] ?? { status: entry?.status ?? '', note: entry?.note ?? '' };
    return { player, draft, result: validate(attendanceSchema, draft) };
  });
  const dirty = rows.filter(({ player }) => changes[player.id]);
  const invalid = dirty.some((row) => row.result.errors);
  const disabled = event.cancelled || submitting;
  function update(values: Record<string, Draft>) {
    if (disabled) return;
    setSaved(false);
    setChanges(values);
  }
  function markAll() {
    const next: Record<string, Draft> = {};
    for (const { player, draft } of rows) next[player.id] = { ...draft, status: 'prisoten' };
    update(next);
  }
  function save() {
    if (disabled || invalid || !dirty.length) return;
    const entries = dirty.flatMap(({ player, result }) =>
      result.data ? [{ player_id: player.id, ...result.data }] : [],
    );
    onSubmit(entries, () => {
      setChanges({});
      setSaved(true);
    });
  }
  return (
    <>
      <View style={styles.actions}>
        <Button label="Vsi prisotni" variant="secondary" disabled={disabled} onPress={markAll} />
        <Button
          label="Shrani"
          loading={submitting}
          disabled={disabled || invalid || !dirty.length}
          onPress={save}
        />
      </View>
      {saved ? <Notice tone="success" text="Prisotnost je shranjena." /> : null}
      {error ? <Notice tone="danger" text={errorMessage(error)} /> : null}
      <Text variant="caption">
        Označeni igralci: {rows.filter((row) => row.draft.status).length} od {players.length}
      </Text>
      {rows.map(({ player, draft, result }) => {
        const name = player.first_name + ' ' + player.last_name;
        const change = (patch: Partial<Draft>) => update({ ...changes, [player.id]: { ...draft, ...patch } });
        return (
          <Card key={player.id}>
            <View style={styles.fields} pointerEvents={disabled ? 'none' : 'auto'}>
              <Text variant="bodyStrong">{name}</Text>
              <ChipGroup
                options={options}
                selected={draft.status ? [draft.status] : []}
                onToggle={(status) => change({ status })}
                error={changes[player.id] && !draft.status ? 'Izberite stanje prisotnosti.' : undefined}
              />
              <TextField
                label="Opomba (neobvezno)"
                value={draft.note}
                editable={!disabled}
                onChangeText={(note) => change({ note })}
                error={result.errors?.note}
              />
            </View>
          </Card>
        );
      })}
      {error ? <Notice tone="danger" text={errorMessage(error)} /> : null}
      {saved ? <Notice tone="success" text="Prisotnost je shranjena." /> : null}
      <Button
        size="lg"
        variant="secondary"
        label="Shrani prisotnost"
        loading={submitting}
        disabled={disabled || invalid || !dirty.length}
        onPress={save}
      />
    </>
  );
}
const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  fields: { gap: spacing.md },
});

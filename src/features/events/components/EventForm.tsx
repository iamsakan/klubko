import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatDate, formatTime, toLocalDate } from '@/lib/dates';
import { EVENT_TYPES } from '@/lib/labels';
import { validate, type FieldErrors } from '@/lib/validation';
import {
  Button,
  CheckboxField,
  ChipGroup,
  DateField,
  Notice,
  spacing,
  TextField,
  TimeField,
  type ChipOption,
} from '@/ui';

import type { ClubEvent } from '../api';
import { eventSchema, type EventInput, type EventValues } from '../schemas';

const TYPE_OPTIONS = Object.entries(EVENT_TYPES).map(([value, { label }]) => ({ value, label }));

// Obrazec za nov dogodek in za urejanje.
// Pri urejanju ni izbire ekipe (odgovori in prisotnost pripadajo igralcem te ekipe) in ponavljanja.
export function EventForm({
  event,
  teamOptions = [],
  submitLabel,
  submitting,
  error,
  onSubmit,
}: {
  event?: ClubEvent; // pri urejanju: obstoječi dogodek
  teamOptions?: ChipOption[];
  submitLabel: string;
  submitting: boolean;
  error?: string | null; // napaka pri shranjevanju (iz baze)
  onSubmit: (input: EventInput) => void;
}) {
  const [values, setValues] = useState<EventValues>({
    // če je ekipa ena sama, je že izbrana
    teamId: event?.team.id ?? (teamOptions.length === 1 ? teamOptions[0].value : ''),
    type: event?.type ?? 'trening',
    title: event?.title ?? '',
    date: event ? formatDate(toLocalDate(event.starts_at)) : '',
    start: event ? formatTime(event.starts_at) : '',
    end: event?.ends_at ? formatTime(event.ends_at) : '',
    location: event?.location ?? '',
    notes: event?.notes ?? '',
    repeat: false,
    repeatUntil: '',
  });
  const [errors, setErrors] = useState<FieldErrors<typeof eventSchema>>({});
  const set = (patch: Partial<EventValues>) => setValues((current) => ({ ...current, ...patch }));

  const submit = () => {
    const result = validate(eventSchema, values);
    setErrors(result.errors ?? {});
    if (result.data) onSubmit(result.data);
  };

  return (
    <View style={styles.form}>
      {event ? null : (
        <ChipGroup
          label="Ekipa"
          options={teamOptions}
          selected={[values.teamId]}
          onToggle={(teamId) => set({ teamId })}
          error={errors.teamId}
        />
      )}
      <ChipGroup
        label="Vrsta"
        options={TYPE_OPTIONS}
        selected={[values.type]}
        onToggle={(type) => set({ type: type as EventValues['type'] })}
      />
      <TextField
        label="Naslov (neobvezno)"
        placeholder={EVENT_TYPES[values.type].label}
        hint="Če ga ne vpišete, bo naslov kar vrsta dogodka."
        value={values.title}
        onChangeText={(title) => set({ title })}
        error={errors.title}
      />
      <DateField
        label="Datum"
        value={values.date}
        onChangeText={(date) => set({ date })}
        error={errors.date}
      />
      <TimeField
        label="Začetek"
        value={values.start}
        onChangeText={(start) => set({ start })}
        error={errors.start}
      />
      <TimeField
        label="Konec (neobvezno)"
        placeholder="npr. 18:30"
        value={values.end}
        onChangeText={(end) => set({ end })}
        error={errors.end}
      />
      <TextField
        label="Kraj (neobvezno)"
        icon="location-outline"
        value={values.location}
        onChangeText={(location) => set({ location })}
        error={errors.location}
      />
      <TextField
        label="Opombe (neobvezno)"
        placeholder="npr. Zbor 15 minut prej"
        multiline
        value={values.notes}
        onChangeText={(notes) => set({ notes })}
        error={errors.notes}
      />
      {event ? null : (
        <CheckboxField
          label="Ponovi vsak teden"
          checked={values.repeat}
          onChange={(repeat) => set({ repeat })}
        />
      )}
      {values.repeat ? (
        <DateField
          label="Ponavljaj do"
          hint="Vsak termin bo svoj dogodek, ki ga lahko uredite ali odpoveste posebej."
          value={values.repeatUntil}
          onChangeText={(repeatUntil) => set({ repeatUntil })}
          error={errors.repeatUntil}
        />
      ) : null}

      {error ? <Notice tone="danger" text={error} /> : null}
      <Button label={submitLabel} size="lg" loading={submitting} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.lg } });

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatDate } from '@/lib/dates';
import { validate, type FieldErrors } from '@/lib/validation';
import {
  Button,
  CheckboxField,
  ChipGroup,
  DateField,
  Notice,
  spacing,
  TextField,
  type ChipOption,
} from '@/ui';

import type { Player } from '../api';
import { newPlayerSchema, playerSchema, type PlayerInput, type PlayerValues } from '../schemas';

// Vrednost čipa "Brez ekipe" (ChipGroup dela z besedilom, v bazi pa je to null)
const NO_TEAM = 'brez-ekipe';

// Obrazec za novega igralca in za urejanje igralca.
// teamOptions = ekipe, med katerimi lahko izbira (trener dobi samo svoje – RLS).
// allowNoTeam = ali sme igralca pustiti brez ekipe (samo admin).
export function PlayerForm({
  player,
  teamOptions,
  defaultTeamId,
  allowNoTeam,
  submitLabel,
  submitting,
  error,
  onSubmit,
}: {
  player?: Player; // pri urejanju: obstoječi igralec
  teamOptions: ChipOption[];
  defaultTeamId?: string; // pri novem igralcu: ekipa, iz katere smo prišli
  allowNoTeam: boolean;
  submitLabel: string;
  submitting: boolean;
  error?: string | null;
  onSubmit: (input: PlayerInput) => void;
}) {
  const [values, setValues] = useState<PlayerValues>({
    firstName: player?.first_name ?? '',
    lastName: player?.last_name ?? '',
    birthDate: formatDate(player?.birth_date),
    jerseyNumber: player?.jersey_number != null ? String(player.jersey_number) : '',
    teamId: player ? player.team_id : (defaultTeamId ?? null),
    guardianConsent: false,
  });
  const [errors, setErrors] = useState<FieldErrors<typeof playerSchema>>({});

  const options = allowNoTeam ? [...teamOptions, { value: NO_TEAM, label: 'Brez ekipe' }] : teamOptions;

  const submit = () => {
    const result = validate(player ? playerSchema : newPlayerSchema, values);
    setErrors(result.errors ?? {});
    if (result.data) onSubmit(result.data);
  };

  return (
    <View style={styles.form}>
      <TextField
        label="Ime"
        autoCapitalize="words"
        value={values.firstName}
        onChangeText={(firstName) => setValues({ ...values, firstName })}
        error={errors.firstName}
      />
      <TextField
        label="Priimek"
        autoCapitalize="words"
        value={values.lastName}
        onChangeText={(lastName) => setValues({ ...values, lastName })}
        error={errors.lastName}
      />
      <DateField
        label="Datum rojstva (neobvezno)"
        placeholder="npr. 12. 3. 2016"
        value={values.birthDate}
        onChangeText={(birthDate) => setValues({ ...values, birthDate })}
        error={errors.birthDate}
      />
      <TextField
        label="Številka dresa (neobvezno)"
        keyboardType="number-pad"
        maxLength={3}
        value={values.jerseyNumber}
        onChangeText={(jerseyNumber) => setValues({ ...values, jerseyNumber })}
        error={errors.jerseyNumber}
      />
      <ChipGroup
        label="Ekipa"
        options={options}
        selected={[values.teamId ?? NO_TEAM]}
        onToggle={(value) => setValues({ ...values, teamId: value === NO_TEAM ? null : value })}
        error={errors.teamId}
      />

      {/* obvezno pri novem igralcu; pri starejših, ki je še nimajo, jo lahko dopolnimo */}
      {!player?.guardian_consent_at ? (
        <CheckboxField
          label="Potrjujem, da ima klub privolitev staršev za obdelavo podatkov otroka."
          checked={values.guardianConsent}
          onChange={(guardianConsent) => setValues({ ...values, guardianConsent })}
          error={errors.guardianConsent}
        />
      ) : null}

      {error ? <Notice tone="danger" text={error} /> : null}
      <Button label={submitLabel} size="lg" loading={submitting} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
});

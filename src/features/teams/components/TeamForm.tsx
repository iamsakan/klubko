import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { validate, type FieldErrors } from '@/lib/validation';
import {
  Button,
  ChipGroup,
  colors,
  Icon,
  MIN_TOUCH,
  Notice,
  spacing,
  Text,
  TextField,
  type ChipOption,
} from '@/ui';

import type { Team } from '../api';
import { TEAM_COLORS, teamSchema, type TeamInput, type TeamValues } from '../schemas';

// Obrazec za novo ekipo in za urejanje ekipe.
// coachOptions podamo samo, kadar sme uporabnik izbirati trenerje (admin); sicer se izbira ne pokaže.
export function TeamForm({
  team,
  coachOptions,
  submitLabel,
  submitting,
  error,
  onSubmit,
}: {
  team?: Team; // pri urejanju: obstoječa ekipa
  coachOptions?: ChipOption[];
  submitLabel: string;
  submitting: boolean;
  error?: string | null; // napaka pri shranjevanju (iz baze)
  onSubmit: (input: TeamInput) => void;
}) {
  const [values, setValues] = useState<TeamValues>({
    name: team?.name ?? '',
    ageGroup: team?.age_group ?? '',
    color: team?.color ?? TEAM_COLORS[0],
    coachIds: coachOptions ? (team?.coaches.map((c) => c.user_id) ?? []) : undefined,
  });
  const [errors, setErrors] = useState<FieldErrors<typeof teamSchema>>({});
  const coachIds = values.coachIds ?? [];

  const submit = () => {
    const result = validate(teamSchema, values);
    setErrors(result.errors ?? {});
    if (result.data) onSubmit(result.data);
  };

  return (
    <View style={styles.form}>
      <TextField
        label="Ime ekipe"
        placeholder="npr. Mlajši dečki"
        value={values.name}
        onChangeText={(name) => setValues({ ...values, name })}
        error={errors.name}
      />
      <TextField
        label="Starostna skupina (neobvezno)"
        placeholder="npr. U12"
        value={values.ageGroup}
        onChangeText={(ageGroup) => setValues({ ...values, ageGroup })}
        error={errors.ageGroup}
      />

      <View style={styles.field}>
        <Text variant="label" color={colors.textMuted}>
          Barva ekipe
        </Text>
        <View style={styles.swatches}>
          {TEAM_COLORS.map((color) => {
            const selected = values.color === color;
            return (
              <Pressable
                key={color}
                accessibilityRole="radio"
                aria-checked={selected}
                accessibilityLabel={`Barva ${color}`}
                onPress={() => setValues({ ...values, color })}
                style={[
                  styles.swatch,
                  { backgroundColor: color, borderColor: selected ? colors.text : 'transparent' },
                ]}
              >
                {selected ? <Icon name="checkmark" size={20} color="#FFFFFF" /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {coachOptions ? (
        coachOptions.length > 0 ? (
          <ChipGroup
            label="Trenerji"
            options={coachOptions}
            selected={coachIds}
            onToggle={(id) =>
              setValues({
                ...values,
                coachIds: coachIds.includes(id) ? coachIds.filter((x) => x !== id) : [...coachIds, id],
              })
            }
          />
        ) : (
          <Text variant="caption" color={colors.textSubtle}>
            Klub še nima trenerjev. Pošljite jim kodo za trenerje (zaslon Več).
          </Text>
        )
      ) : null}

      {error ? <Notice tone="danger" text={error} /> : null}
      <Button label={submitLabel} size="lg" loading={submitting} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  field: { gap: spacing.sm },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  swatch: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: MIN_TOUCH / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

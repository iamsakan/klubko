import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from './Icon';
import { Text } from './Text';
import { colors, MIN_TOUCH, radii, spacing } from './theme';

export interface ChipOption {
  value: string;
  label: string;
}

// Izbira med "čipi" (tabletkami), npr. ekipa igralca ali trenerji ekipe.
// Komponenta samo prikaže izbrane in javi klik (onToggle); kaj klik pomeni, odloči zaslon:
// - izbira ENEGA:  onToggle={(v) => setTeamId(v)}
// - izbira VEČ:    onToggle={(v) => setIds(ids.includes(v) ? ids.filter((x) => x !== v) : [...ids, v])}
export function ChipGroup({
  label,
  options,
  selected,
  onToggle,
  error,
}: {
  label?: string;
  options: ChipOption[];
  selected: string[];
  onToggle: (value: string) => void;
  error?: string;
}) {
  return (
    <View style={styles.wrap}>
      {label ? (
        <Text variant="label" color={colors.textMuted}>
          {label}
        </Text>
      ) : null}
      <View style={styles.chips}>
        {options.map((option) => {
          const on = selected.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole="checkbox"
              aria-checked={on}
              accessibilityLabel={option.label}
              onPress={() => onToggle(option.value)}
              style={[
                styles.chip,
                {
                  borderColor: on ? colors.primary : colors.borderStrong,
                  backgroundColor: on ? colors.primarySoft : colors.surface,
                },
              ]}
            >
              {on ? <Icon name="checkmark" size={14} color={colors.onPrimarySoft} /> : null}
              <Text variant="label" color={on ? colors.onPrimarySoft : colors.text}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text variant="caption" color={colors.danger} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    minHeight: MIN_TOUCH - 4,
  },
});

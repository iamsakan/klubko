import { useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
} from 'react-native';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { colors, MIN_TOUCH, radii, spacing, typography } from './theme';

export interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string; // rdeče sporočilo pod poljem (npr. iz Zod validacije)
  hint?: string; // sivo pomožno besedilo pod poljem
  icon?: IconName; // ikona na levi, npr. 'mail-outline'
  right?: ReactNode; // element na desni v polju (npr. gumb za koledar)
  password?: boolean; // skrije vnos + gumb z očesom za prikaz gesla
}

// Na webu brskalnik ob fokusu nariše svoj okvir (outline). Izklopimo ga, ker fokus že kaže
// zelena obroba polja. Vrednost 'none' obstaja samo na webu, zato je tipi za React Native
// ne poznajo – od tod pretvorba "as TextStyle".
const noBrowserOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as TextStyle;

// Vnosno polje z oznako nad njim. Vse ostale lastnosti (value, onChangeText, keyboardType …)
// gredo naprej v React Native TextInput.
export function TextField({
  label,
  error,
  hint,
  icon,
  right,
  password,
  multiline,
  style,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  // obroba: rdeča ob napaki, zelena ko pišemo, sicer siva
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.borderStrong;

  return (
    <View style={styles.wrap}>
      <Text variant="label" color={colors.textMuted}>
        {label}
      </Text>
      <View
        style={[
          styles.field,
          {
            borderColor,
            borderWidth: focused ? 2 : 1.5,
            minHeight: multiline ? 96 : MIN_TOUCH + 4,
            alignItems: multiline ? 'flex-start' : 'center',
          },
        ]}
      >
        {icon ? <Icon name={icon} size={18} color={colors.textSubtle} /> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textSubtle}
          secureTextEntry={password ? hidden : false}
          multiline={multiline}
          maxFontSizeMultiplier={1.8}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            typography.body,
            noBrowserOutline,
            { textAlignVertical: multiline ? 'top' : 'center', paddingTop: multiline ? spacing.md : 0 },
            style,
          ]}
          {...rest}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Pokaži geslo' : 'Skrij geslo'}
            onPress={() => setHidden(!hidden)}
            hitSlop={8}
            style={styles.eye}
          >
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
        {right}
      </View>
      {error ? (
        <View style={styles.errorRow} accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={14} color={colors.danger} />
          <Text variant="caption" color={colors.danger}>
            {error}
          </Text>
        </View>
      ) : hint ? (
        <Text variant="caption" color={colors.textSubtle}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: {
    flexDirection: 'row',
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH,
    paddingVertical: 0,
    color: colors.text,
  },
  eye: { minWidth: 36, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});

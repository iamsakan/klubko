import { StyleSheet, View } from 'react-native';

import { Text } from './Text';

// Barve ozadja začetnic (iste kot v referenci). Barva je odvisna od imena,
// zato ima ista oseba vedno isto barvo.
const TINTS = ['#138A5E', '#2E6BE6', '#6C4BD8', '#8A5A00', '#C9302C', '#0E4D3A'];

// "Ana Kovač" -> "AK"
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

function tintFor(name: string): string {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return TINTS[sum % TINTS.length];
}

// Okrogla sličica z začetnicami osebe.
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <View
      accessible
      accessibilityLabel={name}
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: tintFor(name) },
      ]}
    >
      <Text
        variant="label"
        color="#FFFFFF"
        style={{ fontSize: size * 0.38, lineHeight: size * 0.46 }}
        maxFontSizeMultiplier={1}
      >
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
});

import { StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { colors, spacing } from './theme';

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string; // npr. "Dodaj igralca"
  actionIcon?: IconName; // ikona gumba (privzeto "+")
  onAction?: () => void;
}

// Prikaz, ko seznam nima vsebine (npr. "Še ni ekip").
export function EmptyState({
  icon = 'sparkles-outline',
  title,
  message,
  actionLabel,
  actionIcon = 'add',
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.center}>
      <View style={[styles.bubble, { backgroundColor: colors.primarySoft }]}>
        <Icon name={icon} size={30} color={colors.onPrimarySoft} />
      </View>
      <Text variant="heading" align="center">
        {title}
      </Text>
      {message ? (
        <Text color={colors.textMuted} align="center" style={styles.message}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button label={actionLabel} icon={actionIcon} onPress={onAction} /> : null}
    </View>
  );
}

// Prikaz napake pri nalaganju (npr. ni povezave) z gumbom za ponovni poskus.
export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <View style={[styles.bubble, { backgroundColor: colors.dangerSoft }]}>
        <Icon name="cloud-offline-outline" size={30} color={colors.onDangerSoft} />
      </View>
      <Text variant="heading" align="center" accessibilityRole="alert">
        Nekaj je šlo narobe
      </Text>
      <Text color={colors.textMuted} align="center" style={styles.message}>
        {message ?? 'Podatkov ni bilo mogoče naložiti. Preverite povezavo in poskusite znova.'}
      </Text>
      {onRetry ? <Button label="Poskusi znova" variant="secondary" icon="refresh" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.md },
  bubble: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  message: { maxWidth: 420 },
});

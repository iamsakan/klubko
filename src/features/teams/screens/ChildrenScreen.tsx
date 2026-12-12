import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  Avatar,
  Badge,
  Card,
  colors,
  EmptyState,
  ErrorState,
  Icon,
  Loading,
  Screen,
  spacing,
  Text,
} from '@/ui';

import { playerName } from '../api';
import { useMyChildren } from '../hooks';

// "Moji otroci" za starše: otroci, s katerimi je starš povezan (player_guardians).
export function ChildrenScreen() {
  const children = useMyChildren();

  return (
    <Screen title="Moji otroci" subtitle="Profili in ekipe">
      {children.isPending ? (
        <Loading rows={2} />
      ) : children.isError ? (
        <ErrorState onRetry={() => children.refetch()} />
      ) : children.data.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Ni povezanih otrok"
          message="Vodstvo kluba ali trener vas mora povezati z otrokom – po e-pošti, s katero ste registrirani."
        />
      ) : (
        children.data.map((child) => (
          <Card
            key={child.id}
            onPress={() => router.push(`/stars/children/${child.id}`)}
            accessibilityLabel={playerName(child)}
          >
            <View style={styles.row}>
              <Avatar name={playerName(child)} size={52} />
              <View style={styles.texts}>
                <Text variant="heading">{playerName(child)}</Text>
                <Badge label={child.team?.name ?? 'Brez ekipe'} tone={child.team ? 'success' : 'neutral'} />
              </View>
              <Icon name="chevron-forward" size={18} color={colors.textSubtle} />
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  texts: { flex: 1, gap: spacing.xs },
});

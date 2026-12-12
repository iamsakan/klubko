import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';
import { colors, CONTENT_MAX_WIDTH, spacing, WIDE_BREAKPOINT } from './theme';

// Ogrodje vsakega zaslona: temno ozadje, drsenje, robovi in omejena širina vsebine.
// Naslov je neobvezen: <Screen title="Ekipe" subtitle="..." right={<Button ... />}>
// Odmik od roba je na VSEH zaslonih enak (20 na telefonu, 32 na širokem zaslonu).
// onRefresh = na telefonu lahko seznam osvežimo s potegom navzdol, npr.
//   <Screen title="Ekipe" onRefresh={() => teams.refetch()}>
export function Screen({
  children,
  title,
  subtitle,
  right,
  safeTop = false,
  onRefresh,
}: {
  children: ReactNode;
  // true samo za zaslone, ki so čisto na vrhu (brez zgornje vrstice in brez glave z "Nazaj"),
  // npr. /onboarding – takrat vsebino odmaknemo od zareze telefona
  safeTop?: boolean;
  onRefresh?: () => Promise<unknown>;
} & Partial<ScreenHeaderProps>) {
  const insets = useSafeAreaInsets(); // rob zaslona (zareza, domača vrstica na iPhonu)
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  const pad = wide ? spacing.xxxl : spacing.xl;
  const [refreshing, setRefreshing] = useState(false);

  // vrtavka se vrti, dokler se podatki ne naložijo
  const refresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh?.();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    // na iOS dvigne vsebino, ko se odpre tipkovnica (da ne prekrije polja)
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        // poteg navzdol samo na telefonu; na webu stran osvežimo v brskalniku
        refreshControl={
          onRefresh && Platform.OS !== 'web' ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.primary} // iOS
              colors={[colors.primary]} // Android
              progressBackgroundColor={colors.surface}
            />
          ) : undefined
        }
        contentContainerStyle={[
          styles.scroll,
          {
            padding: pad,
            paddingTop: pad + (safeTop ? insets.top : 0),
            paddingBottom: pad + insets.bottom + spacing.xl,
          },
        ]}
      >
        <View style={styles.inner}>
          {title ? <ScreenHeader title={title} subtitle={subtitle} right={right} /> : null}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scroll: { alignItems: 'center' },
  inner: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, gap: spacing.lg },
});

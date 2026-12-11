import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader, type ScreenHeaderProps } from './ScreenHeader';
import { colors, CONTENT_MAX_WIDTH, spacing, WIDE_BREAKPOINT } from './theme';

// Ogrodje vsakega zaslona: peščeno ozadje, drsenje, robovi in omejena širina vsebine.
// Naslov je neobvezen: <Screen title="Ekipe" subtitle="..." right={<Button ... />}>
export function Screen({
  children,
  title,
  subtitle,
  right,
}: { children: ReactNode } & Partial<ScreenHeaderProps>) {
  const insets = useSafeAreaInsets(); // rob zaslona (zareza, domača vrstica na iPhonu)
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  const pad = wide ? spacing.xxxl : spacing.lg;

  return (
    // na iOS dvigne vsebino, ko se odpre tipkovnica (da ne prekrije polja)
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          { padding: pad, paddingTop: pad + insets.top, paddingBottom: pad + insets.bottom + spacing.xl },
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

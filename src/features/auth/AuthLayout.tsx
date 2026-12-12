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

import { colors, Icon, Logo, radii, spacing, Text, WIDE_BREAKPOINT } from '@/ui';

const POINTS = [
  'Starši potrdijo udeležbo z enim dotikom',
  'Prisotnost vedno pri roki na igrišču',
  'Pregled članarin na enem mestu',
];

// Postavitev zaslonov za prijavo, registracijo in gesla (kot v referenci):
// - širok zaslon (web): levo zelen panel z logotipom in prednostmi, desno obrazec
// - telefon: zgoraj zelena glava z logotipom, spodaj obrazec
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { flexDirection: wide ? 'row' : 'column' }]}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.xxl }, wide ? styles.heroWide : null]}>
        <Logo />
        <Text variant={wide ? 'display' : 'heading'} color={colors.onHero} style={styles.heroTitle}>
          {wide
            ? 'Treningi, tekme, prisotnost in članarine – na enem mestu.'
            : 'Vaš klub. Brez skupinskih klepetov.'}
        </Text>
        {wide ? (
          <View style={styles.points}>
            {POINTS.map((point) => (
              <View key={point} style={styles.point}>
                <View style={styles.check}>
                  <Icon name="checkmark" size={14} color={colors.onAccent} />
                </View>
                <Text variant="subheading" color={colors.onHero}>
                  {point}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        {/* okrasni krog – kot sredinski krog na igrišču */}
        <View pointerEvents="none" style={styles.pitchCircle} />
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            styles.formWrap,
            // na širokem zaslonu je obrazec navpično na sredini, na telefonu se začne takoj pod glavo
            wide ? styles.formWrapWide : null,
            { paddingBottom: insets.bottom + spacing.xxl },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.titles}>
              <Text variant="title">{title}</Text>
              {subtitle ? <Text color={colors.textMuted}>{subtitle}</Text> : null}
            </View>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  hero: {
    backgroundColor: colors.hero,
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
    overflow: 'hidden',
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  heroWide: {
    width: '44%',
    maxWidth: 560,
    justifyContent: 'center',
    borderBottomLeftRadius: 0,
    paddingHorizontal: spacing.huge,
  },
  heroTitle: { maxWidth: 440 },
  points: { gap: spacing.md, marginTop: spacing.lg },
  point: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  check: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pitchCircle: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 2,
    borderColor: colors.heroMuted,
    right: -90,
    bottom: -120,
    opacity: 0.25,
  },
  formWrap: { flexGrow: 1, alignItems: 'center', padding: spacing.xl, paddingTop: spacing.xxl },
  formWrapWide: { justifyContent: 'center' },
  form: { width: '100%', maxWidth: 420, gap: spacing.lg },
  titles: { gap: spacing.xs },
});

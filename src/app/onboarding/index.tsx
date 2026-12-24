import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import { LegalLinks } from '@/features/legal/LegalLinks';
import { Button, Card, colors, Icon, Screen, spacing, Text, type IconName } from '@/ui';

// Prvi zaslon po registraciji: ustvari klub (vodstvo) ali se pridruži s kodo (trener, starš).
export default function OnboardingWelcome() {
  const { profile, memberships, signOut } = useAuth();

  return (
    <Screen title="Dobrodošli v Klubku" subtitle="Kako boste začeli?" safeTop>
      <Choice
        icon="trophy-outline"
        title="Registriraj klub"
        hint="Za vodstvo kluba. Postanete član vodstva kluba."
        onPress={() => router.push('/onboarding/create-club')}
      />
      <Choice
        icon="key-outline"
        title="Pridruži se s kodo"
        hint="Za trenerje in starše. Kodo dobite od vodstva kluba."
        onPress={() => router.push('/onboarding/join')}
      />

      <View style={styles.footer}>
        <Text variant="caption" color={colors.textSubtle} align="center">
          Prijavljeni ste kot {profile?.email}
        </Text>
        {/* uporabnik, ki je že v kakšnem klubu, se lahko vrne nazaj */}
        {memberships.length > 0 ? (
          <Button label="Nazaj" variant="secondary" onPress={() => router.replace('/')} />
        ) : null}
        <Button label="Odjava" variant="ghost" onPress={signOut} />
        {memberships.length === 0 ? <DeleteAccountButton /> : null}
        <LegalLinks />
      </View>
    </Screen>
  );
}

// Velika klikljiva kartica z ikono, naslovom in opisom
function Choice({
  icon,
  title,
  hint,
  onPress,
}: {
  icon: IconName;
  title: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} accessibilityLabel={`${title}. ${hint}`}>
      <View style={styles.choice}>
        <View style={styles.icon}>
          <Icon name={icon} size={26} color={colors.onPrimarySoft} />
        </View>
        <View style={styles.flex}>
          <Text variant="heading">{title}</Text>
          <Text color={colors.textMuted}>{hint}</Text>
        </View>
        <Icon name="arrow-forward" size={20} color={colors.textSubtle} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { gap: spacing.sm, marginTop: spacing.xl },
});

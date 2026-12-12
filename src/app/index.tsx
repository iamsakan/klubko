import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { Button, colors, ErrorState, spacing } from '@/ui';

// Začetni zaslon "/" nima svoje vsebine: uporabnika samo preusmeri tja, kamor spada.
//   ni prijavljen            -> /sign-in
//   ni v nobenem klubu       -> /onboarding (ustvari klub ali se pridruži s kodo)
//   sicer glede na vlogo v izbranem klubu -> /admin, /trener ali /stars
export default function Start() {
  const { session, loading, error, memberships, role, refresh, signOut } = useAuth();

  if (loading) return <View style={styles.screen} />;
  if (!session) return <Redirect href="/sign-in" />;

  if (error) {
    return (
      <View style={styles.screen}>
        <ErrorState onRetry={refresh} />
        <Button label="Odjava" variant="ghost" onPress={signOut} />
      </View>
    );
  }

  if (memberships.length === 0 || !role) return <Redirect href="/onboarding" />;
  return <Redirect href={`/${role}`} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: spacing.xl },
});

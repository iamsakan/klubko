import { useState } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { View } from 'react-native';

import {
  Button,
  Card,
  colors,
  Divider,
  EmptyState,
  ErrorState,
  IconButton,
  ListItem,
  Loading,
  Logo,
  Screen,
  SectionTitle,
  spacing,
  Text,
  TextField,
} from '@/ui';

// ZAČASNI zaslon: galerija UI gradnikov za vizualno preverbo (korak 7).
// V koraku 10 ga zamenja preusmeritev glede na prijavo in vlogo.
export default function UiGallery() {
  const [email, setEmail] = useState('');
  const auth = useAuth();
  return (
    <Screen
      title="Gradniki"
      subtitle="Galerija UI gradnikov Klubko"
      right={<Button size="sm" icon="add" label="Nova ekipa" onPress={() => undefined} />}
    >
      <View style={{ backgroundColor: colors.hero, padding: spacing.xl, borderRadius: 16 }}>
        <Logo />
      </View>

      <SectionTitle title="Stanje prijave (AuthProvider)" />
      <Card>
        {auth.loading ? (
          <Text>Nalagam …</Text>
        ) : auth.session ? (
          <>
            <Text variant="subheading">{auth.profile?.full_name}</Text>
            <Text color={colors.textMuted}>
              {auth.club?.name ?? 'brez kluba'} · vloga: {auth.role ?? '—'} · klubov:{' '}
              {auth.memberships.length}
            </Text>
            <Button
              label="Odjava"
              variant="secondary"
              onPress={auth.signOut}
              style={{ marginTop: spacing.md }}
            />
          </>
        ) : (
          <Text color={colors.textMuted}>Nihče ni prijavljen.</Text>
        )}
      </Card>

      <SectionTitle title="Gumbi" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Button label="Prijava" onPress={() => undefined} />
        <Button label="Ustvari račun" variant="secondary" onPress={() => undefined} />
        <Button label="Pozabljeno geslo?" variant="ghost" onPress={() => undefined} />
        <Button label="Izbriši" variant="danger" icon="trash-outline" onPress={() => undefined} />
        <Button label="Shranjujem" loading />
      </View>

      <SectionTitle title="Polja" />
      <TextField label="E-pošta" icon="mail-outline" value={email} onChangeText={setEmail} />
      <TextField label="Geslo" icon="lock-closed-outline" password />
      <TextField label="Ime ekipe" error="Ime mora imeti vsaj 2 znaka." />

      <SectionTitle title="Kartica in seznam" />
      <Card onPress={() => undefined} accessibilityLabel="U10">
        <Text variant="subheading">U10 – Cicibani</Text>
        <Text variant="caption" color={colors.textMuted}>
          8 igralcev
        </Text>
      </Card>
      <Card padded={false}>
        <ListItem icon="person-outline" title="Nik Novak" subtitle="#7 · 2016" onPress={() => undefined} />
        <Divider />
        <ListItem
          icon="person-outline"
          title="Luka Kranjc"
          subtitle="#10 · 2016"
          onPress={() => undefined}
          trailing={
            <IconButton
              icon="trash-outline"
              color={colors.danger}
              accessibilityLabel="Izbriši"
              onPress={() => undefined}
            />
          }
        />
      </Card>

      <SectionTitle title="Stanja" />
      <Loading rows={2} />
      <Card>
        <EmptyState
          icon="people-outline"
          title="Še ni igralcev"
          message="Dodaj prvega igralca v ekipo."
          actionLabel="Dodaj igralca"
          onAction={() => undefined}
        />
      </Card>
      <Card>
        <ErrorState onRetry={() => undefined} />
      </Card>
    </Screen>
  );
}

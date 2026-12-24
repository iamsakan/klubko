import { router } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import { JoinCodesCard } from '@/features/clubs/JoinCodesCard';
import { isStaff, ROLE_LABELS } from '@/lib/roles';
import {
  Avatar,
  Button,
  Card,
  colors,
  Divider,
  Icon,
  ListItem,
  Screen,
  SectionTitle,
  spacing,
  Text,
} from '@/ui';

// Zaslon "Več" (enak za vse vloge): profil, kode kluba (samo admin), moji klubi, pravne strani in odjava.
export function MoreScreen() {
  const { profile, club, role, memberships, selectClub, signOut } = useAuth();
  const name = profile?.full_name || profile?.email || '';

  return (
    <Screen title="Več">
      <Card>
        <View style={styles.profile}>
          <Avatar name={name} size={52} />
          <View style={styles.flex}>
            <Text variant="heading">{name}</Text>
            <Text color={colors.textMuted}>{profile?.email}</Text>
            {role && club ? (
              <Text variant="caption" color={colors.textSubtle}>
                {ROLE_LABELS[role]} · {club.name}
              </Text>
            ) : null}
          </View>
        </View>
      </Card>

      {/* admin: obe kodi in "Nova koda"; trener: samo koda za starše, brez spreminjanja */}
      {isStaff(role) && club ? <JoinCodesCard clubId={club.id} canRegenerate={role === 'admin'} /> : null}

      <SectionTitle title="Moji klubi" />
      <Card padded={false}>
        {memberships.map((m) => {
          const isCurrent = m.club.id === club?.id;
          const subtitle = [ROLE_LABELS[m.role], m.club.city].filter(Boolean).join(' · ');
          return (
            <Fragment key={m.club.id}>
              <ListItem
                icon="shield-outline"
                title={m.club.name}
                subtitle={subtitle}
                // izbrani klub ima kljukico; klik na drug klub ga izbere in odpre zaslone
                // za vlogo v tem klubu (začetni zaslon "/" preusmeri glede na vlogo)
                onPress={
                  isCurrent
                    ? undefined
                    : () => {
                        selectClub(m.club.id);
                        router.replace('/');
                      }
                }
                trailing={
                  isCurrent ? <Icon name="checkmark-circle" size={22} color={colors.primary} /> : undefined
                }
              />
              <Divider />
            </Fragment>
          );
        })}
        <ListItem
          icon="add"
          title="Pridruži se klubu ali ustvari novega"
          onPress={() => router.push('/onboarding')}
        />
      </Card>

      <SectionTitle title="Pravno" />
      <Card padded={false}>
        <ListItem
          icon="lock-closed-outline"
          title="Politika zasebnosti"
          onPress={() => router.push('/zasebnost')}
        />
        <Divider />
        <ListItem
          icon="document-text-outline"
          title="Pogoji uporabe"
          onPress={() => router.push('/pogoji')}
        />
      </Card>

      <Button label="Odjava" variant="secondary" icon="log-out-outline" onPress={signOut} />
      <DeleteAccountButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
});

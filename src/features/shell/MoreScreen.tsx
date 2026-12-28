import { router } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { DeleteAccountButton } from '@/features/auth/DeleteAccountButton';
import { JoinCodesCard } from '@/features/clubs/JoinCodesCard';
import { useRemoveClubMember } from '@/features/clubs/hooks';
import { errorMessage } from '@/lib/errors';
import { isStaff, ROLE_LABELS } from '@/lib/roles';
import {
  Avatar,
  Button,
  Card,
  colors,
  Divider,
  Icon,
  ListItem,
  Notice,
  Screen,
  SectionTitle,
  spacing,
  Text,
  useConfirm,
} from '@/ui';

// Zaslon "Več" (enak za vse vloge): profil, člani, moji klubi, izstop in odjava.
export function MoreScreen() {
  const { profile, club, role, userId, memberships, selectClub, refresh, signOut } = useAuth();
  const leaveClub = useRemoveClubMember();
  const { confirm, dialog } = useConfirm();
  const name = profile?.full_name || profile?.email || '';

  const onLeaveClub = async () => {
    if (!club || !userId || leaveClub.isPending) return;

    const ok = await confirm({
      title: `Izstopim iz kluba ${club.name}?`,
      message:
        'Po izstopu ne boste več videli podatkov tega kluba. Če ste zadnji admin, bo baza izstop zavrnila; najprej določite drugega admina ali izbrišite klub.',
      confirmLabel: 'Izstopi',
    });
    if (ok) {
      leaveClub.mutate(userId, {
        onSuccess: async () => {
          await refresh();
          router.replace('/');
        },
      });
    }
  };

  return (
    <Screen title="Več">
      {dialog}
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

      {role === 'admin' ? (
        <Button
          label="Člani kluba"
          variant="secondary"
          icon="people-outline"
          onPress={() => router.push('/admin/more/members')}
        />
      ) : null}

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

      {club && userId ? (
        <>
          <Button
            label="Izstopi iz kluba"
            variant="danger"
            loading={leaveClub.isPending}
            onPress={() => void onLeaveClub()}
          />
          {leaveClub.isError ? <Notice tone="danger" text={errorMessage(leaveClub.error)} /> : null}
        </>
      ) : null}

      <Button label="Odjava" variant="secondary" icon="log-out-outline" onPress={signOut} />
      <DeleteAccountButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
});

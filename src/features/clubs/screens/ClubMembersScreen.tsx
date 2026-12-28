import { View, StyleSheet } from 'react-native';

import type { ClubMember } from '@/features/clubs/api';
import { useClubMembers, useRemoveClubMember, useUpdateClubMemberRole } from '@/features/clubs/hooks';
import type { ClubRole } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { errorMessage } from '@/lib/errors';
import { ROLE_LABELS } from '@/lib/roles';
import {
  Avatar,
  Button,
  Card,
  ChipGroup,
  EmptyState,
  ErrorState,
  ListItem,
  Loading,
  Notice,
  Screen,
  SectionTitle,
  spacing,
  useConfirm,
} from '@/ui';

const ROLE_ORDER: ClubRole[] = ['admin', 'trener', 'stars'];
const ROLE_OPTIONS: { value: ClubRole; label: string }[] = ROLE_ORDER.map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

export function ClubMembersScreen() {
  const { userId } = useAuth();
  const members = useClubMembers();
  const updateRole = useUpdateClubMemberRole();
  const removeMember = useRemoveClubMember();
  const { confirm, dialog } = useConfirm();

  const changeRole = async (member: ClubMember, nextRole: ClubRole) => {
    if (member.role === nextRole || updateRole.isPending) return;

    const consequences: string[] = [];
    if (nextRole === 'stars' && member.role !== 'stars') {
      consequences.push('Povezave tega člana s trenerskimi ekipami bodo odstranjene.');
    }
    if (member.role === 'admin' && nextRole !== 'admin') {
      consequences.push('Če je član zadnji admin, bo baza spremembo zavrnila.');
    }

    const ok = await confirm({
      title: `Spremenim vlogo osebi ${memberName(member)}?`,
      message: consequences.length ? consequences.join(' ') : `Nova vloga bo: ${ROLE_LABELS[nextRole]}.`,
      confirmLabel: 'Spremeni vlogo',
      destructive: false,
    });
    if (ok) updateRole.mutate({ userId: member.user_id, role: nextRole });
  };

  const remove = async (member: ClubMember) => {
    if (member.user_id === userId || removeMember.isPending) return;

    const consequence =
      member.role === 'trener'
        ? 'Povezave tega člana s trenerskimi ekipami bodo odstranjene.'
        : member.role === 'stars'
          ? 'Povezave tega člana z otroki bodo odstranjene.'
          : 'Če je član zadnji admin, bo baza odstranitev zavrnila.';

    const ok = await confirm({
      title: `Odstranim ${memberName(member)} iz kluba?`,
      message: `Član bo izgubil dostop do kluba. ${consequence}`,
    });
    if (ok) removeMember.mutate(member.user_id);
  };

  if (members.isPending) {
    return (
      <Screen title="Člani kluba">
        <Loading rows={4} />
      </Screen>
    );
  }

  if (members.isError) {
    return (
      <Screen title="Člani kluba">
        <ErrorState onRetry={() => members.refetch()} />
      </Screen>
    );
  }

  if (members.data.length === 0) {
    return (
      <Screen title="Člani kluba">
        <EmptyState icon="people-outline" title="Ni članov" message="V klubu trenutno ni drugih članov." />
      </Screen>
    );
  }

  return (
    <Screen title="Člani kluba">
      {dialog}
      {updateRole.isError ? <Notice tone="danger" text={errorMessage(updateRole.error)} /> : null}
      {removeMember.isError ? <Notice tone="danger" text={errorMessage(removeMember.error)} /> : null}

      {ROLE_ORDER.map((role) => {
        const roleMembers = members.data.filter((member) => member.role === role);
        if (roleMembers.length === 0) return null;

        return (
          <View key={role} style={styles.group}>
            <SectionTitle title={`${ROLE_LABELS[role]} (${roleMembers.length})`} />
            {roleMembers.map((member) => (
              <Card key={member.user_id} padded={false}>
                <ListItem
                  leading={<Avatar name={memberName(member)} size={40} />}
                  title={memberName(member)}
                  subtitle={memberContact(member)}
                />
                <View style={styles.controls}>
                  <ChipGroup
                    label="Vloga"
                    options={ROLE_OPTIONS}
                    selected={[member.role]}
                    onToggle={(value) => {
                      const nextRole = ROLE_OPTIONS.find((option) => option.value === value)?.value;
                      if (nextRole) void changeRole(member, nextRole);
                    }}
                  />
                  {member.user_id !== userId ? (
                    <Button
                      label="Odstrani člana"
                      size="sm"
                      variant="danger"
                      loading={removeMember.isPending && removeMember.variables === member.user_id}
                      onPress={() => void remove(member)}
                    />
                  ) : null}
                </View>
              </Card>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

function memberName(member: ClubMember): string {
  return member.profile?.full_name?.trim() || member.profile?.email || 'Brez imena';
}

function memberContact(member: ClubMember): string {
  const contact = [member.profile?.email, member.profile?.phone].filter(Boolean).join(' · ');
  return contact || 'Brez kontaktnih podatkov';
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  controls: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
});

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import type { ClubRole } from '@/features/auth/api';
import { errorMessage } from '@/lib/errors';
import {
  Button,
  Card,
  colors,
  CopyButton,
  Divider,
  ErrorState,
  Notice,
  SectionTitle,
  spacing,
  Text,
} from '@/ui';

import { fetchJoinCodes, regenerateJoinCode } from './api';

const CODE_LABELS: Partial<Record<ClubRole, string>> = {
  trener: 'Koda za trenerje',
  stars: 'Koda za starše',
};

// Kode za pridružitev. Prejemnik kodo vpiše pri "Pridruži se s kodo".
// - admin vidi obe kodi in z gumbom "Nova koda" staro kodo razveljavi (npr. če je prišla v napačne roke)
// - trener vidi samo kodo za starše (to vrne že RLS), da lahko sam povabi starše; nove kode ne more ustvariti
export function JoinCodesCard({ clubId, canRegenerate }: { clubId: string; canRegenerate: boolean }) {
  const queryClient = useQueryClient();
  const codes = useQuery({ queryKey: ['joinCodes', clubId], queryFn: () => fetchJoinCodes(clubId) });
  const regenerate = useMutation({
    mutationFn: (role: ClubRole) => regenerateJoinCode(clubId, role),
    // po uspehu ponovno naložimo kodi, da se pokaže nova
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['joinCodes', clubId] }),
  });

  return (
    <>
      <SectionTitle title={canRegenerate ? 'Kode za pridružitev' : 'Koda za pridružitev'} />
      {codes.isError ? (
        <ErrorState onRetry={() => codes.refetch()} />
      ) : (
        <Card padded={false}>
          {(codes.data ?? []).map((item, index) => (
            <Fragment key={item.role}>
              {index > 0 ? <Divider /> : null}
              <View style={styles.row}>
                <View style={styles.codeBox}>
                  <Text variant="caption" color={colors.textMuted}>
                    {CODE_LABELS[item.role]}
                  </Text>
                  {/* selectable = kodo lahko označimo in kopiramo */}
                  <Text variant="heading" selectable style={styles.code}>
                    {item.code}
                  </Text>
                </View>
                {/* gumba sta POLEG besedila, vrstica sama ni klikljiva */}
                <View style={styles.actions}>
                  <CopyButton
                    value={item.code}
                    what={item.role === 'trener' ? 'kodo za trenerje' : 'kodo za starše'}
                  />
                  {canRegenerate ? (
                    <Button
                      label="Nova koda"
                      size="sm"
                      variant="secondary"
                      icon="refresh"
                      loading={regenerate.isPending && regenerate.variables === item.role}
                      onPress={() => regenerate.mutate(item.role)}
                    />
                  ) : null}
                </View>
              </View>
            </Fragment>
          ))}
          {codes.isPending ? (
            <View style={styles.row}>
              <Text color={colors.textMuted}>Nalagam …</Text>
            </View>
          ) : null}
        </Card>
      )}
      {regenerate.isError ? <Notice tone="danger" text={errorMessage(regenerate.error)} /> : null}
      <Text variant="caption" color={colors.textSubtle}>
        {canRegenerate
          ? 'Kodo pošljite trenerjem oziroma staršem. Ko ustvarite novo kodo, stara takoj preneha veljati.'
          : 'Kodo pošljite staršem igralcev. Ko se pridružijo, jih povežite z otrokom na profilu igralca. Novo kodo lahko ustvari vodstvo kluba.'}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  // ozek zaslon: če koda in gumb ne gresta v eno vrsto, gre gumb v naslednjo (flexWrap)
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  codeBox: { flexGrow: 1 }, // brez krčenja: koda se nikoli ne prelomi sredi znakov
  actions: { flexDirection: 'row', gap: spacing.sm },
  code: { letterSpacing: 1 },
});

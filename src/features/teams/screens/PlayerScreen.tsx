import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
import { confirm } from '@/lib/confirm';
import { ageLabel, formatDate } from '@/lib/dates';
import { errorMessage } from '@/lib/errors';
import {
  Avatar,
  Button,
  Card,
  colors,
  Divider,
  EmptyState,
  ErrorState,
  IconButton,
  ListItem,
  Loading,
  Notice,
  Screen,
  SectionTitle,
  spacing,
  Text,
} from '@/ui';

import { playerName } from '../api';
import { LinkGuardianForm } from '../components';
import { useDeletePlayer, usePlayer, useUnlinkGuardian } from '../hooks';

// Profil igralca. Isti zaslon uporabljajo vse tri vloge:
// - admin in trener: urejanje, starši (povezovanje), admin še brisanje
// - starš: samo ogled podatkov svojega otroka
export function PlayerScreen() {
  const { playerId } = useLocalSearchParams<{ playerId: string }>();
  const { role } = useAuth();
  const isStaff = role === 'admin' || role === 'trener';
  const player = usePlayer(playerId);
  const unlink = useUnlinkGuardian(playerId);
  const remove = useDeletePlayer();

  if (player.isPending) {
    return (
      <Screen>
        <Loading rows={3} />
      </Screen>
    );
  }
  if (player.isError) {
    return (
      <Screen>
        <ErrorState onRetry={() => player.refetch()} />
      </Screen>
    );
  }
  // null = igralec ne obstaja ali ga uporabnik ne sme videti (npr. starš tujega otroka – RLS)
  if (!player.data) {
    return (
      <Screen>
        <EmptyState
          icon="search-outline"
          title="Igralca ni"
          message="Igralec ne obstaja ali do njega nimate dostopa."
        />
      </Screen>
    );
  }

  const data = player.data;
  const name = playerName(data);

  const onUnlink = async (userId: string, guardianName: string) => {
    if (
      await confirm(
        `Prekinem povezavo s staršem ${guardianName}?`,
        `Starš ne bo več videl igralca ${name}.`,
        'Prekini',
      )
    ) {
      unlink.mutate(userId);
    }
  };
  const onDelete = async () => {
    if (
      await confirm(
        `Izbrišem igralca ${name}?`,
        'Izbrišejo se tudi njegova prisotnost, potrditve udeležbe, rezultati in računi. Tega ni mogoče razveljaviti.',
      )
    ) {
      remove.mutate(data.id, {
        // nazaj na igralčevo ekipo (ali na seznam ekip, če ni bil v nobeni)
        onSuccess: () => router.dismissTo(data.team ? `/${role}/teams/${data.team.id}` : `/${role}/teams`),
      });
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: name }} />

      <Card hero>
        <View style={styles.heroRow}>
          <Avatar name={name} size={64} />
          <View style={styles.flex}>
            <Text variant="title" color={colors.onHero}>
              {name}
            </Text>
            <Text color={colors.heroMuted}>{data.team?.name ?? 'Brez ekipe'}</Text>
          </View>
          {isStaff ? (
            <Button
              label="Uredi"
              icon="create-outline"
              size="sm"
              variant="secondary"
              onPress={() => router.push(`/${role}/teams/player/${data.id}/edit`)}
            />
          ) : null}
        </View>
      </Card>

      <SectionTitle title="Podatki" />
      <Card padded={false}>
        <ListItem
          icon="calendar-outline"
          title={data.birth_date ? formatDate(data.birth_date) : 'Ni vpisan'}
          subtitle={data.birth_date ? `Datum rojstva · ${ageLabel(data.birth_date)}` : 'Datum rojstva'}
        />
        <Divider />
        <ListItem
          icon="shirt-outline"
          title={data.jersey_number !== null ? `#${data.jersey_number}` : 'Ni določena'}
          subtitle="Številka dresa"
        />
        <Divider />
        <ListItem icon="people-outline" title={data.team?.name ?? 'Brez ekipe'} subtitle="Ekipa" />
      </Card>

      {/* TODO (modul Napredek igralcev): rezultati vaj in testov igralca (tabeli exercises, exercise_results)
          z grafom napredka; trener vpisuje rezultate, starš jih vidi za svojega otroka. */}

      {isStaff ? (
        <>
          <SectionTitle title="Starši" />
          <Card padded={false}>
            {data.guardians.length === 0 ? (
              <ListItem icon="person-outline" title="Igralec še nima povezanega starša" />
            ) : (
              data.guardians.map((guardian, index) => {
                const guardianName = guardian.profile?.full_name || guardian.profile?.email || 'Starš';
                return (
                  <Fragment key={guardian.user_id}>
                    {index > 0 ? <Divider /> : null}
                    <ListItem
                      title={guardianName}
                      subtitle={[guardian.profile?.email, guardian.profile?.phone]
                        .filter(Boolean)
                        .join(' · ')}
                      leading={<Avatar name={guardianName} size={40} />}
                      // gumb je POLEG vrstice, ne v njej
                      trailing={
                        <IconButton
                          icon="close-circle-outline"
                          accessibilityLabel={`Prekini povezavo s staršem ${guardianName}`}
                          color={colors.danger}
                          onPress={() => onUnlink(guardian.user_id, guardianName)}
                        />
                      }
                    />
                  </Fragment>
                );
              })
            )}
          </Card>
          {unlink.isError ? <Notice tone="danger" text={errorMessage(unlink.error)} /> : null}
          <LinkGuardianForm playerId={data.id} />
        </>
      ) : null}

      {/* brisanje sme samo admin (RLS) */}
      {role === 'admin' ? (
        <View style={styles.danger}>
          {remove.isError ? <Notice tone="danger" text={errorMessage(remove.error)} /> : null}
          <Button
            label="Izbriši igralca"
            icon="trash-outline"
            variant="danger"
            loading={remove.isPending}
            onPress={onDelete}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  danger: { gap: spacing.md, marginTop: spacing.xl },
});

import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/AuthProvider';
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
  ListItem,
  Loading,
  Notice,
  Screen,
  SectionTitle,
  spacing,
  StatGrid,
  StatTile,
  Text,
  useConfirm,
} from '@/ui';

import { PlayerRow } from '../components';
import { useDeleteTeam, usePlayers, useTeam } from '../hooks';

// Ekipa: podatki, trenerji in seznam igralcev (admin in trener te ekipe).
export function TeamScreen() {
  const { teamId } = useLocalSearchParams<{ teamId: string }>();
  const { role } = useAuth();
  const isAdmin = role === 'admin';
  const base = `/${role}/teams`;
  const team = useTeam(teamId);
  const players = usePlayers(teamId);
  const remove = useDeleteTeam();
  const { confirm, dialog } = useConfirm(); // pogovorno okno za potrditev brisanja

  if (team.isPending) {
    return (
      <Screen>
        <Loading />
      </Screen>
    );
  }
  if (team.isError) {
    return (
      <Screen>
        <ErrorState onRetry={() => team.refetch()} />
      </Screen>
    );
  }
  // null = ekipa ne obstaja ali je uporabnik ne sme videti (RLS)
  if (!team.data) {
    return (
      <Screen>
        <EmptyState
          icon="search-outline"
          title="Ekipe ni"
          message="Ekipa ne obstaja ali do nje nimate dostopa."
        />
      </Screen>
    );
  }

  const data = team.data;
  const count = players.data?.length ?? 0;
  // igralci s povezanim staršem – samo njihovi starši vidijo dogodke in dobijo obvestila
  const linked = (players.data ?? []).filter((p) => p.guardian_count > 0).length;

  const onDelete = async () => {
    const ok = await confirm({
      title: `Izbrišem ekipo ${data.name}?`,
      message: 'Igralci ostanejo v klubu, a brez ekipe. Izbrišejo se tudi vsi dogodki ekipe.',
      requireText: data.name, // dogodkov ni mogoče obnoviti, zato ime ekipe vpiše ročno
    });
    if (ok) remove.mutate(data.id, { onSuccess: () => router.dismissTo(base) });
  };

  return (
    <Screen>
      {/* naslov v glavi zaslona (zgoraj, ob puščici "Nazaj") */}
      <Stack.Screen options={{ title: data.name }} />
      {dialog}

      <Card hero>
        <View style={styles.heroRow}>
          <View style={[styles.dot, { backgroundColor: data.color }]} />
          <View style={styles.flex}>
            <Text variant="title" color={colors.onHero}>
              {data.name}
            </Text>
            {data.age_group ? <Text color={colors.heroMuted}>{data.age_group}</Text> : null}
          </View>
          <Button
            label="Uredi"
            icon="create-outline"
            size="sm"
            variant="secondary"
            onPress={() => router.push(`${base}/${data.id}/edit`)}
          />
        </View>
      </Card>

      {players.data ? (
        <StatGrid>
          <StatTile label="Igralci" value={String(count)} />
          <StatTile
            label="S povezanim staršem"
            value={`${linked} od ${count}`}
            progress={count > 0 ? linked / count : 0}
          />
        </StatGrid>
      ) : null}

      <SectionTitle title="Trenerji" />
      {data.coaches.length === 0 ? (
        <Notice
          tone="warning"
          text={
            isAdmin
              ? 'Ekipa še nima trenerja. Dodate ga pri urejanju ekipe.'
              : 'Ekipa še nima trenerja. Doda ga vodstvo kluba.'
          }
        />
      ) : (
        <Card padded={false}>
          {data.coaches.map((coach, index) => (
            <Fragment key={coach.user_id}>
              {index > 0 ? <Divider /> : null}
              <ListItem
                title={coach.profile?.full_name ?? 'Trener'}
                leading={<Avatar name={coach.profile?.full_name ?? '?'} size={40} />}
              />
            </Fragment>
          ))}
        </Card>
      )}

      <SectionTitle
        title={`Igralci (${count})`}
        action={
          <Button
            label="Dodaj igralca"
            icon="person-add-outline"
            size="sm"
            onPress={() => router.push(`${base}/${data.id}/add-player`)}
          />
        }
      />
      {players.isPending ? (
        <Loading rows={3} />
      ) : players.isError ? (
        <ErrorState onRetry={() => players.refetch()} />
      ) : count === 0 ? (
        <EmptyState icon="person-add-outline" title="Ekipa še nima igralcev" />
      ) : (
        <Card padded={false}>
          {players.data.map((player, index) => (
            <Fragment key={player.id}>
              {index > 0 ? <Divider /> : null}
              <PlayerRow
                player={player}
                subtitle={
                  player.birth_date
                    ? `${formatDate(player.birth_date)} · ${ageLabel(player.birth_date)}`
                    : undefined
                }
                onPress={() => router.push(`${base}/player/${player.id}`)}
              />
            </Fragment>
          ))}
        </Card>
      )}

      {/* brisanje sme samo admin (RLS); trenerju gumba ne pokažemo */}
      {isAdmin ? (
        <View style={styles.danger}>
          {remove.isError ? <Notice tone="danger" text={errorMessage(remove.error)} /> : null}
          <Button
            label="Izbriši ekipo"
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
  dot: { width: 14, height: 14, borderRadius: 7 },
  danger: { gap: spacing.md, marginTop: spacing.xl },
});

import { router } from 'expo-router';
import { Fragment } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { Button, Card, Divider, EmptyState, ErrorState, Loading, Screen, SectionTitle } from '@/ui';

import { PlayerRow, TeamCard } from '../components';
import { usePlayers, useTeams } from '../hooks';

// Seznam ekip (admin: vse ekipe kluba + igralci brez ekipe; trener: samo ekipe, ki jih trenira – RLS).
export function TeamsScreen() {
  const { role } = useAuth();
  const isAdmin = role === 'admin';
  const base = `/${role}/teams`; // npr. /admin/teams
  const teams = useTeams();
  const players = usePlayers();
  const withoutTeam = isAdmin ? (players.data ?? []).filter((p) => p.team_id === null) : [];

  return (
    <Screen
      title="Ekipe"
      subtitle={isAdmin ? 'Ekipe in igralci kluba' : 'Ekipe, ki jih trenirate'}
      onRefresh={() => Promise.all([teams.refetch(), players.refetch()])}
      right={
        isAdmin ? (
          <Button label="Nova ekipa" icon="add" size="sm" onPress={() => router.push(`${base}/new`)} />
        ) : undefined
      }
    >
      {teams.isPending ? (
        <Loading />
      ) : teams.isError ? (
        <ErrorState onRetry={() => teams.refetch()} />
      ) : teams.data.length === 0 ? (
        <EmptyState
          icon="shirt-outline"
          title="Še ni ekip"
          message={
            isAdmin
              ? 'Dodajte prvo ekipo, nato vanjo igralce.'
              : 'Vodstvo kluba vas mora dodati kot trenerja ekipe.'
          }
          actionLabel={isAdmin ? 'Nova ekipa' : undefined}
          onAction={isAdmin ? () => router.push(`${base}/new`) : undefined}
        />
      ) : (
        teams.data.map((team) => (
          <TeamCard key={team.id} team={team} onPress={() => router.push(`${base}/${team.id}`)} />
        ))
      )}

      {withoutTeam.length > 0 ? (
        <>
          <SectionTitle title={`Igralci brez ekipe (${withoutTeam.length})`} />
          <Card padded={false}>
            {withoutTeam.map((player, index) => (
              <Fragment key={player.id}>
                {index > 0 ? <Divider /> : null}
                <PlayerRow player={player} onPress={() => router.push(`${base}/player/${player.id}`)} />
              </Fragment>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

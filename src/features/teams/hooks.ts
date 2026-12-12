// Modul Ekipe in igralci – hooki za zaslone (TanStack Query).
//
// useQuery  = BERE podatke: naloži jih, shrani v predpomnilnik (cache) in vrne
//             { data, isPending, isError, refetch }. Zaslon samo izriše stanje.
// useMutation = SPREMENI podatke: vrne { mutate, mutateAsync, isPending, isError, error }.
//             Po uspehu "razveljavimo" (invalidate) prebrane podatke, da se naložijo na novo.
//
// Hooki delajo z IZBRANIM klubom (useAuth().club), zato ga zaslonom ni treba podajati.

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import type { ChipOption } from '@/ui';

import {
  createPlayer,
  createTeam,
  deletePlayer,
  deleteTeam,
  fetchCoachCandidates,
  fetchMyChildren,
  fetchPlayer,
  fetchPlayers,
  fetchTeam,
  fetchTeams,
  linkGuardian,
  unlinkGuardian,
  updatePlayer,
  updateTeam,
} from './api';
import type { PlayerInput, TeamInput } from './schemas';

// Ključi predpomnilnika. Vsi se začnejo s 'teams' ali 'players', da lahko po spremembi
// razveljavimo vse naenkrat (glej refreshTeamsModule).
export const teamsKeys = {
  teams: (clubId?: string) => ['teams', 'list', clubId] as const,
  team: (teamId: string) => ['teams', 'detail', teamId] as const,
  coachCandidates: (clubId?: string) => ['teams', 'coachCandidates', clubId] as const,
  players: (clubId?: string, teamId?: string) => ['players', 'list', clubId, teamId ?? 'vsi'] as const,
  player: (playerId: string) => ['players', 'detail', playerId] as const,
  myChildren: (clubId?: string, userId?: string | null) => ['players', 'children', clubId, userId] as const,
};

// Po vsaki spremembi na novo naložimo VSE podatke tega modula. Natančneje (samo spremenjeno)
// bi bilo hitreje, a bolj zapleteno – podatkov je malo, zato raje preprosto in vedno pravilno.
function refreshTeamsModule(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['teams'] }),
    queryClient.invalidateQueries({ queryKey: ['players'] }),
  ]);
}

// -------------------------------------------------------------------------------------
// Branje
// -------------------------------------------------------------------------------------

export function useTeams() {
  const { club } = useAuth();
  return useQuery({
    queryKey: teamsKeys.teams(club?.id),
    queryFn: () => fetchTeams(club!.id),
    enabled: !!club, // brez izbranega kluba ne poizvedujemo
  });
}

// Ekipe kot možnosti za ChipGroup – izbira ekipe v obrazcih in filtrih vseh modulov
// (trener dobi samo svoje ekipe – RLS). Isti predpomnilnik kot useTeams, le drugačna oblika.
export function useTeamOptions() {
  const { club } = useAuth();
  return useQuery({
    queryKey: teamsKeys.teams(club?.id),
    queryFn: () => fetchTeams(club!.id),
    enabled: !!club,
    select: (teams): ChipOption[] => teams.map((team) => ({ value: team.id, label: team.name })),
  });
}

export function useTeam(teamId: string) {
  return useQuery({ queryKey: teamsKeys.team(teamId), queryFn: () => fetchTeam(teamId) });
}

export function useCoachCandidates() {
  const { club } = useAuth();
  return useQuery({
    queryKey: teamsKeys.coachCandidates(club?.id),
    queryFn: () => fetchCoachCandidates(club!.id),
    enabled: !!club,
  });
}

// Igralci, ki jih uporabnik vidi; s teamId samo igralci te ekipe.
export function usePlayers(teamId?: string) {
  const { club } = useAuth();
  return useQuery({
    queryKey: teamsKeys.players(club?.id, teamId),
    queryFn: () => fetchPlayers(club!.id, teamId),
    enabled: !!club,
  });
}

export function useMyChildren() {
  const { club, userId } = useAuth();
  return useQuery({
    queryKey: teamsKeys.myChildren(club?.id, userId),
    queryFn: () => fetchMyChildren(club!.id, userId!),
    enabled: !!club && !!userId,
  });
}

export function usePlayer(playerId: string) {
  return useQuery({ queryKey: teamsKeys.player(playerId), queryFn: () => fetchPlayer(playerId) });
}

// -------------------------------------------------------------------------------------
// Spremembe
// -------------------------------------------------------------------------------------

export function useCreateTeam() {
  const { club } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TeamInput) => createTeam(club!.id, input),
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useUpdateTeam(teamId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TeamInput) => updateTeam(teamId, input),
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTeam,
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useCreatePlayer() {
  const { club } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlayerInput) => createPlayer(club!.id, input),
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useUpdatePlayer(playerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlayerInput) => updatePlayer(playerId, input),
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePlayer,
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useLinkGuardian(playerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => linkGuardian(playerId, email),
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

export function useUnlinkGuardian(playerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => unlinkGuardian(playerId, userId),
    onSuccess: () => refreshTeamsModule(queryClient),
  });
}

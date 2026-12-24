// Modul Koledar in dogodki – hooki za zaslone.
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { useTeams } from '@/features/teams/hooks';
import { combineDateTime, todayIso } from '@/lib/dates';

import {
  createEvents,
  deleteEvent,
  fetchEvent,
  fetchEvents,
  fetchNextEvents,
  setEventCancelled,
  updateEvent,
  type EventPeriod,
} from './api';
import type { EventInput } from './schemas';
import { canManageTeam } from './utils';

// Sprememba dogodka vpliva tudi na vpis in statistiko prisotnosti (naslov, čas, odpoved, brisanje).
function refreshEvents(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['events'] }),
    queryClient.invalidateQueries({ queryKey: ['attendance'] }),
  ]);
}

export function useEvents(period: EventPeriod, teamId?: string) {
  const { club, userId } = useAuth();
  const today = todayIso(); // v ključu, da se ob polnoči seznam naloži na novo
  return useQuery({
    queryKey: ['events', 'list', club?.id, userId, period, teamId ?? 'vse', today],
    queryFn: () => fetchEvents(club!.id, { period, teamId, startOfToday: combineDateTime(today, '00:00') }),
    enabled: !!club,
  });
}

export function useNextEvents(limit = 5) {
  const { club, userId } = useAuth();
  return useQuery({
    queryKey: ['events', 'next', club?.id, userId, limit],
    queryFn: () => fetchNextEvents(club!.id, limit),
    enabled: !!club,
  });
}

export function useEvent(eventId: string) {
  const { club, userId } = useAuth();
  return useQuery({
    queryKey: ['events', 'detail', club?.id, userId, eventId],
    queryFn: () => fetchEvent(club!.id, eventId),
    enabled: !!club,
  });
}

// Ekipe, ki jim uporabnik sme dodajati dogodke (admin vse, trener samo tiste, ki jih trenira)
export function useManagedTeams() {
  const { role, userId } = useAuth();
  const teams = useTeams();
  return { ...teams, data: teams.data?.filter((team) => canManageTeam(role, userId, team)) };
}

export function useCreateEvents() {
  const { club } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) => createEvents(club!.id, input),
    onSuccess: () => refreshEvents(queryClient),
  });
}

export function useUpdateEvent(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) => updateEvent(eventId, input),
    onSuccess: () => refreshEvents(queryClient),
  });
}

export function useSetEventCancelled(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (cancelled: boolean) => setEventCancelled(eventId, cancelled),
    onSuccess: () => refreshEvents(queryClient),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEvent,
    // osveževanja ne čakamo: sicer bi zaslon pred odhodom za trenutek pokazal "Dogodka ni"
    onSuccess: () => {
      void refreshEvents(queryClient);
    },
  });
}

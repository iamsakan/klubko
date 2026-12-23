import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';

import { fetchResponses, fetchResponseEvents, respond } from './api';
import type { ResponseInput } from './schemas';

export function useResponses(eventId: string) {
  const { club, session } = useAuth();
  return useQuery({
    queryKey: ['responses', club?.id, session?.user.id, 'detail', eventId],
    queryFn: () => fetchResponses(eventId, club!.id),
    enabled: !!club,
  });
}

export function useResponseEvents(upcoming: boolean) {
  const { club, session } = useAuth();
  return useQuery({
    queryKey: ['responses', club?.id, session?.user.id, 'list', upcoming],
    queryFn: () => fetchResponseEvents(club!.id, upcoming),
    enabled: !!club,
  });
}

export function useRespond(eventId: string, playerId: string) {
  const { session } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ResponseInput) => respond(eventId, playerId, session!.user.id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['responses'] }),
  });
}

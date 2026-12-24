import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';

import { respond } from './api';
import type { ResponseInput } from './schemas';

export function useRespond(eventId: string, playerId: string) {
  const { session } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ResponseInput) => respond(eventId, playerId, session!.user.id, input),
    // odgovori se naložijo skupaj z dogodki
    onSuccess: () => client.invalidateQueries({ queryKey: ['events'] }),
  });
}

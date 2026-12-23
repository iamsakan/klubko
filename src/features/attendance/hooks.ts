import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import { isStaff } from '@/lib/roles';

import { fetchEventAttendance, fetchPlayerAttendance, saveAttendance } from './api';
import type { AttendanceInput } from './schemas';

export function useEventAttendance(eventId: string) {
  const { club, userId, role } = useAuth();
  return useQuery({
    queryKey: ['attendance', 'event', club?.id, userId, eventId],
    enabled: !!club && isStaff(role),
    queryFn: () => fetchEventAttendance(club!.id, eventId),
  });
}
export function usePlayerAttendance(playerId: string) {
  const { club, userId } = useAuth();
  return useQuery({
    queryKey: ['attendance', 'player', club?.id, userId, playerId],
    enabled: !!club,
    queryFn: () => fetchPlayerAttendance(club!.id, playerId),
  });
}
export function useSaveAttendance(eventId: string) {
  const { userId } = useAuth();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (entries: AttendanceInput[]) => saveAttendance(eventId, userId!, entries),
    onSuccess: () => client.invalidateQueries({ queryKey: ['attendance'] }),
  });
}

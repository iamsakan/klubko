import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthProvider';
import type { ClubRole } from '@/features/auth/api';

import { fetchClubMembers, removeClubMember, updateClubMemberRole } from './api';

function invalidateClubQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  clubId?: string,
  userId?: string | null,
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['clubMembers', clubId] }),
    queryClient.invalidateQueries({ queryKey: ['memberships', userId] }),
    queryClient.invalidateQueries({ queryKey: ['teams'] }),
    queryClient.invalidateQueries({ queryKey: ['players'] }),
  ]);
}

export function useClubMembers() {
  const { club } = useAuth();
  return useQuery({
    queryKey: ['clubMembers', club?.id],
    queryFn: () => fetchClubMembers(club!.id),
    enabled: !!club,
  });
}

export function useUpdateClubMemberRole() {
  const { club, userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId: memberId, role }: { userId: string; role: ClubRole }) =>
      updateClubMemberRole(club!.id, memberId, role),
    onSuccess: () => invalidateClubQueries(queryClient, club?.id, userId),
  });
}

export function useRemoveClubMember() {
  const { club, userId } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => removeClubMember(club!.id, memberId),
    onSuccess: () => invalidateClubQueries(queryClient, club?.id, userId),
  });
}

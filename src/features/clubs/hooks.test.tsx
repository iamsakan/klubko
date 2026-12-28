import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { removeClubMember, updateClubMemberRole } from './api';
import { useRemoveClubMember, useUpdateClubMemberRole } from './hooks';

jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({ club: { id: 'club-1' }, userId: 'admin-1' }),
}));
jest.mock('./api', () => ({
  fetchClubMembers: jest.fn(),
  removeClubMember: jest.fn(),
  updateClubMemberRole: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

it.each(['role', 'remove'] as const)(
  'po spremembi članstva (%s) osveži ekipe in razveljavi povezane podatke',
  async (change) => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const teamKey = ['teams', 'list', 'club-1'];
    const detailKey = ['teams', 'detail', 'team-1'];
    const candidatesKey = ['teams', 'coachCandidates', 'club-1'];
    const playerKey = ['players', 'detail', 'player-1'];
    client.setQueryData(detailKey, { coach: 'Trener' });
    client.setQueryData(candidatesKey, ['Trener']);
    client.setQueryData(playerKey, { guardian: 'Trener' });
    let coaches = ['Trener'];
    const fetchTeams = jest.fn(async () => coaches);
    jest.mocked(updateClubMemberRole).mockImplementation(async () => {
      coaches = [];
      return 'member-1';
    });
    jest.mocked(removeClubMember).mockImplementation(async () => {
      coaches = [];
      return 'member-1';
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = await renderHook(
      () => ({
        teams: useQuery({ queryKey: teamKey, queryFn: fetchTeams }),
        update: useUpdateClubMemberRole(),
        remove: useRemoveClubMember(),
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.teams.data).toEqual(['Trener']));
    await act(async () => {
      if (change === 'role') {
        await result.current.update.mutateAsync({ userId: 'member-1', role: 'stars' });
      } else {
        await result.current.remove.mutateAsync('member-1');
      }
    });

    await waitFor(() => expect(result.current.teams.data).toEqual([]));
    expect(fetchTeams).toHaveBeenCalledTimes(2);
    for (const key of [detailKey, candidatesKey, playerKey]) {
      expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    }
    client.clear();
  },
);

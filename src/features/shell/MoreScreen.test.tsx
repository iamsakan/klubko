import { fireEvent, render, screen } from '@testing-library/react-native';

import { MoreScreen } from './MoreScreen';

const mockPush = jest.fn();
let mockRole: 'admin' | 'trener' | 'stars' = 'admin';
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({
    profile: { full_name: 'Ana Novak', email: 'ana@example.test' },
    club: { id: 'club-1', name: 'Klub' },
    role: mockRole,
    memberships: [],
    selectClub: jest.fn(),
    signOut: jest.fn(),
  }),
}));
jest.mock('@/features/auth/DeleteAccountButton', () => ({ DeleteAccountButton: () => null }));
jest.mock('@/features/clubs/JoinCodesCard', () => ({ JoinCodesCard: () => null }));

beforeEach(() => {
  jest.clearAllMocks();
});

it.each(['admin', 'trener', 'stars'] as const)('odpre profil za vlogo %s', async (role) => {
  mockRole = role;
  await render(<MoreScreen />);
  await fireEvent.press(screen.getByRole('button', { name: 'Moj profil' }));
  expect(mockPush).toHaveBeenCalledWith(`/${role}/more/profile`);
});

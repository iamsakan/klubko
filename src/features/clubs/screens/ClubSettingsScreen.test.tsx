import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { deleteClub, fetchClubSettings, updateClubSettings } from '../api';
import { ClubSettingsScreen } from './ClubSettingsScreen';

const mockRefresh = jest.fn();
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ router: { replace: (...args: unknown[]) => mockReplace(...args) } }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({ club: { id: 'club-1' }, role: 'admin', refresh: mockRefresh }),
}));
jest.mock('../api', () => ({
  fetchClubSettings: jest.fn(),
  updateClubSettings: jest.fn(),
  deleteClub: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(fetchClubSettings).mockResolvedValue({
    name: 'Klub',
    city: null,
    payment_recipient: null,
    iban: null,
  });
  mockRefresh.mockResolvedValue(undefined);
});

async function openSettings() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  await render(
    <QueryClientProvider client={client}>
      <ClubSettingsScreen />
    </QueryClientProvider>,
  );
  await screen.findByDisplayValue('Klub');
}

it('zavrne neveljaven IBAN in po shranjevanju osveži članstva', async () => {
  jest.mocked(updateClubSettings).mockResolvedValue(undefined);
  await openSettings();
  await fireEvent.changeText(screen.getByLabelText('IBAN (neobvezno)'), 'napačen');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani' }));
  expect(screen.getByText('Vnesite IBAN v veljavni obliki.')).toBeTruthy();
  expect(updateClubSettings).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByLabelText('IBAN (neobvezno)'), 'si56 1910 0000 1234 438');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani' }));
  await waitFor(() => expect(mockRefresh).toHaveBeenCalled());
  expect(updateClubSettings).toHaveBeenCalledWith(
    'club-1',
    expect.objectContaining({ iban: 'SI56191000001234438' }),
  );
});

it('za izbris zahteva ime kluba in po potrditvi preusmeri', async () => {
  jest.mocked(deleteClub).mockResolvedValue(undefined);
  await openSettings();
  await fireEvent.press(screen.getByRole('button', { name: 'Izbriši klub' }));
  const confirmButton = screen.getByRole('button', { name: 'Izbriši klub', disabled: true });
  expect(confirmButton).toBeDisabled();
  await fireEvent.changeText(screen.getByLabelText('Za potrditev vpišite »Klub«'), 'Klub');
  await fireEvent.press(confirmButton);
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/'));
  expect(deleteClub).toHaveBeenCalledWith('club-1');
  expect(mockRefresh).toHaveBeenCalled();
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { updatePassword, updateProfile } from '../api';
import { ProfileScreen } from './ProfileScreen';

const mockRefresh = jest.fn();
const mockProfile: { full_name: string; phone: string | null } = { full_name: 'Ana Novak', phone: null };
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/lib/supabase', () => ({ supabase: {} }));
jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({
    userId: 'user-1',
    profile: mockProfile,
    loading: false,
    refresh: mockRefresh,
  }),
}));
jest.mock('../api', () => ({
  updateProfile: jest.fn(),
  updatePassword: jest.fn(),
  authErrorMessage: jest.requireActual('../api').authErrorMessage,
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockRefresh.mockResolvedValue(undefined);
  mockProfile.full_name = 'Ana Novak';
  mockProfile.phone = null;
  jest.mocked(updateProfile).mockImplementation(async (id, input) => ({
    id,
    full_name: input.fullName,
    phone: input.phone === undefined ? mockProfile.phone : input.phone || null,
    email: 'ana@example.test',
  }));
});

async function openProfile() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  client.setQueryData(['teams', 'detail', 'team-1'], { coach: 'Ana Novak' });
  client.setQueryData(['players', 'detail', 'player-1'], { guardian: 'Ana Novak' });
  client.setQueryData(['clubMembers', 'club-1'], ['Ana Novak']);
  await render(
    <QueryClientProvider client={client}>
      <ProfileScreen />
    </QueryClientProvider>,
  );
  return client;
}

it('shrani očiščen profil, osveži prijavljenega uporabnika in povezane sezname', async () => {
  const client = await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Ime in priimek'), '  Ana Kovač  ');
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), '031234567');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(await screen.findByText('Profil je shranjen.')).toBeTruthy();
  expect(updateProfile).toHaveBeenCalledWith('user-1', { fullName: 'Ana Kovač', phone: '031 234 567' });
  expect(mockRefresh).toHaveBeenCalled();
  for (const key of [
    ['teams', 'detail', 'team-1'],
    ['players', 'detail', 'player-1'],
    ['clubMembers', 'club-1'],
  ]) {
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
  }
});

it('ob napaki pri osveževanju ohrani shranjeno ime in pokaže opozorilo', async () => {
  const client = await openProfile();
  mockRefresh.mockImplementation(async () => {
    try {
      await client.fetchQuery({
        queryKey: ['profile', 'user-1'],
        queryFn: async () => {
          throw new Error('offline');
        },
        retry: false,
      });
    } catch {
      // AuthProvider.refetch napako običajno vrne v stanju poizvedbe.
    }
  });
  await fireEvent.changeText(screen.getByLabelText('Ime in priimek'), 'Novo ime');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(
    await screen.findByText('Profil je shranjen, vendar nekaterih podatkov ni bilo mogoče osvežiti.'),
  ).toBeTruthy();
  expect(client.getQueryData(['profile', 'user-1'])).toEqual(
    expect.objectContaining({ full_name: 'Novo ime' }),
  );
});

it('dovoli spremembo imena ob nespremenjeni stari neveljavni številki', async () => {
  mockProfile.phone = 'stara številka';
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Ime in priimek'), 'Novo ime');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(await screen.findByText('Profil je shranjen.')).toBeTruthy();
  expect(updateProfile).toHaveBeenCalledWith('user-1', { fullName: 'Novo ime' });
});

it('zahteva veljavno številko, če uporabnik spremeni staro neveljavno številko', async () => {
  mockProfile.phone = 'stara številka';
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), '123');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(screen.getByText('Vnesite veljavno telefonsko številko.')).toBeTruthy();
  expect(updateProfile).not.toHaveBeenCalled();
});

it('omogoči odstranitev obstoječe številke', async () => {
  mockProfile.phone = 'stara številka';
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), '');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(await screen.findByText('Profil je shranjen.')).toBeTruthy();
  expect(updateProfile).toHaveBeenCalledWith('user-1', { fullName: 'Ana Novak', phone: '' });
});

it('ne shrani neveljavnega imena ali predolge telefonske številke', async () => {
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Ime in priimek'), 'A');
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), '1'.repeat(31));
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(screen.getByText('Vpišite ime in priimek')).toBeTruthy();
  expect(screen.getByText('Telefonska številka je predolga')).toBeTruthy();
  expect(updateProfile).not.toHaveBeenCalled();
});

it('zahteva ujemanje gesel in po uspešni spremembi počisti polji', async () => {
  jest.mocked(updatePassword).mockResolvedValue(undefined);
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Novo geslo'), 'NovoGeslo123');
  await fireEvent.changeText(screen.getByLabelText('Ponovite geslo'), 'DrugoGeslo123');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani geslo' }));
  expect(screen.getByText('Gesli se ne ujemata')).toBeTruthy();
  expect(updatePassword).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Ponovite geslo'), 'NovoGeslo123');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani geslo' }));
  await waitFor(() => expect(updatePassword).toHaveBeenCalledWith('NovoGeslo123'));
  expect(await screen.findByText('Geslo je posodobljeno.')).toBeTruthy();
  expect(screen.getByLabelText('Novo geslo')).toHaveProp('value', '');
  expect(screen.getByLabelText('Ponovite geslo')).toHaveProp('value', '');
});

it('prikaže napako, če sprememba gesla ni uspela', async () => {
  jest.mocked(updatePassword).mockRejectedValue(new Error('auth'));
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Novo geslo'), 'NovoGeslo123');
  await fireEvent.changeText(screen.getByLabelText('Ponovite geslo'), 'NovoGeslo123');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani geslo' }));
  expect(await screen.findByText('Prišlo je do napake. Poskusite znova.')).toBeTruthy();
});

it('pokaže sporočilo, ko strežnik zavrne enako geslo', async () => {
  jest.mocked(updatePassword).mockRejectedValue({ code: 'same_password' });
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Novo geslo'), 'NovoGeslo123');
  await fireEvent.changeText(screen.getByLabelText('Ponovite geslo'), 'NovoGeslo123');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani geslo' }));
  expect(await screen.findByText('Novo geslo mora biti drugačno od starega.')).toBeTruthy();
  expect(screen.queryByText('Geslo je posodobljeno.')).toBeNull();
});

it('med vnosom oblikuje mednarodno telefonsko številko', async () => {
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), '+14155552671');
  expect(screen.getByLabelText('Telefon (neobvezno)')).toHaveProp('value', '+1 415 555 2671');
});

it('ob shranjevanju zavrne neveljavno telefonsko številko', async () => {
  await openProfile();
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), '123');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani profil' }));
  expect(screen.getByText('Vnesite veljavno telefonsko številko.')).toBeTruthy();
  expect(updateProfile).not.toHaveBeenCalled();
});

it('pri največji dolžini telefona ne izgubi števk zaradi oblikovanja', async () => {
  await openProfile();
  const phone = '+12345678901234567890123456789';
  await fireEvent.changeText(screen.getByLabelText('Telefon (neobvezno)'), phone);
  expect(screen.getByLabelText('Telefon (neobvezno)')).toHaveProp('value', phone);
});

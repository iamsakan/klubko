import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { deleteAccount } from './api';
import { DeleteAccountButton } from './DeleteAccountButton';

const mockSignOut = jest.fn();
jest.mock('./AuthProvider', () => ({ useAuth: () => ({ signOut: mockSignOut }) }));
jest.mock('./api', () => ({ deleteAccount: jest.fn() }));

async function openDialog() {
  await render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } })}>
      <DeleteAccountButton />
    </QueryClientProvider>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Izbriši račun' }));
}

async function confirmDeletion() {
  await fireEvent.changeText(screen.getByLabelText('Za potrditev vpišite »IZBRIŠI«'), 'IZBRIŠI');
  await fireEvent.press(screen.getByRole('button', { name: 'Izbriši' }));
}

beforeEach(() => {
  jest.clearAllMocks();
});

it('ob preklicu ne izbriše računa', async () => {
  await openDialog();
  expect(screen.getByRole('button', { name: 'Izbriši' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Prekliči' }));
  expect(deleteAccount).not.toHaveBeenCalled();
  expect(mockSignOut).not.toHaveBeenCalled();
});

it('po potrditvi izbriše račun in odjavi uporabnika', async () => {
  jest.mocked(deleteAccount).mockResolvedValueOnce(undefined);
  await openDialog();
  await confirmDeletion();
  await waitFor(() => expect(mockSignOut).toHaveBeenCalledTimes(1));
  expect(deleteAccount).toHaveBeenCalledTimes(1);
});

it('zadnjemu članu vodstva pojasni zavrnitev in ga ne odjavi', async () => {
  jest.mocked(deleteAccount).mockRejectedValueOnce({ code: 'last_admin' });
  await openDialog();
  await confirmDeletion();
  expect(await screen.findByText('Najprej predajte vodenje kluba ali izbrišite klub.')).toBeTruthy();
  expect(mockSignOut).not.toHaveBeenCalled();
});

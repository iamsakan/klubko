import { fireEvent, render, screen } from '@testing-library/react-native';

import type { AttendanceEvent } from '../api';
import { AttendanceForm } from './AttendanceForm';

const event: AttendanceEvent = {
  id: '1',
  title: 'Trening',
  starts_at: '2026-09-10T12:00:00Z',
  cancelled: false,
  team: {
    name: 'U10',
    players: [
      { id: 'a', first_name: 'Nik', last_name: 'Novak' },
      { id: 'b', first_name: 'Luka', last_name: 'Kos' },
    ],
  },
  attendance: [{ player_id: 'a', status: 'zamuda', note: 'Avtobus' }],
};

it('Vsi prisotni označi celo ekipo in ohrani opombe', async () => {
  const submit = jest.fn();
  await render(<AttendanceForm event={event} error={null} submitting={false} onSubmit={submit} />);
  expect(screen.getByRole('checkbox', { name: 'Zamuda', checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByText('Vsi prisotni'));
  await fireEvent.press(screen.getByText('Shrani'));
  expect(submit).toHaveBeenCalledWith(
    [
      { player_id: 'a', status: 'prisoten', note: 'Avtobus' },
      { player_id: 'b', status: 'prisoten', note: null },
    ],
    expect.any(Function),
  );
});

it('shrani samo spremenjenega igralca', async () => {
  const submit = jest.fn();
  await render(<AttendanceForm event={event} error={null} submitting={false} onSubmit={submit} />);
  await fireEvent.press(screen.getAllByRole('checkbox', { name: 'Odsoten' })[1]);
  await fireEvent.press(screen.getByText('Shrani prisotnost'));
  expect(submit).toHaveBeenCalledWith(
    [{ player_id: 'b', status: 'odsoten', note: null }],
    expect.any(Function),
  );
});

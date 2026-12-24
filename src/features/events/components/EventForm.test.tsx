import { fireEvent, render, screen } from '@testing-library/react-native';

import type { ClubEvent } from '../api';
import { EventForm } from './EventForm';

const event: ClubEvent = {
  id: '1',
  title: 'Tekma',
  type: 'tekma',
  starts_at: '2027-03-14T16:00:00+00:00',
  ends_at: null,
  location: 'Stadion',
  notes: null,
  cancelled: false,
  team: { id: 'u10', name: 'U10', color: '#138A5E', coaches: [], players: [] },
  responses: [],
};

it('nov dogodek: edina ekipa je že izbrana, nepopoln obrazec se ne odda', async () => {
  const onSubmit = jest.fn();
  await render(
    <EventForm
      teamOptions={[{ value: 'u10', label: 'U10' }]}
      submitLabel="Dodaj"
      submitting={false}
      onSubmit={onSubmit}
    />,
  );
  expect(screen.getByRole('checkbox', { name: 'U10' })).toBeChecked();
  await fireEvent.press(screen.getByRole('button', { name: 'Dodaj' }));
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getByText('Vpišite datum v obliki 12. 3. 2027')).toBeOnTheScreen();
});

it('urejanje: pokaže obstoječe vrednosti in odda spremembo brez izbire ekipe', async () => {
  const onSubmit = jest.fn();
  await render(<EventForm event={event} submitLabel="Shrani" submitting={false} onSubmit={onSubmit} />);
  expect(screen.queryByText('Ekipa')).toBeNull();
  expect(screen.getByDisplayValue('14. 3. 2027')).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByDisplayValue('17:00'), '18:00');
  await fireEvent.press(screen.getByRole('button', { name: 'Shrani' }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      teamId: 'u10',
      title: 'Tekma',
      occurrences: [{ startsAt: '2027-03-14T17:00:00.000Z', endsAt: null }],
    }),
  );
});

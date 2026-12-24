import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Player } from '../api';
import { PlayerForm } from './PlayerForm';

const CONSENT = 'Potrjujem, da ima klub privolitev staršev za obdelavo podatkov otroka.';
const player: Player = {
  id: 'd0000000-0000-4000-8000-000000000001',
  club_id: 'c0000000-0000-4000-8000-000000000001',
  team_id: 'u10',
  first_name: 'Nik',
  last_name: 'Novak',
  birth_date: null,
  jersey_number: 7,
  guardian_consent_at: null,
  team: { id: 'u10', name: 'Cicibani', color: '#138A5E' },
};

async function renderForm(existing?: Player) {
  const onSubmit = jest.fn();
  await render(
    <PlayerForm
      player={existing}
      teamOptions={[{ value: 'u10', label: 'Cicibani' }]}
      defaultTeamId="u10"
      allowNoTeam={false}
      submitLabel="Shrani"
      submitting={false}
      onSubmit={onSubmit}
    />,
  );
  return onSubmit;
}
const save = () => fireEvent.press(screen.getByRole('button', { name: 'Shrani' }));

describe('PlayerForm', () => {
  it('novega igralca ne doda brez privolitve staršev', async () => {
    const onSubmit = await renderForm();
    await fireEvent.changeText(screen.getByLabelText('Ime'), 'Eva');
    await fireEvent.changeText(screen.getByLabelText('Priimek'), 'Kos');
    await save();
    expect(screen.getByText('Brez privolitve staršev igralca ne morete dodati')).toBeOnTheScreen();
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('checkbox', { name: CONSENT }));
    await save();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ firstName: 'Eva', guardianConsent: true }),
    );
  });

  it('obstoječega igralca brez zapisa lahko uredimo tudi brez potrditve', async () => {
    const onSubmit = await renderForm(player);
    expect(screen.getByRole('checkbox', { name: CONSENT })).toBeOnTheScreen();
    await save();
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ guardianConsent: false }));
  });

  it('po potrditvi vprašanja ne ponovi', async () => {
    await renderForm({ ...player, guardian_consent_at: '2026-12-24T09:00:00Z' });
    expect(screen.queryByRole('checkbox', { name: CONSENT })).toBeNull();
  });
});

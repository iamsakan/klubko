import { fireEvent, render, screen } from '@testing-library/react-native';

import { ConfirmDialog } from './ConfirmDialog';

describe('ConfirmDialog', () => {
  it('z requireText je gumb omogočen šele, ko je besedilo vpisano', async () => {
    const onConfirm = jest.fn();
    await render(
      <ConfirmDialog
        visible
        title="Izbrišem ekipo Cicibani?"
        message="Izbrišejo se tudi vsi dogodki ekipe."
        requireText="Cicibani"
        onConfirm={onConfirm}
        onCancel={jest.fn()}
      />,
    );

    const confirm = screen.getByRole('button', { name: 'Izbriši' });
    expect(confirm).toBeDisabled();

    // velike in male črke ter presledki na koncu niso pomembni
    await fireEvent.changeText(screen.getByLabelText('Za potrditev vpišite »Cicibani«'), 'cicibani ');
    expect(confirm).toBeEnabled();

    await fireEvent.press(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

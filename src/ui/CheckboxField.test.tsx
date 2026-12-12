import { fireEvent, render, screen } from '@testing-library/react-native';

import { CheckboxField } from './CheckboxField';

describe('CheckboxField', () => {
  it('ob pritisku javi novo vrednost in pokaže napako', async () => {
    const onChange = jest.fn();
    await render(
      <CheckboxField
        label="Višja vrednost je boljša"
        checked={false}
        onChange={onChange}
        error="Obvezno polje"
      />,
    );

    const box = screen.getByRole('checkbox', { name: 'Višja vrednost je boljša' });
    expect(box).not.toBeChecked();
    await fireEvent.press(box);

    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByText('Obvezno polje')).toBeTruthy();
  });
});

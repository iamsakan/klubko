import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './Button';

// Primer testa komponente: gumb narišemo, ga poiščemo kot uporabnik (po vlogi in napisu)
// in preverimo, kaj se zgodi ob pritisku. render in fireEvent sta asinhrona (await). Nov test dodaš kot datoteko <Ime>.test.tsx ob komponenti.
describe('Button', () => {
  it('pokaže napis in ob pritisku pokliče onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Shrani" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Shrani' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('med shranjevanjem (loading) je onemogočen in ne pokliče onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Shrani" onPress={onPress} loading />);

    const button = screen.getByRole('button', { name: 'Shrani' });
    await fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });
});

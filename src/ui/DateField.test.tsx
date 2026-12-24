import { fireEvent, render, screen } from '@testing-library/react-native';

import { DateField } from './DateField';

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

describe('DateField', () => {
  it('odpre koledar pri vpisanem datumu in izbrani dan zapiše po slovensko', async () => {
    const onChangeText = jest.fn();
    await render(<DateField label="Datum" value="14. 12. 2026" onChangeText={onChangeText} />);
    await press('Datum: odpri koledar');
    expect(screen.getByText('december 2026')).toBeOnTheScreen();
    await press('Naslednji mesec'); // čez novo leto
    expect(screen.getByText('januar 2027')).toBeOnTheScreen();
    await press('7. 1. 2027');
    expect(onChangeText).toHaveBeenCalledWith('7. 1. 2027');
    expect(screen.queryByText('januar 2027')).toBeNull(); // okno se zapre
  });

  it('premakne mesec in leto nazaj, preklic pa ne spremeni datuma', async () => {
    const onChangeText = jest.fn();
    await render(<DateField label="Datum" value="14. 1. 2027" onChangeText={onChangeText} />);
    await press('Datum: odpri koledar');
    await press('Prejšnji mesec');
    await press('Prejšnje leto');
    expect(screen.getByText('december 2025')).toBeOnTheScreen();
    await press('Prekliči');
    expect(screen.queryByText('december 2025')).toBeNull();
    expect(onChangeText).not.toHaveBeenCalled();
  });
});

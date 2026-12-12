import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Clipboard from 'expo-clipboard';

import { CopyButton } from './CopyButton';

// pravega odložišča v testu ni – nadomestimo ga z lažno funkcijo
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));

describe('CopyButton', () => {
  it('kopira besedilo in pokaže "Kopirano"', async () => {
    await render(<CopyButton value="STARSI2026" what="kodo za starše" />);

    await fireEvent.press(screen.getByRole('button', { name: 'Kopiraj kodo za starše' }));

    expect(Clipboard.setStringAsync).toHaveBeenCalledWith('STARSI2026');
    expect(await screen.findByRole('button', { name: 'Kopirano' })).toBeTruthy();
  });
});

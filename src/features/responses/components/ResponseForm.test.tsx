import { fireEvent, render, screen } from '@testing-library/react-native';

import { ResponseForm } from './ResponseForm';

const props = {
  player: { id: '1', name: 'Nik Novak', answer: { player_id: '1', coming: false, reason: 'Šola' } },
  closed: false,
  pendingComing: undefined,
  error: null,
  saved: false,
};

it('prikaže prejšnji razlog in odda spremenjen odgovor', async () => {
  const onSubmit = jest.fn();
  await render(<ResponseForm {...props} onSubmit={onSubmit} />);
  await fireEvent.changeText(screen.getByDisplayValue('Šola'), '');
  await fireEvent.press(screen.getByRole('button', { name: 'Pride' }));
  expect(onSubmit).toHaveBeenCalledWith({ coming: true, reason: null });
});

it('po zaprtju onemogoči oba odgovora', async () => {
  await render(<ResponseForm {...props} closed onSubmit={jest.fn()} />);
  for (const name of ['Pride', 'Ne pride']) expect(screen.getByRole('button', { name })).toBeDisabled();
});

it.each([true, false])('med shranjevanjem odgovora %s se vrti le izbrani gumb', async (coming) => {
  await render(<ResponseForm {...props} pendingComing={coming} onSubmit={jest.fn()} />);
  for (const name of ['Pride', 'Ne pride']) {
    const button = screen.getByRole('button', { name, busy: coming === (name === 'Pride') });
    expect(button).toBeDisabled();
  }
});

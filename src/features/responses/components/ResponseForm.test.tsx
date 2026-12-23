import { fireEvent, render, screen } from '@testing-library/react-native';

import { ResponseForm } from './ResponseForm';

const props = {
  player: { id: '1', name: 'Nik Novak', answer: { player_id: '1', coming: false, reason: 'Šola' } },
  closed: false,
  submitting: false,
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

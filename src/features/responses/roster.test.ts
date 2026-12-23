import { roster } from './roster';

it('upošteva le trenutno ekipo in razlikuje zavrnitev od manjkajočega odgovora', () => {
  const players = roster({
    id: '1',
    title: 'Tekma',
    starts_at: '2027-01-01',
    location: null,
    cancelled: false,
    team: {
      name: 'U10',
      players: [
        { id: '1', first_name: 'Nik', last_name: 'Novak' },
        { id: '2', first_name: 'Ana', last_name: 'Novak' },
      ],
    },
    responses: [
      { player_id: '1', coming: false, reason: 'Šola' },
      { player_id: '3', coming: true, reason: null },
    ],
  });
  expect(players.map((p) => [p.name, p.answer?.coming])).toEqual([
    ['Ana Novak', undefined],
    ['Nik Novak', false],
  ]);
});

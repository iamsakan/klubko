import { eventSchema, weeklyDates, type EventValues } from './schemas';

const values: EventValues = {
  teamId: 'u10',
  type: 'trening',
  title: '',
  date: '14. 3. 2027',
  start: '17:00',
  end: '18:30',
  location: ' Kodeljevo ',
  notes: '',
  repeat: false,
  repeatUntil: '',
};
const errors = (patch: Partial<EventValues>) => {
  const result = eventSchema.safeParse({ ...values, ...patch });
  return Object.fromEntries((result.error?.issues ?? []).map((i) => [String(i.path[0]), i.message]));
};

describe('eventSchema', () => {
  it('pretvori vrednosti za bazo in prazen naslov nadomesti z vrsto', () => {
    expect(eventSchema.parse(values)).toEqual({
      teamId: 'u10',
      type: 'trening',
      title: 'Trening',
      location: 'Kodeljevo',
      notes: null,
      occurrences: [{ startsAt: '2027-03-14T16:00:00.000Z', endsAt: '2027-03-14T17:30:00.000Z' }],
    });
    expect(eventSchema.parse({ ...values, end: '' }).occurrences[0].endsAt).toBeNull();
  });

  it('pokaže napake pri vseh napačnih poljih hkrati', () => {
    expect(errors({ teamId: '', title: 'A', date: '31. 2. 2027', start: '25:00', end: 'abc' })).toEqual({
      teamId: 'Izberite ekipo',
      title: 'Naslov mora imeti vsaj 2 znaka',
      date: 'Vpišite datum v obliki 12. 3. 2027',
      start: 'Vpišite uro v obliki 17:00',
      end: 'Vpišite uro v obliki 17:00',
    });
  });

  it('zavrne konec pred začetkom ali ob istem času', () => {
    for (const end of ['16:00', '17:00'])
      expect(errors({ end })).toEqual({ end: 'Konec mora biti po začetku' });
    expect(errors({ start: '9:30', end: '10:00' })).toEqual({});
  });

  it('ponavlja vsak teden ob isti uri tudi po premiku na poletni čas', () => {
    const { occurrences } = eventSchema.parse({
      ...values,
      end: '',
      repeat: true,
      repeatUntil: '28. 3. 2027',
    });
    expect(occurrences.map((o) => o.startsAt)).toEqual([
      '2027-03-14T16:00:00.000Z',
      '2027-03-21T16:00:00.000Z',
      '2027-03-28T15:00:00.000Z', // od 28. 3. velja poletni čas: 17:00 = 15:00 UTC
    ]);
  });

  it('preveri zadnji datum ponavljanja', () => {
    expect(errors({ repeat: true })).toEqual({ repeatUntil: 'Vpišite datum v obliki 12. 3. 2027' });
    expect(errors({ repeat: true, repeatUntil: '13. 3. 2027' })).toEqual({
      repeatUntil: 'Datum mora biti po prvem dogodku',
    });
    expect(errors({ repeat: true, repeatUntil: '14. 3. 2072' })).toEqual({
      repeatUntil: 'Dogodek lahko ponavljate največ eno leto',
    });
  });
});

it('weeklyDates vključi zadnji dan in preskoči v novo leto', () => {
  expect(weeklyDates('2026-12-24', '2027-01-07')).toEqual(['2026-12-24', '2026-12-31', '2027-01-07']);
});

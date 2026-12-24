import type { AttendedEvent } from './api';
import { invoiceTotals, recentAttendance } from './stats';

beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2027-03-14T10:00:00Z') });
});
afterEach(() => {
  jest.useRealTimers();
});

describe('invoiceTotals', () => {
  it('sešteje odprte račune in posebej zapadle', () => {
    expect(
      invoiceTotals([
        { amount_cents: 3500, due_on: '2027-03-24' },
        { amount_cents: 2050, due_on: '2027-03-14' }, // rok je danes: še ni zapadel
        { amount_cents: 3500, due_on: '2027-03-13' },
      ]),
    ).toEqual({ count: 3, cents: 9050, overdueCount: 1, overdueCents: 3500 });
  });

  it('brez računov vrne ničle', () => {
    expect(invoiceTotals([])).toEqual({ count: 0, cents: 0, overdueCount: 0, overdueCents: 0 });
  });
});

describe('recentAttendance', () => {
  const event = (
    team_id: string,
    starts_at: string,
    statuses: AttendedEvent['attendance'][number]['status'][],
  ): AttendedEvent => ({
    id: starts_at,
    team_id,
    title: 'Trening',
    starts_at,
    attendance: statuses.map((status, index) => ({ player_id: `igralec-${index}`, status })),
  });
  const events = [
    event('u10', '2027-03-10T17:00:00Z', ['prisoten', 'zamuda', 'opravicen']),
    event('u10', '2027-03-03T17:00:00Z', ['odsoten']),
    event('u10', '2027-02-10T17:00:00Z', ['odsoten']), // starejše od 30 dni
    event('u12', '2027-03-10T17:00:00Z', ['odsoten']),
    event('u14', '2027-03-10T17:00:00Z', []),
  ];

  it('zamudo šteje kot prihod in upošteva samo zadnjih 30 dni ekipe', () => {
    expect(recentAttendance(events, { teamId: 'u10' })).toBe(0.5);
  });

  it('loči 0 % od ekipe brez vpisov', () => {
    expect(recentAttendance(events, { teamId: 'u12' })).toBe(0);
    expect(recentAttendance(events, { teamId: 'u14' })).toBeUndefined();
  });

  it('za igralca upošteva samo njegove vpise v vseh ekipah', () => {
    // igralec-0: prisoten in odsoten (u10), odsoten (u12)
    expect(recentAttendance(events, { playerId: 'igralec-0' })).toBeCloseTo(1 / 3);
    expect(recentAttendance(events, { playerId: 'igralec-1' })).toBe(1);
    expect(recentAttendance(events, { playerId: 'neznan' })).toBeUndefined();
  });
});

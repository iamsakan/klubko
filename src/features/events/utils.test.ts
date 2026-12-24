import type { ClubEvent } from './api';
import { canManageTeam, formatTimeRange, groupByDay, splitWeek } from './utils';

const at = (starts_at: string) => ({ starts_at }) as ClubEvent;

it('trener upravlja samo ekipe, ki jih trenira', () => {
  const team = { coaches: [{ user_id: 'marko' }] };
  expect(canManageTeam('trener', 'marko', team)).toBe(true);
  expect(canManageTeam('trener', 'ana', team)).toBe(false);
  expect(canManageTeam('admin', 'ana', team)).toBe(true);
  expect(canManageTeam('stars', 'marko', team)).toBe(false);
});

it('združi dogodke po lokalnem dnevu', () => {
  const days = groupByDay([
    at('2027-03-14T16:00:00Z'),
    at('2027-03-14T22:30:00Z'), // 23:30 v Sloveniji
    at('2027-03-14T23:30:00Z'), // 00:30 naslednji dan
  ]);
  expect(days.map((day) => [day.date, day.events.length])).toEqual([
    ['2027-03-14', 2],
    ['2027-03-15', 1],
  ]);
});

it('loči današnje dogodke od naslednjih 7 dni', () => {
  const today = at('2027-03-10T07:00:00Z'); // danes, že mimo
  const last = at('2027-03-17T19:00:00Z'); // sedmi dan
  const tooFar = at('2027-03-18T07:00:00Z');
  const result = splitWeek([today, last, tooFar], new Date('2027-03-10T12:00:00Z'));
  expect(result).toEqual({ today: [today], week: [last] });
});

it('pokaže konec samo, če je vpisan', () => {
  expect(formatTimeRange({ starts_at: '2027-03-14T16:00:00Z', ends_at: '2027-03-14T17:30:00Z' })).toBe(
    '17:00–18:30',
  );
  expect(formatTimeRange({ starts_at: '2027-03-14T16:00:00Z', ends_at: null })).toBe('17:00');
});

import {
  combineDateTime,
  formatDate,
  formatDateTime,
  formatDayHeading,
  formatRelative,
  formatTime,
  isPast,
  monthWeeks,
  parseDate,
  parseTime,
  toLocalDate,
} from './dates';

// "Zdaj" je v vseh testih nedelja, 14. 3. 2027 ob 11:00 po slovenskem času (10:00 UTC).
// Časovni pas Europe/Ljubljana nastavi jest.config.js.
beforeEach(() => {
  jest.useFakeTimers({ now: new Date('2027-03-14T10:00:00Z') });
});
afterEach(() => {
  jest.useRealTimers();
});

describe('datum', () => {
  it('formatDate in parseDate delujeta kot prej', () => {
    expect(formatDate('2016-03-12')).toBe('12. 3. 2016');
    expect(parseDate('12. 3. 2016')).toBe('2016-03-12');
    expect(parseDate('12.3.2016')).toBe('2016-03-12');
    expect(parseDate('31. 2. 2027')).toBeNull();
    expect(parseDate('abc')).toBeNull();
  });

  it('toLocalDate vrne datum po slovenskem času', () => {
    expect(toLocalDate('2027-03-14T22:30:00Z')).toBe('2027-03-14'); // 23:30 pri nas
    expect(toLocalDate('2027-03-14T23:30:00Z')).toBe('2027-03-15'); // 00:30 naslednji dan
  });
});

describe('čas dogodka', () => {
  it('formatTime upošteva zimski in poletni čas', () => {
    expect(formatTime('2027-03-14T16:00:00Z')).toBe('17:00'); // pozimi UTC+1
    expect(formatTime('2027-06-14T15:00:00Z')).toBe('17:00'); // poleti UTC+2
  });

  it('formatDateTime', () => {
    expect(formatDateTime('2027-03-13T16:00:00Z')).toBe('sob., 13. 3. 2027 ob 17:00');
  });

  it('formatDayHeading: Danes, Jutri, Včeraj, sicer dan v tednu', () => {
    expect(formatDayHeading('2027-03-14T17:00:00Z')).toBe('Danes');
    expect(formatDayHeading('2027-03-14T23:30:00Z')).toBe('Jutri'); // pri nas že 15. 3.
    expect(formatDayHeading('2027-03-13T08:00:00Z')).toBe('Včeraj');
    expect(formatDayHeading('2027-03-20T16:00:00Z')).toBe('sobota, 20. 3.');
  });

  it('formatRelative', () => {
    expect(formatRelative('2027-03-14T09:59:40Z')).toBe('pravkar');
    expect(formatRelative('2027-03-14T09:55:00Z')).toBe('pred 5 min');
    expect(formatRelative('2027-03-14T07:00:00Z')).toBe('pred 3 h');
    expect(formatRelative('2027-03-13T20:00:00Z')).toBe('včeraj');
    expect(formatRelative('2027-03-01T10:00:00Z')).toBe('1. 3. 2027');
  });

  it('isPast', () => {
    expect(isPast('2027-03-14T09:00:00Z')).toBe(true);
    expect(isPast('2027-03-14T11:00:00Z')).toBe(false);
  });

  it('parseTime sprejme 17:00, 9:5 in 17.30, zavrne neveljavne', () => {
    expect(parseTime('17:00')).toBe('17:00');
    expect(parseTime(' 9:5 ')).toBe('09:05');
    expect(parseTime('17.30')).toBe('17:30');
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime('12:60')).toBeNull();
    expect(parseTime('abc')).toBeNull();
    expect(parseTime('')).toBeNull();
  });

  it('combineDateTime: lokalna ura -> trenutek v UTC, in nazaj', () => {
    expect(combineDateTime('2027-03-14', '17:00')).toBe('2027-03-14T16:00:00.000Z');
    expect(combineDateTime('2027-06-14', '17:00')).toBe('2027-06-14T15:00:00.000Z');
    expect(formatTime(combineDateTime('2027-10-31', '09:30'))).toBe('09:30'); // dan prehoda na zimski čas
  });
});

describe('monthWeeks', () => {
  it('začne s ponedeljkom in dopolni prvi in zadnji teden', () => {
    const weeks = monthWeeks(2026, 12); // 1. 12. 2026 je torek
    expect(weeks[0].slice(0, 2)).toEqual([null, '2026-12-01']);
    expect(weeks).toHaveLength(5);
    expect(weeks[4]).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', null, null, null]);
  });

  it('upošteva prestopno leto', () => {
    expect(monthWeeks(2028, 2).flat().filter(Boolean)).toHaveLength(29);
    expect(monthWeeks(2027, 2).flat().filter(Boolean)).toHaveLength(28);
  });
});

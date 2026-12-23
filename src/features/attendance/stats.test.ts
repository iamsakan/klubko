import type { AttendanceRecord } from './api';
import { attendanceStats } from './stats';

function record(starts_at: string, status: AttendanceRecord['status']): AttendanceRecord {
  return { event_id: starts_at, status, events: { title: 'Trening', starts_at } };
}

it('prvih 30 dni sezone loči od zadnjih 30 koledarskih dni', () => {
  const { month, season } = attendanceStats(
    [
      record('2026-09-10T09:00:00', 'prisoten'),
      record('2026-09-01T00:00:00', 'zamuda'),
      record('2026-08-31T23:59:59', 'opravicen'),
      record('2026-08-12T00:00:00', 'odsoten'),
      record('2026-08-11T23:59:59', 'prisoten'),
      record('2026-09-11T09:00:00', 'odsoten'),
    ],
    new Date(2026, 8, 10, 12),
  );
  expect(month.ratio).toBe(0.5);
  expect(month.counts).toEqual({ prisoten: 1, zamuda: 1, opravicen: 1, odsoten: 1 });
  expect(season.ratio).toBe(1);
  expect(season.total).toBe(2);
});
it('januarja upošteva prejšnji september in razlikuje nič od manjkajočih vpisov', () => {
  const stats = attendanceStats([record('2026-09-02T18:00:00', 'odsoten')], new Date(2027, 0, 1));
  expect(stats.month.ratio).toBeUndefined();
  expect(stats.season.ratio).toBe(0);
});

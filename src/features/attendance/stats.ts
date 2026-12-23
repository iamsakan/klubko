import type { AttendanceRecord } from './api';

export function attendanceStats(records: AttendanceRecord[], now = new Date()) {
  const year = now.getFullYear();
  const seasonStart = new Date(now.getMonth() < 8 ? year - 1 : year, 8, 1);
  const monthStart = new Date(year, now.getMonth(), now.getDate() - 29);
  function summarize(start: Date) {
    const counts = { prisoten: 0, zamuda: 0, opravicen: 0, odsoten: 0 };
    let total = 0;
    for (const row of records) {
      const date = new Date(row.events.starts_at);
      if (date < start || date > now) continue;
      counts[row.status]++;
      total++;
    }
    return { counts, total, ratio: total ? (counts.prisoten + counts.zamuda) / total : undefined };
  }
  return { month: summarize(monthStart), season: summarize(seasonStart) };
}

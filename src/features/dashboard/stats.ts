import { attendanceStats } from '@/features/attendance/stats';
import { todayIso } from '@/lib/dates';

import type { AttendedEvent, OpenInvoice } from './api';

// Odprti računi: število in vsota; zapadli so tisti, ki jim je rok že pretekel (enako kot invoiceBadge)
export function invoiceTotals(invoices: OpenInvoice[]) {
  const today = todayIso();
  const overdue = invoices.filter((invoice) => invoice.due_on < today);
  const sum = (list: OpenInvoice[]) => list.reduce((total, invoice) => total + invoice.amount_cents, 0);
  return {
    count: invoices.length,
    cents: sum(invoices),
    overdueCount: overdue.length,
    overdueCents: sum(overdue),
  };
}

// Delež prisotnosti ekipe ali igralca (0–1) v zadnjih 30 dneh; undefined = ni vpisov.
// Računa attendanceStats, da veljajo ista pravila kot na profilu igralca.
export function recentAttendance(
  events: AttendedEvent[],
  filter: { teamId: string } | { playerId: string },
): number | undefined {
  const records = events
    .filter((event) => !('teamId' in filter) || event.team_id === filter.teamId)
    .flatMap(({ id, title, starts_at, attendance }) =>
      attendance
        .filter((row) => !('playerId' in filter) || row.player_id === filter.playerId)
        .map(({ status }) => ({ event_id: id, status, events: { title, starts_at } })),
    );
  return attendanceStats(records).month.ratio;
}

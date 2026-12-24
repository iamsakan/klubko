import { formatTime, toLocalDate } from '@/lib/dates';
import type { ClubRole } from '@/lib/roles';

import type { ClubEvent } from './api';

// Ali uporabnik upravlja ekipo (ureja dogodke, vpisuje prisotnost)? Enako pravilo kot v bazi.
// Sama vloga ne zadošča: trener vidi tudi ekipo svojega otroka, ki je morda ne trenira.
export function canManageTeam(
  role: ClubRole | null,
  userId: string | null,
  team: { coaches: { user_id: string }[] },
): boolean {
  if (role === 'admin') return true;
  return role === 'trener' && team.coaches.some((coach) => coach.user_id === userId);
}

// Dogodke (že razvrščene po času) združi po dnevih za prikaz v koledarju
export function groupByDay<T extends { starts_at: string }>(events: T[]): { date: string; events: T[] }[] {
  const days: { date: string; events: T[] }[] = [];
  for (const event of events) {
    const date = toLocalDate(event.starts_at);
    const last = days[days.length - 1];
    if (last?.date === date) last.events.push(event);
    else days.push({ date, events: [event] });
  }
  return days;
}

// '17:00–18:30' ali samo '17:00', če konec ni znan
export function formatTimeRange({ starts_at, ends_at }: { starts_at: string; ends_at: string | null }) {
  return ends_at ? `${formatTime(starts_at)}–${formatTime(ends_at)}` : formatTime(starts_at);
}

// Domači zaslon trenerja: današnji dogodki in tisti v naslednjih 7 dneh
export function splitWeek(events: ClubEvent[], now = new Date()) {
  const startOfDay = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + days).getTime();
  const between = (from: number, to: number) =>
    events.filter((event) => {
      const time = Date.parse(event.starts_at);
      return time >= from && time < to;
    });
  return { today: between(startOfDay(0), startOfDay(1)), week: between(startOfDay(1), startOfDay(8)) };
}

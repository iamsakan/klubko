// Imena, ikone in barve značk za vrednosti iz baze – na enem mestu, da je "Odsoten" ali "Zapadel"
// v vseh modulih napisan in obarvan enako. Uporaba:
//   const status = ATTENDANCE_STATUS[row.status];
//   <Badge label={status.label} tone={status.tone} />
// Tipi pridejo iz baze: če kdo doda novo vrednost v enum, TypeScript zahteva tudi oznako tukaj.
import type { BadgeTone, IconName } from '@/ui';

import type { Database } from './database.types';
import { todayIso } from './dates';

type Enums = Database['public']['Enums'];

// Barve značk (enako v vseh modulih):
//   success = v redu (prisoten, pride, plačan)   warning = pozor (zamuda, odprt račun)
//   danger  = težava (odsoten, ne pride, zapadel, odpovedano)
//   info    = pojasnjeno (opravičen)              neutral = brez odgovora, preklican

// Vrsta dogodka (events.type)
export const EVENT_TYPES: Record<Enums['event_type'], { label: string; icon: IconName }> = {
  trening: { label: 'Trening', icon: 'football-outline' },
  tekma: { label: 'Tekma', icon: 'trophy-outline' },
  turnir: { label: 'Turnir', icon: 'medal-outline' },
  sestanek: { label: 'Sestanek', icon: 'people-outline' },
  drugo: { label: 'Drugo', icon: 'calendar-outline' },
};

// Značka za odpovedan dogodek (events.cancelled = true)
export const CANCELLED_BADGE = { label: 'Odpovedano', tone: 'danger' } as const;

// Prisotnost (attendance.status)
export const ATTENDANCE_STATUS: Record<Enums['attendance_status'], { label: string; tone: BadgeTone }> = {
  prisoten: { label: 'Prisoten', tone: 'success' },
  zamuda: { label: 'Zamuda', tone: 'warning' },
  opravicen: { label: 'Opravičen', tone: 'info' },
  odsoten: { label: 'Odsoten', tone: 'danger' },
};

// Odgovor starša na dogodek (event_responses.coming; null = vrstice še ni)
export function responseBadge(coming: boolean | null | undefined): { label: string; tone: BadgeTone } {
  if (coming === true) return { label: 'Pride', tone: 'success' };
  if (coming === false) return { label: 'Ne pride', tone: 'danger' };
  return { label: 'Brez odgovora', tone: 'neutral' };
}

// Stanje računa (invoices.status). Odprt račun s pretečenim rokom (due_on) je "Zapadel".
export function invoiceBadge(
  status: Enums['invoice_status'],
  dueOn: string,
): { label: string; tone: BadgeTone } {
  if (status === 'placan') return { label: 'Plačan', tone: 'success' };
  if (status === 'preklican') return { label: 'Preklican', tone: 'neutral' };
  if (dueOn < todayIso()) return { label: 'Zapadel', tone: 'danger' };
  return { label: 'Odprt', tone: 'warning' };
}

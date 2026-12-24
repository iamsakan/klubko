// Zod shema za obrazec dogodka. Obrazec drži besedilo, shema ga preveri in pretvori za bazo
// (datum + ura -> trenutek v času, prazno neobvezno polje -> null).
import { z } from 'zod';

import { combineDateTime, parseDate, parseTime } from '@/lib/dates';
import { EVENT_TYPES } from '@/lib/labels';

const DATE_ERROR = 'Vpišite datum v obliki 12. 3. 2027';
const TIME_ERROR = 'Vpišite uro v obliki 17:00';

// Največ toliko dogodkov naenkrat pri ponavljanju (eno leto), da napačna letnica ne napolni koledarja
export const MAX_WEEKS = 52;

// Datumi vsak teden od prvega do vključno zadnjega: ('2027-03-01', '2027-03-15') -> 1., 8., 15. 3.
export function weeklyDates(first: string, last: string): string[] {
  const dates: string[] = [];
  const day = new Date(`${first}T00:00:00Z`); // UTC: premik ure ne vpliva na datum
  while (day.toISOString().slice(0, 10) <= last && dates.length <= MAX_WEEKS) {
    dates.push(day.toISOString().slice(0, 10));
    day.setUTCDate(day.getUTCDate() + 7);
  }
  return dates;
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Največ ${max} znakov`)
    .transform((text) => text || null);

export const eventSchema = z
  .object({
    teamId: z.string().min(1, 'Izberite ekipo'),
    type: z.enum(['trening', 'tekma', 'turnir', 'sestanek', 'drugo']),
    // neobvezno: prazen naslov nadomesti ime vrste (npr. "Trening")
    title: z
      .string()
      .trim()
      .max(80, 'Največ 80 znakov')
      .refine((text) => text.length !== 1, 'Naslov mora imeti vsaj 2 znaka'),
    date: z.string().refine((text) => parseDate(text) !== null, DATE_ERROR),
    start: z.string().refine((text) => parseTime(text) !== null, TIME_ERROR),
    end: z.string().refine((text) => text.trim() === '' || parseTime(text) !== null, TIME_ERROR), // neobvezno
    location: optionalText(120),
    notes: optionalText(1000),
    repeat: z.boolean(), // ponovi vsak teden do repeatUntil
    repeatUntil: z.string(),
  })
  .superRefine((values, ctx) => {
    const start = parseTime(values.start);
    const end = parseTime(values.end);
    if (start && end && end <= start) {
      ctx.addIssue({ code: 'custom', path: ['end'], message: 'Konec mora biti po začetku' });
    }
    if (!values.repeat) return;
    const first = parseDate(values.date);
    const last = parseDate(values.repeatUntil);
    let message: string | null = null;
    if (!last) message = DATE_ERROR;
    else if (first && last < first) message = 'Datum mora biti po prvem dogodku';
    else if (first && weeklyDates(first, last).length > MAX_WEEKS)
      message = 'Dogodek lahko ponavljate največ eno leto';
    if (message) ctx.addIssue({ code: 'custom', path: ['repeatUntil'], message });
  })
  // sem pridejo samo pravilne vrednosti
  .transform(({ date, start, end, repeat, repeatUntil, ...values }) => {
    const first = parseDate(date)!;
    const endTime = parseTime(end);
    const dates = repeat ? weeklyDates(first, parseDate(repeatUntil)!) : [first];
    return {
      ...values,
      title: values.title || EVENT_TYPES[values.type].label,
      // vsak termin sestavimo iz datuma in ure posebej, zato je ob 17:00 tudi po premiku ure
      occurrences: dates.map((day) => ({
        startsAt: combineDateTime(day, parseTime(start)!),
        endsAt: endTime ? combineDateTime(day, endTime) : null,
      })),
    };
  });
export type EventValues = z.input<typeof eventSchema>; // kar drži obrazec
export type EventInput = z.output<typeof eventSchema>; // kar dobi api.ts

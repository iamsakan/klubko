// Zod sheme za obrazce modula Ekipe in igralci.
// Obrazec drži vrednosti kot BESEDILO (tako kot jih vrne TextField); shema jih preveri
// in pretvori v obliko za bazo (npr. '12. 3. 2016' -> '2016-03-12', '7' -> 7, '' -> null).
import { z } from 'zod';

import { email } from '@/features/auth/schemas';
import { parseDate, todayIso } from '@/lib/dates';

// Barve ekip, med katerimi izbiramo
export const TEAM_COLORS = [
  '#138A5E',
  '#1D6FD8',
  '#D92D20',
  '#F79009',
  '#7A5AF8',
  '#0E9384',
  '#C11574',
  '#344054',
];

export const teamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Obvezno polje')
    .min(2, 'Ime mora imeti vsaj 2 znaka')
    .max(60, 'Ime je predolgo'),
  ageGroup: z.string().trim().max(20, 'Največ 20 znakov'), // neobvezno, npr. 'U12'
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Izberite barvo'),
  // izbrani trenerji; izbira jih samo admin – trenerjev obrazec jih ne pošlje (undefined = ne spreminjaj)
  coachIds: z.array(z.string()).optional(),
});
export type TeamValues = z.input<typeof teamSchema>; // kar drži obrazec
export type TeamInput = z.output<typeof teamSchema>; // kar dobi api.ts

export const playerSchema = z.object({
  firstName: z.string().trim().min(1, 'Obvezno polje').max(60, 'Ime je predolgo'),
  lastName: z.string().trim().min(1, 'Obvezno polje').max(60, 'Priimek je predolg'),
  // neobvezno; '' -> null
  birthDate: z
    .string()
    .trim()
    .refine((text) => text === '' || parseDate(text) !== null, 'Vpišite datum v obliki 12. 3. 2016')
    .transform((text) => (text === '' ? null : parseDate(text)))
    .refine((iso) => iso === null || iso <= todayIso(), 'Datum rojstva ne more biti v prihodnosti'),
  // neobvezno; '' -> null, '7' -> 7
  jerseyNumber: z
    .string()
    .trim()
    .refine((text) => text === '' || /^\d{1,3}$/.test(text), 'Številka od 0 do 999')
    .transform((text) => (text === '' ? null : Number(text))),
  teamId: z.string().nullable(), // null = brez ekipe (sme samo admin)
  guardianConsent: z.boolean(), // klub potrjuje privolitev staršev; false = ne spreminjaj zapisa
});
// Pri novem igralcu je potrditev obvezna. Obstoječi igralci so lahko brez nje (dodani pred uvedbo).
export const newPlayerSchema = playerSchema.extend({
  guardianConsent: z.boolean().refine((v) => v, 'Brez privolitve staršev igralca ne morete dodati'),
});
export type PlayerValues = z.input<typeof playerSchema>;
export type PlayerInput = z.output<typeof playerSchema>;

// Povezava starša z igralcem: starš mora biti že član kluba (pridružen s kodo za starše)
export const guardianSchema = z.object({ email });

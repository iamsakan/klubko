import { z } from 'zod';

export const createClubSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Obvezno polje')
    .min(2, 'Ime mora imeti vsaj 2 znaka')
    .max(120, 'Ime je predolgo'),
  city: z.string().trim().max(80, 'Kraj je predolg'), // neobvezno
});

export const clubSettingsSchema = createClubSchema.extend({
  paymentRecipient: z.string().trim().max(120, 'Ime prejemnika je predolgo'),
  iban: z
    .string()
    .transform((value) => value.replace(/\s+/g, '').toUpperCase())
    .refine((value) => value === '' || /^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(value), {
      message: 'Vnesite IBAN v veljavni obliki.',
    }),
});

export type ClubSettingsInput = z.output<typeof clubSettingsSchema>;

export const joinClubSchema = z.object({
  // kode so zapisane z velikimi črkami, zato vnos pretvorimo (uporabnik lahko piše z malimi)
  code: z
    .string()
    .trim()
    .min(1, 'Obvezno polje')
    .max(20, 'Koda je predolga')
    .transform((code) => code.toUpperCase()),
});

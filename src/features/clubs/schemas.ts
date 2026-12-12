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

export const joinClubSchema = z.object({
  // kode so zapisane z velikimi črkami, zato vnos pretvorimo (uporabnik lahko piše z malimi)
  code: z
    .string()
    .trim()
    .min(1, 'Obvezno polje')
    .max(20, 'Koda je predolga')
    .transform((code) => code.toUpperCase()),
});

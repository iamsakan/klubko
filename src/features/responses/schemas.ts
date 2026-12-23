import { z } from 'zod';

export const responseSchema = z.object({
  coming: z.boolean(),
  reason: z
    .string()
    .trim()
    .max(200, 'Vpišite največ 200 znakov')
    .transform((value) => value || null),
});
export type ResponseInput = z.output<typeof responseSchema>;

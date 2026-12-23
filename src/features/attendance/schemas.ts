import { z } from 'zod';

export const attendanceSchema = z.object({
  status: z.string().pipe(z.enum(['prisoten', 'zamuda', 'opravicen', 'odsoten'])),
  note: z
    .string()
    .trim()
    .max(200, 'Vpišite največ 200 znakov')
    .transform((note) => note || null),
});
export type AttendanceInput = z.output<typeof attendanceSchema> & { player_id: string };

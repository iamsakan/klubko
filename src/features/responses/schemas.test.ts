import { responseSchema } from './schemas';

it('odstrani presledke in prazen razlog shrani kot null', () => {
  expect(responseSchema.parse({ coming: true, reason: '  ' }).reason).toBeNull();
  expect(responseSchema.parse({ coming: false, reason: ' Šola ' })).toEqual({
    coming: false,
    reason: 'Šola',
  });
});
it('sprejme največ 200 znakov razloga', () => {
  expect(responseSchema.safeParse({ coming: false, reason: 'a'.repeat(200) }).success).toBe(true);
  expect(responseSchema.safeParse({ coming: false, reason: 'a'.repeat(201) }).success).toBe(false);
});

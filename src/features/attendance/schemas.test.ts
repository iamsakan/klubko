import { attendanceSchema } from './schemas';

it('zahteva veljavno stanje in omeji opombo na 200 znakov', () => {
  expect(attendanceSchema.safeParse({ status: '', note: '' }).success).toBe(false);
  expect(attendanceSchema.parse({ status: 'prisoten', note: '  ' }).note).toBeNull();
  expect(attendanceSchema.parse({ status: 'zamuda', note: ' Bus ' }).note).toBe('Bus');
  expect(attendanceSchema.safeParse({ status: 'odsoten', note: 'a'.repeat(200) }).success).toBe(true);
  expect(attendanceSchema.safeParse({ status: 'odsoten', note: 'a'.repeat(201) }).success).toBe(false);
});

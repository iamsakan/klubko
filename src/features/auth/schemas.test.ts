import { profileSchema } from './schemas';

const profile = { fullName: 'Ana Novak', phone: '' };

it.each(['', '   ', '031 234 567', '+386 31 234 567', '+1 415 555 2671', '+44 20 7946 0123'])(
  'sprejme neobvezen ali veljaven telefon %s',
  (phone) => {
    expect(profileSchema.safeParse({ ...profile, phone }).success).toBe(true);
  },
);

it.each(['123', 'besedilo', '031 234 567abc', '+1 111 111 1111'])('zavrne neveljaven telefon %s', (phone) => {
  expect(profileSchema.safeParse({ ...profile, phone }).success).toBe(false);
});

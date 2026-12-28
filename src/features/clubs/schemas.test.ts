import { clubSettingsSchema } from './schemas';

const settings = { name: 'Klub', city: '', paymentRecipient: '', iban: '' };

it('dovoli prazne plačilne podatke in normalizira IBAN', () => {
  expect(clubSettingsSchema.parse(settings).iban).toBe('');
  expect(clubSettingsSchema.parse({ ...settings, iban: ' si56 1910 0000 1234 438 ' }).iban).toBe(
    'SI56191000001234438',
  );
});

it.each(['SI56', '123456789012345', 'SI56-191000001234438', 'SI56191000001234438!'])(
  'zavrne neveljavno obliko IBAN %s',
  (iban) => {
    expect(clubSettingsSchema.safeParse({ ...settings, iban }).success).toBe(false);
  },
);

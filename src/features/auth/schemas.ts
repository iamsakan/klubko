// Zod sheme za obrazce prijave. Sporočila so v slovenščini in se prikažejo pod poljem.
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { z } from 'zod';

export const PROFILE_NAME_MAX_LENGTH = 120;
export const PROFILE_PHONE_MAX_LENGTH = 30;
export const PASSWORD_MAX_LENGTH = 72;

// e-poštni naslov (uporablja se tudi drugje, npr. povezava starša z igralcem)
export const email = z
  .string()
  .trim()
  .min(1, 'Obvezno polje')
  .pipe(z.email('Vnesite veljaven e-poštni naslov'));

// Pravila za novo geslo: vsaj 8 znakov, vsaj ena črka in ena številka.
const newPassword = z
  .string()
  .min(8, 'Geslo mora imeti vsaj 8 znakov')
  .max(PASSWORD_MAX_LENGTH, 'Geslo je predolgo')
  .regex(/[A-Za-zČŠŽčšž]/, 'Geslo mora vsebovati črke in številke')
  .regex(/[0-9]/, 'Geslo mora vsebovati črke in številke');

export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Obvezno polje'),
});

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Vpišite ime in priimek').max(120, 'Predolgo'),
    email,
    password: newPassword,
    confirmPassword: z.string(),
  })
  // dodatno pravilo čez več polj: gesli se morata ujemati (napaka se pokaže pri confirmPassword)
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Gesli se ne ujemata',
  });

export const forgotPasswordSchema = z.object({ email });

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Vpišite ime in priimek').max(PROFILE_NAME_MAX_LENGTH, 'Predolgo'),
  phone: z
    .string()
    .trim()
    .max(PROFILE_PHONE_MAX_LENGTH, 'Telefonska številka je predolga')
    .refine(
      (phone) =>
        !phone ||
        (parsePhoneNumberFromString(phone, { defaultCountry: 'SI', extract: false })?.isValid() ?? false),
      'Vnesite veljavno telefonsko številko.',
    ),
});

export type ProfileInput = z.output<typeof profileSchema>;

export const newPasswordSchema = z
  .object({ password: newPassword, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Gesli se ne ujemata',
  });

import type { z } from 'zod';

// Preveri vrednosti obrazca z Zod shemo.
// - če so podatki pravilni: { data: <očiščeni podatki>, errors: null }
// - sicer:                  { data: null, errors: { imePolja: 'sporočilo', ... } } (prva napaka za vsako polje)
//
// Uporaba v zaslonu:
//   const result = validate(signInSchema, { email, password });
//   if (result.errors) return setErrors(result.errors);
//   await signIn(result.data.email, result.data.password);
export type FieldErrors<T extends z.ZodType> = Partial<Record<keyof z.input<T>, string>>;

export function validate<T extends z.ZodType>(
  schema: T,
  values: z.input<T>,
): { data: z.output<T>; errors: null } | { data: null; errors: FieldErrors<T> } {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: null };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0]);
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors: errors as FieldErrors<T> };
}

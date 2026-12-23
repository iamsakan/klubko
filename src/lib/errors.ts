// Sporočilo za uporabnika iz napake, ki jo vrne Supabase (poizvedba ali RPC).
// Naše RPC funkcije v bazi javljajo napake s slovenskim besedilom, npr.
//   raise exception 'Koda ni veljavna.' using errcode = 'P0001';
// Takšno besedilo pokažemo kar neposredno. Vse ostale napake (tehnične, brez povezave ...)
// zamenjamo s splošnim sporočilom, da uporabnik ne vidi angleških tehničnih podrobnosti.
//
// Kršitev omejitve v tabeli lahko modul opiše natančneje:
//   errorMessage(create.error, { unique: 'Vaja s tem imenom že obstaja.' })
export function errorMessage(error: unknown, messages: { unique?: string; check?: string } = {}): string {
  const e = error as { code?: string; message?: string } | null;
  if (e?.code === 'last_admin') return 'Najprej predajte vodenje kluba ali izbrišite klub.';
  // P0001 = napaka, ki smo jo sami sprožili z raise exception; 42501 = ni pravic
  if ((e?.code === 'P0001' || e?.code === '42501') && e.message) return e.message;
  // 23505 = vrstica s to vrednostjo že obstaja (unique); 23514 = vrednost krši check v tabeli
  if (e?.code === '23505') return messages.unique ?? 'Tak zapis že obstaja.';
  if (e?.code === '23514') return messages.check ?? 'Vneseni podatki niso veljavni.';
  if (e?.message?.includes('fetch')) return 'Ni povezave s strežnikom.';
  return 'Prišlo je do napake. Poskusite znova.';
}

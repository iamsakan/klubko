// Sporočilo za uporabnika iz napake, ki jo vrne Supabase (poizvedba ali RPC).
// Naše RPC funkcije v bazi javljajo napake s slovenskim besedilom, npr.
//   raise exception 'Koda ni veljavna.' using errcode = 'P0001';
// Takšno besedilo pokažemo kar neposredno. Vse ostale napake (tehnične, brez povezave ...)
// zamenjamo s splošnim sporočilom, da uporabnik ne vidi angleških tehničnih podrobnosti.
export function errorMessage(error: unknown): string {
  const e = error as { code?: string; message?: string } | null;
  // P0001 = napaka, ki smo jo sami sprožili z raise exception; 42501 = ni pravic
  if ((e?.code === 'P0001' || e?.code === '42501') && e.message) return e.message;
  if (e?.message?.includes('fetch')) return 'Ni povezave s strežnikom.';
  return 'Prišlo je do napake. Poskusite znova.';
}

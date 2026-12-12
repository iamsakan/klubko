import type { Database } from './database.types';

// 'admin' | 'trener' | 'stars' – tip pride iz generiranih tipov baze
export type ClubRole = Database['public']['Enums']['club_role'];

// Ime vloge za uporabnika
export const ROLE_LABELS: Record<ClubRole, string> = {
  admin: 'Vodstvo kluba',
  trener: 'Trener',
  stars: 'Starš',
};

// Ali vloga upravlja ekipe (admin ali trener)? Uporabimo jo, ko skrijemo gumbe za urejanje staršu.
// Pravo zaščito vedno zagotovi RLS v bazi – skrit gumb je samo za preglednost.
export function isStaff(role: ClubRole | null | undefined): boolean {
  return role === 'admin' || role === 'trener';
}

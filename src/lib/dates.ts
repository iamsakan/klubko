// Datumi: v bazi so zapisani kot 'LLLL-MM-DD' (npr. '2016-03-12'),
// uporabnik pa jih vidi in vpisuje po slovensko: '12. 3. 2016'.

// '2016-03-12' -> '12. 3. 2016'
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const [year, month, day] = iso.split('-').map(Number);
  return `${day}. ${month}. ${year}`;
}

// '12. 3. 2016' (ali '12.3.2016') -> '2016-03-12'; neveljaven datum (npr. 31. 2.) -> null
export function parseDate(text: string): string | null {
  const match = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number);
  // Date sam "popravi" neveljavne datume (31. 2. -> 3. 3.), zato preverimo, da se je ohranil
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Današnji datum v obliki 'LLLL-MM-DD' (po lokalnem času naprave)
export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// Starost v letih na današnji dan ('2016-03-12' -> 10)
export function age(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  const now = new Date();
  const hadBirthday = now.getMonth() + 1 > month || (now.getMonth() + 1 === month && now.getDate() >= day);
  return now.getFullYear() - year - (hadBirthday ? 0 : 1);
}

// Starost z besedo v pravi obliki: 1 leto, 2 leti, 3 leta, 4 leta, 5 let, 11 let, 21 let ...
export function ageLabel(iso: string): string {
  const years = age(iso);
  const lastTwo = years % 100;
  if (lastTwo === 1) return `${years} leto`;
  if (lastTwo === 2) return `${years} leti`;
  if (lastTwo === 3 || lastTwo === 4) return `${years} leta`;
  return `${years} let`;
}

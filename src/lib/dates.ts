// Datumi in časi.
// - DATUM (npr. rojstni dan, rok plačila) je v bazi besedilo 'LLLL-MM-DD' ('2016-03-12'),
//   uporabnik ga vidi in vpisuje po slovensko: '12. 3. 2016'.
// - ČAS DOGODKA (stolpci *_at, npr. starts_at) je v bazi trenutek v času (timestamptz), ki ga
//   Supabase vrne kot ISO besedilo ('2027-03-14T16:00:00+00:00'). Prikažemo ga po LOKALNEM času
//   naprave (v Sloveniji 17:00), vpisujemo pa ločeno datum in uro (combineDateTime).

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

const pad = (n: number) => String(n).padStart(2, '0');

// Date -> 'LLLL-MM-DD' po lokalnem času naprave
const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Datum (po lokalnem času) trenutka v času: '2027-03-14T23:30:00Z' -> '2027-03-15' (v Sloveniji)
export function toLocalDate(iso: string): string {
  return dateKey(new Date(iso));
}

// Današnji datum v obliki 'LLLL-MM-DD' (po lokalnem času naprave)
export function todayIso(): string {
  return dateKey(new Date());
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

// Tedni meseca za koledar (ponedeljek prvi); month je 1–12, null = prazno polje pred 1. ali po zadnjem
// dnevu. Primer: monthWeeks(2027, 3)[0] -> ['2027-03-01', '2027-03-02', ...]
export function monthWeeks(year: number, month: number): (string | null)[][] {
  const empty = (new Date(year, month - 1, 1).getDay() + 6) % 7; // getDay: 0 = nedelja
  const count = new Date(year, month, 0).getDate(); // "0. dan" naslednjega meseca = zadnji dan tega
  const days: (string | null)[] = Array.from({ length: empty }, () => null);
  for (let day = 1; day <= count; day++) days.push(`${year}-${pad(month)}-${pad(day)}`);
  while (days.length % 7 !== 0) days.push(null);
  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}

// -------------------------------------------------------------------------------------
// Čas dogodkov (timestamptz)
// -------------------------------------------------------------------------------------

const DAY_NAMES = ['nedelja', 'ponedeljek', 'torek', 'sreda', 'četrtek', 'petek', 'sobota'];
const DAY_SHORT = ['ned.', 'pon.', 'tor.', 'sre.', 'čet.', 'pet.', 'sob.'];

// '2027-03-14T16:00:00Z' -> '17:00'
export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// '2027-03-14T16:00:00Z' -> 'sob., 14. 3. 2027 ob 17:00'
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return `${DAY_SHORT[d.getDay()]}, ${formatDate(toLocalDate(iso))} ob ${formatTime(iso)}`;
}

// Naslov dneva v koledarju: 'Danes', 'Jutri', 'Včeraj', sicer 'sobota, 14. 3.'
export function formatDayHeading(iso: string): string {
  const date = toLocalDate(iso);
  const now = new Date();
  // datum pred/čez toliko dni (new Date sam preskoči v naslednji mesec ali leto)
  const shift = (days: number) => dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
  if (date === shift(0)) return 'Danes';
  if (date === shift(1)) return 'Jutri';
  if (date === shift(-1)) return 'Včeraj';
  const d = new Date(iso);
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()}. ${d.getMonth() + 1}.`;
}

// Koliko je od tega minilo (npr. pri obvestilih): 'pravkar', 'pred 5 min', 'pred 3 h', 'včeraj',
// starejše pa kot datum '12. 3. 2027'
export function formatRelative(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'pravkar';
  if (minutes < 60) return `pred ${minutes} min`;
  if (minutes < 24 * 60 && toLocalDate(iso) === todayIso()) return `pred ${Math.floor(minutes / 60)} h`;
  if (formatDayHeading(iso) === 'Včeraj') return 'včeraj';
  return formatDate(toLocalDate(iso));
}

// Ali je trenutek že mimo (npr. dogodek se je že začel)?
export function isPast(iso: string): boolean {
  return new Date(iso).getTime() < Date.now();
}

// '17:00', '9:5' ali '17.00' -> '17:00' / '09:05'; neveljaven čas (npr. '25:00', 'abc') -> null
export function parseTime(text: string): string | null {
  const match = /^(\d{1,2})[:.](\d{1,2})$/.exec(text.trim());
  if (!match) return null;
  const [hours, minutes] = match.slice(1).map(Number);
  if (hours > 23 || minutes > 59) return null;
  return `${pad(hours)}:${pad(minutes)}`;
}

// Datum iz obrazca ('2027-03-14') in ura ('17:00') -> trenutek v času za bazo (ISO, UTC).
// Ura velja po lokalnem času naprave: v Sloveniji pozimi '17:00' -> '2027-03-14T16:00:00.000Z'.
export function combineDateTime(dateIso: string, time: string): string {
  const [year, month, day] = dateIso.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes).toISOString();
}

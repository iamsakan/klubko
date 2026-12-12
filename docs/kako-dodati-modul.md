# Kako dodati modul

Navodila za skupino, ki prevzame enega od modulov. Za zgled vzemi modul **Ekipe in igralci**
([src/features/teams](../src/features/teams)) – narejen je natanko po spodnjih korakih.
Kako naj bo zaslon videti in kaj naj na njem piše (gradniki, razmiki, stanja, vloge, besedila), je v
[smernice.md](smernice.md).

## Kje so pripravljeni zasloni

Vsak modul ima že prazne zaslone (prikaz »Še v izdelavi«) in komentar `// TODO (modul …)`, ki pove,
katere tabele uporabiti in kdo sme kaj. Vse poiščeš z iskanjem po projektu: `TODO (modul`.

| Modul                | Tabele                          | Datoteke v `src/app`                                                                            |
| -------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------- |
| Koledar in dogodki   | `events`                        | `*/calendar/index.tsx`, `*/calendar/[eventId]…`, `trener/index.tsx`                             |
| Potrjevanje udeležbe | `event_responses`               | `stars/calendar/[eventId].tsx`, `stars/index.tsx`, `admin\|trener/calendar/[eventId]/index.tsx` |
| Prisotnost           | `attendance`                    | `admin\|trener/calendar/[eventId]/attendance.tsx`                                               |
| Obvestila            | `notifications`, `push_tokens`  | `*/inbox.tsx`                                                                                   |
| Napredek igralcev    | `exercises`, `exercise_results` | `admin\|trener/teams/player/[playerId]/progress.tsx`, `stars/children/[playerId]/progress.tsx`  |
| Računi               | `invoices`                      | `admin/finance.tsx`, `stars/payments.tsx`                                                       |
| Nadzorna plošča      | (bere iz drugih modulov)        | `admin/index.tsx`                                                                               |

`*` pomeni vse tri vloge (`admin`, `trener`, `stars`). Tabele in pravila RLS za vse module **že obstajajo**
– opisane so v [podatkovni-model.md](podatkovni-model.md).

## Koraki

### 1. Veja

```bash
git checkout main && git pull
git checkout -b feature/<aktivnost>-<opis>     # npr. feature/prisotnost-vpis
```

Pravila za veje, commite in PR so v [CONTRIBUTING.md](../CONTRIBUTING.md).

### 2. Baza (samo če jo moraš spremeniti)

Najprej preveri, ali obstoječe tabele zadoščajo. Če potrebuješ nov stolpec, tabelo ali funkcijo:

```bash
npx supabase migration new <kratek_opis>   # ustvari prazno datoteko v supabase/migrations
# ... vanjo napiši SQL (RLS + komentar na vsaki politiki)
npm run db:reset                            # preizkusi vse migracije od začetka
npm run db:types                            # novi TypeScript tipi
```

**Obstoječih migracij nikoli ne spreminjaj.** Več v [podatkovni-model.md](podatkovni-model.md#kako-spremeniti-bazo).

### 3. Mapa modula

```
src/features/<modul>/
  api.ts          poizvedbe v Supabase (ena funkcija = ena poizvedba)
  schemas.ts      Zod sheme za obrazce
  hooks.ts        TanStack Query: useXxx (branje) in useCreateXxx … (spremembe)
  components/     deli zaslonov (kartica, vrstica, obrazec) + index.ts
  screens/        celotni zasloni + index.ts
```

Imena map in datotek v angleščini, besedila za uporabnika v slovenščini.

**`api.ts`** – samo klici Supabase, brez Reacta. Ob napaki vrže izjemo; tipi pridejo iz baze sami:

```ts
export async function fetchEvents(clubId: string) {
  const { data, error } = await supabase
    .from('events')
    .select('id, title, type, starts_at, team:teams(name, color)')
    .eq('club_id', clubId)
    .order('starts_at');
  if (error) throw error;
  return data;
}
```

Filtra po vlogi ne pišeš – RLS trenerju sam vrne samo dogodke njegovih ekip, staršu samo dogodke
ekip njegovih otrok.

Ena vrstica po id-ju iz URL-ja vrne `null`, če ne obstaja ali je uporabnik ne sme videti. Id najprej
preveri z `isUuid` – sicer bi baza za npr. `/admin/calendar/abc` vrnila napako namesto »ni najdeno«:

```ts
import { isUuid } from '@/lib/ids';

export async function fetchEvent(eventId: string) {
  if (!isUuid(eventId)) return null;
  const { data, error } = await supabase.from('events').select('…').eq('id', eventId).maybeSingle();
  if (error) throw error;
  return data; // null = dogodka ni ali do njega ni dostopa (RLS)
}
export type EventDetail = NonNullable<Awaited<ReturnType<typeof fetchEvent>>>;
```

Tip zapiši iz funkcije (`Awaited<ReturnType<…>>`) – tako se sam posodobi, ko spremeniš `select`.

**`hooks.ts`** – zasloni podatkov ne kličejo neposredno, ampak prek hookov:

```ts
export function useEvents() {
  const { club } = useAuth();
  return useQuery({
    queryKey: ['events', 'list', club?.id],
    queryFn: () => fetchEvents(club!.id),
    enabled: !!club,
  });
}

export function useCreateEvent() {
  const { club } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: EventInput) => createEvent(club!.id, input),
    // po spremembi na novo naložimo vse podatke modula
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}
```

Vsi ključi modula naj se začnejo z istim imenom, da jih po spremembi razveljaviš naenkrat. Da se moduli
ne pomešajo, uporabljaj te predpone:

| Modul             | Predpona ključa                  |
| ----------------- | -------------------------------- |
| Ekipe in igralci  | `'teams'`, `'players'` (obstaja) |
| Koledar, udeležba | `'events'`, `'responses'`        |
| Prisotnost        | `'attendance'`                   |
| Obvestila         | `'notifications'`                |
| Napredek igralcev | `'exercises'`, `'results'`       |
| Računi            | `'invoices'`                     |
| Upravljanje kluba | `'club'`, `'members'`            |

Če sprememba vpliva na podatke **drugega** modula, razveljavi tudi njegove ključe. Primeri: vpis
prisotnosti spremeni statistiko na profilu igralca in nadzorni plošči (`'attendance'`); brisanje
dogodka izbriše tudi njegove odgovore in prisotnost (`'events'`, `'responses'`, `'attendance'`).
Ob vrnitvi v aplikacijo se podatki osvežijo sami ([queryClient.ts](../src/lib/queryClient.ts)).

**`schemas.ts`** – pravila za obrazec z Zod; sporočila v slovenščini (glej
[teams/schemas.ts](../src/features/teams/schemas.ts)). Obrazec drži vse vrednosti kot **besedilo**
(tako jih vrne `TextField`), shema jih preveri in pretvori v obliko za bazo:

```ts
export const eventSchema = z
  .object({
    title: z.string().trim().min(2, 'Vsaj 2 znaka').max(80, 'Največ 80 znakov'),
    date: z.string().refine((t) => parseDate(t) !== null, 'Vpišite datum v obliki 12. 3. 2027'),
    start: z.string().refine((t) => parseTime(t) !== null, 'Vpišite uro v obliki 17:00'),
  })
  // ko so polja pravilna, iz datuma in ure sestavimo trenutek za bazo (starts_at)
  .transform((v) => ({ title: v.title, startsAt: combineDateTime(parseDate(v.date)!, parseTime(v.start)!) }));
export type EventValues = z.input<typeof eventSchema>; // kar drži obrazec (besedilo)
export type EventInput = z.output<typeof eventSchema>; // kar dobi api.ts
```

**Obrazec** (`components/EventForm.tsx`, glej [PlayerForm](../src/features/teams/components/PlayerForm.tsx))
drži `values` in `errors` v `useState`, ob oddaji pokliče `validate(schema, values)` iz
[validation.ts](../src/lib/validation.ts) in pošlje `result.data` naprej:

```tsx
const submit = () => {
  const result = validate(eventSchema, values);
  setErrors(result.errors ?? {}); // napake se pokažejo pod polji (error={errors.title})
  if (result.data) onSubmit(result.data);
};
```

Obrazec ne kliče baze sam: zaslon mu poda `onSubmit`, `submitting` in `error` (napaka baze, ki jo obrazec
pokaže kot `Notice` nad gumbom) – tako isti obrazec služi za »Nov« in »Uredi«.

### 4. Zasloni

V `screens/` napiši zaslon in ga izvozi iz `screens/index.ts`. Datoteko v `src/app` nato zamenjaj
z eno vrstico – tako ima isti zaslon lahko več vlog:

```tsx
// src/app/trener/calendar/index.tsx
export { CalendarScreen as default } from '@/features/events/screens';
```

Vsak zaslon, ki bere podatke, pokaže štiri stanja – kot v [TeamsScreen](../src/features/teams/screens/TeamsScreen.tsx):

```tsx
{
  events.isPending ? (
    <Loading />
  ) : events.isError ? (
    <ErrorState onRetry={() => events.refetch()} />
  ) : events.data.length === 0 ? (
    <EmptyState icon="calendar-outline" title="Ni dogodkov" message="…" />
  ) : (
    events.data.map((event) => <EventCard key={event.id} event={event} />)
  );
}
```

Zaslon s podrobnostmi pokaže še peto stanje, ko `fetchEvent` vrne `null` (glej `TeamScreen`):

```tsx
if (!event.data) {
  return (
    <Screen>
      <EmptyState
        icon="search-outline"
        title="Dogodka ni"
        message="Dogodek ne obstaja ali do njega nimate dostopa."
      />
    </Screen>
  );
}
```

Seznam na telefonu osvežiš s potegom navzdol: `<Screen title="Koledar" onRefresh={() => events.refetch()}>`.

Pri spremembah: gumb dobi `loading={mutation.isPending}`, napaka se pokaže z
`errorMessage(mutation.error)` iz [src/lib/errors.ts](../src/lib/errors.ts) (za podvojeno vrednost
`errorMessage(error, { unique: 'Vaja s tem imenom že obstaja.' })`), nevarno dejanje (brisanje) najprej
potrdi z `useConfirm()` iz `@/ui`. Vsa stanja so našteta v [smernice.md](smernice.md#4-stanja-zaslona).

**Vloga uporabnika** je v `useAuth().role` (`'admin' | 'trener' | 'stars'`), za »admin ali trener« uporabi
`isStaff(role)`. Z njo skriješ gumbe, ki jih vloga ne sme uporabiti – **zaščito pa vedno zagotovi RLS v
bazi**, ne skrit gumb. Kdaj gumb skriti in kdaj onemogočiti: [smernice.md](smernice.md#5-vloge-v-vmesniku).

### 5. Navigacija

- **Nov zaslon znotraj zavihka** (npr. podrobnosti): dodaj datoteko v mapo zavihka, npr.
  `src/app/admin/calendar/new.tsx` → URL `/admin/calendar/new`. Odpreš ga z `router.push('/admin/calendar/new')`.
  Glava s puščico »Nazaj« se pojavi sama (mapa ima `_layout.tsx` s skupnim
  [TabStack](../src/features/shell/TabStack.tsx)).
- **Po shranjevanju** se vrni z `router.dismissTo(...)` ali odpri novo stran z `router.replace(...)`
  (tako »Nazaj« ne vodi nazaj v obrazec) – glej `NewTeamScreen` in `EditTeamScreen`.
- **Nov zavihek v meniju**: dodaj vnos v `TABS` v `src/app/<vloga>/_layout.tsx`. Zavihkov naj ne bo
  več kot šest, sicer na telefonu ne gredo v vrstico.
- **Zaslon je samo za neko vlogo**: datoteko ustvari samo v mapi te vloge (npr. trener nima `teams/new.tsx`).

### 6. Videz

Vse o videzu in besedilih je v [smernice.md](smernice.md). Na kratko:

- Uporabljaj gradnike iz [src/ui](../src/ui) in pomožne funkcije iz [src/lib](../src/lib) – tabela
  »Kateri gradnik za kaj« je v [smernicah](smernice.md#1-kateri-gradnik-za-kaj). Imena in barve stanj
  (prisotnost, račun, odgovor, vrsta dogodka) so v [labels.ts](../src/lib/labels.ts).
- Barve, razmike in zaobljenja jemlji iz [theme.ts](../src/ui/theme.ts), nikoli neposredno (`'#123456'`).
- Besedila v **vikanju** (»Dodajte igralca«); datumi, ure in zneski s funkcijami iz `dates.ts` in `money.ts`.
- Preveri zaslon na ozkem telefonu (320–400 px v orodjih za razvijalce v brskalniku) in na širokem zaslonu.

### 7. Testi in oddaja

```bash
npm run check      # tipi + lint
npm test           # Jest
npm run db:test    # pgTAP (če si spreminjal bazo ali pravila, dodaj svoj test)
```

Za vsako shemo in pomožno funkcijo modula dodaj kratek Jest test v datoteko `<ime>.test.ts` ob njej
(zgledi: [dates.test.ts](../src/lib/dates.test.ts), [money.test.ts](../src/lib/money.test.ts)):

```ts
import { eventSchema } from './schemas';

describe('eventSchema', () => {
  it('zavrne neveljavno uro in pretvori pravilne vrednosti', () => {
    expect(eventSchema.safeParse({ title: 'Trening', date: '14. 3. 2027', start: '25:00' }).success).toBe(
      false,
    );
    const ok = eventSchema.parse({ title: 'Trening', date: '14. 3. 2027', start: '17:00' });
    expect(ok.startsAt).toBe('2027-03-14T16:00:00.000Z'); // Jest računa v slovenskem času
  });
});
```

Preizkusi modul z vsemi tremi testnimi uporabniki (`admin@`, `trener@`, `stars@klubko.test`, geslo
`Klubko123!`) – vsak naj vidi samo svoje. Nato odpri pull request (glej [CONTRIBUTING.md](../CONTRIBUTING.md)).

## Kontrolni seznam pred PR

- [ ] V datotekah modula ni več prikaza `ComingSoon` in komentarjev `TODO (modul …)`, ki si jih rešil.
- [ ] Sprememba baze je v **novi** migraciji, z RLS in komentarjem na vsaki politiki; tipi so posodobljeni.
- [ ] Zasloni pokažejo nalaganje, napako, prazen seznam in »ni najdeno«.
- [ ] Videz in besedila po [smernicah](smernice.md#7-kontrolni-seznam-videza-pred-pr).
- [ ] Vse tri vloge vidijo samo, kar smejo (preizkušeno z testnimi uporabniki).
- [ ] `npm run check`, `npm test` in `npm run db:test` gredo skozi.
- [ ] Brez `.env`, gesel in ključev v commitih.

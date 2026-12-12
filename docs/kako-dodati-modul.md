# Kako dodati modul

Navodila za skupino, ki prevzame enega od modulov. Za zgled vzemi modul **Ekipe in igralci**
([src/features/teams](../src/features/teams)) – narejen je natanko po spodnjih korakih.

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

Vsi ključi modula naj se začnejo z istim imenom (npr. `'events'`), da jih po spremembi razveljaviš naenkrat.

**`schemas.ts`** – pravila za obrazec z Zod; sporočila v slovenščini. V obrazcu jih preveriš z
`validate(schema, values)` iz [src/lib/validation.ts](../src/lib/validation.ts) (glej `TeamForm`).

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

Pri spremembah: gumb dobi `loading={mutation.isPending}`, napaka se pokaže z
`errorMessage(mutation.error)` iz [src/lib/errors.ts](../src/lib/errors.ts), nevarno dejanje (brisanje)
najprej potrdi z `useConfirm()` iz `@/ui`.

**Vloga uporabnika** je v `useAuth().role` (`'admin' | 'trener' | 'stars'`). Z njo skriješ gumbe, ki jih
vloga ne sme uporabiti – **zaščito pa vedno zagotovi RLS v bazi**, ne skrit gumb.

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

- Uporabljaj gradnike iz [src/ui](../src/ui) (`Screen`, `Card`, `ListItem`, `Button`, `TextField`,
  `EmptyState`, `Badge`, `Avatar`, `ChipGroup` …), ne pisanih na novo.
- Barve, razmike in zaobljenja jemlji iz [theme.ts](../src/ui/theme.ts) (`colors.primary`, `spacing.lg` …),
  nikoli ne piši barv neposredno (`'#123456'`).
- Aplikacija ima samo temno temo. Besedila uporabniku pišemo v **vikanju** (»Dodajte igralca«).
- Preveri zaslon na ozkem telefonu (320–400 px v orodjih za razvijalce v brskalniku) in na širokem zaslonu.

### 7. Testi in oddaja

```bash
npm run check      # tipi + lint
npm test           # Jest
npm run db:test    # pgTAP (če si spreminjal bazo ali pravila, dodaj svoj test)
```

Preizkusi modul z vsemi tremi testnimi uporabniki (`admin@`, `trener@`, `stars@klubko.test`, geslo
`Klubko123!`) – vsak naj vidi samo svoje. Nato odpri pull request (glej [CONTRIBUTING.md](../CONTRIBUTING.md)).

## Kontrolni seznam pred PR

- [ ] V datotekah modula ni več prikaza `ComingSoon` in komentarjev `TODO (modul …)`, ki si jih rešil.
- [ ] Sprememba baze je v **novi** migraciji, z RLS in komentarjem na vsaki politiki; tipi so posodobljeni.
- [ ] Zasloni pokažejo nalaganje, napako in prazen seznam.
- [ ] Vse tri vloge vidijo samo, kar smejo (preizkušeno z testnimi uporabniki).
- [ ] `npm run check`, `npm test` in `npm run db:test` gredo skozi.
- [ ] Brez `.env`, gesel in ključev v commitih.

# Smernice za videz in besedila

Kako naj bo zaslon videti in kaj naj na njem piše, da je vsak modul enak ostali aplikaciji. Tehnični
vzorec (api → hooks → zasloni, obrazci, testi) je v [kako-dodati-modul.md](kako-dodati-modul.md).
Zgled za vse spodaj je modul **Ekipe in igralci** ([src/features/teams](../src/features/teams)).

## 1. Kateri gradnik za kaj

Vse uvoziš iz `@/ui` (gradniki) oziroma `@/lib/...` (pomožne funkcije). Ne piši svojih različic.

| Potrebujem                                          | Uporabi                                                                                                                                                             | Zgled                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| ogrodje zaslona (naslov, drsenje, robovi)           | `Screen` (`title`, `subtitle`, `right`, `onRefresh`)                                                                                                                | `TeamsScreen`                |
| glavo zaslona s podrobnostmi                        | `Card hero` + `<Stack.Screen options={{ title }} />`                                                                                                                | `TeamScreen`, `PlayerScreen` |
| naslov razdelka                                     | `SectionTitle` (neobvezno z gumbom `action`)                                                                                                                        | »Igralci (8)« v `TeamScreen` |
| seznam vrstic                                       | `Card padded={false}` + `ListItem` + `Divider`                                                                                                                      | igralci v `TeamScreen`       |
| samostojno klikljivo kartico                        | `Card onPress`                                                                                                                                                      | `TeamCard`                   |
| številke (število, delež, vsota)                    | `StatGrid` + `StatTile` (`progress` za delež 0–1)                                                                                                                   | ploščice v `TeamScreen`      |
| stanje (prisoten, zapadel, odpovedano …)            | `Badge` z oznako in barvo iz [labels.ts](../src/lib/labels.ts)                                                                                                      | –                            |
| osebo                                               | `Avatar`                                                                                                                                                            | trenerji v `TeamScreen`      |
| gumb                                                | `Button` (`primary`, `secondary`, `ghost`, `danger`), `IconButton` samo z ikono                                                                                     | `PlayerScreen`               |
| vnos besedila                                       | `TextField`                                                                                                                                                         | `PlayerForm`                 |
| datum / uro                                         | `DateField` (z majhnim koledarjem) / `TimeField`                                                                                                                    | datum rojstva v `PlayerForm` |
| da/ne, soglasje                                     | `CheckboxField`                                                                                                                                                     | –                            |
| izbiro ene ali več možnosti (ekipa, filter, stanje) | `ChipGroup`; možnosti za ekipe iz `useTeamOptions()`                                                                                                                | ekipa v `PlayerForm`         |
| kopiranje (koda, IBAN, sklic)                       | `CopyButton`                                                                                                                                                        | kode v »Več«                 |
| potrditev nevarnega dejanja                         | `useConfirm()`; nepovratno z `requireText`                                                                                                                          | brisanje ekipe               |
| obvestilo v zaslonu                                 | `Notice` (`danger`, `warning`, `info`, `success`)                                                                                                                   | ekipa brez trenerja          |
| nalaganje, napaka, prazno                           | `Loading`, `ErrorState`, `EmptyState`                                                                                                                               | `TeamsScreen`                |
| datum, ura, znesek v besedilu                       | `formatDate`, `formatTime`, `formatDateTime`, `formatDayHeading`, `formatRelative` ([dates.ts](../src/lib/dates.ts)), `formatEur` ([money.ts](../src/lib/money.ts)) | –                            |
| ikono                                               | `Icon` ([Ionicons](https://icons.expo.fyi), praviloma `*-outline`)                                                                                                  | –                            |

Česar ni v tabeli, naredi v `components/` svojega modula. Nov gradnik v `src/ui` dodamo samo, če ga
potrebujeta vsaj dva modula – dogovori se z ekipo v PR-ju.

## 2. Izgled

- Aplikacija ima **samo temno temo**. Barve, razmike, zaobljenosti in velikosti pisave jemlji iz
  [theme.ts](../src/ui/theme.ts) (`colors.surface`, `spacing.lg`, `radii.md`, `<Text variant="heading">`).
  Nikoli ne piši `'#123456'` ali številk za razmike. Izjema je barva ekipe, ki pride iz baze.
- **En glavni gumb** (`primary`) na zaslon ali obrazec; ostali so `secondary` ali `ghost`. Gumb v glavi
  zaslona ali ob naslovu razdelka je `size="sm"`, gumb za oddajo obrazca `size="lg"`.
- **Barve po pomenu** so enake v vseh modulih (`Badge`, `Notice`):

  | Barva     | Pomen                   | Primeri                                          |
  | --------- | ----------------------- | ------------------------------------------------ |
  | `success` | v redu                  | prisoten, pride, plačan                          |
  | `warning` | pozor, nekaj manjka     | zamuda, odprt račun, ekipa brez trenerja         |
  | `danger`  | težava, napaka, nevarno | odsoten, ne pride, zapadel, odpovedano, brisanje |
  | `info`    | pojasnilo               | opravičen, »podatke ureja trener«                |
  | `neutral` | brez stanja             | brez odgovora, preklican                         |

- Vrste pisave (`Text variant`): naslov zaslona nariše `Screen` sam; `heading` za naslov kartice ali okna,
  `body` za besedilo, `caption` za pomožno besedilo, `overline` uporablja `SectionTitle`.

### Razmiki in postavitev

- **Robove zaslona in razmik med deli** (`spacing.lg`) določa `Screen`. Ne dodajaj zunanjega `padding`
  ali `marginTop` med razdelki.
- Obrazec: polja v `<View style={{ gap: spacing.lg }}>`, gumb za oddajo na koncu.
- Nevarna dejanja (brisanje) so **na dnu zaslona**, ločena: `<View style={{ gap: spacing.md, marginTop: spacing.xl }}>`.
- Vrstica z več gumbi ima `flexWrap: 'wrap'`, da gre na ozkem zaslonu v dve vrsti. Ničesar ne delaj
  fiksne širine.
- Preveri pri **320–400 px** (orodja za razvijalce v brskalniku) in na širokem zaslonu: ni vodoravnega
  drsenja, nič se ne prekriva.
- Tarče za dotik so vsaj 44 točk (`MIN_TOUCH`) – gradniki to že upoštevajo, lastne `Pressable` tudi.

## 3. Zgradba zaslonov

Skoraj vsak zaslon je ena od treh vrst:

| Vrsta           | Zgradba                                                                                                                                               | Zgled             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| **Seznam**      | `Screen title subtitle right={<Button size="sm" label="Nov …" />} onRefresh`, nato kartice ali `Card` z vrsticami                                     | `TeamsScreen`     |
| **Podrobnosti** | `Stack.Screen` z naslovom, `Card hero` (ime, podnaslov, gumb »Uredi«), po potrebi `StatGrid`, razdelki s `SectionTitle`, nevarna dejanja na dnu       | `TeamScreen`      |
| **Obrazec**     | `Screen title="Nov dogodek" subtitle`, polja, `Notice` z napako nad gumbom, gumb `size="lg"`; po shranjevanju `router.replace` ali `router.dismissTo` | `AddPlayerScreen` |

## 4. Stanja zaslona

| Stanje                     | Kaj pokažemo                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| nalaganje                  | `<Loading rows={…} />` (okvirčki namesto vrtavke čez cel zaslon)                                                    |
| napaka pri branju          | `<ErrorState onRetry={() => query.refetch()} />`                                                                    |
| prazen seznam              | `EmptyState` z ikono, kratkim naslovom in sporočilom, kaj storiti; vlogi, ki lahko doda, še gumb (`actionLabel`)    |
| ni najdeno ali ni dostopa  | `<EmptyState icon="search-outline" title="Dogodka ni" message="Dogodek ne obstaja ali do njega nimate dostopa." />` |
| shranjevanje               | `<Button loading={mutation.isPending} />`                                                                           |
| napaka v polju             | `error` na polju (sporočilo iz Zod)                                                                                 |
| napaka pri shranjevanju    | `<Notice tone="danger" text={errorMessage(mutation.error)} />` nad gumbom                                           |
| uspeh                      | praviloma odpremo naslednji zaslon; če obrazec ostane odprt, `<Notice tone="success" />`                            |
| dejanje trenutno ni mogoče | onemogočen gumb (`disabled`) in `Notice` (`info` ali `warning`) z razlogom, npr. »Dogodek se je že začel.«          |
| nepovratno dejanje         | `useConfirm()`; pri brisanju z vsemi podatki še `requireText`                                                       |

## 5. Vloge v vmesniku

- Vlogo dobiš z `useAuth().role`; za »admin ali trener« uporabi `isStaff(role)` iz [roles.ts](../src/lib/roles.ts).
- Gumb, ki ga vloga **nikoli** ne sme uporabiti, **skrij** (ne prikazuj ga onemogočenega). Starš ne vidi
  »Nov dogodek«, trener ne vidi »Izbriši ekipo«.
- Dejanje, ki je **trenutno** nemogoče (pretekel dogodek, odpovedan dogodek), **onemogoči** in pojasni z `Notice`.
- Razdelek, ki je samo za osebje, skrij v celoti (`{staff ? <>…</> : null}`), ne pusti praznega naslova.
- En zaslon služi več vlogam: poti sestavi z `/${role}/…`, besedila prilagodi vlogi (npr. prazno stanje
  v `TeamsScreen` je za admina »Dodajte prvo ekipo …«, za trenerja »Vodstvo kluba vas mora dodati …«).
- Zaslon, ki ga vloga sploh nima, ustvari samo v mapi te vloge v `src/app`.
- **Skrit gumb ni zaščita.** Kdo sme kaj, vedno določa RLS v bazi.

## 6. Besedila

- Slovenščina, **vikanje**: »Dodajte prvo ekipo«, »Vpišite datum v obliki 12. 3. 2027«, »do nje nimate dostopa«.
- **Gumbi**: kratek ukaz ali samostalnik, brez pike: »Shrani«, »Dodaj igralca«, »Uredi«, »Izbriši ekipo«,
  »Nova ekipa«, »Prekliči«, »Poskusi znova«.
- **Potrditev**: naslov je vprašanje v prvi osebi (»Izbrišem ekipo Cicibani?«), sporočilo pove posledice
  (»Izbrišejo se tudi vsi dogodki ekipe.«), gumb pove dejanje (»Izbriši«, »Prekini«).
- **Prazno stanje**: kratek naslov (»Še ni ekip«, »Ni dogodkov«) in sporočilo, kaj storiti ali kdo to stori.
- **Napake** povedo, kaj je narobe in kako popraviti: »Obvezno polje«, »Ime mora imeti vsaj 2 znaka«.
  Uporabnik nikoli ne vidi angleškega tehničnega sporočila – za napake baze uporabi `errorMessage`.
- **Oblike**: datum »12. 3. 2027«, ura »17:00«, znesek »25,00 €«, odstotek »75 %« (s presledkom),
  delež »6 od 8«; podatke v podnaslovu loči s » · « (»U10 · Trener: Marko Horvat«). Vedno s funkcijami
  iz `dates.ts` in `money.ts`, ne ročno.
- **Števila in sklanjanje**: slovenščina sklanja (1 igralec, 2 igralca, 3 igralci, 5 igralcev). Da ni
  napačnih oblik, piši »Igralci: 8«, »pride 6 · ne pride 1« ali številko z oznako (`StatTile`).

### Izrazi

| Izraz               | Pomen                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| vodstvo kluba       | vloga `admin`; kdor ustvari klub, postane »član vodstva kluba«. V besedilih ne pišemo »admin« ne »skrbnik« |
| trener, starš       | vlogi `trener` in `stars`                                                                                  |
| igralec / otrok     | igralec; v zaslonih za starša »otrok« (»Moji otroci«)                                                      |
| ekipa               | ekipa v klubu, npr. »Cicibani (U10)«                                                                       |
| dogodek             | trening, tekma, turnir, sestanek ali drugo; lahko je »odpovedan«                                           |
| udeležba            | vnaprejšnji odgovor starša: pride / ne pride                                                               |
| prisotnost          | vpis trenerja po dogodku: prisoten, zamuda, opravičen, odsoten                                             |
| obvestilo           | sporočilo kluba ali trenerja v zavihku »Obvestila«                                                         |
| račun, članarina    | račun za igralca; stanje: odprt, plačan, preklican, zapadel                                                |
| vaja, rezultat      | vaja ali test (npr. »Šprint 20 m«) in izmerjena vrednost igralca                                           |
| koda za pridružitev | koda, s katero se trener ali starš pridruži klubu                                                          |

## 7. Kontrolni seznam videza pred PR

- [ ] Uporabljeni so gradniki iz `@/ui`; barve in razmiki samo iz `theme.ts`.
- [ ] Zaslon pokaže vsa stanja iz razdelka 4, ki zanj veljajo (tudi »ni najdeno«).
- [ ] Vse tri vloge: gumbi so skriti ali onemogočeni po razdelku 5.
- [ ] 320 px brez vodoravnega drsenja; širok zaslon pregleden.
- [ ] Besedila v vikanju, brez angleščine; datumi, ure in zneski prek funkcij.
- [ ] V PR-ju posnetek zaslona na telefonu in na širokem zaslonu.

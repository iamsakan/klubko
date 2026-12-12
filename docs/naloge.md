# Naloge do dokončane aplikacije

> **Issueji na GitHubu so po modulih in za podrobnosti kažejo sem.** Vsaka naloga ima oznako
> (npr. `KOL-1`, `UDE-1`), ki jo uporabimo v imenu veje, v PR-ju in v issueju, npr.
> veja `feature/koledar-seznam-dogodkov`, PR »KOL-1: seznam dogodkov«.

Cilj: aplikacija Klubko je v celoti dokončana in objavljena – spletna različica na Vercelu, baza v
Supabase v oblaku (Frankfurt) – in jo profesor preizkusi na telefonu prek **Expo Go** in **Android APK**.
Gradnje za iOS ni (zahteva plačljiv Apple račun).

Kako se dela posamezen modul, je opisano v [kako-dodati-modul.md](kako-dodati-modul.md), videz in
besedila v [smernice.md](smernice.md), pravila za
veje in PR v [CONTRIBUTING.md](../CONTRIBUTING.md), tabele in pravila dostopa v
[podatkovni-model.md](podatkovni-model.md), objava v [objava.md](objava.md).

## Pregled

| Modul (issue na GitHubu) | Naloge                               | Kdo                                            |
| ------------------------ | ------------------------------------ | ---------------------------------------------- |
| Infrastruktura in objava | INF-1, INF-2 ✅, INF-3, INF-4, OBJ-1 | INF-2/3/4: vodja projekta; INF-1, OBJ-1: ekipa |
| Skupni gradniki          | SKU-1 ✅                             | narejeno v osnovi                              |
| Koledar in dogodki       | KOL-1, KOL-2, KOL-3                  | ekipa                                          |
| Potrjevanje udeležbe     | UDE-1, UDE-2                         | ekipa                                          |
| Prisotnost               | PRI-1, PRI-2                         | ekipa                                          |
| Obvestila                | OBV-1, OBV-2, OBV-3                  | ekipa                                          |
| Napredek igralcev        | NAP-1, NAP-2                         | ekipa                                          |
| Računi                   | RAC-1, RAC-2, RAC-3                  | ekipa                                          |
| Upravljanje kluba        | KLU-1, KLU-2                         | ekipa                                          |
| Profil in račun          | PRO-1, PRO-2                         | ekipa                                          |
| Pravno                   | PRA-1                                | ekipa                                          |
| Nadzorna plošča          | DOM-1                                | ekipa                                          |
| Kakovost in varnost      | KAK-1, KAK-2                         | ekipa                                          |

Obseg: **majhen** (1 točka) ≈ nekaj dni, **srednji** (2) ≈ teden, **velik** (3) ≈ več kot teden.

### Sprejemna merila, ki veljajo za vsako nalogo

Poleg meril pri posamezni nalogi:

- [ ] Pravila dostopa so v bazi (RLS), ne samo v vmesniku; sprememba baze je v **novi** migraciji s komentarjem na vsaki politiki, tipi so posodobljeni (`npm run db:types`).
- [ ] `npm run check`, `npm test` in `npm run db:test` gredo skozi (in CI na PR-ju).
- [ ] Deluje na webu (širok zaslon in 320–400 px brez vodoravnega drsenja) in na telefonu (Expo Go).
- [ ] Zasloni pokažejo nalaganje, napako, prazen seznam in »ni najdeno«; videz in besedila po [smernice.md](smernice.md) (vikanje, gradniki iz `@/ui`).
- [ ] Rešeni prikazi `ComingSoon` in oznake `TODO (modul …)` so odstranjeni.
- [ ] PR ima odobritev vsaj enega drugega člana ekipe.

---

## Infrastruktura in objava

### INF-1 – CI na GitHubu: preverjanje, testi in gradnja ob vsakem PR

**Kaj in zakaj.** Zdaj teste vsak poganja ročno. Ko dela vzporedno pet ljudi, mora GitHub sam preveriti
vsak PR, da `main` vedno deluje.

**Naloge.**

- `.github/workflows/ci.yml` ob vsakem PR in pushu na `main`:
  - job **app**: `npm ci`, `npm run check`, `npm test`, `npm run build:web` (z izmišljenima vrednostma
    `EXPO_PUBLIC_SUPABASE_URL` in `EXPO_PUBLIC_SUPABASE_ANON_KEY` – gradnja ne potrebuje prave baze)
  - job **db**: `supabase/setup-cli`, `supabase db start` (izvede migracije in seed), `npm run db:test`
- V GitHubu zaščiti `main` (Settings → Branches): obvezen PR, 1 odobritev, oba joba uspešna.
- V `README.md` (razdelek Testi) in `CONTRIBUTING.md` zapiši, da CI preverja PR-je.

**Vloge.** Ne zadeva vlog. **Datoteke.** Novo `.github/workflows/ci.yml`; `README.md`, `CONTRIBUTING.md`.
**Odvisnosti.** Nobenih – **naredi čim prej**. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] PR z namerno napako v lintu ali testu dobi rdeč status, popravljen zelenega.
- [ ] Job db izvede vse migracije in `npm run db:test` gre skozi.
- [ ] `main` je zaščitena (PR, 1 odobritev, uspešen CI); skrivnosti niso potrebne in niso v repozitoriju.

### INF-2 – Produkcijsko okolje: Supabase v oblaku in Vercel _(naredi vodja projekta)_ – ✅ narejeno

> **Narejeno.** Stran: [https://klubko-si.vercel.app](https://klubko-si.vercel.app), projekt Supabase
> `hebmynjbbrasybcsowdb` (Frankfurt). Kako je objava potekala in ukazi za nove migracije
> (`npx supabase db push --remote`) so v [objava.md](objava.md). Potrjevanje e-pošte je do INF-3 izklopljeno.

**Kaj in zakaj.** Za predogled PR-jev in objavo potrebujemo bazo v oblaku in spletno stran na Vercelu.
Postopek je v [objava.md](objava.md) (koraki 1–5).

**Naloge.**

- Projekt Supabase (Central EU – Frankfurt), člani ekipe povabljeni v organizacijo.
- `npx supabase link`, `npx supabase db push --remote` (**brez** `--include-seed`).
- Projekt na Vercelu (`vercel.json` je pripravljen), spremenljivki `EXPO_PUBLIC_…` (tip Config) za Production in Preview.
- Auth → URL Configuration: Site URL in Redirect URLs (produkcija, `https://klubko-*-anel-s-projects1.vercel.app/**`, `klubko://**`).
- Vodja projekta (Anel) je **skrbnik baze**: po vsakem združenem PR-ju z migracijo izvede `npx supabase db push --remote`.
- V `objava.md` dopiši ref projekta in URL strani (gesla in ključa `service_role` nikoli).

**Odvisnosti.** Nobenih. **Obseg.** Srednji.

**Sprejemna merila.**

- [x] V oblaku je 16 tabel z RLS, ni uporabnikov `@klubko.test`.
- [x] Na produkcijskem URL delujejo registracija, ustvarjanje kluba in pridružitev s kodo; osvežitev na globoki povezavi ne vrne 404.
- [x] Vsak PR dobi predogled na Vercelu; ključ `service_role` ni na Vercelu ne v repozitoriju.

### INF-3 – E-pošta: lastni SMTP, slovenske predloge, nastavitve prijave _(naredi vodja projekta)_

**Kaj in zakaj.** Vgrajeni e-poštni strežnik Supabase pošlje le nekaj sporočil na uro in samo članom ekipe
projekta. Brez lastnega SMTP se pravi uporabniki ne morejo registrirati ne ponastaviti gesla.

**Naloge.**

- Ponudnik SMTP (npr. Brevo omogoča preverjen naslov pošiljatelja brez lastne domene; Resend in Postmark
  zahtevata domeno s SPF/DKIM) → Supabase → Authentication → Emails → SMTP Settings.
- Slovenske predloge (vikanje): Confirm signup, Reset password, Change email; povezava ostane
  `{{ .ConfirmationURL }}`.
- Auth: **vklopi** Confirm email (zdaj je izklopljen, ker ni SMTP), najmanj 8 znakov gesla, pregled omejitev pošiljanja.
- Zapis v `objava.md` (brez gesel).

**Odvisnosti.** INF-2. **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Registracija z naslovom zunaj ekipe dobi slovensko e-pošto; povezava prijavi uporabnika na produkcijski domeni.
- [ ] Pozabljeno geslo deluje do konca; povezava iz e-pošte deluje tudi na telefonu (APK iz INF-4).

### INF-4 – Mobilna aplikacija: ikona, zaslon ob zagonu, Android APK _(naredi vodja projekta)_

**Kaj in zakaj.** Profesor bo aplikacijo preizkusil na telefonu: na Androidu z nameščenim APK, sicer v
**Expo Go**. Projekt zdaj nima ikone (ni mape `assets/`).

**Naloge.**

- Ikona in zaslon ob zagonu v slogu `src/ui/Logo.tsx` (limetina žoga na temnem ozadju): `assets/icon.png`,
  `assets/adaptive-icon.png`, `assets/splash-icon.png`, `assets/favicon.png`; nastavitve v `app.json`
  (icon, android.adaptiveIcon, vtičnik `expo-splash-screen`, web.favicon).
- `eas.json` s profiloma `preview` (Android `apk`) in `production`; `projectId` v `app.json`;
  spremenljivki `EXPO_PUBLIC_…` iz INF-2 kot EAS environment variables.
- `eas build -p android --profile preview`, preizkus na pravem telefonu.
- V `objava.md` razdelek »Mobilna aplikacija«: gradnja in deljenje APK, preizkus v Expo Go, zakaj ni iOS gradnje.

**Odvisnosti.** INF-2 (produkcijski spremenljivki). **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] APK se namesti z ikono Klubko; v njem delujejo prijava, navigacija in podatki iz baze v oblaku.
- [ ] Povezava iz e-pošte (`klubko://auth/callback`) odpre aplikacijo in prijavi uporabnika.
- [ ] Aplikacija se odpre v Expo Go na Androidu in iPhonu (razvojni strežnik).

### OBJ-1 – Javna objava in predaja aplikacije profesorju

**Kaj in zakaj.** Zaključek: seznam »Pred javno objavo« iz [objava.md](objava.md) je odkljukan, profesor
ima vse za preizkus.

**Naloge.**

- Odkljukaj »Pred javno objavo« (SMTP – INF-3, zasebnost – PRA-1, brisanje računa – PRO-2,
  pregled RLS – KAK-2, varnostne kopije).
- Počisti bazo v oblaku: `select email from auth.users where email like '%@klubko.test';` vrne 0 vrstic;
  izbriši testne podatke ekipe.
- Predstavitveni klub ustvari **prek aplikacije** (ne s seedom): računi za profesorja (admin, trener, starš)
  z močnimi gesli, ki jih vodja projekta deli zasebno; nekaj ekip, igralcev, dogodkov, računov, obvestil.
- `docs/navodila-za-preizkus.md`: URL spletne strani, povezava do APK, kako odpreti v Expo Go, računi,
  kaj preizkusiti po vlogah.
- Končni preizkus po scenariju: Android (APK), Expo Go in splet na telefonu.
- V `README.md` produkcijski URL; izdaja `v1.0.0` na GitHubu.

**Vloge.** Vse tri, po scenariju. **Odvisnosti.** Vse ostale naloge (vsaj INF-2/3/4, KLU-1, PRO-2,
PRA-1, KAK-2 in vsi moduli); sodelovanje z vodjo projekta. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Seznam »Pred javno objavo« je v celoti odkljukan.
- [ ] Profesorjev scenarij gre skozi na Androidu (APK), v Expo Go in v brskalniku na telefonu.
- [ ] V produkciji ni testnih uporabnikov iz seeda; CI je zelen; izdaja `v1.0.0` obstaja.

---

## Skupni gradniki

### SKU-1 – Skupni gradniki in pomožne funkcije – ✅ narejeno v osnovi

> **Narejeno.** Kar potrebuje več modulov, je že v osnovi, da si tega ne naredi vsak po svoje. Kateri
> gradnik za kaj: [smernice.md](smernice.md#1-kateri-gradnik-za-kaj). Pri vsaki nalogi spodaj je v
> vrstici **Gradniki** napisano, kaj uporabi.

- `src/lib/dates.ts`: `formatTime`, `formatDateTime`, `formatDayHeading` (Danes / Jutri / Včeraj),
  `formatRelative` (pred 5 min), `isPast`, `parseTime`, `combineDateTime`, `toLocalDate`.
- `src/lib/money.ts`: `formatEur` (`25,00 €`), `parseEur` (`'25,5'` → `2550`).
- `src/lib/labels.ts`: imena, ikone in barve značk za vrsto dogodka, prisotnost, odgovor in račun.
- `src/lib/roles.ts` (`ROLE_LABELS`, `isStaff`), `src/lib/ids.ts` (`isUuid`),
  `errorMessage(error, { unique, check })`, osveževanje ob vrnitvi v aplikacijo.
- `src/ui`: `DateField`, `TimeField`, `CheckboxField`, `StatGrid` + `StatTile`, `CopyButton`,
  `Notice` z `warning` in `info`, `useConfirm` z `requireText`, `Screen` z `onRefresh`.
- `useTeamOptions()` v `src/features/teams/hooks.ts` (ekipe kot možnosti za `ChipGroup`).
- Jest testi; Jest računa v časovnem pasu `Europe/Ljubljana`.

---

## Koledar in dogodki

### KOL-1 – Koledar: seznam dogodkov in podrobnosti dogodka za vse vloge

**Kaj in zakaj.** Središče aplikacije; nanj se navežejo udeležba, prisotnost, domači zasloni in nadzorna
plošča. Naloga ustvari modul `events`, na katerega se priklopijo drugi.

**Vloge.** Admin: dogodki vseh ekip, filter po ekipi. Trener: dogodki ekip, ki jih trenira (RLS).
Starš: dogodki ekip svojih otrok, z imenom otroka pri dogodku.

**Naloge.**

- `src/features/events/` po vzoru `src/features/teams/`: `api.ts` (`fetchEvents(clubId, { from, to, teamId })`,
  `fetchEvent(id)`; neveljaven id vrne `null` z `isUuid` iz `src/lib/ids.ts`), `hooks.ts` (ključi `['events', …]`),
  `components/EventCard.tsx`, `screens/`.
- **CalendarScreen**: privzeto prihodnji dogodki, stikalo »Pretekli«, razvrščeno po dnevih; kartica z
  ikono vrste (`trening | tekma | turnir | sestanek | drugo`), časom, barvo in imenom ekipe, krajem,
  značko »Odpovedano«.
- **EventScreen**: vsi podatki; za admina in trenerja gumb »Prisotnost« (pot obstaja). Označena mesta
  (komentar) za razdelke iz UDE-1, UDE-2, PRI-1.
- Zamenjaj ComingSoon (datoteke postanejo izvoz v eni vrstici): `src/app/{admin,trener,stars}/calendar/index.tsx`,
  `src/app/{admin,trener}/calendar/[eventId]/index.tsx`, `src/app/stars/calendar/[eventId].tsx`.

**Gradniki.** `formatDayHeading`, `formatTime`, `toLocalDate` (razvrščanje po dnevih), `EVENT_TYPES` in `CANCELLED_BADGE` z `Badge`, `ChipGroup` (Prihodnji / Pretekli, filter ekipe z `useTeamOptions`), `isUuid`, `Screen` z `onRefresh`.

**Tabele.** `events`, `teams`, `players`, `player_guardians`; funkcija `can_manage_event`.
**Odvisnosti.** Nobenih – **blokira KOL-2, KOL-3, UDE-1, UDE-2, PRI-1, DOM-1; najvišja prednost.**
**Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Na seedu: admin vidi 6 dogodkov, trener 4 (U10), starš 6 (Nik U10, Zala U12) z imenom otroka.
- [ ] Trener na dogodku U12 prek povezave vidi »Dogodka ni«; odpovedan dogodek je jasno označen.
- [ ] pgTAP: trener ne vidi dogodkov tuje ekipe; starš samo dogodke ekip svojih otrok.

### KOL-2 – Nov dogodek, urejanje, odpoved in brisanje (admin, trener)

**Kaj in zakaj.** Trener sam vnaša treninge in tekme; brez tega je koledar prazen.

**Vloge.** Admin: za katerokoli ekipo kluba. Trener: samo za svoje ekipe (RLS `events_insert`,
`events_update`). Starš: brez gumbov, baza zavrne.

**Naloge.**

- `src/features/events/components/EventForm.tsx` in `schemas.ts`: ekipa, vrsta, naslov (privzeto po vrsti),
  datum, začetek, konec (neobvezen), kraj, opombe; konec za začetkom, dolžine kot v migraciji.
- Poti za admina in trenerja: `calendar/new.tsx`, `calendar/[eventId]/edit.tsx`; gumba »Nov dogodek« in »Uredi«.
- Odpoved (`cancelled = true`) in preklic odpovedi; brisanje s `useConfirm()`.
- Po shranjevanju `router.replace` / `router.dismissTo` (kot NewTeamScreen, EditTeamScreen).
- Neobvezno: »Ponovi vsak teden do datuma« (več vrstic hkrati).

**Gradniki.** `DateField`, `TimeField`, `parseDate`, `parseTime`, `combineDateTime` (primer sheme v [kako-dodati-modul.md](kako-dodati-modul.md)), `ChipGroup` z `useTeamOptions`, `CheckboxField` (ponovi vsak teden), `useConfirm`.

**Odvisnosti.** KOL-1; z OBV-2 dogovor o gumbu »Obvesti ekipo« pri odpovedi. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Trener ustvari, uredi, odpove in izbriše dogodek svoje ekipe; U12 ni na izbiro.
- [ ] Neveljaven vnos pokaže slovensko napako; časi so po shranjevanju pravilni.
- [ ] pgTAP: trener ne more vstaviti ali urediti dogodka tuje ekipe; starš ne more vstaviti dogodka.

### KOL-3 – Domači zaslon trenerja

**Kaj in zakaj.** Trener po prijavi vidi, kaj ga čaka, in iz današnjega treninga z enim klikom odpre
vpis prisotnosti.

**Naloge.**

- `src/app/trener/index.tsx` (pozdrav ostane): kartica »Danes« z gumbom »Prisotnost«
  (`/trener/calendar/<id>/attendance`), »Naslednji dogodki« (7 dni) prek hookov iz KOL-1.
- Neobvezno (ko obstaja UDE-2): povzetek »pride 6 · ne pride 1 · brez odgovora 1«.

**Gradniki.** `formatDayHeading`, `formatTime`, `StatGrid` + `StatTile` (povzetek odgovorov), `EmptyState`.

**Vloge.** Trener. **Odvisnosti.** KOL-1. **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Na seedu trener vidi naslednje dogodke U10, ne pa U12; gumb »Prisotnost« odpre pravi dogodek.
- [ ] Prazno stanje: »Ta teden nimate dogodkov«.

---

## Potrjevanje udeležbe

### UDE-1 – Starš potrdi udeležbo otroka

**Kaj in zakaj.** Trener mora vnaprej vedeti, kdo pride.

**Vloge.** Starš odgovarja za svoje otroke v ekipi dogodka, spremeni lahko do začetka. Admin in trener
odgovore vidita v UDE-2.

**Naloge.**

- API (v `src/features/events/` ali nov `src/features/responses/`): `fetchResponses(eventId)`,
  `respond(eventId, playerId, coming, reason)` z `upsert` na `(event_id, player_id)`.
- Podrobnosti dogodka za starša: za vsakega otroka v ekipi dogodka »Pride« / »Ne pride«, neobvezen razlog
  (do 200 znakov), trenutni odgovor.
- Odpovedan ali pretekel dogodek: gumbi onemogočeni. To preverja aplikacija – zapiši med znane omejitve
  v `podatkovni-model.md` ali dodaj preverjanje v novo migracijo.
- Koledar starša: značka stanja pri otroku. `src/app/stars/index.tsx`: naslednji dogodki z gumboma
  (zamenjaj ComingSoon).

**Gradniki.** `ChipGroup` ali dva gumba (Pride / Ne pride), `responseBadge`, `isPast`, onemogočeni gumbi + `Notice` (`info`) z razlogom.

**Tabele.** `event_responses` (RLS: starš za svoje otroke, igralec mora biti v ekipi dogodka).
**Odvisnosti.** KOL-1. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Starš odgovori za Nika in Zalo; odgovor se ohrani po osvežitvi; gumbi so dovolj veliki za dotik.
- [ ] pgTAP: starš ne more odgovoriti za tujega igralca ali igralca zunaj ekipe dogodka in ne vidi tujih odgovorov.

### UDE-2 – Pregled odgovorov na dogodku (admin, trener)

**Kaj in zakaj.** Trener vidi, koliko igralcev pride in kdo se ni odzval.

**Naloge.**

- Razdelek »Udeležba« v EventScreen za admina in trenerja: povzetek in seznam igralcev s stanjem in razlogom.
- Neobvezno: trener vpiše odgovor namesto starša (RLS dovoljuje).

**Gradniki.** `responseBadge` z `Badge`, `StatGrid` + `StatTile` (pride · ne pride · brez odgovora).

**Vloge.** Admin, trener; starš ne vidi tujih odgovorov. **Odvisnosti.** KOL-1; API iz UDE-1 (dogovor o
skupni datoteki). **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Na seedu trener pri dogodku U10 vidi odgovore iz seeda in igralce brez odgovora.
- [ ] Starš razdelka ne vidi; pgTAP: starš vidi samo odgovore za svoje otroke.

---

## Prisotnost

### PRI-1 – Vpis prisotnosti na dogodku (admin, trener)

**Kaj in zakaj.** Po treningu trener označi prisotnost; na tem temeljita PRI-2 in DOM-1.

**Naloge.**

- Skupen zaslon v `src/features/attendance/` za `src/app/{admin,trener}/calendar/[eventId]/attendance.tsx`:
  igralci ekipe dogodka, stanje `prisoten | zamuda | opravicen | odsoten`, neobvezna opomba,
  »Vsi prisotni«, shranjevanje z `upsert`.
- Naloži obstoječo prisotnost; neobvezno predizpolni iz odgovorov (»ne pride« → »opravičen«).
- Opozorilo pri dogodku v prihodnosti.

**Gradniki.** `ChipGroup` za stanje vsakega igralca (`ATTENDANCE_STATUS`), `isPast` + `Notice` (`warning`) za dogodek v prihodnosti, `Button loading`.

**Tabele.** `attendance` (RLS: admin ali trener dogodka, samo igralci ekipe dogodka).
**Vloge.** Admin, trener; starš ne vpisuje. **Odvisnosti.** KOL-1 (pot do zaslona; zaslon lahko začneš
prej s seedom). **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Trener odpre pretekli trening U10, vidi prisotnost iz seeda, jo spremeni in shrani.
- [ ] Vpis za 8 igralcev je na telefonu hiter (velike tarče, brez drsenja v stran).
- [ ] pgTAP: trener ne more vpisati prisotnosti na dogodku tuje ekipe; starš ne more vpisati prisotnosti.

### PRI-2 – Statistika prisotnosti na profilu igralca

**Kaj in zakaj.** Starši in trenerji vidijo, kako redno otrok prihaja.

**Naloge.**

- Razdelek »Prisotnost« v `src/features/teams/screens/PlayerScreen.tsx`: delež v zadnjih 30 dneh in v sezoni
  (od 1. 9.), število po stanjih, zadnjih 5 dogodkov.
- API v `src/features/attendance/api.ts` (uporabi ga tudi DOM-1). Neobvezno: povprečje ekipe na `TeamScreen`.

**Gradniki.** `StatGrid` + `StatTile` s `progress` (delež), `ATTENDANCE_STATUS` z `Badge`, `formatDate`.

**Vloge.** Admin, trener: igralci, ki jih vidita. Starš: samo svoji otroci. **Odvisnosti.** Nobenih
(podatki v seedu); dogovor s PRI-1 o mapi. **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Nik pokaže prisotnost s preteklega treninga; brez podatkov »Še ni vpisane prisotnosti«.
- [ ] pgTAP: starš ne vidi prisotnosti tujega igralca.

---

## Obvestila

### OBV-1 – Nabiralnik obvestil in značka neprebranih

**Kaj in zakaj.** Uporabnik vidi sporočila kluba in trenerjev ter loči prebrana od neprebranih.

**Naloge.**

- `src/app/{admin,trener,stars}/inbox.tsx` → `inbox/index.tsx` + `inbox/_layout.tsx` (izvoz `TabStack`
  kot v `src/app/admin/calendar/_layout.tsx`) + `inbox/[notificationId].tsx`.
- `src/features/notifications/`: seznam (naslov, začetek besedila, datum, pika za neprebrano), podrobnosti
  (ob odprtju `read_at = now()`, povezava na dogodek), »Označi vse kot prebrano«, brisanje.
- Značka neprebranih na zavihku »Obvestila«: razširi tip `Tab` in izris v `src/features/shell/AppShell.tsx`
  (stranska vrstica in spodnji zavihki); osveževanje ob vrnitvi v aplikacijo ali vsako minuto.

**Gradniki.** `formatRelative`, `isUuid`, `Screen` z `onRefresh`, `useConfirm` (brisanje); značka na zavihku ostane v modulu.

**Tabele.** `notifications`. **Vloge.** Vsi, samo svoja prejeta obvestila. **Odvisnosti.** Nobenih.
**Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Na seedu vsak vidi svoja obvestila; značka pokaže pravilno število in se po branju zmanjša.
- [ ] pgTAP: uporabnik ne vidi tujih obvestil in ne more označiti tujega obvestila.

### OBV-2 – Pošiljanje obvestila ekipi ali klubu

**Kaj in zakaj.** Trener sporoči staršem npr. spremembo termina; vsak prejemnik dobi svojo vrstico.

**Vloge.** Admin: celemu klubu ali ekipi (starši, trenerji ali oboji). Trener: staršem svojih ekip in
sotrenerjem. Starš: ne pošilja (RLS `notifications_insert`).

**Naloge.**

- `inbox/new.tsx` (admin, trener): prejemniki, naslov, besedilo, neobvezno dogodek.
- Prejemniki: starši ekipe prek `player_guardians`, člani prek `club_members`; brez podvojenih in brez
  pošiljatelja; en `insert` z vsemi vrsticami.
- »Poslano« (pošiljatelj vidi svoja poslana). Gumb »Obvesti ekipo« na dogodku; ponudi ga pri odpovedi (KOL-2).

**Gradniki.** `ChipGroup` (prejemniki, ekipa z `useTeamOptions`), `TextField` (`multiline`), `errorMessage`.

**Tabele.** `notifications`, `player_guardians`, `club_members`, `team_coaches`. **Odvisnosti.** OBV-1.
**Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Obvestilo ekipi U10 prejme Maja (enkrat, čeprav bi imela dva otroka v ekipi), starši samo iz U12 ne.
- [ ] pgTAP: starš ne more poslati obvestila; ni mogoče poslati osebi zunaj kluba.

### OBV-3 – Potisna obvestila (Expo push in Edge Function)

**Kaj in zakaj.** Starš za novo obvestilo izve takoj. Preizkus na Android APK (INF-4); v Expo Go potisna
obvestila niso zanesljiva, na webu jih ne izvajamo.

**Naloge.**

- `npx expo install expo-notifications expo-device`, vtičnik v `app.json`.
- Po prijavi na telefonu dovoljenje in shranjevanje žetona v `push_tokens` (`upsert`); ob odjavi brisanje.
- Edge Function `supabase/functions/send-push/`, ki jo sproži Database Webhook ob `insert` v `notifications`:
  s ključem `service_role` (samo na strežniku) prebere žetone prejemnika, pošlje na Expo Push API,
  izbriše žetone z `DeviceNotRegistered`.
- Dotik obvestila odpre podrobnosti; namestitev funkcije in webhooka zapiši v `objava.md`.

**Tabele.** `push_tokens`, `notifications`. **Odvisnosti.** OBV-2, INF-4 in INF-2 (vodja projekta).
**Obseg.** Velik.

**Sprejemna merila.**

- [ ] Na telefonu z APK pride obvestilo v nekaj sekundah; brez dovoljenja aplikacija deluje normalno.
- [ ] `service_role` je samo v skrivnostih funkcije; web deluje brez napak.
- [ ] pgTAP: uporabnik ne vidi in ne briše tujih žetonov.

---

## Napredek igralcev

### NAP-1 – Vaje in testi kluba

**Kaj in zakaj.** Preden vpisujemo rezultate, klub določi vaje (npr. »Šprint 20 m«, `s`, manj je bolje).

**Naloge.**

- `src/features/progress/` (api, hooks, schemas).
- Zaslon `src/app/{admin,trener}/teams/exercises.tsx` (statična pot ima prednost pred `[teamId]`),
  gumb »Vaje« na `TeamsScreen`.
- Obrazec: ime (2–60), enota (1–16), »Višja vrednost je boljša«, opis. Brisanje s `useConfirm()`
  (opozorilo: izbrišejo se tudi rezultati).
- Podvojeno ime → »Vaja s tem imenom že obstaja.« (`errorMessage(error, { unique: '…' })`).

**Gradniki.** `CheckboxField` (»Višja vrednost je boljša«), `errorMessage(error, { unique })`, `useConfirm`.

**Tabele.** `exercises`. **Vloge.** Admin, trener; starš vaje vidi le pri rezultatih. **Odvisnosti.**
Nobenih. **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Trener doda, uredi in izbriše vajo; podvojeno ime pokaže sporočilo.
- [ ] pgTAP: starš ne more vstaviti vaje; član drugega kluba vaj ne vidi.

### NAP-2 – Napredek igralca: vpis rezultatov in graf

**Kaj in zakaj.** Trener spremlja napredek skozi čas, starš vidi napredek svojega otroka.

**Naloge.**

- Skupen zaslon v `src/features/progress/screens/` za `src/app/{admin,trener}/teams/player/[playerId]/progress.tsx`
  in `src/app/stars/children/[playerId]/progress.tsx` (vrstica »Napredek« na profilu že vodi tja).
- Za vsako vajo: zadnja in najboljša vrednost, trend (glede na `higher_is_better`), preprost graf
  (`View`-ji ali `react-native-svg` prek `npx expo install`), zgodovina.
- Vpis (admin, trener): vaja, vrednost, datum (`DateField`, privzeto danes), opomba; urejanje in brisanje.

**Gradniki.** `DateField` (privzeto `todayIso()`), `StatGrid` + `StatTile` (zadnja in najboljša vrednost), `formatDate`; graf ostane v modulu.

**Tabele.** `exercise_results`, `exercises`. **Vloge.** Admin, trener: vpis; starš: ogled.
**Odvisnosti.** NAP-1 (vaje iz seeda zadoščajo za začetek). **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Nik pokaže rezultate in graf; nov rezultat posodobi graf; starš nima gumbov za vpis.
- [ ] Graf je berljiv pri 320 px in na širokem zaslonu.
- [ ] pgTAP: starš ne more vpisati rezultata; trener ne more vpisati rezultata igralcu tuje ekipe.

---

## Računi

### RAC-1 – Računi za vodstvo: seznam, filter, stanje

**Kaj in zakaj.** Vodstvo vidi, kdo je plačal članarino in kdo zamuja.

**Naloge.**

- `src/app/admin/finance.tsx` → `finance/index.tsx` + `finance/_layout.tsx` (`TabStack`) + `finance/[invoiceId].tsx`.
- `src/features/invoices/`: seznam s filtrom (odprti, plačani, preklicani, vsi), označeni zapadli, vsota
  odprtih (`formatEur`).
- Podrobnosti: »Označi kot plačan« (`placan`, `paid_at = now()`), »Prekliči«, »Ponovno odpri«
  (`paid_at = null` zaradi `check`).

**Gradniki.** `formatEur`, `invoiceBadge` z `Badge`, `ChipGroup` (filter), `StatTile` (vsota odprtih), `useConfirm`, `isUuid`.

**Tabele.** `invoices`, `players`. **Vloge.** Admin; trener računov ne vidi; starš v RAC-3.
**Odvisnosti.** Nobenih. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Na seedu admin vidi 3 račune; filter in vsota delujeta; plačilo se ohrani.
- [ ] pgTAP: trener ne vidi računov; starš ne more spremeniti stanja.

### RAC-2 – Nov račun za igralca ali vso ekipo

**Kaj in zakaj.** Mesečne članarine za vso ekipo z enim obrazcem.

**Naloge.**

- `finance/new.tsx`: en igralec ali vsi igralci ekipe; opis, znesek (`parseEur`), rok (`DateField`);
  pri ekipi en `insert` z vrstico za vsakega igralca.
- Urejanje in brisanje odprtega računa (s potrditvijo). Neobvezno: razdelek »Računi« na profilu igralca za admina.

**Gradniki.** `parseEur`, `DateField`, `ChipGroup` z `useTeamOptions`, `useConfirm`.

**Tabele.** `invoices`, `players`, `teams`. **Vloge.** Admin. **Odvisnosti.** RAC-1. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Račun vsem 8 igralcem U10 z enim obrazcem; neveljaven znesek ali datum pokaže napako.
- [ ] pgTAP: račun za igralca iz drugega kluba zavrnjen; trener ne more izdati računa.

### RAC-3 – Plačila za starše

**Kaj in zakaj.** Starš vidi, kaj in do kdaj mora plačati, in kako (IBAN kluba). Spletnega plačila ni
(odločitev na začetku projekta).

**Naloge.**

- `src/app/stars/payments.tsx`: odprti in plačani računi po otrocih, značka »Zapadlo«, vsota odprtih.
- Navodila za plačilo: prejemnik in IBAN (KLU-2), znesek, sklic (npr. `SI00` + oznaka računa), vse za kopiranje.
- Neobvezno: opozorilo na domačem zaslonu starša pri zapadlem računu.

**Gradniki.** `formatEur`, `invoiceBadge`, `CopyButton` (IBAN, sklic, znesek), `Notice` (`info`) brez IBAN-a.

**Tabele.** `invoices`, `clubs`. **Vloge.** Starš, samo računi svojih otrok. **Odvisnosti.** KLU-2 (brez nje:
»Za navodila se obrnite na klub«). **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Maja vidi račune Nika in Zale, drugih ne; IBAN in sklic se dasta kopirati.
- [ ] pgTAP: starš ne vidi računov tujih igralcev.

---

## Upravljanje kluba

### KLU-1 – Člani kluba: seznam, sprememba vloge, odstranitev, izstop

**Kaj in zakaj.** Vodstvo odstrani člana, ki je zapustil klub, in določi novega admina; vsak lahko sam
izstopi. **Baza je že pripravljena** (migracija `20261212183519_clanstvo_v_klubu.sql`): pravice so vezane
na članstvo, ob odstranitvi se samodejno izbrišejo povezave s trenerji in starši, zadnji admin je
zaščiten (sporočilo `P0001`). Naloga je samo vmesnik.

**Vloge.** Admin: seznam članov po vlogah (ime, e-pošta, telefon), sprememba vloge, odstranitev.
Vsi: »Izstopi iz kluba«.

**Naloge.**

- Zaslon »Člani kluba« (admin), povezava v `src/features/shell/MoreScreen.tsx`; sprememba vloge in
  odstranitev s `useConfirm()` (opozorilo, da odstranjen trener izgubi ekipe, starš otroke).
- »Izstopi iz kluba« v »Več« za vse; po izstopu `refresh()` iz `AuthProvider` in `router.replace('/')`.
- Sporočilo baze za zadnjega admina pokaži uporabniku (`errorMessage`).

**Gradniki.** `ROLE_LABELS`, `ChipGroup` (vloga), `useConfirm`, `errorMessage` (sporočilo za zadnjega admina), `Avatar`, `ListItem`.

**Tabele.** `club_members`, `profiles`. **Odvisnosti.** Nobenih. **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Admin trenerja spremeni v starša in nazaj; odstranjen trener ekipe ne vidi več.
- [ ] Zadnji admin dobi jasno sporočilo pri izstopu ali odvzemu vloge.
- [ ] Obstoječi test `supabase/tests/database/clanstvo.test.sql` gre skozi.

### KLU-2 – Nastavitve kluba: ime, kraj, podatki za plačilo, brisanje kluba

**Kaj in zakaj.** Admin popravi podatke kluba in vnese IBAN (za RAC-3); za GDPR mora biti mogoče
izbrisati klub z vsemi podatki.

**Naloge.**

- Nova migracija: `clubs.payment_recipient`, `clubs.iban` (neobvezna, `check` za format IBAN).
- Zaslon »Nastavitve kluba« (admin), povezava v `MoreScreen`; Zod shema.
- »Izbriši klub«: potrditev z vpisom imena kluba (`useConfirm` z `requireText`); nato `refresh()` in `router.replace('/')`.
- Posodobi `podatkovni-model.md`.

**Gradniki.** `useConfirm` z `requireText` (ime kluba), `errorMessage(error, { check })` za IBAN, `TextField`.

**Tabele.** `clubs` (RLS `clubs_update`, `clubs_delete`). **Vloge.** Admin. **Odvisnosti.** Nobenih
(blokira popoln RAC-3). **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Novo ime je vidno v zgornji vrstici in stranskem meniju; neveljaven IBAN pokaže napako.
- [ ] Brisanje kluba odstrani vse njegove podatke; uporabnik pride na uvajanje.
- [ ] pgTAP: trener ali starš ne more spremeniti ali izbrisati kluba.

---

## Profil in račun

### PRO-1 – Moj profil: ime, telefon, geslo

**Kaj in zakaj.** Uporabnik popravi ime in telefon (vidita ju trener in vodstvo) in spremeni geslo.

**Naloge.**

- »Moj profil« (profilna kartica v `MoreScreen` postane klikljiva): ime in priimek, telefon (Zod);
  po shranjevanju `refresh()` iz `AuthProvider`.
- »Spremeni geslo«: `supabase.auth.updateUser({ password })`, shema `newPassword` iz `src/features/auth/schemas.ts`.

**Gradniki.** `TextField`, shema `newPassword` iz `src/features/auth/schemas.ts`, `Notice` (`success`).

**Tabele.** `profiles` (RLS `profiles_update`). **Vloge.** Vsi, samo svoj profil. **Odvisnosti.** Nobenih.
**Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Novo ime je takoj vidno v pozdravu, avatarju in na seznamih; novo geslo deluje ob naslednji prijavi.
- [ ] pgTAP: uporabnik ne more urediti tujega profila.

### PRO-2 – Brisanje uporabniškega računa

**Kaj in zakaj.** Zahteva GDPR in pogoj za Google Play; na seznamu »Pred javno objavo« je to odprto.

**Naloge.**

- Edge Function `supabase/functions/delete-account/`: preveri JWT klicatelja, nato z `auth.admin.deleteUser`
  (`service_role` samo na strežniku) izbriše uporabnika. Ostalo se izbriše prek `on delete cascade`.
- Zadnji admin kluba: baza brisanje že zavrne (sprožilec iz `clanstvo_v_klubu`). Funkcija naj to preveri
  vnaprej in vrne »Najprej predajte vodenje kluba ali izbrišite klub.«
- Gumb »Izbriši račun« (potrditev z vpisom `IZBRIŠI`: `useConfirm` z `requireText`), nato odjava.
- Namestitev funkcije v `objava.md`; posodobi seznam »Pred javno objavo«.

**Gradniki.** `useConfirm` z `requireText: 'IZBRIŠI'`, `errorMessage`.

**Odvisnosti.** INF-2 za namestitev v oblak (vodja projekta). **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Starš izbriše račun: ni več profila, članstva, povezav z otroki; igralci ostanejo.
- [ ] Zadnji admin dobi jasno sporočilo; `service_role` je samo v skrivnostih funkcije.
- [ ] Preizkus lokalno (`supabase functions serve`) in v oblaku je opisan v PR.

---

## Pravno

### PRA-1 – Politika zasebnosti, pogoji, privolitve

**Kaj in zakaj.** Hranimo osebne podatke in podatke mladoletnih. Pred objavo potrebujemo politiko
zasebnosti, soglasje ob registraciji in potrditev kluba, da ima privolitev staršev. Besedilo pripravi
ekipa; ni pravni nasvet.

**Naloge.**

- Javni strani `src/app/zasebnost.tsx` in `src/app/pogoji.tsx`, dostopni brez prijave (preveri preusmeritve
  v `src/app/index.tsx` in postavitvah). Vsebina: upravljavec (klub) in obdelovalci (mi, Supabase EU –
  Frankfurt, Vercel, ponudnik SMTP, Expo push), podatki in namen, hramba, pravice po GDPR, brisanje računa,
  kontakt.
- Povezave na prijavi, registraciji in v »Več«.
- Nova migracija: `profiles.terms_accepted_at` (nastavi ga `handle_new_user` iz `raw_user_meta_data`, ker ob
  potrjevanju e-pošte še ni seje) in `players.guardian_consent_at`.
- `src/app/(auth)/sign-up.tsx`, `src/features/auth/schemas.ts`: obvezno »Strinjam se s pogoji in politiko zasebnosti«.
- `src/features/teams/components/PlayerForm.tsx` (nov igralec): obvezno »Potrjujem, da ima klub privolitev
  staršev za obdelavo podatkov otroka.«

**Gradniki.** `CheckboxField` (soglasje ob registraciji, privolitev staršev pri novem igralcu).

**Odvisnosti.** Nobenih (besedilo dopolni, ko so znani ponudniki iz INF-3 in OBV-3). **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Strani sta dosegljivi brez prijave (tudi neposredna povezava na produkciji).
- [ ] Registracija in nov igralec brez potrditve nista mogoča; čas potrditve je zapisan.
- [ ] Seed in obstoječi testi delujejo (stolpca sta za stare vrstice prazna).

---

## Nadzorna plošča

### DOM-1 – Nadzorna plošča za vodstvo kluba

**Kaj in zakaj.** Admin po prijavi na enem mestu vidi stanje kluba.

**Naloge.**

- `src/app/admin/index.tsx` (pozdrav ostane): število ekip in igralcev, igralci brez ekipe; naslednjih
  5 dogodkov; odprti računi (število, vsota, zapadli); prisotnost zadnjih 30 dni po ekipah.
- API iz KOL-1, RAC-1, PRI-2; štetja z `select('id', { count: 'exact', head: true })`.

**Gradniki.** `StatGrid` + `StatTile` (s `progress` za prisotnost), `formatEur`, `formatDayHeading`, `formatTime`, `invoiceBadge`.

**Vloge.** Admin. **Odvisnosti.** KOL-1, RAC-1, PRI-2. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Na seedu so številke pravilne (2 ekipi, 15 igralcev, 3 računi …); nov klub pokaže prazna stanja.
- [ ] Kartice v mreži na širokem zaslonu, ena pod drugo na telefonu.

---

## Kakovost in varnost

### KAK-1 – Testi pravic (pgTAP) za jedro in RPC

**Kaj in zakaj.** Obstajata testa `rls_stars.test.sql` in `clanstvo.test.sql`. Jedro in RPC morajo biti
pokriti, da moduli ne pokvarijo obstoječih pravil.

**Naloge** (novi testi v `supabase/tests/database/`, po vzoru obstoječih – lastni podatki, `rollback`):

- RLS vklopljen na vseh tabelah `public`; `anon` nima pravic na tabelah.
- Trener ne vidi tuje ekipe in igralcev; ne more vstaviti igralca v tujo ekipo ali ga premakniti tja.
- Starš ne more urejati igralca ali ekipe; ne vidi drugih staršev (`profiles`).
- Admin kluba A ne vidi ničesar iz kluba B.
- `club_join_codes`: trener samo kodo za starše, starš nobene.
- RPC: `join_club` (napačna koda, že član), `link_guardian` (ni član, ni pravic), `regenerate_join_code`
  (trener → `42501`), `create_club` (ustvarjalec admin, obe kodi).

**Odvisnosti.** Nobenih. **Obseg.** Srednji.

**Sprejemna merila.**

- [ ] Testi gredo skozi lokalno in v CI.
- [ ] Vsaj en test je preverjen z namerno pokvarjeno politiko (opisano v PR).
- [ ] `README.md` (Testi) našteje testne datoteke.

### KAK-2 – Varnostni pregled pred objavo

**Kaj in zakaj.** Zadnja kontrola, ko so vsi moduli združeni, pred OBJ-1.

**Naloge.**

- Supabase → Advisors: Security Advisor brez opozoril; Performance Advisor (indeksi na tujih ključih).
- Pregled politik in funkcij iz migracij modulov: komentarji, `security definer` z `set search_path = ''`,
  RPC odvzeti `public` in `anon`.
- `service_role` ni v repozitoriju (tudi v zgodovini), na Vercelu ne v EAS – samo v skrivnostih funkcij.
- Nastavitve Auth (potrjevanje e-pošte, dolžina gesla, omejitve).
- Vsak modul ima vsaj en pgTAP test za tujo vlogo. Popravki z novo migracijo.

**Odvisnosti.** Vsi moduli združeni. **Obseg.** Majhen.

**Sprejemna merila.**

- [ ] Security Advisor brez opozoril (ali utemeljitev).
- [ ] Seznam pregledanih politik in testov v opisu PR; najdene napake popravljene z migracijo in testom.

---

## Vrstni red

Kritična pot: **KOL-1 → (UDE, PRI-1, KOL-2) → DOM-1 → KAK-2 → OBJ-1**. KOL-1 naj bo združen
čim prej – nanj čaka največ nalog.

| Faza              | Naloge (v isti fazi tečejo vzporedno)                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| **0 – takoj**     | KOL-1 (prednost), INF-1, KAK-1, OBV-1, NAP-1, KLU-1, KLU-2, PRO-1, PRI-2; vodja: INF-4 (INF-2 ✅) |
| **1**             | RAC-1, NAP-2, OBV-2 (po OBV-1), PRA-1; vodja: INF-3                                               |
| **2 – po KOL-1**  | KOL-2, KOL-3, UDE-1, UDE-2, PRI-1, RAC-2, RAC-3 (po KLU-2), PRO-2 (po INF-2)                      |
| **3**             | OBV-3 (po OBV-2 in APK iz INF-4), DOM-1 (po KOL-1, RAC-1, PRI-2)                                  |
| **4 – zaključek** | KAK-2, nato OBJ-1                                                                                 |

Pri vzporednem delu:

- **Migracije** imajo KLU-2, PRA-1 in morda UDE-1, OBV-3. Kdor združuje drugi, preveri, da je njegova
  migracija zadnja ([CONTRIBUTING.md](../CONTRIBUTING.md)); vodja projekta jih pošlje v oblak.
- **Skupne datoteke**: `src/features/events/` (KOL-1 ustvari, UDE-1, UDE-2, PRI-1 dodajo razdelke),
  `PlayerScreen.tsx` (PRI-2, PRA-1), `MoreScreen.tsx` (KLU-1, KLU-2, PRO-1, PRO-2, PRA-1),
  `AppShell.tsx` (OBV-1). Spremembe naj bodo majhne, PR-ji kratki.

## Razdelitev med 5 ljudi

Vodja projekta (Anel) naredi INF-2 (✅ narejeno), INF-3 in INF-4, je skrbnik baze
(`npx supabase db push --remote`) in pregleduje PR-je z migracijami.
Ostalo je razdeljeno med pet članov: skupaj 42 točk, 8–9 na osebo, vsak s svojim področjem.

| Oseba | Področje                                   | Naloge                                   | Točke |
| ----- | ------------------------------------------ | ---------------------------------------- | ----- |
| **1** | Koledar, nadzorna plošča, varnost          | KOL-1, KOL-2, KOL-3, DOM-1, KAK-2        | 8     |
| **2** | Udeležba, prisotnost, testi pravic         | KAK-1, UDE-1, UDE-2, PRI-1, PRI-2        | 8     |
| **3** | Obvestila in profil                        | OBV-1, OBV-2, OBV-3, PRO-1               | 8     |
| **4** | Napredek, računi, nastavitve kluba         | KLU-2, NAP-1, NAP-2, RAC-1, RAC-2, RAC-3 | 9     |
| **5** | CI, člani, brisanje računa, pravno, objava | INF-1, KLU-1, PRO-2, PRA-1, OBJ-1        | 9     |

- **Oseba 1** nosi kritično pot: najprej KOL-1 (skupni gradniki so že narejeni).
- **Oseba 2** medtem naredi KAK-1 in PRI-2 (ne potrebujeta koledarja), nato udeležbo in prisotnost.
- **Oseba 3** ima potisna obvestila; z vodjo se uskladi glede APK (INF-4).
- **Oseba 4** ima vse z denarjem in vajami, vključno z IBAN-om v nastavitvah kluba.
- **Oseba 5** najprej postavi CI (INF-1), da preverja PR-je vseh ostalih, in vodi končno objavo z vodjo projekta.

Pregledi PR-jev se vrstijo (1 → 2 → 3 → 4 → 5 → 1), da vsak spozna tudi kodo drugih.

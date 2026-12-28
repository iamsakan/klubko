# Klubko

**Produkcija:** [https://klubko-si.vercel.app](https://klubko-si.vercel.app) (objava je opisana v
[docs/objava.md](docs/objava.md))

Aplikacija za upravljanje mladinskih športnih klubov: ekipe, igralci, dogodki, prisotnost, obvestila,
napredek igralcev in računi. Deluje na telefonu (Android, iOS) in v brskalniku. Uporabniški vmesnik je v
slovenščini.

To je **osnova projekta** (ogrodje) za skupinski projekt pri predmetu TPO. Narejeni so prijava, uvajanje,
navigacija po vlogah, gradniki vmesnika, celotna baza s pravili dostopa in vzorčni modul **Ekipe in igralci**.
Ostali moduli imajo pripravljene prazne zaslone z oznako `// TODO (modul …)` – glej
[docs/kako-dodati-modul.md](docs/kako-dodati-modul.md).

## Vloge

| Vloga                     | Kdo                | Kaj vidi                                                  |
| ------------------------- | ------------------ | --------------------------------------------------------- |
| **admin** (vodstvo kluba) | kdor klub ustvari  | vse v klubu: ekipe, igralce, dogodke, račune              |
| **trener**                | pridruži se s kodo | samo ekipe, ki jih trenira, in njihove igralce            |
| **starš**                 | pridruži se s kodo | samo svoje otroke, njihove ekipe in dogodke, svoje račune |

Vlogo določa članstvo v klubu (tabela `club_members`). En uporabnik je lahko v več klubih. Pravice
v resnici varujejo **pravila RLS v bazi** – aplikacija gumbe le skrije. Podrobnosti so v
[docs/podatkovni-model.md](docs/podatkovni-model.md).

## Tehnologije

- **Expo** (SDK 58) + **React Native** + **TypeScript**, navigacija z **Expo Router** (datoteke v `src/app`)
- **Supabase**: Postgres, prijava (Auth) in pravila dostopa (Row Level Security)
- **TanStack Query** za branje in spreminjanje podatkov, **Zod** za preverjanje obrazcev
- ESLint + Prettier, testi z **Jest** in **pgTAP**

## Prvi zagon (lokalni razvoj)

Potrebuješ:

- [Node.js](https://nodejs.org) 22 LTS (preizkušeno z 22.18)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (v njem teče lokalni Supabase) – mora biti zagnan
- Git

```bash
# 1. odvisnosti (tudi Supabase CLI je med njimi, zato ga ni treba nameščati posebej)
npm install

# 2. lokalni Supabase (prvič traja nekaj minut, ker prenese slike Docker)
npm run db:start

# 3. nastavitve: kopiraj vzorec in vpiši vrednosti, ki ju izpiše prejšnji ukaz
#    (kadarkoli jih znova vidiš z: npx supabase status)
#      API URL                 -> EXPO_PUBLIC_SUPABASE_URL
#      Publishable / anon key  -> EXPO_PUBLIC_SUPABASE_ANON_KEY
cp .env.example .env

# 4. baza: zažene vse migracije in naloži testne podatke (seed.sql)
npm run db:reset

# 5. aplikacija v brskalniku (http://localhost:8081)
npm run web
```

Lokalni Supabase uporablja vrata **544xx** (projekt `klubko-tpo`), da ne trči z drugimi projekti:

| Storitev                                   | Naslov                 |
| ------------------------------------------ | ---------------------- |
| API (to vpišeš v `.env`)                   | http://127.0.0.1:54421 |
| Studio (pregled tabel, SQL urejevalnik)    | http://127.0.0.1:54423 |
| Mailpit (e-pošta, npr. ponastavitev gesla) | http://127.0.0.1:54424 |
| Postgres                                   | `127.0.0.1:54422`      |

### Testni uporabniki

Ustvari jih `npm run db:reset` iz [supabase/seed.sql](supabase/seed.sql). Geslo za vse: **`Klubko123!`**

| E-pošta              | Oseba        | Vloga                                                   |
| -------------------- | ------------ | ------------------------------------------------------- |
| `admin@klubko.test`  | Ana Kovač    | admin kluba NK Zvezda Ljubljana                         |
| `trener@klubko.test` | Marko Horvat | trener ekipe Cicibani (U10); ekipe U12 ne vidi          |
| `stars@klubko.test`  | Maja Novak   | starš Nika (U10) in Zale (U12); drugih igralcev ne vidi |

Kodi za pridružitev novega uporabnika: `TRENER2026` (trener) in `STARSI2026` (starš).

> **Seed in testni uporabniki so samo za lokalni razvoj.** V produkcijsko bazo jih nikoli ne pošiljamo
> (`supabase db push --remote` brez `--include-seed`).

### Zagon na telefonu

1. Na telefon namesti aplikacijo **Expo Go**; telefon in računalnik morata biti v istem omrežju Wi‑Fi.
2. V `.env` zamenjaj `127.0.0.1` z **IP-naslovom računalnika v omrežju** (npr. `http://192.168.1.20:54421`).
   Telefon naslova `127.0.0.1` ne doseže – to je telefon sam.
3. `npm start` in skeniraj kodo QR.

## Ukazi

| Ukaz                | Kaj naredi                                                                      |
| ------------------- | ------------------------------------------------------------------------------- |
| `npm run web`       | aplikacija v brskalniku                                                         |
| `npm start`         | razvojni strežnik za telefon (Expo Go) in brskalnik                             |
| `npm run check`     | preverjanje tipov (TypeScript) in lint (ESLint + Prettier)                      |
| `npm run format`    | samodejno oblikovanje vseh datotek (Prettier)                                   |
| `npm test`          | testi komponent (Jest)                                                          |
| `npm run db:start`  | zažene lokalni Supabase (`db:stop` ga ustavi)                                   |
| `npm run db:reset`  | baza na novo: vse migracije + testni podatki                                    |
| `npm run db:test`   | testi pravic v bazi (pgTAP)                                                     |
| `npm run db:rls`    | hiter ročni pregled pravic na testnih podatkih                                  |
| `npm run db:types`  | po spremembi baze na novo ustvari TypeScript tipe (`src/lib/database.types.ts`) |
| `npm run build:web` | produkcijska gradnja spletne različice v `dist/` (to naredi Vercel)             |

## Struktura projekta

```
src/
  app/                 zasloni = URL-ji (Expo Router); datoteke so kratke, vsebina je v features/
    (auth)/            prijava, registracija, pozabljeno geslo
    onboarding/        ustvari klub ali se pridruži s kodo
    admin/  trener/  stars/   zavihki posamezne vloge (_layout.tsx določa zavihke)
    index.tsx          preusmeri na pravo vlogo glede na prijavo in članstvo
  features/            moduli: vsak ima api.ts, hooks.ts, schemas.ts, components/, screens/
    auth/              AuthProvider (kdo je prijavljen, izbrani klub, vloga)
    clubs/             ustvarjanje kluba, pridružitev, kode
    shell/             meni (stranska vrstica / spodnji zavihki), skupni sklad zaslonov, ComingSoon
    teams/             vzorčni modul Ekipe in igralci
  lib/                 Supabase odjemalec, generirani tipi baze, datumi, sporočila napak
  ui/                  gradniki vmesnika (Button, Card, TextField, …) in tema (theme.ts)
supabase/
  migrations/          spremembe baze (tabele, funkcije, RLS) – samo dodajamo nove
  seed.sql             testni podatki (samo lokalno)
  tests/database/      testi pgTAP
docs/                  podatkovni model in navodila za module
```

## Testi

Projekt ima dve vrsti testov. Pred oddajo PR naj gredo skozi oboji (in `npm run check`).

Vsak pull request in vsak push v `main` samodejno sproži GitHub Actions workflow
[CI](.github/workflows/ci.yml) z Node.js 22. Job `app` namesti odvisnosti, izvede `npm run check`,
`npm test` in `npm run build:web`; za gradnjo uporablja nadomestne Supabase vrednosti, ne skrivnosti.
Job `db` zažene lokalno bazo in pgTAP teste. Uporablja Supabase CLI `3.6.0`, enako različico kot
projektni lockfile; ob posodobitvi CLI uskladite tudi workflow.

### Testi komponent (Jest)

```bash
npm test
```

- Testi so datoteke `*.test.tsx` poleg komponente, npr. [src/ui/Button.test.tsx](src/ui/Button.test.tsx), in
  `*.test.ts` poleg pomožnih funkcij, npr. [src/lib/dates.test.ts](src/lib/dates.test.ts). Jest računa v
  časovnem pasu `Europe/Ljubljana` (nastavljeno v `jest.config.js`).
- Uporabljamo [React Native Testing Library](https://callstack.github.io/react-native-testing-library/):
  komponento narišemo z `await render(...)`, jo poiščemo kot uporabnik (`screen.getByRole('button', { name: 'Shrani' })`)
  in pritisnemo z `await fireEvent.press(...)`.
- En sam test poženeš z `npx jest Button`.

### Testi pravic v bazi (pgTAP)

Lokalna baza mora teči (`npm run db:start`), nato:

```bash
npm run db:test
```

- Testi so v [supabase/tests/database](supabase/tests/database), npr.
  [rls_stars.test.sql](supabase/tests/database/rls_stars.test.sql): starš vidi svojega otroka, tujega igralca pa ne.
  [clanstvo.test.sql](supabase/tests/database/clanstvo.test.sql): pravice so vezane na članstvo v klubu, zadnji admin je zaščiten.
- Vsak test si sam pripravi podatke v transakciji in jih na koncu z `rollback` pobriše, zato ni odvisen od
  `seed.sql` in v bazi ničesar ne pusti.
- Uporabnika "prijaviš" z `set local role authenticated` in `set local request.jwt.claims = '{"sub": "<id>"}'`
  – takrat veljajo politike RLS, enako kot pri zahtevi iz aplikacije.
- Za hiter ročni pregled pravic na podatkih iz seeda je na voljo še `npm run db:rls`
  ([supabase/snippets/preveri_rls.sql](supabase/snippets/preveri_rls.sql)).

## Težave

**Aplikacija se ne zažene: »Manjka EXPO_PUBLIC_SUPABASE_URL ali EXPO_PUBLIC_SUPABASE_ANON_KEY«**
Datoteke `.env` ni ali je prazna. Kopiraj `.env.example` v `.env`, vpiši vrednosti iz `npx supabase status`
in razvojni strežnik zaženi znova (Expo prebere `.env` samo ob zagonu).

**Nalaganje ali prijava se ustavi in nikoli ne konča (Windows)**
Docker Desktop na Windows teče v WSL 2 in vrata izpostavi dvakrat. Promet na `127.0.0.1` gre skozi
posrednik `wslrelay.exe`, ki se občasno za nekaj minut »obesi«: zahtevo sprejme, a je ne posreduje naprej.
V konzoli brskalnika ni napake, zahteva samo čaka. Supabase sam pri tem deluje.
Rešitve (od najpreprostejše):

1. V `.env` namesto `127.0.0.1` vpiši IP-naslov računalnika v omrežju (npr. `http://192.168.1.20:54421`)
   in znova zaženi `npm run web` – ta pot gre mimo `wslrelay`.
2. Počakaj nekaj minut – težava pogosto mine sama.
3. Ponovno zaženi Docker Desktop ali v PowerShellu izvedi `wsl --shutdown` in nato `npm run db:start`.

**`npm run db:start` javi, da so vrata zasedena**
Teče drug projekt Supabase na istih vratih. Ustavi ga (`npx supabase stop` v njegovi mapi) ali preveri,
da v [supabase/config.jsonc](supabase/config.jsonc) nisi spremenil vrat 544xx.

**Po spremembi baze TypeScript ne pozna novega stolpca ali tabele**
Zaženi `npm run db:reset` in nato `npm run db:types`.

**Na telefonu se aplikacija ne poveže s Supabase**
V `.env` je `127.0.0.1` – zamenjaj ga z IP-naslovom računalnika (glej [Zagon na telefonu](#zagon-na-telefonu)).
Preveri tudi, da sta telefon in računalnik v istem omrežju in da požarni zid ne blokira vrat 54421.

**E-pošta za potrditev ali ponastavitev gesla ne pride**
Lokalno se e-pošta ne pošilja zares – poišči jo v Mailpitu na http://127.0.0.1:54424.

## Dokumentacija

- [docs/podatkovni-model.md](docs/podatkovni-model.md) – tabele, povezave (ER diagram), pravila dostopa, znane omejitve
- [docs/kako-dodati-modul.md](docs/kako-dodati-modul.md) – kako skupina doda svoj modul, korak za korakom
- [docs/smernice.md](docs/smernice.md) – videz in besedila: kateri gradnik za kaj, razmiki, stanja zaslonov, vloge, vikanje
- [CONTRIBUTING.md](CONTRIBUTING.md) – veje, commiti, pull requesti in spremembe baze
- [docs/objava.md](docs/objava.md) – objava na Vercel in Supabase v oblaku, seznam pred javno objavo
- [docs/naloge.md](docs/naloge.md) – naloge do dokončane aplikacije (oznake KOL-1, UDE-1 … iz issuejev), vrstni red in razdelitev

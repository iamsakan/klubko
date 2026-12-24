# Objava

Kako spletno različico Klubka objavimo na **Vercel** z bazo v **Supabase** v oblaku (regija Frankfurt).
Postopek je enkraten; kasneje se ob vsakem pushu na `main` objavi samodejno.

## Produkcija

| Kaj                        | Vrednost                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| Spletna stran              | [https://klubko-si.vercel.app](https://klubko-si.vercel.app)                                       |
| Projekt Supabase (ref)     | `hebmynjbbrasybcsowdb` – Central EU (Frankfurt)                                                    |
| `EXPO_PUBLIC_SUPABASE_URL` | `https://hebmynjbbrasybcsowdb.supabase.co`                                                         |
| Skrbnik baze               | **Anel** – po vsakem združenem PR-ju z migracijo izvede `npx supabase db push --remote`            |
| Potrjevanje e-pošte        | **izklopljeno** – registracija deluje brez e-pošte (glej [korak 4](#4-nastavitve-auth-v-supabase)) |

Ref projekta, URL in javni ključ niso skrivnosti (vidni so v vsaki zgrajeni strani). **Gesla baze in
ključa `service_role` ne zapisuj nikamor** – ne v repozitorij, ne na Vercel, ne v klepet; hrani ju samo
skrbnik baze v upravitelju gesel.

```
brskalnik ──► Vercel (statične datoteke iz dist/)
    │
    └──────► Supabase v oblaku (Auth + Postgres z RLS)
```

Aplikacija je po gradnji samo nabor statičnih datotek (HTML, JS). Strežniške kode na Vercelu ni –
vse podatke ščiti RLS v Supabase. Nastavitvi sta samo dve:

| Spremenljivka                   | Vrednost                                 |
| ------------------------------- | ---------------------------------------- |
| `EXPO_PUBLIC_SUPABASE_URL`      | `https://<ref-projekta>.supabase.co`     |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | javni ključ (Publishable key / anon key) |

> **Seed in testni uporabniki (`@klubko.test`, geslo `Klubko123!`) nikoli ne gredo v produkcijo.**
> `supabase db push --remote` seeda ne pošlje; nikoli ne uporabi `--include-seed` in nikoli ne poženi `seed.sql`
> v produkcijski bazi.

## 1. Projekt v Supabase

1. Na [supabase.com/dashboard](https://supabase.com/dashboard) ustvari nov projekt:
   - **Region:** Central EU (Frankfurt) – podatki ostanejo v EU.
   - **Database password:** dolgo naključno geslo; shrani ga v upravitelj gesel (ne v repozitorij).
2. Po nekaj minutah v **Project Settings → API** (ali gumb _Connect_) prepiši:
   - **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
   - **Publishable key** (oz. `anon` key) → `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - Ključa `service_role` / **secret** ne kopiraj nikamor v aplikacijo ali na Vercel – obide vsa pravila RLS.

## 2. Shema baze (`supabase db push --remote`)

Na svojem računalniku, v mapi projekta:

```bash
npx supabase login                                    # odpre brskalnik za prijavo v Supabase
npx supabase link --project-ref hebmynjbbrasybcsowdb  # ref je del URL-ja: https://<ref>.supabase.co
npx supabase db push --remote --dry-run               # pokaže, katere migracije bi se izvedle
npx supabase db push --remote                         # izvede jih v oblaku
```

- Zastavica **`--remote` je obvezna**: naša različica CLI brez nje cilja **lokalno** bazo (Docker), ne
  oblaka. Pri `--dry-run` preveri, da izpis omenja projekt v oblaku.
- `link` gesla baze ni zahteval (CLI se poveže prek prijave iz `supabase login`). Če ga kdaj zahteva,
  ga vpiši samo v terminal – ne v datoteko.
- `db push` izvede samo migracije iz `supabase/migrations`, ki v oblaku še niso bile izvedene.
  Seeda ne izvede.
- **Skrbnik baze je Anel.** Ko se PR z migracijo združi v `main`, posodobi svoj `main` in izvede
  `npx supabase db push --remote --dry-run`, nato `npx supabase db push --remote`. Ostali člani ekipe
  migracij v oblak ne pošiljajo. Baze v oblaku nikoli ne spreminjaj ročno v Studiu.
- `npx supabase config push` **ne uporabljaj** – v oblak bi prepisal lokalne nastavitve iz
  `supabase/config.jsonc` (npr. Site URL `http://localhost:8081` in izklopljeno potrjevanje e-pošte).
  Nastavitve Auth urejamo v nadzorni plošči (korak 4).

Preveri: v **Table Editor** je 16 tabel, vse z oznako RLS; v **Authentication → Users** ni nobenega
uporabnika.

## 3. Projekt na Vercel

1. Na [vercel.com](https://vercel.com) → **Add New → Project** → uvozi repozitorij z GitHuba.
2. Nastavitve gradnje so že v [vercel.json](../vercel.json), zato jih ne spreminjaj:
   - `buildCommand`: `npm run build:web` (= `expo export --platform web`, rezultat v `dist/`)
   - `outputDirectory`: `dist`
   - `rewrites`: vsak naslov, ki ni obstoječa datoteka, vrne `index.html`. Brez tega bi osvežitev strani
     na npr. `/admin/teams` vrnila 404, ker taka datoteka ne obstaja – zaslone izbira Expo Router v brskalniku.
3. **Spremenljivke okolja:** dodaj obe spremenljivki iz tabele zgoraj. V novejšem Vercelu so pod
   **Settings → Environments → Production** (enako za **Preview**, da delujejo predogledi PR-jev).
   - Tip spremenljivke mora biti **Config**, ne **Secret** – pri tipu Secret Vercel javi napako. Vrednosti
     `EXPO_PUBLIC_…` niso skrivnost, ker se vgradijo v javni JavaScript.
4. **Deploy.** Naš naslov je `https://klubko-si.vercel.app`.

Vrednosti `EXPO_PUBLIC_…` se ob gradnji **vgradijo v JavaScript**. Ko spremenljivko na Vercelu spremeniš,
moraš projekt zgraditi znova (**Deployments → … → Redeploy**). Če spremenljivki manjkata, se stran naloži
prazna, v konzoli brskalnika pa piše »Manjka EXPO_PUBLIC_SUPABASE_URL …«.

Lokalno gradnjo preizkusiš z `npm run build:web` – vanjo se vgradijo vrednosti iz tvoje `.env`
(lokalni Supabase), zato mape `dist/` ne nalagaj nikamor ročno (je v `.gitignore`). Objavlja Vercel.

## 4. Nastavitve Auth v Supabase

**Authentication → URL Configuration:**

- **Site URL:** `https://klubko-si.vercel.app` (brez poševnice na koncu)
- **Redirect URLs** (vsak v svojo vrstico):
  - `https://klubko-si.vercel.app/**` – povezave iz e-pošte (potrditev računa, novo geslo) vodijo na
    `/auth/callback`; aplikacija naslov sestavi iz domene, na kateri teče
  - `https://klubko-*-anel-s-projects1.vercel.app/**` – predogledne objave (Preview) posameznih PR-jev
  - `klubko://**` – mobilna aplikacija (shema iz `app.json`)
  - lastna domena, če jo kasneje dodaš (npr. `https://app.klubko.si/**`)

**Authentication → Sign In / Providers → Email:**

- **Confirm email:** **izklopljeno**. Registracija deluje brez potrditvene e-pošte – uporabnik je po
  registraciji takoj prijavljen. Vgrajeni e-poštni strežnik Supabase pošilja samo članom ekipe v Supabase
  in le nekaj sporočil na uro, zato bi potrjevanje drugim onemogočilo registracijo.
- **Minimum password length:** 8 (enako kot preverja aplikacija).

E-poštne predloge (**Authentication → Emails**) prevedi v slovenščino; povezava v njih naj ostane
`{{ .ConfirmationURL }}`.

## 5. Preverjanje po objavi

1. Odpri `https://klubko-si.vercel.app` in registriraj nov račun (potrditve e-pošte ni, takoj si prijavljen).
2. Ustvari klub (postaneš član vodstva kluba), v **Več** prepiši kodo za trenerje.
3. V drugem brskalniku (ali zasebnem oknu) registriraj drug račun in se pridruži s kodo.
4. Preveri, da vsak vidi samo svoje; osveži stran na globoki povezavi (npr. `/admin/teams`) – ne sme biti 404.
5. Pozabljeno geslo: povezava iz e-pošte mora odpreti zaslon za novo geslo na `klubko-si.vercel.app`
   (vgrajeni e-poštni strežnik Supabase pošilja samo na naslove članov ekipe v Supabase).

## Brisanje uporabniškega računa

Funkcija `supabase/functions/delete-account` preveri prijavo in izbriše samo račun klicatelja.
Uporablja strežniško spremenljivko `SUPABASE_SERVICE_ROLE_KEY`, ki jo zagotovi Supabase.
Ključa ne kopirajte v aplikacijo, Vercel ali repozitorij.

**Lokalno** zaženite `npm run db:start`, nato v ločenem terminalu
`npx supabase functions serve delete-account`. Aplikacija naj uporablja lokalni Supabase.
Če Docker na sistemu s SELinux javi `failed to determine entrypoint`, preverite, ali ima
vsebnik dovoljenje za branje mape `supabase/functions`.

**V oblaku** naj skrbnik po povezavi s ciljnim projektom izvede
`npx supabase functions deploy delete-account`. Funkcija se namešča ločeno od aplikacije na Vercelu.

**Preizkus** ponovite lokalno in po namestitvi v oblaku. Uporabite samo začasne račune in testni klub.

1. Kot edini član vodstva testnega kluba v »Več« izberite »Izbriši račun« in vpišite
   `IZBRIŠI`. Brisanje mora biti zavrnjeno, prijava pa mora ostati aktivna.
2. S testnim računom starša, povezanim s testnim igralcem, najprej prekličite brisanje.
   Nato ponovite postopek in potrdite izbris. Aplikacija vas mora odjaviti.
3. Preverite, da prijava s starimi podatki ne uspe. V Supabase preverite, da ni več uporabnika,
   profila, članstev in povezav z otroki, igralec pa ostane. Račun brez članstva lahko
   izbrišete tudi na uvodnem zaslonu.

## Pred javno objavo

Zgornji koraki zadoščajo za preizkus v ekipi. Preden aplikacijo uporabljajo pravi klubi, starši in otroci,
mora biti izpolnjeno vse spodaj.

- [ ] **Politika zasebnosti.** Strani `/zasebnost` in `/pogoji` sta pripravljeni
      ([content.ts](../src/features/legal/content.ts)); pred objavo vpišite `CONTACT_EMAIL` in besedili
      preglejte. Javna stran mora povedati, katere podatke zbiramo (imena, e-pošta, telefon,
      podatki o otrocih, prisotnost, rezultati, računi), zakaj, kako dolgo jih hranimo, kdo jih obdeluje
      (Supabase, Vercel) in kako uporabnik uveljavlja pravice po GDPR. Povezava na
      registraciji in v »Več«.
- [ ] **Privolitev staršev.** Aplikacija hrani podatke o mladoletnih. Klub mora imeti pravno podlago
      (praviloma privolitev staršev) za vnos otrokovih podatkov; ob registraciji starša in ob dodajanju
      igralca to jasno zapiši. Dogovor (pogodba o obdelavi) med nami in klubom.
- [ ] **Brisanje računa.** Namestite in z začasnim računom preverite
      [funkcijo delete-account](#brisanje-uporabniškega-računa) v ciljnem projektu.
- [ ] **Pregled RLS.**
  - `npm run db:test` gre skozi; za vsak modul obstaja test, da tuja vloga ne vidi tujih podatkov.
  - V Supabase **Advisors → Security Advisor** ni opozoril.
  - Vsaka tabela ima RLS; vloga `anon` nima pravic na tabelah; RPC-ji so dovoljeni samo `authenticated`.
  - Ključ `service_role` ni nikjer v aplikaciji, repozitoriju ali na Vercelu.
- [ ] **Ni testnih podatkov.** V produkcijski bazi ni uporabnikov `@klubko.test`
      (`select email from auth.users where email like '%@klubko.test';` vrne 0 vrstic).
- [ ] **Varnostne kopije.** Brezplačni paket Supabase nima obnovitve na točko v času in projekt po
      tednu neaktivnosti zaustavi – za prave uporabnike plačljiv paket ali vsaj redni `pg_dump`.
- [ ] **Lastna domena** (neobvezno) – nastavi jo v Vercel in dodaj v Site URL / Redirect URLs.

> **Opomba – lastni SMTP.** Potreben je samo, če bi aplikacijo uporabljali pravi klubi: vgrajeni e-poštni
> strežnik Supabase pošlje le nekaj sporočil na uro in samo članom ekipe v Supabase. Takrat bi v
> **Authentication → Emails → SMTP Settings** nastavili ponudnika z lastno domeno pošiljatelja in vklopili
> **Confirm email**. Za predajo projekta tega ne potrebujemo.

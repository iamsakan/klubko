# Kako sodelujemo

Pravila za vseh šest članov ekipe. Namen: `main` vedno deluje in vsako spremembo pogleda še nekdo.

## Veje

- Na `main` ne pišemo neposredno, samo prek pull requesta (PR). V GitHubu naj bo `main` zaščitena:
  _Settings → Branches → Branch protection rule_ z možnostjo »Require a pull request before merging«
  in 1 zahtevano odobritvijo.
- Za vsako delo nova veja iz svežega `main`:

  ```bash
  git checkout main && git pull
  git checkout -b feature/<aktivnost>-<opis>
  ```

- Ime: `feature/<aktivnost>-<opis>`, z malimi črkami in vezaji, brez šumnikov.
  `<aktivnost>` je modul ali področje, `<opis>` kratko, kaj veja naredi:
  - `feature/koledar-seznam-dogodkov`
  - `feature/prisotnost-vpis`
  - `feature/racuni-oznaci-placano`
- Veja naj bo kratka (nekaj dni dela). Večji modul razdeli na več PR-jev.
- Če se `main` medtem spremeni, ga povleci v svojo vejo: `git pull origin main` (oziroma `git merge main`).

## Commiti

- Sporočila v slovenščini, kratek opis spremembe; prva vrstica do ~72 znakov:
  - `Seznam dogodkov ekipe s filtrom po tednu`
  - `Popravek: starš ni videl odpovedanih dogodkov`
- En commit = ena zaokrožena sprememba. Ne mešaj npr. popravka v bazi in preoblikovanja zaslona.
- **Nikoli ne commitaj** `.env`, `.env.local`, mape `.claude/`, gesel ali ključev (posebej ne
  `service_role` ključa). `.gitignore` jih izloči – ne obidi ga z `git add -f`.

## Pull request

1. Pred oddajo morajo iti skozi:

   ```bash
   npm run check     # tipi + lint
   npm test          # Jest
   npm run build:web # spletna produkcijska gradnja
   npm run db:test   # pgTAP
   ```

   GitHub Actions ob vsakem pull requestu in pushu v `main` samodejno izvede preverjanja iz workflowa
   [CI](.github/workflows/ci.yml), vključno z gradnjo spletne aplikacije in testi baze. Za CI niso
   potrebni produkcijski Supabase ključi.

2. Odpri PR v `main`. V opisu napiši:
   - **kaj** se spremeni in **zakaj** (povezava na nalogo, če obstaja),
   - **kako preizkusiti** (kateri uporabnik, kateri zaslon, kaj mora videti),
   - ali je v PR-ju **sprememba baze** (nova migracija),
   - pri spremembah videza posnetek zaslona (telefon in širok zaslon); videz in besedila po
     [docs/smernice.md](docs/smernice.md).
3. **Vsak PR potrebuje odobritev vsaj enega drugega člana ekipe.** Svojega PR-ja ne odobriš sam.
4. Pregledovalec preveri, da koda deluje (lokalno jo preizkusi), da je razumljiva in da pravila dostopa
   (RLS) držijo za vse tri vloge. Pripombe se rešijo v isti veji z novimi commiti.
5. Po odobritvi avtor PR združi (merge) in vejo izbriše.

## Spremembe baze

- **Bazo spreminjamo samo z novo migracijo:**

  ```bash
  npx supabase migration new <kratek_opis>
  ```

- **Obstoječe migracije nikoli ne spreminjamo** – drugi člani in produkcijska baza so jo že izvedli, zato
  se njihova baza ne bi več ujemala z našo. Napako popravi z novo migracijo (`alter table`,
  `create or replace function`, `drop policy` + `create policy`).
- Ne spreminjaj baze ročno v Supabase Studio – sprememba ne bi prišla do drugih.
- Vsaka nova tabela ima vklopljen RLS, vsaka politika pa komentar, kaj dovoli.
- Po migraciji: `npm run db:reset` (mora iti skozi od začetka), `npm run db:types` in commit generiranih
  tipov (`src/lib/database.types.ts`) v istem PR-ju.
- Dva PR-ja z migracijo hkrati: kdor združuje drugi, preveri, da njegova migracija ostane zadnja
  (ime se začne z datumom in uro). Po potrebi jo preimenuj z novejšim časom, preden jo kdo izvede v oblaku.
- Testni podatki gredo samo v `supabase/seed.sql`, ki se uporablja **samo lokalno**.

## Slog kode

- TypeScript, Prettier in ESLint (`npm run format` uredi oblikovanje samodejno).
- Koda naj bo preprosta – raje nekaj vrstic več kot pametna abstrakcija »za vsak primer«.
- Imena v kodi angleška, besedila za uporabnika slovenska (vikanje). Komentarje v slovenščini piši tam,
  kjer logika ni očitna (zakaj, ne kaj).
- Nov modul sledi zgledu modula Ekipe in igralci – glej [docs/kako-dodati-modul.md](docs/kako-dodati-modul.md)
  in [docs/smernice.md](docs/smernice.md).

# Klubko

Aplikacija za upravljanje mladinskih športnih klubov (Expo + React Native, Supabase).

> Navodila za namestitev in zagon dopolnimo v koraku z dokumentacijo.

## Testi

Projekt ima dve vrsti testov. Pred oddajo PR naj gredo skozi oboji (in `npm run check`).

### Testi komponent (Jest)

```bash
npm test
```

- Testi so datoteke `*.test.tsx` poleg komponente, npr. [src/ui/Button.test.tsx](src/ui/Button.test.tsx).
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
- Vsak test si sam pripravi podatke v transakciji in jih na koncu z `rollback` pobriše, zato ni odvisen od
  `seed.sql` in v bazi ničesar ne pusti.
- Uporabnika "prijaviš" z `set local role authenticated` in `set local request.jwt.claims = '{"sub": "<id>"}'`
  – takrat veljajo politike RLS, enako kot pri zahtevi iz aplikacije.
- Za hiter ročni pregled pravic na podatkih iz seeda je na voljo še `npm run db:rls`
  ([supabase/snippets/preveri_rls.sql](supabase/snippets/preveri_rls.sql)).

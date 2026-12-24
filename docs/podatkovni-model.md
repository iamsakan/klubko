# Podatkovni model

Baza je Postgres v Supabase. Vse tabele so v shemi `public` in imajo vklopljen **RLS** (Row Level Security):
vsaka poizvedba iz aplikacije vrne samo vrstice, ki jih prijavljeni uporabnik sme videti. Aplikacija
uporablja javni (anon) ključ, zato so pravila v bazi edina prava zaščita podatkov.

Shema nastane iz migracij v [supabase/migrations](../supabase/migrations) (po vrsti):

| Migracija                                      | Vsebina                                                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `20261211090317_jedro.sql`                     | profili, klubi, člani, kode, ekipe, trenerji, igralci, starši; pomožne funkcije; RPC             |
| `20261211090903_nova_koda.sql`                 | nova koda za pridružitev (`regenerate_join_code`), popravki pravic                               |
| `20261211091020_dogodki.sql`                   | dogodki, potrditve udeležbe, prisotnost                                                          |
| `20261211091636_obvestila_napredek_racuni.sql` | obvestila, žetoni za push, vaje in rezultati, računi                                             |
| `20261211230343_besedila_napak.sql`            | poenotena sporočila napak v RPC (vikanje)                                                        |
| `20261212103828_povezave_na_profile.sql`       | tuji ključi `user_id → profiles`, da lahko k vrstici naložimo ime osebe                          |
| `20261212183519_clanstvo_v_klubu.sql`          | pravice trenerja in starša vezane na članstvo; pospravljanje ob izstopu; zaščita zadnjega admina |

Vsaka politika RLS ima v migraciji komentar, kaj dovoli (`-- BERE: …`, `-- UREJA: …`). Tam je vedno
natančen odgovor; ta dokument je povzetek.

## ER diagram

```mermaid
erDiagram
    profiles ||--o{ club_members : "je član"
    clubs ||--o{ club_members : "ima člane"
    clubs ||--o{ club_join_codes : "kodi za pridružitev"
    clubs ||--o{ teams : "ima ekipe"
    teams ||--o{ team_coaches : "trenerji"
    profiles ||--o{ team_coaches : "trenira"
    clubs ||--o{ players : "ima igralce"
    teams |o--o{ players : "igra v (ali brez ekipe)"
    players ||--o{ player_guardians : "starši"
    profiles ||--o{ player_guardians : "je starš"

    teams ||--o{ events : "dogodki"
    events ||--o{ event_responses : "potrditve"
    players ||--o{ event_responses : "pride / ne pride"
    events ||--o{ attendance : "prisotnost"
    players ||--o{ attendance : "prisoten / odsoten"

    clubs ||--o{ notifications : ""
    profiles ||--o{ notifications : "prejemnik"
    events |o--o{ notifications : "o dogodku"
    profiles ||--o{ push_tokens : "naprave"

    clubs ||--o{ exercises : "vaje"
    exercises ||--o{ exercise_results : "rezultati"
    players ||--o{ exercise_results : ""
    clubs ||--o{ invoices : ""
    players ||--o{ invoices : "račun za"

    profiles {
        uuid id PK "= auth.users.id"
        text full_name
        text email
        text phone
        timestamptz terms_accepted_at
    }
    clubs {
        uuid id PK
        text name
        text city
        uuid created_by
    }
    club_members {
        uuid club_id PK
        uuid user_id PK
        club_role role "admin | trener | stars"
    }
    club_join_codes {
        text code PK
        uuid club_id
        club_role role "trener | stars"
    }
    teams {
        uuid id PK
        uuid club_id
        text name
        text age_group "npr. U12"
        text color
    }
    team_coaches {
        uuid team_id PK
        uuid user_id PK
    }
    players {
        uuid id PK
        uuid club_id
        uuid team_id "null = brez ekipe"
        text first_name
        text last_name
        date birth_date
        int jersey_number
        timestamptz guardian_consent_at
    }
    player_guardians {
        uuid player_id PK
        uuid user_id PK
    }
    events {
        uuid id PK
        uuid team_id
        event_type type "trening | tekma | turnir | sestanek | drugo"
        text title
        timestamptz starts_at
        timestamptz ends_at
        text location
        bool cancelled
    }
    event_responses {
        uuid event_id PK
        uuid player_id PK
        bool coming
        text reason
    }
    attendance {
        uuid event_id PK
        uuid player_id PK
        attendance_status status "prisoten | zamuda | opravicen | odsoten"
        text note
    }
    notifications {
        uuid id PK
        uuid user_id "prejemnik"
        text title
        text body
        uuid event_id
        timestamptz read_at "null = neprebrano"
    }
    push_tokens {
        uuid user_id PK
        text token PK
        text platform
    }
    exercises {
        uuid id PK
        uuid club_id
        text name
        text unit "s, cm, ..."
        bool higher_is_better
    }
    exercise_results {
        uuid id PK
        uuid exercise_id
        uuid player_id
        numeric value
        date measured_on
    }
    invoices {
        uuid id PK
        uuid player_id
        text description
        int amount_cents
        date due_on
        invoice_status status "odprt | placan | preklican"
        timestamptz paid_at
    }
```

## Tabele

### Jedro (klub, člani, ekipe, igralci)

- **`profiles`** – ime, e-pošta in telefon uporabnika. Vrstico ob registraciji samodejno ustvari trigger
  `handle_new_user` iz `auth.users` (prijavo vodi Supabase Auth). `terms_accepted_at` je čas, ko je
  uporabnik ob registraciji sprejel pogoje in politiko zasebnosti (prazen pri računih izpred uvedbe).
- **`clubs`** – klub. Ustvari se samo prek RPC `create_club`, ki ustvarjalca hkrati doda kot admina.
- **`club_members`** – kdo je v katerem klubu in s katero vlogo (`admin`, `trener`, `stars`).
  Ena vrstica na uporabnika in klub.
- **`club_join_codes`** – po ena koda na klub za vlogo `trener` in za vlogo `stars`. Z njo se nov
  uporabnik pridruži (RPC `join_club`). Za admina kode ni – admin je, kdor klub ustvari.
- **`teams`** – ekipa (ime, starostna skupina, barva).
- **`team_coaches`** – kateri trenerji vodijo katero ekipo (ekipa ima lahko več trenerjev).
- **`players`** – igralec. `team_id` je lahko prazen (igralec še ni razporejen). `guardian_consent_at` je čas,
  ko je klub potrdil, da ima privolitev staršev (prazen pri igralcih izpred uvedbe).
- **`player_guardians`** – povezava starš–otrok. Ustvari se samo prek RPC `link_guardian` (po e-pošti
  starša, ki mora biti že član kluba).

### Dogodki (moduli Koledar, Potrjevanje udeležbe, Prisotnost)

- **`events`** – trening, tekma … ene ekipe. `cancelled = true` pomeni odpovedan dogodek.
- **`event_responses`** – odgovor starša, ali otrok pride (`coming`) in zakaj ne (`reason`).
  En odgovor na otroka in dogodek.
- **`attendance`** – dejanska prisotnost, ki jo vpiše trener. Ena vrstica na igralca in dogodek.

### Obvestila, napredek, računi

- **`notifications`** – nabiralnik: **ena vrstica = eno obvestilo enemu prejemniku**. Ko trener piše ekipi,
  aplikacija vstavi po eno vrstico za vsakega prejemnika.
- **`push_tokens`** – žetoni naprav za potisna obvestila. Sporočila pošilja strežnik (Edge Function s
  `service_role` ključem), ne aplikacija.
- **`exercises`** – vaje oziroma testi kluba (npr. »Šprint 20 m«, enota `s`, manj je bolje).
- **`exercise_results`** – rezultat igralca pri vaji na določen dan.
- **`invoices`** – račun za igralca (znesek v centih). Plačan račun ima `paid_at`, neplačan ne
  (to preverja omejitev `check`).

Brisanje je povezano (`on delete cascade`): ko izbrišeš klub, izginejo vsi njegovi podatki; ko izbrišeš
igralca, izginejo njegove potrditve, prisotnost, rezultati in računi. Ko izbrišeš ekipo, igralci ostanejo
v klubu brez ekipe, dogodki ekipe pa se izbrišejo.

## Pomožne funkcije in RPC

Pomožne funkcije uporabljajo politike RLS. Vse so `security definer` z `search_path = ''`: tečejo s
pravicami lastnika (zato lahko preberejo `club_members`, ne da bi se politike zapletle same vase) in
vedno vrnejo odgovor samo za **trenutnega** uporabnika (`auth.uid()`).

| Funkcija                           | Vrne `true`, če je prijavljeni uporabnik …                                  |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `is_club_member(club_id)`          | član kluba (katerakoli vloga)                                               |
| `is_club_admin(club_id)`           | admin kluba                                                                 |
| `is_coach_of_team(team_id)`        | trener ekipe: vpisan v `team_coaches` **in** v klubu ekipe trener ali admin |
| `is_guardian_of_player(player_id)` | starš igralca: vpisan v `player_guardians` **in** član igralčevega kluba    |
| `can_manage_player(player_id)`     | admin igralčevega kluba ali trener njegove ekipe                            |
| `can_manage_event(event_id)`       | admin kluba ali trener ekipe dogodka                                        |

RPC (klic iz aplikacije: `supabase.rpc('ime', { ... })`) za dejanja, ki jih z navadnim `insert` ne bi mogli
varno dovoliti:

| RPC                                       | Kaj naredi                                                         |
| ----------------------------------------- | ------------------------------------------------------------------ |
| `create_club(p_name, p_city)`             | ustvari klub, ustvarjalca doda kot admina, ustvari obe kodi        |
| `join_club(p_code)`                       | pridruži prijavljenega uporabnika klubu z vlogo, ki jo določa koda |
| `link_guardian(p_player_id, p_email)`     | poveže člana kluba (po e-pošti) z igralcem kot starša              |
| `regenerate_join_code(p_club_id, p_role)` | admin ustvari novo kodo (stara neha delovati)                      |

Napake vrnejo sporočilo v slovenščini (koda `P0001` ali `42501`); aplikacija ga pokaže uporabniku
(glej `errorMessage` v [src/lib/errors.ts](../src/lib/errors.ts)).

### Članstvo v klubu je pogoj za vse pravice

Vrstica v `team_coaches` ali `player_guardians` sama ne daje pravic – uporabnik mora biti tudi član kluba
(pomožni funkciji zgoraj). Poleg tega dva sprožilca (trigger) na `club_members` skrbita, da ne ostanejo
stare povezave:

| Sprožilec                         | Kdaj                                | Kaj naredi                                                                         |
| --------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------- |
| `club_members_cleanup_links`      | član izstopi ali ga admin odstrani  | izbriše njegove vrstice v `team_coaches` in `player_guardians` za ta klub          |
|                                   | vloga se spremeni v `stars`         | izbriše njegove vrstice v `team_coaches` za ta klub (otroci ostanejo)              |
| `club_members_protect_last_admin` | brisanje ali sprememba vloge admina | zavrne, če bi klub ostal brez admina (`P0001`); brisanje celega kluba je dovoljeno |

Preverja jih test [clanstvo.test.sql](../supabase/tests/database/clanstvo.test.sql).

## Kdo sme kaj (povzetek RLS)

B = bere, D = doda, U = ureja, I = izbriše. »svoje« pomeni: trener – ekipe, ki jih trenira, in njihovi
igralci/dogodki; starš – njegovi otroci, njihove ekipe in dogodki.

| Tabela             | admin                                             | trener                   | starš                                        |
| ------------------ | ------------------------------------------------- | ------------------------ | -------------------------------------------- |
| `profiles`         | B člane kluba, U svoj                             | B člane kluba, U svoj    | B svoj profil ter admine in trenerje, U svoj |
| `clubs`            | B U I                                             | B                        | B                                            |
| `club_members`     | B U I (zadnji admin ostane)                       | B, izstop                | B, izstop                                    |
| `club_join_codes`  | B obe, nova koda                                  | B samo kodo za starše    | –                                            |
| `teams`            | B D U I                                           | B U svoje                | B ekipe svojih otrok                         |
| `team_coaches`     | B D I                                             | B svoje                  | B ekipe svojih otrok                         |
| `players`          | B D U I                                           | B D U svoje              | B svoje otroke                               |
| `player_guardians` | B I (D prek RPC)                                  | B I svoje (D prek RPC)   | B svoje povezave                             |
| `events`           | B D U I                                           | B D U I svoje            | B dogodke ekip svojih otrok                  |
| `event_responses`  | B D U I                                           | B D U I za svoje dogodke | B D U I za svoje otroke                      |
| `attendance`       | B D U I                                           | B D U I za svoje dogodke | B za svoje otroke                            |
| `notifications`    | B prejeta in poslana, D članom kluba, U I prejeta | enako kot admin          | B prejeta, U (prebrano), I prejeta           |
| `push_tokens`      | samo svoje                                        | samo svoje               | samo svoje                                   |
| `exercises`        | B D U I                                           | B D U I                  | B                                            |
| `exercise_results` | B D U I                                           | B D U I za svoje igralce | B za svoje otroke                            |
| `invoices`         | B D U I                                           | –                        | B za svoje otroke                            |

Pravila preverjata `npm run db:test` (pgTAP, [supabase/tests/database](../supabase/tests/database)) in
`npm run db:rls` (ročni pregled na testnih podatkih). Ko dodaš ali spremeniš politiko, dodaj preverbo.

## Kako spremeniti bazo

1. **Nikoli ne spreminjaj obstoječe migracije** – druge skupine in produkcijska baza so jo že izvedle.
   Ustvari novo: `npx supabase migration new <kratek_opis>` (npr. `dogodki_ponavljanje`).
2. V novi tabeli vklopi RLS (`alter table … enable row level security`) in za vsako politiko napiši
   komentar, kaj dovoli. Brez politike tabela za aplikacijo ni dostopna (kar je varno privzeto).
3. `npm run db:reset` (preizkus, da gredo vse migracije skozi) in `npm run db:types` (novi tipi).
4. Dodaj test pravic in po potrebi testne podatke v `seed.sql`.

## Znane omejitve

- **Soglasji** (`terms_accepted_at`, `guardian_consent_at`) zahteva aplikacija, baza pa dovoli tudi prazno
  vrednost, ker je starejše vrstice nimajo. Različice sprejetega besedila ne hranimo.

- **Rok za odgovor o udeležbi** preverja aplikacija po uri naprave in zadnjih podatkih o odpovedi.
  Neposreden zapis v bazo je mogoč tudi po začetku ali odpovedi dogodka.

- **En igralec = ena ekipa.** Igralec ima en stolpec `players.team_id`, zato je lahko hkrati samo v eni
  ekipi (npr. ne more igrati za U12 in še za U14). Za mladinske klube to praviloma zadošča in močno
  poenostavi poizvedbe in RLS. Če bi to kdaj potrebovali, bi `team_id` zamenjali z vezno tabelo
  `team_players (team_id, player_id)` – z novo migracijo, ki prenese obstoječe podatke.
- **En uporabnik ima v enem klubu eno vlogo** (primarni ključ `club_members (club_id, user_id)`).
  Trener, ki je hkrati starš igralca v istem klubu, je v klubu "trener"; z otrokom ga vseeno povežemo
  prek `player_guardians`, zato otroka vidi.
- **Starš se mora najprej pridružiti klubu**, šele nato ga admin ali trener poveže z otrokom (po e-pošti).
  Povabil po e-pošti za še neregistrirane starše ni.
- **Koda za starše velja za cel klub**, ne za posameznega otroka. Kdor jo dobi, se pridruži kot starš,
  vendar ne vidi nobenega igralca, dokler ga admin ali trener ne poveže z otrokom. Kodo vidita admin in
  trener (v »Več«, da lahko trener sam povabi starše); novo kodo, ki staro razveljavi, lahko ustvari samo
  admin – če koda pride v napačne roke, mora trener prositi vodstvo kluba.
- **Zadnji admin ne more izstopiti iz kluba**, mu odvzeti vloge ali izbrisati računa (brisanje uporabnika
  v `auth.users` bi izbrisalo tudi članstvo, kar sprožilec zavrne). Najprej mora določiti drugega admina
  ali izbrisati klub.
- **Ni dnevnika sprememb** (kdo je kdaj kaj spremenil). Nekatere tabele hranijo le avtorja
  (`created_by`, `recorded_by`, `responded_by`).
- **Obvestila se ne pošiljajo samodejno.** Vrstica v `notifications` je le zapis v nabiralniku;
  potisno obvestilo na telefon mora poslati strežniška funkcija (to je del modula Obvestila).
- **Časi** so shranjeni kot `timestamptz` (UTC). Moduli naj jih prikazujejo v lokalnem času naprave
  (testni dogodki v `seed.sql` so vpisani po slovenskem času).

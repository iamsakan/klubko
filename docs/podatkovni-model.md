# Podatkovni model

> ER diagram, opis tabel in RLS pravil dopolnimo v koraku dokumentacije.

## Znane omejitve

- **En igralec = ena ekipa.** Igralec ima en stolpec `players.team_id`, zato je lahko hkrati samo v eni
  ekipi (npr. ne more igrati za U12 in še za U14). Za mladinske klube to praviloma zadošča in močno
  poenostavi poizvedbe in RLS. Če bi to kdaj potrebovali, bi `team_id` zamenjali z vezno tabelo
  `team_players (team_id, player_id)` – z novo migracijo, ki prenese obstoječe podatke.
- **En uporabnik ima v enem klubu eno vlogo** (primarni ključ `club_members (club_id, user_id)`).
  Trener, ki je hkrati starš igralca v istem klubu, je v klubu "trener"; z otrokom ga vseeno povežemo
  prek `player_guardians`, zato otroka vidi.

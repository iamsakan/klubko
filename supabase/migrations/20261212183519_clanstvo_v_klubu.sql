-- =====================================================================================
-- Klubko – PRAVICE VEDNO VEZANE NA ČLANSTVO V KLUBU
--
-- Napaka v osnovi: is_coach_of_team in is_guardian_of_player sta gledali samo vrstici v
-- team_coaches / player_guardians. Ko je trener ali starš izstopil iz kluba (ali ga je admin
-- odstranil), sta vrstici ostali in je podatke ekipe oz. otroka videl še naprej.
--
-- Popravek:
--   1. pomožni funkciji preverita tudi članstvo v klubu ekipe oz. igralca
--   2. ob odstranitvi člana se izbrišejo njegove vrstice v team_coaches in player_guardians
--      za ta klub; ob spremembi vloge v "stars" pa njegove vrstice v team_coaches
--   3. zadnjega admina kluba ni mogoče odstraniti, mu odvzeti vloge ali izstopiti
--   4. počistimo vrstice, ki so morda že ostale brez članstva
-- =====================================================================================


-- -------------------------------------------------------------------------------------
-- 1. POMOŽNI FUNKCIJI S PREVERJANJEM ČLANSTVA
-- (create or replace ohrani obstoječe pravice za izvajanje in vse politike, ki ju uporabljajo)
-- -------------------------------------------------------------------------------------

-- Trener ekipe = vpisan v team_coaches IN je v klubu ekipe trener ali admin
-- (enako pravilo kot pri dodajanju trenerja, politika team_coaches_insert).
create or replace function public.is_coach_of_team(p_team_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.team_coaches tc
    join public.teams t on t.id = tc.team_id
    join public.club_members m on m.club_id = t.club_id and m.user_id = tc.user_id
    where tc.team_id = p_team_id
      and tc.user_id = auth.uid()
      and m.role in ('admin', 'trener')
  )
$$;

-- Starš igralca = vpisan v player_guardians IN je član igralčevega kluba (vloga ni pomembna:
-- tudi trener je lahko starš svojega otroka, glej link_guardian).
create or replace function public.is_guardian_of_player(p_player_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.player_guardians pg
    join public.players p on p.id = pg.player_id
    join public.club_members m on m.club_id = p.club_id and m.user_id = pg.user_id
    where pg.player_id = p_player_id
      and pg.user_id = auth.uid()
  )
$$;


-- -------------------------------------------------------------------------------------
-- 2. ZADNJI ADMIN KLUBA
-- Pred brisanjem ali spremembo vloge preverimo, ali bi klub ostal brez admina.
-- Izjema: ko se briše cel klub (on delete cascade), klub ne obstaja več in brisanje članov
-- je dovoljeno.
-- -------------------------------------------------------------------------------------

create function public.protect_last_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role <> 'admin' then
    return coalesce(new, old); -- ne gre za admina
  end if;
  if tg_op = 'UPDATE' and new.role = 'admin' then
    return new; -- admin ostane admin
  end if;
  if not exists (select 1 from public.clubs where id = old.club_id) then
    return coalesce(new, old); -- briše se cel klub
  end if;
  if not exists (
    select 1 from public.club_members
    where club_id = old.club_id and role = 'admin' and user_id <> old.user_id
  ) then
    raise exception 'Klub mora imeti vsaj enega admina. Najprej določite drugega admina ali izbrišite klub.'
      using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end $$;

create trigger club_members_protect_last_admin
  before delete or update of role on public.club_members
  for each row execute function public.protect_last_admin();


-- -------------------------------------------------------------------------------------
-- 3. POSPRAVLJANJE OB ODSTRANITVI ČLANA ALI SPREMEMBI VLOGE
-- security definer: član, ki sam izstopi, nima pravice brisati v team_coaches.
-- -------------------------------------------------------------------------------------

create function public.cleanup_member_links() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- izstop ali odstranitev iz kluba: ni več trener ekip tega kluba in ne starš njegovih igralcev
  if tg_op = 'DELETE' then
    delete from public.team_coaches tc
    using public.teams t
    where t.id = tc.team_id and t.club_id = old.club_id and tc.user_id = old.user_id;

    delete from public.player_guardians pg
    using public.players p
    where p.id = pg.player_id and p.club_id = old.club_id and pg.user_id = old.user_id;

    return old;
  end if;

  -- nova vloga "stars": ne sme več voditi ekip (povezave z lastnimi otroki ostanejo)
  if new.role = 'stars' and old.role <> 'stars' then
    delete from public.team_coaches tc
    using public.teams t
    where t.id = tc.team_id and t.club_id = new.club_id and tc.user_id = new.user_id;
  end if;
  return new;
end $$;

create trigger club_members_cleanup_links
  after delete or update of role on public.club_members
  for each row execute function public.cleanup_member_links();

-- Trigger funkcij odjemalec ne kliče neposredno.
revoke execute on function public.protect_last_admin, public.cleanup_member_links from public, anon, authenticated;


-- -------------------------------------------------------------------------------------
-- 4. POČISTIMO ŽE OBSTOJEČE VRSTICE BREZ ČLANSTVA
-- -------------------------------------------------------------------------------------

delete from public.team_coaches tc
using public.teams t
where t.id = tc.team_id
  and not exists (
    select 1 from public.club_members m
    where m.club_id = t.club_id and m.user_id = tc.user_id and m.role in ('admin', 'trener')
  );

delete from public.player_guardians pg
using public.players p
where p.id = pg.player_id
  and not exists (
    select 1 from public.club_members m
    where m.club_id = p.club_id and m.user_id = pg.user_id
  );

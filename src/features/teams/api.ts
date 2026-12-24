// Modul Ekipe in igralci – dostop do baze.
// Vzorec (enak v vseh modulih): vsaka funkcija naredi eno poizvedbo, ob napaki jo VRŽE (throw),
// sicer vrne podatke. Kdo kaj vidi in sme spreminjati, določa RLS v bazi – zato tu NI preverjanja
// vlog: trener od fetchTeams dobi samo svoje ekipe, starš od fetchPlayers samo svoje otroke.
//
// Zapis select('..., team:teams(name)') pomeni: zraven vrni še podatke iz povezane tabele
// (prek tujega ključa) in jih shrani pod imenom "team".

import { isUuid } from '@/lib/ids';
import { supabase } from '@/lib/supabase';

import type { PlayerInput, TeamInput } from './schemas';

// -------------------------------------------------------------------------------------
// Ekipe
// -------------------------------------------------------------------------------------

// Ekipe kluba s številom igralcev in imeni trenerjev.
export async function fetchTeams(clubId: string) {
  const { data, error } = await supabase
    .from('teams')
    .select('id, name, age_group, color, players(count), coaches:team_coaches(profile:profiles(full_name))')
    .eq('club_id', clubId)
    .order('name');
  if (error) throw error;
  // players(count) vrne [{ count: 8 }] – pretvorimo v preprosto število
  return data.map(({ players, ...team }) => ({ ...team, player_count: players[0]?.count ?? 0 }));
}
export type TeamSummary = Awaited<ReturnType<typeof fetchTeams>>[number];

// Ena ekipa z njenimi trenerji. null = ekipa ne obstaja ali je uporabnik ne sme videti (RLS).
export async function fetchTeam(teamId: string) {
  if (!isUuid(teamId)) return null;
  const { data, error } = await supabase
    .from('teams')
    .select('id, club_id, name, age_group, color, coaches:team_coaches(user_id, profile:profiles(full_name))')
    .eq('id', teamId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export type Team = NonNullable<Awaited<ReturnType<typeof fetchTeam>>>;

// Kdo je lahko trener ekipe: člani kluba z vlogo trener ali admin.
export async function fetchCoachCandidates(clubId: string) {
  const { data, error } = await supabase
    .from('club_members')
    .select('user_id, role, profile:profiles(full_name, email)')
    .eq('club_id', clubId)
    .in('role', ['admin', 'trener']);
  if (error) throw error;
  return data;
}

// Nova ekipa (samo admin). Vrne id nove ekipe.
export async function createTeam(clubId: string, input: TeamInput) {
  const { data, error } = await supabase
    .from('teams')
    .insert({ club_id: clubId, name: input.name, age_group: input.ageGroup || null, color: input.color })
    .select('id')
    .single();
  if (error) throw error;
  if (input.coachIds) await setTeamCoaches(data.id, input.coachIds);
  return data.id;
}

// Uredi ekipo (admin ali trener te ekipe). Trenerje menja samo admin – trenerjev obrazec jih
// ne pošlje (coachIds = undefined), ker mu RLS spreminjanja trenerjev ne dovoli.
export async function updateTeam(teamId: string, input: TeamInput) {
  const { error } = await supabase
    .from('teams')
    .update({ name: input.name, age_group: input.ageGroup || null, color: input.color })
    .eq('id', teamId);
  if (error) throw error;
  if (input.coachIds) await setTeamCoaches(teamId, input.coachIds);
}

// Izbriše ekipo (samo admin). Igralci ostanejo v klubu, le brez ekipe (on delete set null).
export async function deleteTeam(teamId: string) {
  const { error } = await supabase.from('teams').delete().eq('id', teamId);
  if (error) throw error;
}

// Nastavi trenerje ekipe na natanko izbrane: odstrani neizbrane, doda nove.
async function setTeamCoaches(teamId: string, coachIds: string[]) {
  let remove = supabase.from('team_coaches').delete().eq('team_id', teamId);
  if (coachIds.length > 0) remove = remove.not('user_id', 'in', `(${coachIds.join(',')})`);
  const { error: removeError } = await remove;
  if (removeError) throw removeError;

  if (coachIds.length === 0) return;
  // ignoreDuplicates: trenerje, ki so že dodani, preskoči (namesto napake "že obstaja")
  const { error } = await supabase.from('team_coaches').upsert(
    coachIds.map((userId) => ({ team_id: teamId, user_id: userId })),
    { onConflict: 'team_id,user_id', ignoreDuplicates: true },
  );
  if (error) throw error;
}

// -------------------------------------------------------------------------------------
// Igralci
// -------------------------------------------------------------------------------------

const PLAYER_FIELDS =
  'id, club_id, team_id, first_name, last_name, birth_date, jersey_number, guardian_consent_at, team:teams(id, name, color)';

// Igralci kluba, ki jih uporabnik sme videti; s teamId samo igralci te ekipe.
// guardian_count = število povezanih staršev (admin in trener vidita vse povezave igralca – RLS).
export async function fetchPlayers(clubId: string, teamId?: string) {
  if (teamId && !isUuid(teamId)) return [];
  let query = supabase
    .from('players')
    .select(`${PLAYER_FIELDS}, guardians:player_guardians(count)`)
    .eq('club_id', clubId);
  if (teamId) query = query.eq('team_id', teamId);
  const { data, error } = await query.order('last_name').order('first_name');
  if (error) throw error;
  // guardians(count) vrne [{ count: 2 }] – pretvorimo v preprosto število
  return data.map(({ guardians, ...player }) => ({ ...player, guardian_count: guardians[0]?.count ?? 0 }));
}
// Osnovni podatki igralca (brez števila staršev), skupni seznamu, otrokom starša in profilu
export type Player = Omit<Awaited<ReturnType<typeof fetchPlayers>>[number], 'guardian_count'>;

// Otroci prijavljenega starša. "!inner" = vrni samo igralce, ki IMAJO vrstico v player_guardians
// s tem uporabnikom (brez !inner bi dobili vse igralce, le seznam staršev bi bil prazen).
export async function fetchMyChildren(clubId: string, userId: string) {
  const { data, error } = await supabase
    .from('players')
    .select(`${PLAYER_FIELDS}, player_guardians!inner(user_id)`)
    .eq('club_id', clubId)
    .eq('player_guardians.user_id', userId)
    .order('first_name');
  if (error) throw error;
  return data;
}

// En igralec z ekipo in starši. null = ne obstaja ali ga uporabnik ne sme videti (RLS).
// Starš med "guardians" vidi samo sebe (RLS na player_guardians).
export async function fetchPlayer(playerId: string) {
  if (!isUuid(playerId)) return null;
  const { data, error } = await supabase
    .from('players')
    .select(
      `${PLAYER_FIELDS}, guardians:player_guardians(user_id, profile:profiles(full_name, email, phone))`,
    )
    .eq('id', playerId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export type PlayerDetail = NonNullable<Awaited<ReturnType<typeof fetchPlayer>>>;

// Pretvorba vrednosti iz obrazca v stolpce tabele players
function toPlayerRow(input: PlayerInput) {
  return {
    first_name: input.firstName,
    last_name: input.lastName,
    birth_date: input.birthDate,
    jersey_number: input.jerseyNumber,
    team_id: input.teamId,
    // čas potrditve privolitve; brez nove potrditve ostane, kar je že zapisano
    ...(input.guardianConsent ? { guardian_consent_at: new Date().toISOString() } : {}),
  };
}

// Nov igralec (admin v katerokoli ekipo, trener samo v svojo). Vrne id.
export async function createPlayer(clubId: string, input: PlayerInput) {
  const { data, error } = await supabase
    .from('players')
    .insert({ club_id: clubId, ...toPlayerRow(input) })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function updatePlayer(playerId: string, input: PlayerInput) {
  const { error } = await supabase.from('players').update(toPlayerRow(input)).eq('id', playerId);
  if (error) throw error;
}

// Izbriše igralca (samo admin) skupaj z vsemi njegovimi podatki (prisotnost, računi ...).
export async function deletePlayer(playerId: string) {
  const { error } = await supabase.from('players').delete().eq('id', playerId);
  if (error) throw error;
}

// Poveže starša (po e-pošti) z igralcem – prek RPC, ker trener ne sme sam iskati uporabnikov.
export async function linkGuardian(playerId: string, guardianEmail: string) {
  const { error } = await supabase.rpc('link_guardian', { p_player_id: playerId, p_email: guardianEmail });
  if (error) throw error;
}

export async function unlinkGuardian(playerId: string, userId: string) {
  const { error } = await supabase
    .from('player_guardians')
    .delete()
    .eq('player_id', playerId)
    .eq('user_id', userId);
  if (error) throw error;
}

// "Nik Novak"
export function playerName(player: { first_name: string; last_name: string }): string {
  return `${player.first_name} ${player.last_name}`;
}

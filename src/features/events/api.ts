// Modul Koledar in dogodki – dostop do baze.
// Kdo kaj vidi in sme spreminjati, določa RLS: trener dobi dogodke svojih ekip, starš dogodke ekip
// svojih otrok. Tudi igralci v ekipi so omejeni z RLS – starš med njimi vidi samo svoje otroke.
import { isUuid } from '@/lib/ids';
import { supabase } from '@/lib/supabase';

import type { EventInput } from './schemas';

const EVENT_FIELDS = `
  id, title, type, starts_at, ends_at, location, notes, cancelled,
  team:teams(id, name, color, coaches:team_coaches(user_id), players(id, first_name, last_name)),
  responses:event_responses(player_id, coming, reason)
`;

// Preteklih dogodkov je lahko zelo veliko, zato naložimo samo zadnje
export const PAST_LIMIT = 100;

export type EventPeriod = 'upcoming' | 'past';

// Dogodki kluba od danes naprej (najbližji prvi) ali pretekli (najnovejši prvi).
// Meja je ZAČETEK današnjega dne: današnji trening ostane med prihodnjimi tudi, ko se že začne,
// da trener do njega hitro pride in vpiše prisotnost.
export async function fetchEvents(
  clubId: string,
  { period, startOfToday, teamId }: { period: EventPeriod; startOfToday: string; teamId?: string },
) {
  let query = supabase.from('events').select(EVENT_FIELDS).eq('club_id', clubId);
  if (teamId) query = query.eq('team_id', teamId);
  query =
    period === 'upcoming'
      ? query.gte('starts_at', startOfToday).order('starts_at')
      : query.lt('starts_at', startOfToday).order('starts_at', { ascending: false }).limit(PAST_LIMIT);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Naslednji dogodki kluba, ki se še niso začeli (domači zaslon vodstva)
export async function fetchNextEvents(clubId: string, limit: number) {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_FIELDS)
    .eq('club_id', clubId)
    .gte('starts_at', new Date().toISOString())
    .order('starts_at')
    .limit(limit);
  if (error) throw error;
  return data;
}

// En dogodek. null = ne obstaja ali ga uporabnik ne sme videti (RLS).
export async function fetchEvent(clubId: string, eventId: string) {
  if (!isUuid(eventId)) return null;
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_FIELDS)
    .eq('club_id', clubId)
    .eq('id', eventId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export type ClubEvent = NonNullable<Awaited<ReturnType<typeof fetchEvent>>>;

// Nov dogodek; pri ponavljanju en insert z vrstico za vsak teden. Vrne id-je novih dogodkov.
export async function createEvents(clubId: string, input: EventInput) {
  const { data, error } = await supabase
    .from('events')
    .insert(
      input.occurrences.map(({ startsAt, endsAt }) => ({
        club_id: clubId,
        team_id: input.teamId,
        type: input.type,
        title: input.title,
        starts_at: startsAt,
        ends_at: endsAt,
        location: input.location,
        notes: input.notes,
      })),
    )
    .select('id');
  if (error) throw error;
  return data.map((event) => event.id);
}

// Ekipe ne spreminjamo: odgovori in prisotnost dogodka pripadajo igralcem prvotne ekipe.
// select + single: če vrstice ni ali je RLS ne pusti spremeniti, dobimo napako (sicer bi update
// brez napake spremenil 0 vrstic in uporabnik bi mislil, da je shranjeno).
export async function updateEvent(eventId: string, input: EventInput) {
  const [{ startsAt, endsAt }] = input.occurrences;
  const { error } = await supabase
    .from('events')
    .update({
      type: input.type,
      title: input.title,
      starts_at: startsAt,
      ends_at: endsAt,
      location: input.location,
      notes: input.notes,
    })
    .eq('id', eventId)
    .select('id')
    .single();
  if (error) throw error;
}

// Odpoved (true) ali preklic odpovedi (false). Odpovedan dogodek ostane v koledarju.
export async function setEventCancelled(eventId: string, cancelled: boolean) {
  const { error } = await supabase
    .from('events')
    .update({ cancelled })
    .eq('id', eventId)
    .select('id')
    .single();
  if (error) throw error;
}

// Izbriše dogodek z vsemi odgovori in prisotnostjo (on delete cascade).
export async function deleteEvent(eventId: string) {
  const { error } = await supabase.from('events').delete().eq('id', eventId).select('id').single();
  if (error) throw error;
}

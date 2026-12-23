import { isUuid } from '@/lib/ids';
import { supabase } from '@/lib/supabase';

import type { ResponseInput } from './schemas';

// RLS omeji tako seznam igralcev kot odgovore. Vključimo tudi igralce brez odgovora.
const fields =
  'id,title,starts_at,cancelled,location,team:teams(name,players(id,first_name,last_name)),responses:event_responses(player_id,coming,reason)';

export async function fetchResponses(eventId: string, clubId: string) {
  if (!isUuid(eventId)) return null;
  const { data, error } = await supabase
    .from('events')
    .select(fields)
    .eq('club_id', clubId)
    .eq('id', eventId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export type ResponseEvent = NonNullable<Awaited<ReturnType<typeof fetchResponses>>>;

export async function fetchResponseEvents(clubId: string, upcoming: boolean) {
  let query = supabase.from('events').select(fields).eq('club_id', clubId).order('starts_at');
  if (upcoming) query = query.gt('starts_at', new Date().toISOString()).eq('cancelled', false).limit(3);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function respond(eventId: string, playerId: string, userId: string, input: ResponseInput) {
  const { error } = await supabase.from('event_responses').upsert(
    {
      event_id: eventId,
      player_id: playerId,
      ...input,
      responded_by: userId,
      responded_at: new Date().toISOString(),
    },
    { onConflict: 'event_id,player_id' },
  );
  if (error) throw error;
}

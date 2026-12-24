import { supabase } from '@/lib/supabase';

import type { ResponseInput } from './schemas';

// Deli dogodka, ki jih potrebuje potrjevanje udeležbe. Dogodek prebere modul events (fetchEvent);
// RLS omeji tako seznam igralcev kot odgovore. Vključeni so tudi igralci brez odgovora.
export interface ResponseEvent {
  id: string;
  title: string;
  starts_at: string;
  cancelled: boolean;
  location: string | null;
  team: { name: string; players: { id: string; first_name: string; last_name: string }[] };
  responses: { player_id: string; coming: boolean; reason: string | null }[];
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

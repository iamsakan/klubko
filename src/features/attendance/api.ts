import { isUuid } from '@/lib/ids';
import { supabase } from '@/lib/supabase';

import type { AttendanceInput } from './schemas';

export async function fetchEventAttendance(clubId: string, eventId: string) {
  if (!isUuid(eventId)) return null;
  const { data, error } = await supabase
    .from('events')
    .select(
      'id,title,starts_at,cancelled,team:teams(name,players(id,first_name,last_name)),attendance(player_id,status,note)',
    )
    .eq('club_id', clubId)
    .eq('id', eventId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export type AttendanceEvent = NonNullable<Awaited<ReturnType<typeof fetchEventAttendance>>>;

export async function saveAttendance(eventId: string, userId: string, entries: AttendanceInput[]) {
  const recordedAt = new Date().toISOString();
  const { error } = await supabase.from('attendance').upsert(
    entries.map((entry) => ({
      ...entry,
      event_id: eventId,
      recorded_by: userId,
      recorded_at: recordedAt,
    })),
    { onConflict: 'event_id,player_id' },
  );
  if (error) throw error;
}

export async function fetchPlayerAttendance(clubId: string, playerId: string) {
  if (!isUuid(playerId)) return [];
  const { data, error } = await supabase
    .from('attendance')
    .select('event_id,status,events!inner(title,starts_at)')
    .eq('player_id', playerId)
    .eq('events.club_id', clubId)
    .eq('events.cancelled', false)
    .lte('events.starts_at', new Date().toISOString())
    .order('events(starts_at)', { ascending: false });
  if (error) throw error;
  return data;
}
export type AttendanceRecord = Awaited<ReturnType<typeof fetchPlayerAttendance>>[number];

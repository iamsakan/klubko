// Modul Nadzorna plošča – poizvedbe za pregled na domačih zaslonih. Obseg določi RLS: vodstvo dobi
// podatke celega kluba, trener prisotnost svojih ekip, starš račune in prisotnost svojih otrok.
import { supabase } from '@/lib/supabase';

// Število igralcev. head: true = vrni samo število, brez vrstic.
export async function fetchPlayerCounts(clubId: string) {
  const count = () =>
    supabase.from('players').select('id', { count: 'exact', head: true }).eq('club_id', clubId);
  const [all, withoutTeam] = await Promise.all([count(), count().is('team_id', null)]);
  if (all.error) throw all.error;
  if (withoutTeam.error) throw withoutTeam.error;
  return { all: all.count ?? 0, withoutTeam: withoutTeam.count ?? 0 };
}

// Odprti računi (tudi zapadli). Supabase vrne največ 1000 vrstic, kar je za en klub dovolj.
export async function fetchOpenInvoices(clubId: string) {
  const { data, error } = await supabase
    .from('invoices')
    .select('amount_cents, due_on')
    .eq('club_id', clubId)
    .eq('status', 'odprt');
  if (error) throw error;
  return data;
}
export type OpenInvoice = Awaited<ReturnType<typeof fetchOpenInvoices>>[number];

// Dogodki od "since" do zdaj z vpisano prisotnostjo; odpovedani se ne štejejo.
// Beremo po dogodkih, ker bi vpisov v večjem klubu hitro bilo več kot 1000 (omejitev Supabase).
export async function fetchRecentAttendance(clubId: string, since: string) {
  const { data, error } = await supabase
    .from('events')
    .select('id, team_id, title, starts_at, attendance(player_id, status)')
    .eq('club_id', clubId)
    .eq('cancelled', false)
    .gte('starts_at', since)
    .lte('starts_at', new Date().toISOString());
  if (error) throw error;
  return data;
}
export type AttendedEvent = Awaited<ReturnType<typeof fetchRecentAttendance>>[number];

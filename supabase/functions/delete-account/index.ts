import { createClient } from '@supabase/supabase-js';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function reply(status: number, code: string) {
  return Response.json({ code }, { status, headers });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers });
  if (request.method !== 'POST') return reply(405, 'method_not_allowed');

  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply(401, 'unauthorized');

  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    // Identiteto določa izključno preverjena seja, nikoli podatki iz telesa zahteve.
    const {
      data: { user },
      error,
    } = await admin.auth.getUser(token);
    if (error || !user) return reply(401, 'unauthorized');

    const { data: clubs, error: readError } = await admin
      .from('club_members')
      .select('club_id')
      .eq('user_id', user.id)
      .eq('role', 'admin');
    if (readError) return reply(500, 'check_failed');

    // Preverimo tudi klube, ki trenutno niso izbrani v aplikaciji.
    for (const { club_id } of clubs) {
      const { data, error } = await admin
        .from('club_members')
        .select('user_id')
        .eq('club_id', club_id)
        .eq('role', 'admin')
        .neq('user_id', user.id)
        .limit(1);
      if (error) return reply(500, 'check_failed');
      if (!data.length) return reply(409, 'last_admin');
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    return deleteError ? reply(500, 'delete_failed') : reply(200, 'deleted');
  } catch {
    return reply(500, 'delete_failed');
  }
});

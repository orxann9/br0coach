// br0coach — coach resets a student's password (Supabase Edge Function).
// Only a signed-in user with app_metadata.role = 'admin' may call it. It sets a random temporary password
// and user_metadata.must_change_pw = true, so the app asks the student for a new password at the next sign-in.
// Original passwords are never readable (Supabase stores only hashes).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

function tempPassword(): string {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; // no look-alike characters (l/1, o/0, i)
  const b = new Uint32Array(8); crypto.getRandomValues(b);
  return Array.from(b, (x) => abc[x % abc.length]).join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!, service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const caller = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false } });
    const { data: me, error: meErr } = await caller.auth.getUser();
    if (meErr || !me.user || me.user.app_metadata?.role !== 'admin') return json({ error: 'forbidden' }, 403);

    const body = await req.json().catch(() => ({}));
    const uid = typeof body.uid === 'string' ? body.uid : '';
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uid) || uid === me.user.id) return json({ error: 'bad uid' }, 400);

    const admin = createClient(url, service, { auth: { persistSession: false } });
    const { data: target, error: tErr } = await admin.auth.admin.getUserById(uid);
    if (tErr || !target.user) return json({ error: 'not found' }, 404);
    if (target.user.app_metadata?.role === 'admin') return json({ error: 'forbidden' }, 403);

    const password = tempPassword();
    const { error: uErr } = await admin.auth.admin.updateUserById(uid, {
      password,
      user_metadata: { ...(target.user.user_metadata ?? {}), must_change_pw: true }
    });
    if (uErr) return json({ error: uErr.message }, 500);
    return json({ password, login: target.user.email });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

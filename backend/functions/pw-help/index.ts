// br0coach — "forgot password" without email (Supabase Edge Function, called with the public anon key).
//  action 'request' { login }       → creates a pending request for the coach; returns { id, token } to this device
//  action 'claim'   { id, token }   → once the coach approved (public.pw_requests.status = 'approved', within 24 h),
//                                     sets a one-time password + user_metadata.must_change_pw and returns it to the
//                                     same device, which signs in and is asked for a new password right away.
// The response never says whether an account exists. Only the device holding the token can claim.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function sha256(s: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}
function randomToken(n = 32): string {
  const b = new Uint8Array(n); crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
function tempPassword(): string {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const b = new Uint32Array(12); crypto.getRandomValues(b);
  return Array.from(b, (x) => abc[x % abc.length]).join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    const body = await req.json().catch(() => ({}));

    if (body.action === 'request') {
      const login = String(body.login || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(login) || login.length > 200) return json({ error: 'bad login' }, 400);
      let uid: string | null = null;
      for (let page = 1; page <= 20 && !uid; page++) { // small app: scan the user list for this login
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw error;
        const u = data.users.find((x) => (x.email || '').toLowerCase() === login);
        if (u) uid = u.app_metadata?.role === 'admin' ? null : u.id;
        if (data.users.length < 1000) break;
      }
      const token = randomToken();
      if (uid) await admin.from('pw_requests').update({ status: 'rejected', decided_at: new Date().toISOString() }).eq('uid', uid).eq('status', 'pending');
      const { data: row, error: iErr } = await admin.from('pw_requests').insert({ uid, login, token_hash: await sha256(token) }).select('id').single();
      if (iErr) throw iErr;
      return json({ id: row.id, token });
    }

    if (body.action === 'claim') {
      const id = String(body.id || ''), token = String(body.token || '');
      if (!UUID.test(id) || token.length !== 64) return json({ error: 'bad request' }, 400);
      const { data: r, error } = await admin.from('pw_requests').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!r || r.token_hash !== await sha256(token)) return json({ status: 'pending' }); // unknown → look the same as waiting
      const ageDays = (Date.now() - new Date(r.created_at).getTime()) / 864e5;
      if (r.status === 'rejected' || r.status === 'used' || ageDays > 7) return json({ status: 'closed' });
      if (r.status !== 'approved' || !r.uid) return json({ status: 'pending' });
      if (r.decided_at && Date.now() - new Date(r.decided_at).getTime() > 864e5) return json({ status: 'closed' });
      const { data: target, error: tErr } = await admin.auth.admin.getUserById(r.uid);
      if (tErr || !target.user) return json({ status: 'closed' });
      const password = tempPassword();
      const { error: uErr } = await admin.auth.admin.updateUserById(r.uid, { password, user_metadata: { ...(target.user.user_metadata ?? {}), must_change_pw: true } });
      if (uErr) throw uErr;
      await admin.from('pw_requests').update({ status: 'used' }).eq('id', id);
      return json({ status: 'approved', password, login: target.user.email });
    }

    return json({ error: 'action' }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

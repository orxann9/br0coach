// br0coach — "forgot password" without email (Supabase Edge Function, called with the public anon key).
//  action 'request' { login }       → creates a pending request for the coach; returns { id, token } to this device
//  action 'claim'   { id, token }   → once the coach approved (public.pw_requests.status = 'approved', within 24 h),
//                                     sets a one-time password + user_metadata.must_change_pw and returns it to the
//                                     same device, which signs in and is asked for a new password right away.
//  action 'set_answer' { answer }   → (signed in) saves the recovery answer (mother's name) as a salted PBKDF2 hash
//  action 'verify_answer' { login, answer } → right answer: one-time password for this device (must set a new one);
//                                     5 wrong tries → locked for 30 min; no answer saved → 'unavailable' (ask the coach)
// Only the device holding the token can claim a coach-approved request.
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

/* recovery answer ("mother's name"): case/diacritics-insensitive, stored only as salted PBKDF2 */
function normAnswer(s: string): string {
  return String(s || '').toLocaleLowerCase('az').replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zа-яё0-9]+/g, '');
}
async function pbkdf2(answer: string, saltHex: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(normAnswer(answer)), 'PBKDF2', false, ['deriveBits']);
  const salt = new Uint8Array(saltHex.match(/../g)!.map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(bits), (x) => x.toString(16).padStart(2, '0')).join('');
}
async function findUid(admin: any, login: string): Promise<{ uid: string | null, isAdmin: boolean }> {
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const u = data.users.find((x: any) => (x.email || '').toLowerCase() === login);
    if (u) return { uid: u.id, isAdmin: u.app_metadata?.role === 'admin' };
    if (data.users.length < 1000) break;
  }
  return { uid: null, isAdmin: false };
}
const MAX_TRIES = 5, LOCK_MIN = 30;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  try {
    const body = await req.json().catch(() => ({}));

    // signed-in user sets / changes their own recovery answer
    if (body.action === 'set_answer') {
      const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false } });
      const { data: me, error: meErr } = await caller.auth.getUser();
      if (meErr || !me.user) return json({ error: 'auth' }, 401);
      if (normAnswer(body.answer).length < 2 || String(body.answer || '').length > 80) return json({ error: 'bad answer' }, 400);
      const salt = randomToken(16);
      const { error } = await admin.from('recovery').upsert({ uid: me.user.id, salt, hash: await pbkdf2(body.answer, salt), attempts: 0, locked_until: null, updated_at: new Date().toISOString() });
      if (error) throw error;
      return json({ ok: true });
    }

    // forgot password: login + answer → one-time password for this device, then the app asks for a new one
    if (body.action === 'verify_answer') {
      const login = String(body.login || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(login) || login.length > 200 || !body.answer) return json({ error: 'bad request' }, 400);
      const { uid, isAdmin } = await findUid(admin, login);
      if (!uid || isAdmin) return json({ status: 'wrong' });
      const { data: r, error } = await admin.from('recovery').select('*').eq('uid', uid).maybeSingle();
      if (error) throw error;
      if (!r) return json({ status: 'unavailable' });
      if (r.locked_until && new Date(r.locked_until).getTime() > Date.now()) return json({ status: 'locked', minutes: Math.ceil((new Date(r.locked_until).getTime() - Date.now()) / 60000) });
      if (await pbkdf2(body.answer, r.salt) !== r.hash) {
        const attempts = (r.locked_until ? 0 : r.attempts) + 1;
        const lock = attempts >= MAX_TRIES ? new Date(Date.now() + LOCK_MIN * 60000).toISOString() : null;
        await admin.from('recovery').update({ attempts: lock ? 0 : attempts, locked_until: lock }).eq('uid', uid);
        return lock ? json({ status: 'locked', minutes: LOCK_MIN }) : json({ status: 'wrong', left: MAX_TRIES - attempts });
      }
      await admin.from('recovery').update({ attempts: 0, locked_until: null }).eq('uid', uid);
      const { data: target, error: tErr } = await admin.auth.admin.getUserById(uid);
      if (tErr || !target.user) return json({ status: 'wrong' });
      const password = tempPassword();
      const { error: uErr } = await admin.auth.admin.updateUserById(uid, { password, user_metadata: { ...(target.user.user_metadata ?? {}), must_change_pw: true } });
      if (uErr) throw uErr;
      return json({ status: 'ok', password, login: target.user.email });
    }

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

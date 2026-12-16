// brocoach — push notifications (Supabase Edge Function, verify_jwt off: it checks the caller itself).
//   key      any signed-in person → VAPID public key (the pair is created on the first call and never leaves the server)
//   sub      save this device for the caller · unsub  forget it · test  one push to the caller's own devices
//   send     coach only → a push to people / an audience (chat, check-in reply, announcement…)
//   tocoach  a student's message, check-in, form video or request → push to the coach (20 an hour)
//   cron     hourly from pg_cron with the x-cron-key header → reminders and automatic messages
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import { newVapid, okEndpoint, sendPush } from './webpush.js';
import { bakuNow, dueFor, isStudent } from './rules.js';

const SUBJECT = 'https://br0coach.vercel.app';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, ROUTE = /^#\/[\w\/-]{0,60}$/;

type Sub = { endpoint: string; uid: string; p256dh: string; auth: string; lang: 'az' | 'ru' | 'en'; is_admin: boolean };
// deno-lint-ignore no-explicit-any
type Any = any;

const COACH_T: Record<string, Record<string, string>> = {
  az: { chat: 'Məşqçidən mesaj', checkin: 'Məşqçi check-in-ə cavab verdi', form: 'Məşqçi videona baxdı', approval: 'Qəbul olundun', payment: 'Ödəniş qeyd olundu', broadcast: 'Elan', system: 'brocoach', rem: 'brocoach' },
  ru: { chat: 'Сообщение от тренера', checkin: 'Тренер ответил на check-in', form: 'Тренер посмотрел видео', approval: 'Вас приняли', payment: 'Оплата отмечена', broadcast: 'Объявление', system: 'brocoach', rem: 'brocoach' },
  en: { chat: 'Message from your coach', checkin: 'Your coach replied to your check-in', form: 'Your coach reviewed your video', approval: 'You are in', payment: 'Payment recorded', broadcast: 'Announcement', system: 'brocoach', rem: 'brocoach' }
};
const STUDENT_T: Record<string, Record<string, string>> = {
  az: { chat: 'mesaj yazdı', checkin: 'check-in göndərdi', form: 'hərəkət videosu göndərdi', request: 'abunəlik istəyir', product: 'yeni məhsul göndərdi', challenge: 'çağırışa qoşuldu' },
  ru: { chat: 'написал(а) сообщение', checkin: 'отправил(а) check-in', form: 'отправил(а) видео', request: 'хочет подписку', product: 'прислал(а) новый продукт', challenge: 'вступил(а) в челлендж' },
  en: { chat: 'sent a message', checkin: 'sent a check-in', form: 'sent a form video', request: 'wants a subscription', product: 'sent a new product', challenge: 'joined the challenge' }
};

async function vapid() {
  const read = async () => { const { data } = await db.from('app_private').select('value').eq('key', 'vapid').maybeSingle(); return data ? JSON.parse(data.value) : null; };
  let v = await read();
  if (!v) { await db.from('app_private').upsert({ key: 'vapid', value: JSON.stringify(await newVapid()) }, { onConflict: 'key', ignoreDuplicates: true }); v = await read(); }
  return v;
}
async function deliver(subs: Sub[], make: (s: Sub) => Any) {
  if (!subs.length) return { sent: 0, gone: 0 };
  const v = await vapid(); let sent = 0; const gone: string[] = [];
  for (let i = 0; i < subs.length; i += 20) {
    await Promise.all(subs.slice(i, i + 20).map(async (s) => {
      try { const st = await sendPush(s, make(s), v, SUBJECT); if (st === 404 || st === 410) gone.push(s.endpoint); else if (st < 300) sent++; } catch (e) { console.warn('push', String(e)); }
    }));
  }
  if (gone.length) await db.from('push_subs').delete().in('endpoint', gone);
  return { sent, gone: gone.length };
}
const subsOf = async (uids: string[]) => { if (!uids.length) return []; const { data } = await db.from('push_subs').select('*').in('uid', uids); return (data || []) as Sub[]; };

async function cron() {
  const now = bakuNow();
  if (now.hour < 8 || now.hour > 21) return { skipped: now.hour };
  const [us, cs, set, sb] = await Promise.all([db.from('user_docs').select('id,data'), db.from('coach_docs').select('id,data'), db.from('app_settings').select('value').eq('key', 'auto').maybeSingle(), db.from('push_subs').select('*')]);
  if (us.error || cs.error || sb.error) throw us.error || cs.error || sb.error;
  const coach: Record<string, Any> = {}; (cs.data || []).forEach((r: Any) => { coach[r.id] = r.data || {}; });
  const subs = (sb.data || []) as Sub[], cfg = set.data ? set.data.value : {}; let made = 0, sent = 0;
  for (const r of us.data || []) {
    const c = coach[r.id] || {}; if (c.hidden) continue;
    const mine = subs.filter((s) => s.uid === r.id && !s.is_admin), lang = mine[0] ? mine[0].lang : 'az';
    let due: Any[] = []; try { due = dueFor(r.data || {}, c, now, cfg, lang); } catch (e) { console.warn('rules', r.id, String(e)); }
    for (const d of due.slice(0, 2)) {
      const { data, error } = await db.from('inbox').upsert({ uid: r.id, rule: d.rule, day: now.day, text: d.text.slice(0, 400), route: d.route }, { onConflict: 'uid,rule,day', ignoreDuplicates: true }).select('id');
      if (error || !data || !data.length) continue; // already sent today
      made++;
      if ((r.data || {}).notif !== false) sent += (await deliver(mine, () => ({ title: 'brocoach', body: d.text, route: d.route, tag: d.rule }))).sent;
    }
  }
  await db.from('inbox').delete().lt('created_at', new Date(Date.now() - 90 * 864e5).toISOString());
  await db.from('push_log').delete().lt('at', new Date(Date.now() - 864e5).toISOString());
  return { hour: now.hour, made, sent };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  try {
    const b: Any = await req.json().catch(() => ({}));
    if (b.action === 'cron') {
      const { data } = await db.from('app_private').select('value').eq('key', 'cron').single();
      if (!data || req.headers.get('x-cron-key') !== data.value) return json({ error: 'forbidden' }, 403);
      return json(await cron());
    }
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: me, error } = await db.auth.getUser(token);
    if (error || !me.user) return json({ error: 'auth' }, 401);
    const uid = me.user.id, admin = me.user.app_metadata?.role === 'admin', text = String(b.text || '').trim().slice(0, 300);

    if (b.action === 'key') return json({ key: (await vapid()).pub });
    if (b.action === 'sub') {
      const s = b.sub || {}, k = s.keys || {};
      if (!okEndpoint(s.endpoint) || !/^[\w-]{80,100}$/.test(k.p256dh || '') || !/^[\w-]{16,40}$/.test(k.auth || '')) return json({ error: 'bad sub' }, 400);
      const { error: e } = await db.from('push_subs').upsert({ endpoint: s.endpoint, uid, p256dh: k.p256dh, auth: k.auth, lang: ['az', 'ru', 'en'].includes(b.lang) ? b.lang : 'az', is_admin: admin, seen_at: new Date().toISOString() }, { onConflict: 'endpoint' });
      if (e) throw e;
      const { data: all } = await db.from('push_subs').select('endpoint').eq('uid', uid).order('seen_at', { ascending: false }); // at most 8 devices each
      if (all && all.length > 8) await db.from('push_subs').delete().in('endpoint', all.slice(8).map((x: Any) => x.endpoint));
      return json({ ok: true });
    }
    if (b.action === 'unsub') { await db.from('push_subs').delete().eq('uid', uid).eq('endpoint', String(b.endpoint || '')); return json({ ok: true }); }
    if (b.action === 'test') return json(await deliver(await subsOf([uid]), () => ({ title: 'brocoach', body: text || '✓', route: '#/bell', tag: 'test' })));

    if (b.action === 'send') {
      if (!admin) return json({ error: 'forbidden' }, 403);
      const kind = COACH_T.az[b.kind] ? b.kind : 'system', route = ROUTE.test(b.route || '') ? b.route : '#/bell';
      const [us, cs] = await Promise.all([db.from('user_docs').select('id,notif:data->notif'), db.from('coach_docs').select('id,approved:data->approved,approvedAt:data->approvedAt,payments:data->payments,daysAdj:data->daysAdj,hidden:data->hidden')]);
      const c: Record<string, Any> = {}; (cs.data || []).forEach((x: Any) => { c[x.id] = x; });
      const ids: string[] = Array.isArray(b.to) ? b.to.filter((x: unknown) => typeof x === 'string' && UUID.test(x as string)) : [], td = bakuNow().day;
      const to = (us.data || []).filter((x: Any) => x.notif !== false && (ids.length ? ids.includes(x.id) : ['all', 'students', 'free'].includes(b.aud) && !(c[x.id] || {}).hidden && (b.aud === 'all' || isStudent(c[x.id] || {}, td) === (b.aud === 'students')))).map((x: Any) => x.id);
      return json(await deliver((await subsOf(to)).filter((s) => !s.is_admin), (s) => ({ title: COACH_T[s.lang][kind], body: text, route, tag: kind })));
    }
    if (b.action === 'tocoach') {
      if (!STUDENT_T.az[b.kind] || admin) return json({ error: 'bad kind' }, 400);
      const since = new Date(Date.now() - 3600e3).toISOString();
      const { count } = await db.from('push_log').select('id', { count: 'exact', head: true }).eq('uid', uid).gte('at', since);
      if ((count || 0) >= 20) return json({ error: 'limit' }, 429);
      await db.from('push_log').insert({ uid });
      const { data: d } = await db.from('user_docs').select('short_id,profile:data->profile').eq('id', uid).single();
      const pr: Any = (d && d.profile) || {}, name = [pr.first, pr.last].filter(Boolean).join(' ').slice(0, 60) || 'BC' + (d && d.short_id);
      const { data: ad } = await db.from('push_subs').select('*').eq('is_admin', true);
      return json(await deliver((ad || []) as Sub[], (s) => ({ title: name, body: STUDENT_T[s.lang][b.kind] + (text && b.kind === 'chat' ? ': ' + text : ''), route: '#/admin/u/BC' + (d && d.short_id), tag: b.kind + uid })));
    }
    return json({ error: 'action' }, 400);
  } catch (e) { console.error(e); return json({ error: 'server' }, 500); }
});

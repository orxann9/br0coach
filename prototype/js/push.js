/* brocoach — phone notifications while the app is closed (Web Push) and the coach's automatic messages.
   The push Edge Function keeps the devices, encrypts and sends; reminders run there every hour by Baku time.
   iPhone: works only in the app added to the Home Screen (Apple's rule), asked for with a tap. */
'use strict';

const PUSH = { on: false, busy: false, q: [], HIDE: 'br0coach.pushHide' };
const pushCan = () => BACKEND && location.protocol === 'https:' && 'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window;
const pushCall = async (body) => { const { data, error } = await BE.sb.functions.invoke('push', { body }); if (error) throw error; return data; };
const keyBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));

/* register this device for the signed-in person; quiet when nothing has to be done */
async function pushSync() {
  if (!pushCan() || !BE.role || PUSH.busy || Notification.permission !== 'granted' || (S.session && S.session.viaAdmin)) return false;
  const u = BE.role === 'user' ? me() : null; if (u && u.notif === false) return false;
  PUSH.busy = true;
  try {
    const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
    const { key } = await pushCall({ action: 'key' }), want = keyBytes(key), have = sub && sub.options && sub.options.applicationServerKey;
    if (have) { const h = new Uint8Array(have); if (h.length !== want.length || h.some((x, i) => x !== want[i])) { await sub.unsubscribe(); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: want });
    await pushCall({ action: 'sub', sub: sub.toJSON(), lang: lang() });
    PUSH.on = true; return true;
  } catch (e) { console.warn('push sync', e); PUSH.on = false; return false; } finally { PUSH.busy = false; }
}
async function pushOff() {
  PUSH.on = false; if (!pushCan() || !BE.role) return;
  try { const reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription(); if (sub) { await pushCall({ action: 'unsub', endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch (e) { console.warn('push off', e); }
}
A.pushAllow = async () => {
  if (!(await askNotifyPermission())) return render();
  const ok = await pushSync(); toast(t(ok ? 'pu_on' : 'errNet'), ok ? '' : 'err'); render();
};
A.pushTest = async () => { try { const r = await pushCall({ action: 'test', text: t('pu_testText') }); toast(t(r && r.sent ? 'pu_sent' : 'pu_none'), r && r.sent ? '' : 'err'); } catch (e) { toast(t('errNet'), 'err'); } };
A.pushHide = () => { try { localStorage.setItem(PUSH.HIDE, String(Date.now() + 14 * 864e5)); } catch (e) { /* storage blocked */ } render(); };
/* "turn notifications on" card on the student's and the coach's first screen */
function pushCard() {
  if (!pushCan() || Notification.permission !== 'default' || (S.session && S.session.viaAdmin)) return '';
  try { if (Number(localStorage.getItem(PUSH.HIDE) || 0) > Date.now()) return ''; } catch (e) { /* storage blocked */ }
  return `<div class="card install-card"><div class="row" style="gap:12px;align-items:flex-start"><div class="ic-sq">${ic('bell', 'sm')}</div><div class="grow"><b>${t('pu_title')}</b><p class="small muted" style="margin:4px 0 10px">${t(BE.role === 'admin' ? 'pu_subCoach' : 'pu_sub')}</p><button class="btn sm" data-act="pushAllow">${t('pu_btn')}</button></div><button class="icon-btn sm" data-act="pushHide" aria-label="${esc(t('close'))}">${ic('x', 'sm')}</button></div></div>`;
}
/* state line in the profile / coach settings */
function pushState() {
  if (!BACKEND) return '';
  if (!pushCan()) return `<p class="tiny muted" style="margin:8px 0 0">${t(isIOS() && !isStandalone() ? 'notifPhoneHint' : 'notifUnsupported')}</p>`;
  if (Notification.permission === 'denied') return `<p class="tiny warn-t" style="margin:8px 0 0">${t('notifDenied')}</p>`;
  if (Notification.permission !== 'granted' || !PUSH.on) return `<div style="margin-top:8px"><button class="btn sm ghost" data-act="pushAllow">${ic('bell', 'sm')} ${t('pu_btn')}</button></div>`;
  return `<div class="row between" style="margin-top:8px"><span class="small good-t">${ic('check', 'sm')} ${t('pu_active')}</span><button class="link small" data-act="pushTest">${t('pu_test')}</button></div>`;
}

/* ---------- sending: queued with the change, sent after the change itself is saved ---------- */
function pushQueue(x) { if (BACKEND && BE.role) PUSH.q.push(x); }
function pushFlush() { const q = PUSH.q.splice(0); q.forEach((x) => { pushCall(x).catch((e) => console.warn('push send', e)); }); }
function pushNoteOut(u, n, text) { // coach → one person, from pushNote()
  if (!BACKEND || BE.role !== 'admin' || !u.uid) return;
  const kind = n.tkey === 'nfFcReply' ? 'form' : n.kind, vars = Object.assign({}, n.vars || {}); if (vars.date) vars.date = fmtDate(vars.date);
  pushQueue({ action: 'send', to: [u.uid], kind, text: text || (['system', 'payment'].includes(kind) && n.tkey ? t(n.tkey, vars) : ''), route: n.route || '#/bell' });
}
function pushCoach(kind, text) { if (BACKEND && BE.role === 'user') pushQueue({ action: 'tocoach', kind, text: text || '' }); }

/* ---------- extra tables loaded with the main data: [{ load, reset }] ---------- */
const BE_MORE = [];
async function beMore() { await Promise.all(BE_MORE.map((m) => m.load().catch((e) => console.warn('extra', e)))); }
const beSnap = () => stableStr([S.users, S.broadcasts, S.templates, S.pwRequests, S.inbox, S.auto, S.payLog, S.challenges, S.chRows, S.products]);
BE_MORE.push({
  load: async () => {
    if (BE.role === 'user') { const { data, error } = await BE.sb.from('inbox').select('id,rule,day,text,route').eq('uid', BE.uid).order('created_at', { ascending: false }).limit(40); if (error) throw error; S.inbox = data || []; }
    else { const { data, error } = await BE.sb.from('app_settings').select('value').eq('key', 'auto').maybeSingle(); if (error) throw error; S.auto = (data && data.value) || {}; }
  },
  reset: () => { S.inbox = []; S.auto = {}; PUSH.on = false; PUSH.q = []; }
});
/* automatic messages in the bell (the training-day and payment reminders are already on screen elsewhere) */
function inboxItems() { return (S.inbox || []).filter((x) => !['train', 'pay', 'payEnd', 'payOff'].includes(x.rule)).map((x) => ({ id: 'in_' + x.id, kind: x.rule === 'checkin' ? 'checkin' : 'broadcast', text: x.text, date: x.day, route: x.route })); }

/* ---------- coach: automatic messages ---------- */
const AUTO = [['train', 1, 9], ['checkin', 1, 9], ['pay', 1, 10], ['payEnd', 1, 10], ['payOff', 1, 10], ['d1', 0, 12], ['d3', 0, 12], ['d7', 0, 12], ['missed', 0, 9], ['idle', 0, 18]];
const autoOn = (id, def) => { const c = (S.auto || {})[id]; return c && c.on != null ? !!c.on : !!def; };
function autoCard() {
  if (!BACKEND) return '';
  const row = ([id, def, h]) => { const c = (S.auto || {})[id] || {}, on = autoOn(id, def), open = AD.autoOpen === id;
    return `<div class="au-row"><div class="row" style="gap:10px"><button class="link-plain grow" style="text-align:left" data-act="autoOpen" data-id="${id}"><b>${t('am_' + id)}</b><div class="tiny muted">${t('am_at', { h })}${c.text ? ' · ' + t('am_own') : ''}</div></button><button class="toggle${on ? ' on' : ''}" data-act="autoToggle" data-id="${id}" aria-label="${esc(t('am_' + id))}"></button></div>
      ${open ? `<div style="margin-top:8px"><textarea class="input" id="am-text" style="min-height:84px">${esc(c.text || t('amt_' + id))}</textarea><p class="tiny muted" style="margin:6px 0">${t('am_vars')}</p><div class="row" style="gap:8px"><button class="btn sm" data-act="autoSave" data-id="${id}">${t('save')}</button>${c.text ? `<button class="btn sm line" data-act="autoStd" data-id="${id}">${t('am_std')}</button>` : ''}</div></div>` : `<p class="small muted" style="margin:4px 0 0">${esc(c.text || t('amt_' + id))}</p>`}</div>`; };
  return `<div class="card"><h3>${t('am_title')}</h3><p class="small muted" style="margin:4px 0 8px">${t('am_sub')}</p>
    <div class="label" style="margin-top:12px">${t('am_rem')}</div>${AUTO.filter((x) => x[1]).map(row).join('')}
    <div class="label" style="margin-top:16px">${t('am_msg')}</div>${AUTO.filter((x) => !x[1]).map(row).join('')}</div>`;
}
async function autoPut(id, patch) {
  const next = Object.assign({}, S.auto, { [id]: Object.assign({}, (S.auto || {})[id], patch) });
  if (next[id].text === '' || next[id].text === t('amt_' + id)) delete next[id].text;
  const { error } = await BE.sb.from('app_settings').upsert({ key: 'auto', value: next, updated_at: nowIso() });
  if (error) { console.warn(error); toast(t('errNet'), 'err'); return; }
  S.auto = next; toast(t('saved')); render();
}
A.autoOpen = (el) => { AD.autoOpen = AD.autoOpen === el.dataset.id ? null : el.dataset.id; render(); };
A.autoToggle = (el) => { const x = AUTO.find((a) => a[0] === el.dataset.id); autoPut(x[0], { on: !autoOn(x[0], x[1]) }); };
A.autoSave = (el) => { const v = $('#am-text').value.trim().slice(0, 300); AD.autoOpen = null; autoPut(el.dataset.id, { text: v }); };
A.autoStd = (el) => { AD.autoOpen = null; autoPut(el.dataset.id, { text: '' }); };

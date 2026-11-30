/* br0coach — Supabase backend mode (active only when js/config.js is filled; inert otherwise).
   Each person = two documents:
     user_docs.data  — written by the person (splitUser().userPart)
     coach_docs.data — written by the admin  (splitUser().coachPart)
   Screens keep working on the merged user object (mergeUser) in S.users. */
'use strict';

const BE = {
  sb: null, uid: null, email: null, role: null, // role: 'user' | 'admin'
  booting: BACKEND, bootError: false,
  synced: {}, // uid -> { u: stable JSON of userPart, c: stable JSON of coachPart }
  tplSynced: {}, // template id -> stable JSON (admin only)
  bcSynced: {}, // broadcast id -> true (rows known on the server)
  timer: null, saving: null, again: false, failed: false,
  refreshing: null, lastRefresh: 0, busy: 0,
  urls: {}, signQueue: [], signTimer: null, // signed photo URLs: path -> { url, exp }
  pendingReg: null, previewWarned: false, mustChange: false
};

/* ---------- document split / merge ---------- */
const COACH_KEYS = ['coach_id', 'approved', 'approvedAt', 'rejectedAt', 'reqDoneAt', 'payments', 'override', 'program', 'menu', 'daysAdj', 'pwReset'];
const SPLIT_KEYS = ['chat', 'notes', 'checkins']; // owned by both sides, split item by item
const NO_DOC_KEYS = ['id', 'uid', 'login', 'salt', 'pw', 'demo']; // local-only / derived from columns
function splitUser(u) {
  const userPart = {}, coachPart = {};
  for (const k in u) {
    if (NO_DOC_KEYS.includes(k) || SPLIT_KEYS.includes(k)) continue;
    if (COACH_KEYS.includes(k)) coachPart[k] = u[k]; else userPart[k] = u[k];
  }
  const chat = u.chat || [], notes = u.notes || [], cis = u.checkins || [];
  userPart.chat = chat.filter((m) => m.from !== 'c');
  coachPart.chat = chat.filter((m) => m.from === 'c');
  userPart.notes = notes.filter((n) => n.by !== 'c');
  coachPart.notes = notes.filter((n) => n.by === 'c');
  userPart.checkins = cis.map((c) => { const x = Object.assign({}, c); delete x.reply; delete x.replyAt; x.status = 'pending'; return x; });
  coachPart.ciReplies = {};
  cis.forEach((c) => { if (c.reply) coachPart.ciReplies[c.id] = { reply: c.reply, at: c.replyAt || null }; });
  return { userPart, coachPart };
}
/* row: user_docs row {id, short_id, login, data}; crow: coach_docs row or null */
function mergeUser(row, crow) {
  const ud = (row && row.data) || {}, cd = (crow && crow.data) || {};
  const u = blankUser();
  for (const k in ud) if (!COACH_KEYS.includes(k) && !SPLIT_KEYS.includes(k) && !NO_DOC_KEYS.includes(k)) u[k] = ud[k];
  COACH_KEYS.forEach((k) => { if (cd[k] !== undefined) u[k] = cd[k]; });
  u.chat = (ud.chat || []).filter((m) => m.from !== 'c').concat((cd.chat || []).filter((m) => m.from === 'c'))
    .map((m, i) => [m, i]).sort((a, b) => (a[0].at < b[0].at ? -1 : a[0].at > b[0].at ? 1 : a[1] - b[1])).map((x) => x[0]);
  u.notes = (ud.notes || []).filter((n) => n.by !== 'c').concat((cd.notes || []).map((n) => Object.assign({}, n, { by: 'c' })));
  const rep = cd.ciReplies || {};
  u.checkins = (ud.checkins || []).map((c) => {
    const x = Object.assign({}, c), r = rep[c.id];
    if (r && r.reply) { x.reply = r.reply; x.replyAt = r.at || null; x.status = 'reviewed'; } else x.status = 'pending';
    return x;
  });
  u.id = 'BC' + row.short_id; u.uid = row.id; u.login = row.login || '';
  return u;
}
/* JSON with sorted object keys, so equal content compares equal */
function stableStr(v) {
  return JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x));
}
function uuid4() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  const b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  const h = Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('');
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
}
const isUuid = (s) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || ''));
const nowIso = () => new Date().toISOString();
/* auth errors with an HTTP 4xx are the user's fault (wrong password…); anything else = network/server */
const isNetErr = (e) => !e || !e.status || e.status >= 500 || /Retryable|Fetch/i.test(e.name || '');

/* ---------- login mapping ---------- */
function loginToEmail(id) {
  const s = String(id || '').trim();
  if (s.toLowerCase() === 'admin') return 'admin@br0coach.app';
  if (!s.includes('@')) { const ph = normPhone(s); if (ph) return ph.replace(/\D/g, '') + '@phone.br0coach.app'; }
  return s.toLowerCase();
}

/* ---------- busy indicator ---------- */
function beBusy(d) {
  BE.busy = Math.max(0, BE.busy + d);
  let el = $('#sync');
  if (!el) { el = document.createElement('div'); el.id = 'sync'; el.className = 'sync-pill'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); }
  el.textContent = t('syncing');
  el.classList.toggle('show', BE.busy > 0);
}

/* ---------- boot / auth ---------- */
function beLoadScript() {
  if (window.supabase && window.supabase.createClient) return Promise.resolve();
  return new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = SUPABASE_JS; s.async = true;
    s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error('supabase-js')); };
    document.head.appendChild(s);
  });
}
async function beBoot() {
  BE.booting = true; BE.bootError = false; render();
  try {
    await beLoadScript();
    if (!BE.sb) {
      BE.sb = window.supabase.createClient(SUPABASE_URL.trim(), SUPABASE_ANON_KEY.trim(), { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'br0coach.auth' } });
      BE.sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT' && BE.role) { beReset(); go('#/'); } });
    }
    const { data, error } = await BE.sb.auth.getSession();
    if (error) throw error;
    if (data && data.session) await beStart(data.session);
  } catch (e) {
    console.warn('backend boot', e);
    BE.bootError = true;
  }
  BE.booting = false;
  const r = parseHash();
  if (!S.session) { if (location.hash !== '#/') location.replace('#/'); }
  else if (S.session.admin) { if (r.name !== 'admin') location.replace('#/admin'); }
  else if (r.name === 'admin' || !TAB_OF[r.name]) location.replace('#/home');
  render();
}
A.beRetry = () => beBoot();
function beReset() {
  clearTimeout(BE.timer); BE.timer = null;
  BE.uid = BE.email = BE.role = null; BE.synced = {}; BE.bcSynced = {}; BE.tplSynced = {}; S.templates = []; BE.failed = false; BE.urls = {}; BE.previewWarned = false; BE.mustChange = false;
  S.users = []; S.broadcasts = []; S.requests = []; S.session = null;
}
/* after sign-in / sign-up / restored session */
async function beStart(session) {
  BE.uid = session.user.id; BE.email = session.user.email;
  BE.role = session.user.app_metadata && session.user.app_metadata.role === 'admin' ? 'admin' : 'user';
  BE.mustChange = BE.role === 'user' && !!(session.user.user_metadata && session.user.user_metadata.must_change_pw);
  await beLoad();
  if (BE.role === 'user' && !S.users.length) {
    // no user_docs row yet (just signed up, or the insert after sign-up failed): create it
    const u = BE.pendingReg || blankUser();
    const login = u.phone || u.email || BE.email;
    const { userPart } = splitUser(u);
    const { error } = await BE.sb.from('user_docs').insert({ id: BE.uid, login, data: userPart });
    if (error) throw error;
    BE.pendingReg = null;
    await beLoad();
    if (!S.users.length) throw new Error('user_docs row not readable');
  }
  S.session = BE.role === 'admin' ? { admin: true } : { userId: S.users[0].id };
}
const tplData = (tp) => ({ name: tp.name || '', days: tp.days || [] });
function beApply(users, crows, brows, trows) {
  if (trows) { BE.tplSynced = {}; S.templates = trows.map((r) => { const d = r.data || {}; const tp = { id: r.id, name: d.name || '', days: d.days || [] }; BE.tplSynced[r.id] = stableStr(tplData(tp)); return tp; }); }
  const byC = {}; (crows || []).forEach((c) => { byC[c.id] = c; });
  S.users = (users || []).slice().sort((a, b) => a.short_id - b.short_id).map((r) => mergeUser(r, byC[r.id]));
  BE.synced = {};
  S.users.forEach((u) => { const p = splitUser(u); BE.synced[u.uid] = { u: stableStr(p.userPart), c: stableStr(p.coachPart) }; });
  const idOf = {}; S.users.forEach((u) => { idOf[u.uid] = u.id; });
  BE.bcSynced = {};
  S.broadcasts = (brows || []).map((r) => {
    const d = r.data || {}; BE.bcSynced[r.id] = true;
    return { id: r.id, text: d.text || '', image: d.image || null, audience: r.audience, userId: r.target ? (idOf[r.target] || r.target) : null, promo: !!d.promo, date: d.date || String(r.created_at || '').slice(0, 10) };
  });
}
async function beLoad() {
  const sb = BE.sb;
  let q;
  if (BE.role === 'admin') {
    q = await Promise.all([sb.from('user_docs').select('id,short_id,login,data'), sb.from('coach_docs').select('id,coach_id,data'), sb.from('broadcasts').select('id,created_at,audience,target,data').order('created_at'), sb.from('templates').select('id,data,updated_at').order('updated_at')]);
  } else {
    q = await Promise.all([sb.from('user_docs').select('id,short_id,login,data').eq('id', BE.uid), sb.from('coach_docs').select('id,coach_id,data').eq('id', BE.uid), sb.from('broadcasts').select('id,created_at,audience,target,data').order('created_at')]);
  }
  const err = q.find((x) => x.error); if (err) throw err.error;
  beApply(q[0].data, q[1].data, q[2].data, q[3] ? q[3].data : null);
}

/* login screen → Supabase */
async function beLogin(id, pw, errEl) {
  const btn = $('[data-act="login"]'); if (btn) btn.disabled = true;
  beBusy(1);
  try {
    const { data, error } = await BE.sb.auth.signInWithPassword({ email: loginToEmail(id), password: pw });
    if (error) { errEl.textContent = isNetErr(error) ? t('errNet') : t('errLogin'); return; }
    await beStart(data.session);
    go(S.session.admin ? '#/admin' : '#/home');
  } catch (e) {
    console.warn('login', e); errEl.textContent = t('errNet');
  } finally { beBusy(-1); if (btn) btn.disabled = false; }
}
/* registration step 3 → sign-up + user_docs row. u = newUser(...) built by the screen */
async function beRegister(u, pw) {
  const btn = $('[data-act="regFinish"]'); if (btn) btn.disabled = true;
  beBusy(1);
  try {
    const { data, error } = await BE.sb.auth.signUp({ email: loginToEmail(u.phone || u.email), password: pw });
    if (error) {
      const m = String(error.message || '') + ' ' + (error.code || '');
      if (/already|exists|registered/i.test(m)) { UI.regStep = 1; render(); regErr(t('errExists')); }
      else if (/password/i.test(m)) { UI.regStep = 1; render(); regErr(t('errPwShort')); }
      else regErr(isNetErr(error) ? t('errNet') : m.trim());
      return false;
    }
    if (!data.session) { regErr(t('errConfirmOn')); return false; }
    BE.pendingReg = u;
    await beStart(data.session);
    return true;
  } catch (e) {
    console.warn('register', e); regErr(t('errNet')); return false;
  } finally { beBusy(-1); const b = $('[data-act="regFinish"]'); if (b) b.disabled = false; }
}
async function beLogout() {
  try { await beFlush(); } catch (e) { /* keep going */ }
  const sb = BE.sb; beReset();
  try { await sb.auth.signOut(); } catch (e) { /* local session is cleared anyway */ }
}
/* coach: temporary password via the admin-reset-password Edge Function → { password, login } */
async function beResetPw(uid) {
  beBusy(1);
  try {
    const { data, error } = await BE.sb.functions.invoke('admin-reset-password', { body: { uid } });
    if (error || !data || !data.password) throw error || new Error('no password');
    return data;
  } finally { beBusy(-1); }
}
/* student after a reset: set own password and clear the flag */
async function beSetNewPw(pw, errEl) {
  beBusy(1);
  try {
    const { error } = await BE.sb.auth.updateUser({ password: pw, data: { must_change_pw: false } });
    if (error) { errEl.textContent = /password/i.test(error.message || '') ? t('errPwShort') : t('errNet'); return false; }
    BE.mustChange = false; return true;
  } catch (e) { errEl.textContent = t('errNet'); return false; } finally { beBusy(-1); }
}
async function beChangePw(oldPw, newPw, errEl) {
  beBusy(1);
  try {
    const chk = await BE.sb.auth.signInWithPassword({ email: BE.email, password: oldPw });
    if (chk.error) { errEl.textContent = isNetErr(chk.error) ? t('errNet') : t('errPwOld'); return false; }
    const { error } = await BE.sb.auth.updateUser({ password: newPw });
    if (error) { errEl.textContent = /password/i.test(error.message || '') ? t('errPwShort') : t('errNet'); return false; }
    return true;
  } catch (e) { errEl.textContent = t('errNet'); return false; } finally { beBusy(-1); }
}

/* ---------- saving ---------- */
function beSchedule() {
  if (!BE.sb || !BE.role) return;
  clearTimeout(BE.timer);
  BE.timer = setTimeout(() => { BE.timer = null; beFlush(); }, 400);
}
async function beFlush() {
  if (!BE.sb || !BE.role) return true;
  clearTimeout(BE.timer); BE.timer = null;
  if (BE.saving) { BE.again = true; return BE.saving; }
  BE.saving = (async () => {
    let ok = true;
    do { BE.again = false; ok = await beWrite(); } while (BE.again && ok);
    BE.saving = null; BE.failed = !ok;
    return ok;
  })();
  return BE.saving;
}
async function beWrite() {
  const sb = BE.sb, jobs = [];
  const run = (p, done) => jobs.push(Promise.resolve(p).then((r) => { if (r && r.error) throw r.error; if (done) done(); }));
  if (BE.role === 'user') {
    const u = S.users.find((x) => x.uid === BE.uid);
    if (u) {
      const s = stableStr(splitUser(u).userPart), syn = BE.synced[u.uid] || (BE.synced[u.uid] = {});
      if (s !== syn.u) {
        // update (not upsert): an upsert would burn a short_id identity value on every save
        run(sb.from('user_docs').update({ login: u.login || u.phone || u.email, data: JSON.parse(s), updated_at: nowIso() }).eq('id', u.uid).select('id').then((r) => {
          if (!r.error && (!r.data || !r.data.length)) return sb.from('user_docs').insert({ id: u.uid, login: u.login || u.phone || u.email, data: JSON.parse(s) });
          return r;
        }), () => { syn.u = s; });
      }
    }
  } else {
    let userEdits = false;
    S.users.forEach((u) => {
      const p = splitUser(u), syn = BE.synced[u.uid] || (BE.synced[u.uid] = {});
      const c = stableStr(p.coachPart);
      if (c !== syn.c) run(sb.from('coach_docs').upsert({ id: u.uid, coach_id: u.coach_id || COACH_ID, data: JSON.parse(c), updated_at: nowIso() }, { onConflict: 'id' }), () => { syn.c = c; });
      if (syn.u != null && stableStr(p.userPart) !== syn.u) userEdits = true; // admin never writes user_docs
    });
    if (userEdits && !BE.previewWarned) { BE.previewWarned = true; toast(t('previewNoSave')); }
    const have = {};
    S.broadcasts.forEach((b) => {
      if (!isUuid(b.id)) b.id = uuid4();
      have[b.id] = true;
      if (BE.bcSynced[b.id]) return;
      const tu = b.audience === 'user' ? getUser(b.userId) : null;
      run(sb.from('broadcasts').insert({ id: b.id, audience: b.audience, target: tu ? tu.uid : null, data: { text: b.text, image: b.image || null, promo: !!b.promo, date: b.date } }), () => { BE.bcSynced[b.id] = true; });
    });
    Object.keys(BE.bcSynced).forEach((id) => { if (!have[id]) run(sb.from('broadcasts').delete().eq('id', id), () => { delete BE.bcSynced[id]; }); });
    const tHave = {};
    (S.templates || []).forEach((tp) => {
      if (!isUuid(tp.id)) tp.id = uuid4();
      tHave[tp.id] = true;
      const s = stableStr(tplData(tp));
      if (BE.tplSynced[tp.id] !== s) run(sb.from('templates').upsert({ id: tp.id, data: JSON.parse(s), updated_at: nowIso() }, { onConflict: 'id' }), () => { BE.tplSynced[tp.id] = s; });
    });
    Object.keys(BE.tplSynced).forEach((id) => { if (!tHave[id]) run(sb.from('templates').delete().eq('id', id), () => { delete BE.tplSynced[id]; }); });
  }
  if (!jobs.length) return true;
  beBusy(1);
  const res = await Promise.allSettled(jobs);
  beBusy(-1);
  const bad = res.filter((r) => r.status === 'rejected');
  if (bad.length) { console.warn('sync', bad.map((r) => r.reason)); toast(t('errSync'), 'err'); return false; }
  return true;
}

/* ---------- re-fetch (focus, admin lists, chat, bell) ---------- */
async function beRefresh(force) {
  if (!BE.sb || !BE.role || BE.booting) return;
  if (!force && Date.now() - BE.lastRefresh < 2500) return;
  if (BE.refreshing) return BE.refreshing;
  BE.refreshing = (async () => {
    try {
      if (!(await beFlush())) return; // unsynced local edits: keep them, don't overwrite with server copy
      const before = stableStr([S.users, S.broadcasts, S.templates]);
      beBusy(1);
      try { await beLoad(); } finally { beBusy(-1); }
      BE.lastRefresh = Date.now();
      if (S.session && S.session.userId && !getUser(S.session.userId)) S.session = BE.role === 'admin' ? { admin: true } : null;
      if (stableStr([S.users, S.broadcasts, S.templates]) !== before) renderKeep();
    } catch (e) { console.warn('refresh', e); } finally { BE.refreshing = null; }
  })();
  return BE.refreshing;
}
/* re-render without losing what is being typed */
function renderKeep() {
  const vals = {}; let focus = null, sel = null;
  $$('#view input[id], #view textarea[id]').forEach((i) => { if (i.type !== 'file') vals[i.id] = i.value; });
  const a = document.activeElement;
  if (a && a.id && vals[a.id] != null) { focus = a.id; try { sel = [a.selectionStart, a.selectionEnd]; } catch (e) { sel = null; } }
  render();
  for (const k in vals) { const i = document.getElementById(k); if (i && i.value !== vals[k]) i.value = vals[k]; }
  if (focus) { const i = document.getElementById(focus); if (i) { i.focus(); try { if (sel) i.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text input */ } } }
}
function beOnRoute() {
  if (!BACKEND || !BE.role) return;
  const r = parseHash();
  if ((r.name === 'admin' && !r.args.length) || r.name === 'chat' || r.name === 'bell' || (r.name === 'admin' && r.args[0] === 'u')) beRefresh();
}
if (BACKEND) {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') beRefresh(); else beFlush(); });
  window.addEventListener('focus', () => beRefresh());
  window.addEventListener('pagehide', () => { beFlush(); });
  // pick up coach messages / broadcasts without a manual reload (30 s while open, 2 min in background)
  let pollAt = 0;
  setInterval(() => { const iv = document.visibilityState === 'visible' ? 30000 : 120000; if (Date.now() - pollAt >= iv) { pollAt = Date.now(); beRefresh(true); } }, 10000);
}

/* ---------- check-in photos (private bucket `checkins`, path <uid>/<checkinId>-<pose>.jpg) ---------- */
const BLANK_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const URL_TTL = 10 * 60000;
function dataUrlToBlob(d) {
  const [head, b64] = d.split(','); const mime = (head.match(/data:([^;]+)/) || [])[1] || 'image/jpeg';
  const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type: mime });
}
async function beUploadPhotos(ciId, photos) {
  const out = {};
  await Promise.all(Object.keys(photos).map(async (pose) => {
    const v = photos[pose]; if (!v) return;
    if (!/^data:/.test(v)) { out[pose] = v; return; }
    const path = BE.uid + '/' + ciId + '-' + pose + '.jpg';
    const { error } = await BE.sb.storage.from('checkins').upload(path, dataUrlToBlob(v), { contentType: 'image/jpeg', upsert: false });
    if (error) throw error;
    out[pose] = path; BE.urls[path] = { url: v, exp: Date.now() + URL_TTL }; // own photo: show the local copy
  }));
  return out;
}
function signedUrl(path) {
  const c = BE.urls[path];
  if (c && c.exp > Date.now()) return c.url;
  if (!BE.signQueue.includes(path)) BE.signQueue.push(path);
  if (!BE.signTimer) BE.signTimer = setTimeout(beSignBatch, 0);
  return null;
}
async function beSignBatch() {
  BE.signTimer = null;
  const paths = BE.signQueue.splice(0); if (!paths.length || !BE.sb) return;
  try {
    const { data, error } = await BE.sb.storage.from('checkins').createSignedUrls(paths, 15 * 60);
    if (error) throw error;
    (data || []).forEach((x) => { if (x.signedUrl && x.path) BE.urls[x.path] = { url: x.signedUrl, exp: Date.now() + URL_TTL }; });
    $$('img[data-sp]').forEach((img) => { const c = BE.urls[img.dataset.sp]; if (c && img.src !== c.url) img.src = c.url; });
  } catch (e) { console.warn('photo urls', e); }
}
/* <img> for a check-in photo: dataURL (local mode, demo, fresh preview) or a storage path (backend) */
function photoImg(v) {
  if (!BACKEND || /^data:/.test(String(v))) return `<img src="${v}" alt="">`;
  return `<img src="${esc(signedUrl(v) || BLANK_IMG)}" data-sp="${esc(v)}" alt="">`;
}

/* ---------- screens used only in backend mode ---------- */
function scrLoading() {
  return `<div class="view auth"><div class="logo">${logoMark(56)}${langChips()}</div>
    <div class="card solid" style="margin-top:40px">${BE.bootError
      ? `<p style="margin:0 0 14px">${t('errNet')}</p><button class="btn block" data-act="beRetry">${ic('refresh', 'sm')} ${t('retry')}</button>`
      : `<div class="row" style="justify-content:center;gap:12px;padding:8px 0"><span class="spinner"></span><span class="muted">${t('loading')}</span></div>`}</div></div>`;
}
A.forgotPw = () => { const e = $('#li-forgot'); if (e) e.innerHTML = esc(t('forgotPwMsg')) + ` <a href="${WA_LINK}" target="_blank" rel="noopener" data-allow-default="1">${WA_NUMBER}</a>`; };

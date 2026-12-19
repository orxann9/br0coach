/* br0coach prototype — core: storage, i18n, dates, hashing, calculations.
   Local mode: all state in localStorage. Backend mode (js/config.js filled): see js/backend.js. */
'use strict';

/* backend mode when js/config.js has both values */
const BACKEND = typeof SUPABASE_URL === 'string' && !!SUPABASE_URL.trim() && typeof SUPABASE_ANON_KEY === 'string' && !!SUPABASE_ANON_KEY.trim();

/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = (v) => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const rid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const sum = (a) => a.reduce((x, y) => x + (y || 0), 0);
const avg = (a) => (a.length ? sum(a) / a.length : null);

/* ---------- SHA-256 (crypto.subtle when available, pure-JS fallback for file://) ---------- */
const SHA_K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
function sha256js(str) {
  const bytes = new TextEncoder().encode(str);
  const l = bytes.length, total = ((l + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(total); m.set(bytes); m[l] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(total - 4, (l * 8) >>> 0); dv.setUint32(total - 8, Math.floor((l * 8) / 4294967296));
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const W = new Uint32Array(64);
  const r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < total; i += 64) {
    for (let t = 0; t < 16; t++) W[t] = dv.getUint32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const x = W[t - 15], y = W[t - 2];
      W[t] = (W[t - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + W[t - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10))) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[t] + W[t]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}
async function sha256(str) {
  try {
    if (window.isSecureContext && window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) { /* fall through */ }
  return sha256js(str);
}
const ADMIN_HASH = '4d898171189b3b0fa3376f8dea318384ddc5acff405be566942aae751b27d947';
const COACH_ID = 'coach_1';
const WA_NUMBER = '+994 51 932 53 72';
const WA_LINK = 'https://wa.me/994519325372';

/* ---------- storage ---------- */
const STORE_KEY = 'br0coach.v1';
let S = null;
let storageOk = true;
function defaultState() {
  return { v: 1, seq: 10000, users: [], broadcasts: [], requests: [], templates: [], pwRequests: [], session: null,
    prefs: { lang: 'az', theme: 'light', themeV: 3 }, simToday: null, adminLock: { fails: 0, until: 0 }, demoSeeded: false };
}
/* backend mode keeps only per-device prefs here; users/broadcasts come from Supabase */
const BE_STORE_KEY = 'br0coach.be.v1';
function loadState() {
  if (BACKEND) {
    let loc = null;
    try { loc = JSON.parse(localStorage.getItem(BE_STORE_KEY) || 'null'); } catch (e) { storageOk = false; }
    const keep = S && S.users ? { users: S.users, broadcasts: S.broadcasts, templates: S.templates || [], pwRequests: S.pwRequests || [], session: S.session, inbox: S.inbox, auto: S.auto, challenges: S.challenges, chRows: S.chRows, products: S.products } : null;
    S = defaultState();
    if (loc && typeof loc === 'object') { if (loc.prefs) S.prefs = Object.assign(S.prefs, loc.prefs); S.simToday = loc.simToday || null; }
    if (keep) Object.assign(S, keep);
    return;
  }
  try { S = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { S = null; storageOk = false; }
  if (!S || typeof S !== 'object') S = defaultState();
  const d = defaultState();
  for (const k in d) if (S[k] === undefined) S[k] = d[k];
}
function save() {
  if (BACKEND) {
    try { localStorage.setItem(BE_STORE_KEY, JSON.stringify({ prefs: S.prefs, simToday: S.simToday })); storageOk = true; } catch (e) { storageOk = false; }
    beSchedule();
    return;
  }
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); storageOk = true; }
  catch (e) { storageOk = false; if (window.toast) toast(t('errStorage'), 'err'); }
}

/* ---------- i18n ---------- */
const LOCALES = { az: 'az', ru: 'ru', en: 'en' };
function lang() { return LOCALES[S && S.prefs.lang] || 'az'; }
function t(key, vars) {
  const L = lang();
  let s = (I18N[L] && I18N[L][key]);
  if (s == null) s = I18N.en[key];
  if (s == null) { console.warn('i18n missing', key); s = key; }
  if (Array.isArray(s)) s = s.join(', ');
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return s;
}
function tArr(key) { const L = lang(); return (I18N[L] && I18N[L][key]) || I18N.en[key]; }
function plural(n, key) {
  const forms = tArr(key); const L = lang();
  if (!Array.isArray(forms)) return forms;
  if (L === 'ru') {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }
  if (L === 'en') return Math.abs(n) === 1 ? forms[0] : forms[1];
  return forms[0];
}
/* Azerbaijani ordinal suffix: 1-ci, 3-cü, 6-cı, 9-cu ... */
function ordinal(n) {
  const L = lang();
  if (L === 'ru') return n + '-й';
  if (L === 'en') { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  const units = { 1: 'ci', 2: 'ci', 3: 'cü', 4: 'cü', 5: 'ci', 6: 'cı', 7: 'ci', 8: 'ci', 9: 'cu' };
  const tens = { 1: 'cu', 2: 'ci', 3: 'cu', 4: 'cı', 5: 'ci', 6: 'cı', 7: 'ci', 8: 'ci', 9: 'cı' };
  let suf;
  if (n % 10) suf = units[n % 10]; else if (n % 100) suf = tens[(n % 100) / 10]; else suf = 'cü';
  return n + '-' + suf;
}
function fmtNum(n, dec) {
  if (n == null || isNaN(n)) return '—';
  const L = lang();
  const d = dec == null ? 0 : dec;
  let s = Math.abs(n).toFixed(d);
  let [i, f] = s.split('.');
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, L === 'en' ? ',' : ' ');
  return (n < 0 ? '−' : '') + i + (f ? (L === 'en' ? '.' : ',') + f : '');
}
/* up to `dec` decimals, trailing zeros dropped (52.5 → "52,5", 50 → "50") */
function fmtS(n, dec) {
  if (n == null || isNaN(n)) return '—';
  const d = dec == null ? 1 : dec;
  const r = Math.round(n * Math.pow(10, d)) / Math.pow(10, d);
  const dd = Number.isInteger(r) ? 0 : Math.min(d, (String(r).split('.')[1] || '').length);
  return fmtNum(r, dd);
}

/* number for an <input> value: locale decimal mark, no grouping */
function inNum(v) { if (v == null || v === '') return ''; const n = Number(String(v).replace(',', '.')); if (!isFinite(n)) return String(v); const r = String(Math.round(n * 100) / 100); return lang() === 'en' ? r : r.replace('.', ','); }

/* ---------- dates (YYYY-MM-DD strings, UTC math) ---------- */
function isoLocal(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function realToday() { return isoLocal(new Date()); }
function today() { return (S && S.simToday) || realToday(); }
function dParse(s) { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }
function addDays(s, n) { const d = new Date(dParse(s) + n * 86400000); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }
function diffDays(a, b) { return Math.round((dParse(a) - dParse(b)) / 86400000); } // a - b
function weekday(s) { return (new Date(dParse(s)).getUTCDay() + 6) % 7; } // Mon=0
function fmtDate(s, opts) {
  if (!s) return '—';
  const o = opts || {};
  const [y, m, d] = s.split('-').map(Number);
  const L = lang();
  const months = tArr(L === 'ru' ? 'monthsGen' : 'months');
  let out;
  if (o.short) {
    const ms = tArr('monthsShort');
    out = L === 'en' ? ms[m - 1] + ' ' + d : d + ' ' + ms[m - 1];
  } else {
    out = L === 'en' ? months[m - 1] + ' ' + d : d + ' ' + months[m - 1];
  }
  if (o.year) out += L === 'en' ? ', ' + y : ' ' + y;
  if (o.wd) {
    const w = tArr('weekdays')[weekday(s)];
    out = w + ', ' + out;
  }
  return out;
}
function fmtTime(iso) { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function fmtNumDate(s) { if (!s) return '—'; const [y, m, d] = s.split('-'); return lang() === 'en' ? m + '/' + d + '/' + y : d + '.' + m + '.' + y; }

/* ---------- phone / identity ---------- */
function normPhone(s) {
  let d = String(s || '').replace(/\D/g, '');
  if (d.startsWith('994')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length !== 9) return null;
  return '+994' + d;
}
function fmtPhone(p) {
  if (!p) return '';
  const d = p.replace(/\D/g, '').replace(/^994/, '');
  return '+994 ' + d.slice(0, 2) + ' ' + d.slice(2, 5) + ' ' + d.slice(5, 7) + ' ' + d.slice(7, 9);
}
function maskLocal(raw) { // "0501234567" / "501234567" → "50 123 45 67"
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('994')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  d = d.slice(0, 9);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return parts.join(' ');
}
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
function findUserByLogin(id) {
  const s = String(id || '').trim();
  if (!s) return null;
  if (s.includes('@')) return S.users.find((u) => u.email && u.email === s.toLowerCase()) || null;
  const up = s.toUpperCase();
  const byId = S.users.find((u) => u.id === up);
  if (byId) return byId;
  const ph = normPhone(s);
  if (ph) return S.users.find((u) => u.phone === ph) || null;
  return null;
}
async function hashPw(salt, pw) { return sha256(salt + ':' + pw); }

/* ---------- users ---------- */
function blankUser() {
  return {
    id: null, createdAt: today(), phone: null, email: null, method: 'phone', salt: '', pw: '',
    profile: { first: '', last: '', sex: 'f', dob: '', height: 165, weight: 65, activity: 1, goal: 'maintain', pace: 0.5, meas: {} },
    consents: { data: false, photos: false },
    coach_id: null, approved: false, approvedAt: null, payments: [], override: null,
    program: { days: [], schedule: [-1, -1, -1, -1, -1, -1, -1] }, planOv: {}, menu: {}, menuChecks: {},
    food: {}, favs: [], recent: [], customFoods: [], workouts: [], checkins: [], weights: [], notes: [], read: {}, chat: [],
    notif: true
  };
}
function newUser(fields) {
  S.seq += 1;
  return Object.assign(blankUser(), { id: 'BC' + S.seq, salt: rid('s') }, fields || {});
}
function getUser(id) { return S.users.find((u) => u.id === id) || null; }
function me() { return S.session && S.session.userId ? getUser(S.session.userId) : null; }
function fullName(u) { return ((u.profile.first || '') + ' ' + (u.profile.last || '')).trim() || u.id; }
function initials(u) { return (((u.profile.first || '')[0] || '') + ((u.profile.last || '')[0] || '')).toUpperCase() || '·'; }
function contactOf(u) { return u.phone ? fmtPhone(u.phone) : (u.email || ''); }

/* ---------- payments & status ---------- */
/* Approval alone opens a 30-day term from the approval date; once payments are
   recorded, the term is counted from the payments instead. */
function payEndBase(u) {
  const ps = (u.payments || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!ps.length) return u.approved && u.approvedAt ? addDays(u.approvedAt, 30) : null;
  let end = null;
  for (const p of ps) end = end && p.date <= end ? addDays(end, 30) : addDays(p.date, 30);
  return end;
}
/* u.daysAdj (coach): days added to / taken from the term, e.g. −10 for a student added late */
function payEnd(u) {
  const end = payEndBase(u);
  return end && u.daysAdj ? addDays(end, Number(u.daysAdj) || 0) : end;
}
function studentStart(u) {
  const ps = (u.payments || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  return ps.length ? ps[0].date : (u.approved ? u.approvedAt : null);
}
/* local mode: S.requests; backend mode: u.request {at, ts, status} written by the person,
   closed when the coach approves/rejects after it (coach-side reqDoneAt) */
function pendingRequest(u) {
  if (BACKEND) {
    const r = u.request;
    if (!r || r.status !== 'pending' || u.approved) return null;
    if (u.reqDoneAt && (!r.ts || r.ts <= u.reqDoneAt)) return null;
    return { id: u.id, userId: u.id, at: r.at, status: 'pending' };
  }
  return S.requests.find((r) => r.userId === u.id && r.status === 'pending') || null;
}
function pendingRequests() {
  if (BACKEND) return S.users.map(pendingRequest).filter(Boolean);
  return S.requests.filter((r) => r.status === 'pending' && getUser(r.userId));
}
/* free | pending | active | grace | overdue */
function status(u) {
  if (!u.approved) return pendingRequest(u) ? 'pending' : 'free';
  const end = payEnd(u);
  if (!end) return 'pending';
  const d = diffDays(today(), end);
  if (d < 0) return 'active';   // the 30 paid days
  if (d <= 2) return 'grace';   // the end day and 2 more: everything still open
  return 'overdue';             // day 33: premium closes
}
function isStudent(u) { const s = status(u); return s === 'active' || s === 'grace'; }

/* ---------- body metrics ---------- */
function ageOf(dob) {
  if (!dob) return 30;
  const t0 = today();
  let a = Number(t0.slice(0, 4)) - Number(dob.slice(0, 4));
  if (t0.slice(5) < dob.slice(5)) a -= 1;
  return a;
}
function weightsSorted(u) { return (u.weights || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1)).filter((w) => w.date <= today()); }
function currentWeight(u) { const w = weightsSorted(u); return w.length ? w[w.length - 1].kg : u.profile.weight; }
function weightAvg(u, endDate, days) {
  const from = addDays(endDate, -(days - 1));
  const ws = weightsSorted(u).filter((w) => w.date >= from && w.date <= endDate).map((w) => w.kg);
  if (ws.length) return avg(ws);
  const before = weightsSorted(u).filter((w) => w.date <= endDate);
  return before.length ? before[before.length - 1].kg : null;
}
/* private body log (self check-ins): oldest first */
function bodyLogs(u) { return (u.bodyLog || []).filter((x) => x.date <= today()).slice().sort((a, b) => (a.date < b.date ? -1 : 1)); }
/* every tape measurement, in form order (the first six are the original set) */
/* the check-in's 1-5 scales: how the week went (adherence) and how the body feels */
const CI_BIO = ['adhT', 'adhF', 'sleep', 'energy', 'hunger', 'stress', 'pain', 'digest', 'motiv'];
const MEAS_KEYS = ['neck', 'shoulders', 'chest', 'waist', 'hips', 'arm', 'forearm', 'thigh', 'calf'];
function measHistory(u) { // [{date, meas}] oldest first
  const out = [];
  if (u.profile.meas && Object.keys(u.profile.meas).some((k) => u.profile.meas[k])) out.push({ date: u.createdAt, meas: u.profile.meas });
  (u.checkins || []).concat(u.bodyLog || []).filter((c) => c.date <= today()).slice().sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((c) => out.push({ date: c.date, meas: c.meas || {} }));
  return out;
}
function latestMeas(u, upTo) {
  const h = measHistory(u).filter((x) => !upTo || x.date <= upTo);
  const res = {};
  h.forEach((x) => { for (const k in x.meas) if (x.meas[k]) res[k] = x.meas[k]; });
  return res;
}
function firstMeas(u) {
  const h = measHistory(u); const res = {};
  for (let i = h.length - 1; i >= 0; i--) for (const k in h[i].meas) if (h[i].meas[k]) res[k] = h[i].meas[k];
  return res;
}
function navyBF(sex, h, neck, waist, hips) {
  if (!h || !neck || !waist) return null;
  let v;
  if (sex === 'm') { if (waist - neck <= 0) return null; v = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(h)) - 450; }
  else { if (!hips || waist + hips - neck <= 0) return null; v = 495 / (1.29579 - 0.35004 * Math.log10(waist + hips - neck) + 0.221 * Math.log10(h)) - 450; }
  return isFinite(v) ? clamp(v, 3, 60) : null;
}
/* Relative Fat Mass (Woolcott & Bergman 2018): height & waist only, validated against DXA */
function rfmBF(sex, h, waist) {
  if (!h || !waist) return null;
  const v = (sex === 'm' ? 64 : 76) - 20 * (h / waist);
  return isFinite(v) ? clamp(v, 3, 60) : null;
}
/* Deurenberg 1991: from BMI, age and sex — rough, used only when no tape measurements exist */
function deurenbergBF(sex, bmi, age) {
  if (!bmi) return null;
  const v = 1.2 * bmi + 0.23 * (age || 30) - 10.8 * (sex === 'm' ? 1 : 0) - 5.4;
  return isFinite(v) ? clamp(v, 3, 60) : null;
}
/* measurements a body-fat estimate needs: height + neck + waist (+ hips for women) — the US Navy tape method */
function bfNeeds(u, meas) {
  const need = ['neck', 'waist'].concat(u.profile.sex === 'm' ? [] : ['hips']);
  return need.filter((k) => !(meas && meas[k]));
}
/* body fat only from tape measurements (no guess from BMI): US Navy, cross-checked with RFM (height/waist) */
function bestBF(u, weight, meas) {
  const p = u.profile, h = p.height;
  const missing = bfNeeds(u, meas);
  if (!h || missing.length) return { bf: null, method: null, err: null, missing };
  const navy = navyBF(p.sex, h, meas.neck, meas.waist, meas.hips), rfm = rfmBF(p.sex, h, meas.waist);
  if (navy == null) return { bf: null, method: null, err: null, missing: [] };
  if (rfm != null) return { bf: (navy + rfm) / 2, method: 'navyRfm', err: 3, navy, rfm, missing: [] };
  return { bf: navy, method: 'navy', err: 3.5, navy, missing: [] };
}
const BMI_CATS = [[16, 'bmiSevere'], [18.5, 'bmiUnder'], [25, 'bmiNormal'], [30, 'bmiOver'], [35, 'bmiOb1'], [40, 'bmiOb2'], [Infinity, 'bmiOb3']];
function bmiCat(bmi) { if (bmi == null) return null; for (const [lim, k] of BMI_CATS) if (bmi < lim) return k; return null; }
/* ACE body-fat categories */
function bfCat(sex, bf) {
  if (bf == null) return null;
  const L = sex === 'm' ? [6, 14, 18, 25] : [14, 21, 25, 32];
  return bf < L[0] ? 'bfEssential' : bf < L[1] ? 'bfAthlete' : bf < L[2] ? 'bfFit' : bf < L[3] ? 'bfAverage' : 'bfHigh';
}
function whtrCat(v) { return v == null ? null : v < 0.4 ? 'whtrLow' : v < 0.5 ? 'whtrOk' : v < 0.6 ? 'whtrRisk' : 'whtrHigh'; }
function bodySnapshot(u, weight, meas) {
  const h = u.profile.height, hm = h ? h / 100 : null;
  const bmi = weight && hm ? weight / (hm * hm) : null;
  const est = bestBF(u, weight, meas), bf = est.bf;
  const ffm = bf != null && weight ? weight * (1 - bf / 100) : null;
  const ffmi = ffm && hm ? ffm / (hm * hm) : null;
  return {
    weight, waist: meas.waist || null, hips: meas.hips || null, bmi, bmiCat: bmiCat(bmi), bmiPrime: bmi ? bmi / 25 : null,
    healthyMin: hm ? 18.5 * hm * hm : null, healthyMax: hm ? 24.9 * hm * hm : null,
    bf, bfMethod: est.method, bfErr: est.err, bfMissing: est.missing || [], bfCat: bfCat(u.profile.sex, bf), fatKg: bf != null && weight ? weight * bf / 100 : null,
    ffm, ffmi, ffmiNorm: ffmi && hm ? ffmi + 6.1 * (1.8 - hm) : null,
    whtr: meas.waist && h ? meas.waist / h : null, whtrCat: whtrCat(meas.waist && h ? meas.waist / h : null),
    whr: meas.waist && meas.hips ? meas.waist / meas.hips : null
  };
}

/* ---------- calories ---------- */
const ACTIVITY = [1.2, 1.375, 1.55, 1.725, 1.9];
function tgDefaults(p) {
  const fem = p.sex !== 'm', fast = fem && p.goal === 'lose' && (p.pace || 0.5) >= 0.75;
  return { pkg: fem ? 1.6 : 1.8, fpct: fast ? 30 : 27 };
}
function targets(u) {
  const p = u.profile;
  const w = currentWeight(u);
  const age = ageOf(p.dob);
  const bmr = 10 * w + 6.25 * p.height - 5 * age + (p.sex === 'm' ? 5 : -161);
  const tdee0 = bmr * ACTIVITY[p.activity == null ? 1 : p.activity], tdee = tdee0 + actAdj(u); // actAdj: accepted correction for real activity (js/cardio.js)
  let kcal = tdee;
  if (p.goal === 'lose') kcal = Math.max(tdee - (p.pace || 0.5) * 7700 / 7, p.sex === 'm' ? 1500 : 1200);
  else if (p.goal === 'gain') kcal = tdee + Math.max(250, (p.pace || 0.25) * 1100); // ≈ pace × 7700 kcal / 7 days
  kcal = Math.round(kcal / 10) * 10;
  /* standard: protein men 1.8 / women 1.6 g/kg; fat 27 % of calories. Women on a fast cut (0.75–1 kg/week): fat 30 %,
     the extra fat calories come half off protein, half off carbs, so fat doesn't sink too low. The person's own numbers (profile.tgOwn:
     kcal, protein g/kg, fat %) replace any of these; the coach's custom target still wins for students. */
  const d = tgDefaults(p), own = p.tgOwn || {};
  if (own.kcal) kcal = own.kcal;
  const fat = Math.round(kcal * (own.fpct != null ? own.fpct : d.fpct) / 100 / 9);
  let protG = (own.pkg != null ? own.pkg : d.pkg) * w;
  if (own.pkg == null && own.fpct == null && d.fpct > 27) protG -= kcal * (d.fpct - 27) / 100 / 4 / 2; // half off protein; carbs (the rest) give the other half
  const prot = Math.round(protG);
  const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
  const base = { kcal, p: prot, f: fat, c: carb, bmr: Math.round(bmr), tdee: Math.round(tdee), tdee0: Math.round(tdee0), coach: false, own: !!(own.kcal || own.pkg != null || own.fpct != null), def: d };
  if (u.approved && u.override && isStudent(u)) {
    const o = u.override;
    return Object.assign({}, base, { kcal: o.kcal ?? base.kcal, p: o.p ?? base.p, f: o.f ?? base.f, c: o.c ?? base.c, coach: true, formula: base });
  }
  return base;
}

/* ---------- food ---------- */
const MEALS = ['b', 'l', 'd', 's'];
const MICROS = ['vA', 'vC', 'vD', 'b12', 'ca', 'fe', 'k', 'mg'];
function microNeeds(u) {
  const m = u.profile.sex === 'm';
  return { vA: m ? 900 : 700, vC: m ? 90 : 75, vD: 15, b12: 2.4, ca: 1000, fe: m ? 8 : 18, k: m ? 3400 : 2600, mg: m ? 420 : 320 };
}
const FOOD_CATS = ['fastfood', 'grain', 'meat', 'fish', 'dairy', 'protein', 'veg', 'legume', 'fruit', 'nuts', 'fat', 'sweet', 'drink', 'packaged', 'dish'];
const FOOD_BY_ID = {};
function food(id) { if (!FOOD_BY_ID.__ready) { (window.FOODS || []).forEach((f) => { FOOD_BY_ID[f.id] = f; }); FOOD_BY_ID.__ready = true; } return FOOD_BY_ID[id] || (String(id).startsWith('cf_') ? customFood(id) : String(id).startsWith('pr_') ? prodFood(id) : null); }
/* user-made foods (u.customFoods, per 100 g like the base list); the coach finds them through the student */
function customFood(id) {
  const m = me(), lists = [m ? m.customFoods : null].concat((S && S.users || []).map((u) => u.customFoods));
  for (const l of lists) { const x = (l || []).find((y) => y.id === id); if (x) return x; }
  return null;
}
function nutr(fid, g) {
  const f = food(fid); if (!f) return { kcal: 0, p: 0, f: 0, c: 0, fib: 0, m: {} };
  const k = g / 100; const m = {};
  MICROS.forEach((x) => { m[x] = (f.m[x] || 0) * k; });
  return { kcal: f.kcal * k, p: f.p * k, f: f.f * k, c: f.c * k, fib: f.fib * k, m };
}
function addN(a, b) { const m = {}; MICROS.forEach((x) => { m[x] = (a.m[x] || 0) + (b.m[x] || 0); }); return { kcal: a.kcal + b.kcal, p: a.p + b.p, f: a.f + b.f, c: a.c + b.c, fib: a.fib + b.fib, m }; }
const ZERO_N = () => ({ kcal: 0, p: 0, f: 0, c: 0, fib: 0, m: {} });
function menuFor(u, date) { const m = u.menu && u.menu[weekday(date)]; return m || null; }
function eatenItems(u, date) { // [{meal, fid, g, src:'log'|'menu', key}]
  const out = [];
  const log = (u.food && u.food[date]) || {};
  MEALS.forEach((meal) => (log[meal] || []).forEach((it) => out.push({ meal, fid: it.fid, g: it.g, src: 'log', key: it.id })));
  if (isStudent(u)) {
    const menu = menuFor(u, date); const ch = (u.menuChecks && u.menuChecks[date]) || {};
    const mo = (u.mealOut && u.mealOut[date]) || {}; // what happened with a planned meal: swap | other | skip
    if (menu) MEALS.forEach((meal) => {
      const o = mo[meal];
      if (o && o.k === 'swap') { (o.items || []).forEach((it, i) => out.push({ meal, fid: it.fid, g: it.g, src: 'swap', key: meal + ':s' + i })); return; }
      if (o && (o.k === 'skip' || o.k === 'other')) return;
      (menu[meal] || []).forEach((it, i) => { const c = ch[meal + ':' + i]; if (c) out.push({ meal, fid: it.fid, g: typeof c === 'number' ? c : it.g, src: 'menu', key: meal + ':' + i }); }); // a number in menuChecks = grams actually eaten
    });
  }
  return out;
}
function dayTotals(u, date, meal) {
  return eatenItems(u, date).filter((x) => !meal || x.meal === meal).reduce((acc, x) => addN(acc, nutr(x.fid, x.g)), ZERO_N());
}
/* ---------- eating advice ----------
   Students with a coach menu: food logged outside the menu (pizza instead of rice…) pushes the day over the target →
   suggest trimming the remaining menu meals, latest first, but keep their protein ("with the coach's approval").
   Everyone: once the day's calories are used up, upcoming meals get a "protein only" reminder with protein-rich foods
   this person actually eats. */
const PROTEIN_DEFAULTS = ['egg_white', 'kesmik_0', 'chicken_breast', 'greek_0', 'tuna_can', 'turkey_breast', 'po_whey'];
const proteinDense = (f) => f && !f.hidden && f.kcal > 0 && (f.p * 4) / f.kcal >= 0.5;
function proteinPicks(u, n) {
  const count = {};
  Object.keys(u.food || {}).forEach((d) => MEALS.forEach((m) => ((u.food[d] || {})[m] || []).forEach((it) => { if (proteinDense(food(it.fid))) count[it.fid] = (count[it.fid] || 0) + 1; })));
  const mine = Object.keys(count).sort((a, b) => count[b] - count[a]);
  return mine.concat(PROTEIN_DEFAULTS.filter((x) => !mine.includes(x))).filter((id) => food(id)).slice(0, n || 4);
}
function mealN(items) { return (items || []).reduce((acc, it) => addN(acc, nutr(it.fid, it.g)), ZERO_N()); }
/* per meal not eaten yet (in time order):
   - calories already over the target → 'protein' (eat only protein until 1.2 g/kg) or 'stop' (protein goal met: eat nothing more);
   - the coach's menu meal would push the day over → 'trim' (keep its protein, cut carbs/fat — with the coach's approval);
   - no menu and little left (< 200 kcal) → 'near' (pick protein foods). */
function eatingAdvice(u, date) {
  const tg = targets(u), tot = dayTotals(u, date), student = isStudent(u);
  const menu = student ? menuFor(u, date) : null;
  const checks = (u.menuChecks && u.menuChecks[date]) || {};
  const log = (u.food && u.food[date]) || {};
  const pGoal = Math.round(1.2 * (currentWeight(u) || 70)), pLeft = Math.max(0, Math.round(pGoal - tot.p));
  const remaining = Math.round(tg.kcal - tot.kcal);
  const eatenMeal = (m) => (log[m] || []).length > 0 || (menu && (menu[m] || []).some((it, i) => checks[m + ':' + i]));
  const hasMenu = !!(menu && MEALS.some((m) => (menu[m] || []).length));
  const res = { tg, tot, remaining, pGoal, pLeft, limit: remaining <= 0, hasMenu, offKcal: 0, upcoming: MEALS.filter((m) => !eatenMeal(m)), perMeal: {} };
  if (hasMenu) res.offKcal = Math.round(mealN(MEALS.flatMap((m) => log[m] || [])).kcal);
  const overNote = () => (pLeft > 0 ? { type: 'protein', pLeft, pGoal } : { type: 'stop', pGoal });
  let budget = remaining;
  res.upcoming.forEach((m) => {
    const items = (menu && menu[m]) || [];
    if (budget <= 0) { res.perMeal[m] = overNote(); return; }
    if (items.length) {
      const n = mealN(items);
      if (n.kcal > budget + 30) {
        const to = Math.max(Math.round(n.p * 4 + 40), Math.round(budget));
        res.perMeal[m] = { type: 'trim', from: Math.round(n.kcal), to, p: Math.round(n.p),
          keep: items.filter((it) => proteinDense(food(it.fid))).map((it) => it.fid),
          trim: items.filter((it) => !proteinDense(food(it.fid))).map((it) => it.fid) };
        budget = 0;
      } else budget -= n.kcal;
    } else if (!hasMenu && budget < 200) res.perMeal[m] = { type: 'near', left: budget, pLeft };
  });
  return res;
}
/* recovery answer (mother's name): same normalisation as the pw-help Edge Function — case, ə/e, ş/s… and spaces ignored */
function normAnswer(s) { return normSearch(s).replace(/[^a-zа-яё0-9]+/g, ''); }
function normSearch(s) {
  return String(s || '').toLowerCase().replace(/ə/g, 'e').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ё/g, 'е').normalize('NFD').replace(/[̀-ͯ]/g, '');
}
function foodName(f) { return f.n[lang()] || f.n.az; }
function searchFoods(q) {
  const n = normSearch(q).trim();
  const m = me();
  const list = ((m && m.customFoods) || []).concat(window.FOODS || [], prodSearch(m)).filter((f) => !f.hidden);
  if (!n) return list.slice();
  const words = n.split(/\s+/).filter(Boolean);
  return list.map((f) => {
    const hay = [f.n.az, f.n.ru, f.n.en].concat(f.syn || []).map(normSearch);
    let score = 0;
    hay.forEach((h, i) => { if (h.startsWith(n)) score = Math.max(score, i < 3 ? 3 : 2); else if (h.includes(n)) score = Math.max(score, 1); });
    // every word somewhere in the name / aliases, in any order ("ehrmann pudinq", "pinar protein")
    if (!score && words.length > 1) { const all = hay.join(' '); if (words.every((w) => all.includes(w))) score = 0.5; }
    return { f, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.f);
}

/* ---------- exercises & progression ---------- */
const EX_BY_ID = {};
function ex(id) { if (!EX_BY_ID.__ready) { (window.EXERCISES || []).forEach((e) => { EX_BY_ID[e.id] = e; }); EX_BY_ID.__ready = true; } return EX_BY_ID[id] || null; }
/* exercise names stay in their original English form in every language (coach + students) */
function exName(e) { return e ? (e.n.en || e.n.az) : '—'; }
const EQ_ORDER = ['barbell', 'ezbar', 'dumbbell', 'kettlebell', 'machine', 'cable', 'body', 'other', 'none'];
function searchEx(q, cat) {
  const n = normSearch(q).trim();
  return (window.EXERCISES || []).filter((e) => (!cat || cat === 'all' || e.cat === cat) && (!n || [e.n.az, e.n.ru, e.n.en].concat(e.syn || []).map(normSearch).some((h) => h.includes(n))));
}
/* v (optional): only entries done with the same focus and grip */
function exHistory(u, exId, beforeDate, v) {
  const vk = v ? varKey(v) : null;
  return (u.workouts || []).filter((w) => w.exId === exId && (vk == null || varKey(w) === vk) && (!beforeDate || w.date < beforeDate) && w.date <= today()).sort((a, b) => (a.date < b.date ? -1 : 1));
}
const roundStep = (w, step) => (step ? Math.round(w / step) * step : Math.round(w * 2) / 2);
/* Double progression. cfg: {sets, repMin, repMax, region, step}. Returns {kg, reps, reason, last} */
/* Double progression inside the coach's range (repMin–repMax), set by set:
   - weaker sets catch up (+1 rep) while the best set keeps its reps (10,8 → 10,9 — never 9,9);
     when every set is equal, all get +1 (capped at repMax);
   - once every set reaches repMax → weight up (lower body +5 %, upper +2.5 %, at least one step) and back to repMin
     (e.g. 6–10: at 10 reps → heavier × 6; 10–12: at 12 → heavier × 10; 8–12 isolation, 8–10 compounds);
   - a set below repMin: hold the weight (twice in a row → −10 %); 14+ days off → −5 %.
   Returns { kg, reps, plan: [{kg, reps}] per set, reason, last, bodyweight, repMin, repMax }. */
function catchUpReps(reps, cap) {
  const top = Math.max.apply(null, reps);
  if (reps.every((r) => r === top)) return reps.map((r) => Math.min(cap, r + 1));
  return reps.map((r) => (r < top ? Math.min(top, r + 1) : r));
}
function recommend(u, exId, cfg, onDate, v) {
  const e = ex(exId) || {};
  const step = cfg.step != null ? Number(cfg.step) : (e.step || 2.5);
  const repMin = Number(cfg.repMin || 8), repMax = Math.max(repMin, Number(cfg.repMax || 12));
  const hist = exHistory(u, exId, onDate || today(), v || lastVar(u, exId, onDate || today())).filter((w) => (w.sets || []).length);
  const time = e.cat === 'time', bodyweight = e.cat === 'bodyweight' || time || !step;
  const base = { last: null, bodyweight, time, repMin, repMax };
  const n = Math.max(1, Number(cfg.sets) || 3);
  const fill = (kg, reps) => Array.from({ length: n }, () => ({ kg, reps }));
  const out = (plan, reason, last) => {
    const kg = bodyweight ? null : Math.max.apply(null, plan.map((p) => Number(p.kg) || 0)) || null;
    return Object.assign({}, base, { kg, reps: Math.min.apply(null, plan.map((p) => p.reps)), plan, reason, last });
  };
  if (!hist.length) return out(fill(bodyweight ? null : (cfg.startKg || null), repMin), 'first', null);
  const last = hist[hist.length - 1];
  const sets = last.sets.filter((s) => s.reps != null && s.reps !== '' && Number(s.reps) > 0);
  if (!sets.length) return out(fill(bodyweight ? null : (cfg.startKg || null), repMin), 'first', last);
  // last session per set, padded/trimmed to the prescribed number of sets
  const lastPlan = Array.from({ length: n }, (x, i) => { const s = sets[Math.min(i, sets.length - 1)]; return { kg: Number(s.kg) || 0, reps: Number(s.reps) }; });
  const reps = sets.map((s) => Number(s.reps));
  const w = Math.max.apply(null, sets.map((s) => Number(s.kg) || 0));
  const gap = diffDays(onDate || today(), last.date);
  const enoughSets = sets.length >= n;
  if (bodyweight) {
    if (gap > 14) return out(lastPlan.map((p) => ({ kg: null, reps: Math.max(1, p.reps - 1) })), 'gap', last);
    const allTop = reps.every((r) => r >= repMax);
    const next = e.cat === 'time' ? lastPlan.map((p) => (p.reps >= repMax ? p.reps : Math.min(repMax, p.reps + 5))) : allTop ? lastPlan.map((p) => p.reps + 1) : catchUpReps(lastPlan.map((p) => p.reps), repMax);
    return out(next.map((r) => ({ kg: null, reps: r })), allTop ? 'bwTop' : 'bwPlus', last);
  }
  if (gap > 14) return out(fill(ASSIST.has(exId) ? w + step : Math.max(step || 0.5, roundStep(w * 0.95, step)), repMin), 'gap', last);
  if (enoughSets && reps.every((r) => r >= repMax)) {
    const up = (cfg.region || e.region) === 'lower' ? 0.05 : 0.025;
    let nw = roundStep(w * (1 + up), step);
    if (nw <= w) nw = w + step;
    if (ASSIST.has(exId)) nw = Math.max(0, w - step); // assisted machine: progress = less help
    return out(fill(nw, repMin), 'up', last);
  }
  if (reps.some((r) => r < repMin)) {
    const prev = hist[hist.length - 2];
    const prevMiss = prev && prev.sets.some((s) => Number(s.reps) < repMin) && Math.max.apply(null, prev.sets.map((s) => Number(s.kg) || 0)) === w;
    if (prevMiss) return out(fill(ASSIST.has(exId) ? w + step : Math.max(step, roundStep(w * 0.9, step)), repMin), 'down', last);
    // same weight; sets that fell short aim for repMin, the others keep catching up
    const next = catchUpReps(lastPlan.map((p) => p.reps), repMax).map((r) => Math.max(repMin, r));
    return out(lastPlan.map((p, i) => ({ kg: p.kg, reps: next[i] })), 'hold', last);
  }
  const next = catchUpReps(lastPlan.map((p) => p.reps), repMax);
  return out(lastPlan.map((p, i) => ({ kg: p.kg, reps: next[i] })), 'plusRep', last);
}
/* big multi-joint lifts (default range 8–10) vs small/isolation moves (8–12) */
const COMPOUND = new Set(['squat', 'front_squat', 'bench', 'incline_bench', 'decline_bench', 'cg_bench', 'deadlift', 'sumo_dl', 'rdl', 'good_morning', 'row', 'tbar_row', 'ohp', 'hip_thrust', 'bb_glute_bridge', 'bb_lunge', 'bb_walking_lunge', 'power_clean', 'bulgarian', 'db_bench', 'incline_db', 'decline_db', 'db_ohp', 'arnold', 'db_row', 'db_rdl', 'goblet', 'db_lunge', 'step_up', 'leg_press', 'hack_squat', 'smith_squat', 'smith_bench', 'smith_incline', 'smith_ohp', 'smith_rdl', 'chest_press', 'incline_chest_press', 'shoulder_press_m', 'iso_row', 'lying_tbar', 'lat_pulldown', 'cable_row', 'pullup', 'chinup', 'dips', 'kb_front_squat', 'farmers', 'sled_push']);
function defaultRange(exId) { return COMPOUND.has(exId) ? [8, 10] : [8, 12]; }
const epley = (w, r) => w * (1 + r / 30);
function e1rmSeries(u, exId) {
  return exHistory(u, exId).map((w) => {
    const valid = (w.sets || []).filter((s) => Number(s.reps) > 0 && Number(s.reps) <= 10 && Number(s.kg) > 0);
    const best = valid.length ? Math.max.apply(null, valid.map((s) => epley(Number(s.kg), Number(s.reps)))) : null;
    const vol = sum((w.sets || []).map((s) => (Number(s.kg) || 0) * (Number(s.reps) || 0)));
    return { date: w.date, e1rm: best, vol };
  });
}

/* ---------- program / schedule ----------
   program.schedule: weekday → day index (coach). u.planOv: { 'YYYY-MM-DD': dayIdx | -1 } — the student's
   own changes for a specific date (moved a workout, picked another plan, made it a rest day). */
/* the program a user trains by: the coach's for students, otherwise the one they built themselves (u.myProgram) */
const EMPTY_PROG = { days: [], schedule: [-1, -1, -1, -1, -1, -1, -1] };
/* Students may add their own drafts next to the coach's days. They are appended after the coach's days
   (index = coach days + i) and fill only weekdays the coach left free. u.myProgram.base remembers how many
   coach days there were when own sessions were logged; if the coach adds or removes a day, own logs and
   date overrides are shifted so they keep pointing at the same own day. */
const PROG_CACHE = new WeakMap();
/* exercises a student added to the coach's days live in the student's own doc (u.dayAdds = { dayIdx: { n, items } }),
   swaps of the coach's exercises in u.daySwaps = { dayIdx: { itemIdx: exId } }
   because the coach program is the coach's; they are appended to those days and marked own */
const ADD_CACHE = new WeakMap();
function coachProgPlus(u) {
  const cp = u.program || EMPTY_PROG, add = u.dayAdds || {}, sw = u.daySwaps || {};
  if (!Object.keys(add).some((k) => add[k] && (add[k].items || []).length) && !Object.keys(sw).length) return cp;
  const key = JSON.stringify(add) + JSON.stringify(sw), c = ADD_CACHE.get(u);
  if (c && c.key === key && c.src === cp.days) return c.val;
  const val = Object.assign({}, cp, { days: cp.days.map((d, i) => { const a = add[i], s = sw[i]; if ((!a || !(a.items || []).length) && !s) return d;
    const base = s ? d.items.map((it, j) => (s[j] && ex(s[j]) ? Object.assign({}, it, swapItem(it, ex(s[j])), { swapFrom: it.exId }) : it)) : d.items;
    return Object.assign({}, d, { items: base.concat(((a && a.items) || []).map((x, k) => Object.assign({}, x, { own: true, addK: k }))) }); }) });
  ADD_CACHE.set(u, { key, src: cp.days, val });
  return val;
}
function prog(u) {
  if (!isStudent(u)) return u.myProgram || EMPTY_PROG;
  const cp = coachProgPlus(u), own = u.myProgram;
  if (!own || !(own.days || []).length) return cp;
  const cl = cp.days.length; syncOwnBase(u, cl);
  const os = own.schedule || EMPTY_PROG.schedule, cs = cp.schedule || EMPTY_PROG.schedule;
  const key = cl + '|' + own.days.length + '|' + cs.join() + '|' + os.join(), c = PROG_CACHE.get(u);
  if (c && c.key === key && c.cp === cp.days && c.od === own.days) return c.val;
  own.days.forEach((d) => { d.own = true; });
  const val = { days: cp.days.concat(own.days), ownBase: cl,
    schedule: [0, 1, 2, 3, 4, 5, 6].map((wd) => (cs[wd] != null && cs[wd] >= 0 && cp.days[cs[wd]] ? cs[wd] : os[wd] != null && os[wd] >= 0 && own.days[os[wd]] ? cl + os[wd] : -1)) };
  PROG_CACHE.set(u, { key, cp: cp.days, od: own.days, val });
  return val;
}
function syncOwnBase(u, cl) {
  const own = u.myProgram;
  if (own.base == null) { own.base = cl; return; }
  if (own.base === cl) return;
  const b = own.base, dl = cl - b;
  (u.workouts || []).forEach((w) => { if (w.dayIdx != null && w.dayIdx >= b) w.dayIdx += dl; });
  if (u.planOv) Object.keys(u.planOv).forEach((d) => { if (u.planOv[d] >= b) u.planOv[d] += dl; });
  if (u.dateSwaps) Object.keys(u.dateSwaps).forEach((d) => { const o = {}; Object.keys(u.dateSwaps[d]).forEach((k) => { o[Number(k) >= b ? Number(k) + dl : k] = u.dateSwaps[d][k]; }); u.dateSwaps[d] = o; });
  own.base = cl;
}
/* weekdays the coach already uses (students): own drafts can't take them */
function coachDays(u) { const cp = isStudent(u) && u.program; return [0, 1, 2, 3, 4, 5, 6].map((wd) => (cp && cp.schedule && cp.schedule[wd] >= 0 && cp.days[cp.schedule[wd]] ? cp.days[cp.schedule[wd]] : null)); }
function ownProg(u) { if (!u.myProgram) u.myProgram = { days: [], schedule: [-1, -1, -1, -1, -1, -1, -1] }; return u.myProgram; }
function dayTitle(d, i) { return (d && String(d.name || '').trim()) || t('dayN', { n: ordinal(i + 1) }); }
function schedIdx(u, date) {
  const p = prog(u), s = p && p.schedule; const i = s ? s[weekday(date)] : -1;
  return i == null ? -1 : i;
}
/* the week's plan with missed sessions moved on: each weekday's session joins a queue; a past day that was
   trained takes what was trained, a missed past day keeps its session in the queue, and today / later days
   take the next one in line, so 1-3-5 with day 3 missed becomes 1-4-5, and with 4 missed too 1-5-6.
   Old per-date choices (u.planOv) still win. A new week starts from its own schedule. */
const SHIFT_CACHE = new WeakMap();
function shiftWeek(u, mon) {
  const td = today(), p = prog(u), s = (p && p.schedule) || [-1, -1, -1, -1, -1, -1, -1], ws = u.workouts || [];
  const key = mon + '|' + td + '|' + ws.length + '|' + s.join() + '|' + p.days.length + '|' + JSON.stringify(u.planOv || {});
  const c = SHIFT_CACHE.get(u); if (c && c.key === key && c.p === p) return c.val;
  const out = [], base = [], q = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i), si = s[i] != null && s[i] >= 0 && p.days[s[i]] ? s[i] : -1, ov = u.planOv && u.planOv[d];
    base.push(si);
    if (si >= 0) q.push(si);
    if (ov !== undefined && ov !== null) { const k = q.indexOf(ov); if (k >= 0 && d <= td) q.splice(k, 1); out.push(ov); continue; }
    const done = d <= td ? ws.filter((w) => w.date === d && w.dayIdx != null && p.days[w.dayIdx]).map((w) => w.dayIdx) : [];
    if (done.length) { const k = q.indexOf(done[0]); if (k >= 0) q.splice(k, 1); out.push(done[0]); continue; }
    // trained by hand (no plan session logged): only this day's own session shows; missed ones wait for the next day
    if (d <= td && ws.some((w) => w.date === d && !isCardio(w))) { if (d === td && si >= 0) { const k = q.lastIndexOf(si); if (k >= 0) q.splice(k, 1); } out.push(si); continue; }
    if (d < td) { out.push(q.length ? q[0] : -1); continue; } // missed: shown here, moves on to the next day
    out.push(q.length ? q.shift() : -1);
  }
  const val = { idx: out, base };
  SHIFT_CACHE.set(u, { key, p, val });
  return val;
}
function planIdx(u, date) {
  const p = prog(u); if (!p || !p.days.length) return -1;
  const i = shiftWeek(u, addDays(date, -weekday(date))).idx[weekday(date)];
  return i >= 0 && p.days[i] ? i : -1;
}
/* the session on this date came from an earlier, missed day */
function planShifted(u, date) { if (u.planOv && u.planOv[date] !== undefined) return false; const w = shiftWeek(u, addDays(date, -weekday(date))), k = weekday(date); return w.idx[k] >= 0 && w.idx[k] !== w.base[k]; }
function todaysPlan(u, date) {
  const d = date || today();
  const idx = planIdx(u, d);
  if (idx < 0) return null;
  return { idx, day: dayAt(u, idx, d), changed: !!(u.planOv && u.planOv[d] !== undefined), shifted: planShifted(u, d) };
}
/* set the plan for one date; dropping the override when it equals the coach's schedule */
function setPlanOv(u, date, idx) {
  u.planOv = u.planOv || {};
  if (idx === schedIdx(u, date)) delete u.planOv[date]; else u.planOv[date] = idx;
}
function dayLogs(u, date, dayIdx) { return (u.workouts || []).filter((w) => w.date === date && (dayIdx === undefined || w.dayIdx === dayIdx)); }
function logFor(u, date, dayIdx, exId) { return (u.workouts || []).find((w) => w.date === date && w.exId === exId && (dayIdx == null ? w.dayIdx == null : w.dayIdx === dayIdx)) || null; }
function logVolume(w) { return sum((w.sets || []).map((s) => (Number(s.kg) || 0) * (Number(s.reps) || 0) + dropVol(s))); }

/* ---------- check-in cycle ---------- */
function nextCheckin(u) {
  const cs = (u.checkins || []).filter((c) => c.date <= today()).map((c) => c.date).sort();
  const base = cs.length ? cs[cs.length - 1] : (studentStart(u) || today());
  return addDays(base, 7);
}

/* ---------- bell feed ---------- */
/* broadcast b.days: how many days it stays visible to users (0 = no limit). Several can be active at once. */
function bcDaysLeft(b, td) { const d = Number(b.days) || 0; return d ? d - diffDays(td || today(), b.date) : Infinity; }
function bcActive(b, td) { const d = td || today(); return b.date <= d && bcDaysLeft(b, d) > 0; }
function feed(u) {
  const items = [];
  const st = status(u); const student = isStudent(u); const td = today();
  S.broadcasts.forEach((b) => {
    const ok = b.audience === 'all' || (b.audience === 'students' && student) || (b.audience === 'free' && !student) || (b.audience === 'user' && b.userId === u.id);
    if (ok && bcActive(b, td)) items.push({ id: 'b_' + b.id, kind: b.promo ? 'promo' : 'broadcast', text: b.text, date: b.date, route: '#/home', img: b.image });
  });
  (u.notes || []).forEach((n) => {
    if (n.date > td) return;
    const vars = Object.assign({}, n.vars || {}); if (vars.date) vars.date = fmtDate(vars.date);
    items.push(Object.assign({}, n, { text: n.tkey ? t(n.tkey, vars) : n.text }));
  });
  const end = u.approved ? payEnd(u) : null;
  if (end) {
    [7, 3].forEach((k) => {
      const trig = addDays(end, -k);
      if (td >= trig && diffDays(td, end) <= 30) items.push({ id: 'pay_' + end + '_' + k, kind: 'payment', text: k === 3 ? payMsg(u, 'pay') : t('nfPayDays', { n: k, date: fmtDate(end) }), date: trig, route: '#/profile' });
    });
    if (td >= end && diffDays(td, end) <= 30) items.push({ id: 'pay_' + end + '_end', kind: 'payment', text: payMsg(u, 'payEnd'), date: end, route: '#/profile' });
    if (st === 'overdue') items.push({ id: 'pay_' + end + '_off', kind: 'payment', text: payMsg(u, 'payOff'), date: addDays(end, 3), route: '#/profile' });
  }
  if (BACKEND && BE.role === 'user') items.push(...inboxItems());
  items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  items.forEach((i) => { i.unread = !(u.read && u.read[i.id]); });
  return items;
}
function unreadCount(u) { return feed(u).filter((i) => i.unread).length; }
function pushNote(u, note, text) {
  u.notes = u.notes || [];
  const n = Object.assign({ id: rid('n'), date: today() }, note);
  if (BACKEND) n.by = BE.role === 'admin' ? 'c' : 'u'; // decides which document the note is stored in
  u.notes.push(n);
  if (typeof pushNoteOut === 'function') pushNoteOut(u, n, text);
}

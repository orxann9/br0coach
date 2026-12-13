/* brocoach — rest timer between sets.
   Starts by itself when a set is ticked (or by hand on the log screen): 3 min after big-muscle lifts, 2 min after
   small-muscle / low-fatigue ones; a rest set by the coach wins. Runs on an end timestamp, so it stays right after
   the app was in the background. Shown as a pill at the top of every screen.
   Android: a silent notification that counts down in the notification shade (+30 s / Done buttons), then an alert.
   iPhone: Apple lets only App Store apps (Live Activities) draw in the Dynamic Island, and pauses web apps in the
   background, so there the pill in the app is the timer. */
'use strict';

const REST = { end: 0, dur: 0, exId: null, route: '', h: null, shown: -1, doneAt: 0 };
const REST_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* compound lifts on big muscles → 3 min; isolation / small muscles → 2 min */
const REST_BIG_MUS = ['chest_up', 'chest', 'chest_low', 'lats', 'traps_mid', 'quads', 'glutes', 'hamstrings', 'lower_back'];
const REST_SMALL = ['db_fly', 'crossover', 'face_pull', 'incline_fly', 'rear_fly', 'pec_deck', 'rev_pec', 'cable_rear_fly', 'low_crossover', 'prone_y_raise', 'band_pull_apart',
  'cable_kickback', 'machine_kickback', 'glute_bridge', 'db_pullover', 'back_ext', 'pull_through', 'incline_pushup', 'box_jump'];
const REST_BIG = ['ohp', 'db_ohp', 'smith_ohp', 'shoulder_press_m', 'arnold', 'handstand_pushup', 'bb_glute_bridge', 'smith_hip_thrust', 'db_hip_thrust', 'farmers'];
function restBig(exId) {
  if (REST_BIG.includes(exId)) return true;
  if (REST_SMALL.includes(exId)) return false;
  const a = (window.MUSCLE_ACT || {})[exId], e = ex(exId) || {};
  if (!a || !Object.keys(a).length) return e.eq === 'barbell' || (e.region === 'lower' && e.cat === 'strength');
  return REST_BIG_MUS.some((k) => (a[k] || 0) >= 60) && Object.keys(a).filter((k) => a[k] >= 40).length >= 3;
}
function restSecs(exId, coachRest) { return Number(coachRest) > 0 ? Number(coachRest) : (restBig(exId) ? 180 : 120); }
const restLeft = () => Math.max(0, Math.ceil((REST.end - Date.now()) / 1000));
const restClock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const restEndTime = () => { const d = new Date(REST.end); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };

function restStart(exId, secs) {
  REST.exId = exId; REST.dur = secs; REST.end = Date.now() + secs * 1000; REST.route = location.hash; REST.shown = -1; REST.doneAt = 0;
  restAsk(); restLoop(); restTick();
}
function restAdd(s) { if (!REST.end) return; REST.end = Math.max(Date.now() + 1000, REST.end + s * 1000); REST.dur += s; restTick(); }
function restStop() { REST.end = 0; REST.doneAt = 0; clearInterval(REST.h); REST.h = null; restClose(); restPaint(); }
function restLoop() { clearInterval(REST.h); REST.h = setInterval(restTick, 500); }
function restTick() {
  if (!REST.end) return restPaint();
  const left = restLeft();
  if (left <= 0 && !REST.doneAt) {
    REST.doneAt = Date.now();
    try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch (e) { /* no vibration */ }
    restNotify(0, true); toast(t('restOver'));
  }
  if (REST.doneAt && Date.now() - REST.doneAt > 4000) { REST.end = 0; REST.doneAt = 0; clearInterval(REST.h); REST.h = null; }
  else if (left > 0 && left !== REST.shown) { REST.shown = left; restNotify(left, false); }
  restPaint();
}
/* the pill on top of every screen */
function restPaint() {
  let el = document.getElementById('rest-bar');
  if (!REST.end) { if (el) el.classList.remove('on'); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'rest-bar'; el.className = 'rest-bar';
    el.innerHTML = '<button class="rb-main" data-act="restOpen"><i class="rb-ring"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="rb-arc" cx="18" cy="18" r="15"/></svg></i><span class="rb-txt"><b class="num"></b><small></small></span></button>'
      + '<button class="rb-btn" data-act="restPlus"></button><button class="rb-btn rb-x" data-act="restEnd" aria-label="×">×</button>';
    document.body.appendChild(el);
  }
  const left = restLeft(), done = !!REST.doneAt;
  el.classList.add('on'); el.classList.toggle('done', done);
  el.querySelector('.rb-txt b').textContent = done ? t('rt_done') : restClock(left);
  el.querySelector('.rb-txt small').textContent = done ? t('rt_doneB') : t('rt_title') + ' · ' + t('rt_ends', { t: restEndTime() });
  el.querySelector('[data-act="restPlus"]').textContent = t('rt_add');
  el.querySelector('[data-act="restPlus"]').style.display = done ? 'none' : '';
  el.querySelector('.rb-arc').style.strokeDashoffset = String((94.25 * (1 - (REST.dur ? left / REST.dur : 0))).toFixed(1));
}
A.restGo = () => { const L = UI.log; if (L) restStart(L.exId, restSecs(L.exId, L.tRest)); };
A.restPlus = () => restAdd(30);
A.restEnd = () => restStop();
A.restOpen = () => { if (REST.route && REST.route !== location.hash) go(REST.route); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && REST.end) restTick(); });

/* ---------- system notification (Android / desktop Chrome; not iPhone, see above) ---------- */
function restAsk() {
  if (REST_IOS || !('Notification' in window) || Notification.permission !== 'default' || S.prefs.rtAsked) return;
  S.prefs.rtAsked = true; save();
  try { Notification.requestPermission().catch(() => {}); } catch (e) { /* old API */ }
}
function restReg() { return 'serviceWorker' in navigator && navigator.serviceWorker.getRegistration ? navigator.serviceWorker.getRegistration().catch(() => null) : Promise.resolve(null); }
function restNotify(left, done) {
  if (REST_IOS || !('Notification' in window) || Notification.permission !== 'granted') return;
  restReg().then((r) => {
    if (!r) return;
    const e = ex(REST.exId), o = { tag: 'rest', icon: 'assets/app-icon-192.png', badge: 'assets/app-icon-192.png', data: { route: REST.route }, timestamp: REST.end };
    if (done) Object.assign(o, { body: t('rt_doneB'), renotify: true, vibrate: [250, 120, 250] });
    else Object.assign(o, { body: (e ? exName(e) + ' · ' : '') + t('rt_ends', { t: restEndTime() }), silent: true, actions: [{ action: 'rest-add', title: t('rt_add') }, { action: 'rest-stop', title: t('rt_skip') }] });
    return r.showNotification(done ? t('rt_done') : t('rt_title') + ' · ' + t('rt_left', { t: restClock(left) }), o);
  }).catch(() => {});
}
function restClose() { restReg().then((r) => r && r.getNotifications && r.getNotifications({ tag: 'rest' }).then((ns) => ns.forEach((n) => n.close()))).catch(() => {}); }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (ev) => {
  const a = ev.data && ev.data.rest; if (a === 'rest-add') restAdd(30); else if (a === 'rest-stop') restStop();
});

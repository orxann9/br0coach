/* br0coach — router & boot */
'use strict';

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  return { name: parts[0] || 'home', args: parts.slice(1) };
}
function go(h) {
  if (SHEET_H.skipPop) { SHEET_H.after = () => go(h); return; } // a closing sheet is still stepping back in history: navigate after it
  if (location.hash === h) render(); else location.hash = h;
}
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  // 2026-12-11: the app is light (white) for everyone; the dark palette stays in the CSS but is not offered
  S.prefs.theme = 'light'; S.prefs.themeV = 4;
  const dark = false;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.lang = lang();
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0c1a13' : '#ffffff';
}
const NAV = [['home', 'home', 'nav_home'], ['workout', 'dumbbell', 'nav_workout'], ['atlas', 'body', 'nav_atlas'], ['food', 'apple', 'nav_food'], ['checkin', 'clip', 'nav_checkin'], ['profile', 'user', 'nav_profile']];
const TAB_OF = { home: 'home', bell: 'home', workout: 'workout', session: 'workout', log: 'workout', flog: 'workout', atlas: 'atlas', food: 'food', checkin: 'checkin', profile: 'profile', chat: 'checkin', body: 'profile', challenge: 'home' };
function renderNav(active) {
  const nav = $('#nav');
  nav.classList.remove('hidden');
  const u = me(), unread = u && u.notif !== false ? unreadCount(u) : 0;
  nav.innerHTML = NAV.map((n) => `<button class="${active === n[0] ? 'on' : ''}" data-act="go" data-to="#/${n[0]}" aria-label="${esc(t(n[2]))}">${ic(n[1])}<span>${esc(t(n[2]))}</span>${n[0] === 'home' && unread ? '<i class="nav-dot"></i>' : ''}${n[0] === 'checkin' && u && !isStudent(u) ? '<i class="nav-lock">' + ic('lock', 'sm') + '</i>' : ''}</button>`).join('');
}

/* ---------- notifications: in-app toast, system notification, home-screen icon badge ----------
   New unread items (coach chat, broadcasts, approvals…) are detected after every render/refresh. */
const NT = { seen: null, uid: null };
function updateBadge(n) {
  try {
    if (!('setAppBadge' in navigator)) return;
    if (n > 0) navigator.setAppBadge(n).catch(() => {}); else navigator.clearAppBadge().catch(() => {});
  } catch (e) { /* not supported */ }
}
function sysNotify(item) {
  try {
    if (PUSH.on || !('Notification' in window) || Notification.permission !== 'granted') return; // the server's push already shows it
    const opts = { body: item.text || '', icon: 'assets/app-icon-192.png', badge: 'assets/app-icon-192.png', tag: item.id, data: { route: item.route || '#/bell' } };
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
      navigator.serviceWorker.getRegistration().then((r) => { if (r) r.showNotification('brocoach', opts); else new Notification('brocoach', opts); }).catch(() => {});
    } else new Notification('brocoach', opts);
  } catch (e) { /* notifications unavailable */ }
}
function checkNotes() {
  const u = me();
  if (!u || (S.session && S.session.viaAdmin)) { updateBadge(0); NT.seen = null; return; }
  const items = u.notif === false ? [] : feed(u).filter((i) => i.unread);
  updateBadge(items.length);
  const ids = new Set(items.map((i) => i.id));
  if (NT.seen && NT.uid === u.id) {
    const fresh = items.filter((i) => !NT.seen.has(i.id));
    if (fresh.length) {
      if (document.visibilityState === 'visible') toast(t('newNote') + ': ' + (fresh[0].text || '').slice(0, 80));
      else sysNotify(fresh[0]);
    }
  }
  NT.seen = ids; NT.uid = u.id;
}
async function askNotifyPermission() {
  try {
    if (!('Notification' in window)) { toast(t('notifUnsupported'), 'err'); return false; }
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') { toast(t('notifDenied'), 'err'); return false; }
    return (await Notification.requestPermission()) === 'granted';
  } catch (e) { return false; }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- auto-update: home-screen apps stay in memory for days, so check for a newer deploy
   (asset version stamped into index.html) when the app comes back to the front and every 5 minutes ---------- */
const APP_VER = (() => { const s = document.querySelector('script[src*="js/core.js"]'); const m = s && s.src.match(/[?&]v=([\w-]+)/); return m ? m[1] : null; })();
let verChecking = false;
async function checkVersion() {
  if (!APP_VER || APP_VER === '__V__' || verChecking || !/^https?:$/.test(location.protocol)) return;
  verChecking = true;
  try {
    const html = await (await fetch('index.html?check=' + Date.now(), { cache: 'no-store' })).text();
    const m = html.match(/js\/core\.js\?v=([\w-]+)/);
    if (m && m[1] !== APP_VER && m[1] !== '__V__') {
      if (BACKEND) { try { await beFlush(); } catch (e) { /* keep going */ } }
      location.reload();
    }
  } catch (e) { /* offline: try later */ } finally { verChecking = false; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVersion(); });
setInterval(checkVersion, 5 * 60000);
setTimeout(checkVersion, 3000);

/* ---------- add to home screen: Android/desktop Chrome → native install prompt; iPhone → Share → Add to Home Screen ---------- */
const INSTALL = { evt: null, KEY: 'br0coach.installHide' };
const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); INSTALL.evt = e; if (S && !isStandalone()) render(); });
window.addEventListener('appinstalled', () => { INSTALL.evt = null; toast(t('installDone')); render(); });
function installHidden() { try { return Number(localStorage.getItem(INSTALL.KEY) || 0) > Date.now(); } catch (e) { return false; } }
/* card: opts.always — show even if dismissed (profile row) */
function installCard(opts) {
  const o = opts || {};
  if (isStandalone() || (!o.always && installHidden())) return '';
  if (!INSTALL.evt && !isIOS() && !o.always) return '';
  const body = INSTALL.evt
    ? `<p class="small muted" style="margin:4px 0 10px">${t('installSub')}</p><button class="btn sm" data-act="installApp">${ic('plus', 'sm')} ${t('installBtn')}</button>`
    : isIOS()
      ? `<ol class="install-steps small"><li>${t('iosStep1')}</li><li>${t('iosStep2')}</li><li>${t('iosStep3')}</li></ol>`
      : `<ol class="install-steps small"><li>${t('andStep1')}</li><li>${t('andStep2')}</li></ol>`;
  return `<div class="card install-card"><div class="row" style="gap:12px;align-items:flex-start"><div class="ic-sq">${logoMark(22)}</div><div class="grow"><b>${t('installTitle')}</b>${body}</div>${o.always ? '' : `<button class="icon-btn sm" data-act="installHide" aria-label="${esc(t('close'))}">${ic('x', 'sm')}</button>`}</div></div>`;
}
A.installApp = async () => { const e = INSTALL.evt; if (!e) return; INSTALL.evt = null; try { e.prompt(); await e.userChoice; } catch (err) { /* dismissed */ } render(); };
A.installHide = () => { try { localStorage.setItem(INSTALL.KEY, String(Date.now() + 14 * 864e5)); } catch (e) { /* storage blocked */ } render(); };
let lastRoute = null;
function render() {
  applyTheme();
  const r = parseHash(), view = $('#view'), app = $('#app'), nav = $('#nav');
  document.title = 'brocoach';
  if (BACKEND && (BE.booting || BE.bootError)) {
    app.classList.remove('wide'); nav.classList.add('hidden'); nav.innerHTML = '';
    view.innerHTML = scrLoading();
  } else if (!S.session) {
    app.classList.remove('wide'); nav.classList.add('hidden'); nav.innerHTML = '';
    view.innerHTML = scrAuth();
  } else if (S.session.admin) {
    if (r.name !== 'admin') { location.replace('#/admin'); return; }
    app.classList.add('wide'); nav.classList.add('hidden'); nav.innerHTML = '';
    view.innerHTML = renderAdmin(r.args); hydrateVideos();
    if (AD.tab === 'atlas' && r.args[0] !== 'u') mountAtlas();
    const c = $('#chat'); if (c) c.scrollTop = c.scrollHeight;
  } else {
    const u = me();
    if (!u) { S.session = null; save(); render(); return; }
    if (r.name === 'admin' || !TAB_OF[r.name]) { location.replace('#/home'); return; }
    app.classList.remove('wide');
    if (!S.session.viaAdmin && (BACKEND ? BE.mustChange : u.mustChangePw)) { // coach reset the password: set a new one first
      nav.classList.add('hidden'); nav.innerHTML = ''; view.innerHTML = scrForcePw(u); return;
    }
    let html;
    switch (r.name) {
      case 'bell': html = scrBell(u); break;
      case 'chat': html = scrChat(u); break;
      case 'workout': html = r.args[0] === 'day' ? scrDay(u) : r.args[0] === 'edit' ? scrMyProg(u) : scrWorkout(u); break;
      case 'session': html = scrSession(u); break;
      case 'challenge': html = scrChallenge(u, r.args[0]); break;
      case 'log': html = scrLog(u, Number(r.args[0]), Number(r.args[1]), r.args[2]); break;
      case 'flog': html = scrFreeLog(u, r.args[0], r.args[1]); break;
      case 'atlas': html = scrAtlas(u); break;
      case 'food': html = scrFood(u); break;
      case 'checkin': html = scrCheckin(u); break;
      case 'body': html = scrBody(u); break;
      case 'profile': html = scrProfile(u); break;
      default: html = scrHome(u);
    }
    view.innerHTML = html;
    renderNav(TAB_OF[r.name]);
    if (r.name === 'home') bindCarousel();
    if (r.name === 'atlas') mountAtlas();
    const pc = $('.chip.on[data-act="progEx"]'); if (pc && pc.parentNode) pc.parentNode.scrollLeft = pc.offsetLeft - 16;
    if (r.name === 'chat') { const c = $('#chat'); if (c) window.scrollTo(0, document.body.scrollHeight); }
    checkNotes(); hydrateVideos();
  }
  const key = location.hash + '|' + (S.session ? (S.session.admin ? 'a' : S.session.userId) : '-');
  if (key !== lastRoute) {
    if (r.name !== 'chat') window.scrollTo(0, NAVY.restore || 0);
    NAVY.restore = null;
    const v = view.firstElementChild; if (v) v.classList.add('enter');
    lastRoute = key;
  }
}
/* going back returns to where the page was scrolled (a small stack of visited routes) */
const NAVY = { stack: [{ h: location.hash, y: 0 }], restore: null };
window.addEventListener('hashchange', () => {
  const st = NAVY.stack, to = location.hash;
  st[st.length - 1].y = window.scrollY;
  if (st.length > 1 && st[st.length - 2].h === to) { st.pop(); NAVY.restore = st[st.length - 1].y; } else { st.push({ h: to, y: 0 }); if (st.length > 30) st.shift(); }
  closeSheet(true); render(); beOnRoute();
});
if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (S.prefs.theme === 'system') render(); });
if (!BACKEND) window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) { loadState(); render(); } });

loadState();
if (BACKEND) beBoot(); // shows the loading state, restores the Supabase session, then routes
else {
  if (!location.hash) location.replace(S.session ? (S.session.admin ? '#/admin' : '#/home') : '#/');
  render();
}
if (!storageOk) toast(t('errStorage'), 'err');

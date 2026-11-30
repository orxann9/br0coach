/* br0coach — router & boot */
'use strict';

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  return { name: parts[0] || 'home', args: parts.slice(1) };
}
function go(h) { if (location.hash === h) render(); else location.hash = h; }
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  const p = S.prefs.theme;
  const dark = p === 'dark' || (p === 'system' && mq && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.lang = lang();
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0f1d19' : '#cfd9d4';
}
const NAV = [['home', 'home', 'nav_home'], ['workout', 'dumbbell', 'nav_workout'], ['food', 'apple', 'nav_food'], ['checkin', 'clip', 'nav_checkin'], ['profile', 'user', 'nav_profile']];
const TAB_OF = { home: 'home', bell: 'home', workout: 'workout', log: 'workout', flog: 'workout', food: 'food', checkin: 'checkin', profile: 'profile', chat: 'profile' };
function renderNav(active) {
  const nav = $('#nav');
  nav.classList.remove('hidden');
  const u = me(), unread = u && u.notif !== false ? unreadCount(u) : 0;
  nav.innerHTML = NAV.map((n) => `<button class="${active === n[0] ? 'on' : ''}" data-act="go" data-to="#/${n[0]}" aria-label="${esc(t(n[2]))}">${ic(n[1])}<span>${esc(t(n[2]))}</span>${n[0] === 'home' && unread ? '<i class="nav-dot"></i>' : ''}</button>`).join('');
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
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const opts = { body: item.text || '', icon: 'assets/app-icon-192.png', badge: 'assets/app-icon-192.png', tag: item.id, data: { route: item.route || '#/bell' } };
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
      navigator.serviceWorker.getRegistration().then((r) => { if (r) r.showNotification('br0coach', opts); else new Notification('br0coach', opts); }).catch(() => {});
    } else new Notification('br0coach', opts);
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
let lastRoute = null;
function render() {
  applyTheme();
  const r = parseHash(), view = $('#view'), app = $('#app'), nav = $('#nav');
  document.title = 'br0coach';
  if (BACKEND && (BE.booting || BE.bootError)) {
    app.classList.remove('wide'); nav.classList.add('hidden'); nav.innerHTML = '';
    view.innerHTML = scrLoading();
  } else if (!S.session) {
    app.classList.remove('wide'); nav.classList.add('hidden'); nav.innerHTML = '';
    view.innerHTML = scrAuth();
  } else if (S.session.admin) {
    if (r.name !== 'admin') { location.replace('#/admin'); return; }
    app.classList.add('wide'); nav.classList.add('hidden'); nav.innerHTML = '';
    view.innerHTML = renderAdmin(r.args);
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
      case 'workout': html = r.args[0] === 'day' ? scrDay(u) : scrWorkout(u); break;
      case 'log': html = scrLog(u, Number(r.args[0]), Number(r.args[1]), r.args[2]); break;
      case 'flog': html = scrFreeLog(u, r.args[0]); break;
      case 'food': html = scrFood(u); break;
      case 'checkin': html = scrCheckin(u); break;
      case 'profile': html = scrProfile(u); break;
      default: html = scrHome(u);
    }
    view.innerHTML = html;
    renderNav(TAB_OF[r.name]);
    if (r.name === 'home') bindCarousel();
    const pc = $('.chip.on[data-act="progEx"]'); if (pc && pc.parentNode) pc.parentNode.scrollLeft = pc.offsetLeft - 16;
    if (r.name === 'chat') { const c = $('#chat'); if (c) window.scrollTo(0, document.body.scrollHeight); }
    checkNotes();
  }
  const key = location.hash + '|' + (S.session ? (S.session.admin ? 'a' : S.session.userId) : '-');
  if (key !== lastRoute) {
    if (r.name !== 'chat') window.scrollTo(0, 0);
    const v = view.firstElementChild; if (v) v.classList.add('enter');
    lastRoute = key;
  }
}
window.addEventListener('hashchange', () => { closeSheet(true); render(); beOnRoute(); });
if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (S.prefs.theme === 'system') render(); });
if (!BACKEND) window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) { loadState(); render(); } });

loadState();
if (BACKEND) beBoot(); // shows the loading state, restores the Supabase session, then routes
else {
  if (!location.hash) location.replace(S.session ? (S.session.admin ? '#/admin' : '#/home') : '#/');
  render();
}
if (!storageOk) toast(t('errStorage'), 'err');

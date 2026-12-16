/* br0coach service worker — no offline caching (avoids stale versions); only notifications.
   showNotification() from the page, tap → open/focus the app at the note's route.
   'push' is ready for a future Web Push sender (payload: { title, body, route }). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

function openApp(route) {
  const url = new URL('./index.html' + (route || '#/bell'), self.registration.scope).href;
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) { if ('navigate' in c) c.navigate(url); return c.focus(); }
    }
    return self.clients.openWindow(url);
  });
}
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  if (e.action === 'rest-add' || e.action === 'rest-stop') { // rest timer buttons: tell the open app
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => cs.forEach((c) => c.postMessage({ rest: e.action }))));
    return;
  }
  e.waitUntil(openApp(e.notification.data && e.notification.data.route));
});
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'brocoach', { body: d.body || '', icon: 'assets/app-icon-192.png', badge: 'assets/app-icon-192.png', data: { route: d.route || '#/bell' }, tag: d.tag || undefined, renotify: !!d.tag }),
    self.navigator && self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null
  ]));
});

// Clinic website service worker: phone notifications and the installed app.
// Keep this file small; it updates itself when the website changes.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function targetUrl(link) {
  if (!link) return '/account';
  if (/^https?:\/\//.test(link)) return link;
  return link.startsWith('/') ? link : `/account/${link}`;
}

self.addEventListener('push', (event) => {
  let msg = {};
  try { msg = event.data ? event.data.json() : {}; } catch { msg = { title: 'New update', body: event.data && event.data.text() }; }
  const url = targetUrl(msg.link);
  event.waitUntil((async () => {
    // If the website is open and in front, it shows the update itself (and beeps).
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const front = windows.find((w) => w.visibilityState === 'visible' && w.focused);
    if (front) { front.postMessage({ type: 'vetflow-push', notification: { ...msg, link: url } }); return; }
    await self.registration.showNotification(msg.title || 'New update', {
      body: msg.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: msg.id || undefined,
      renotify: Boolean(msg.id),
      vibrate: [200, 100, 200],
      data: { url },
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/account', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of windows) {
      if (new URL(w.url).origin === self.location.origin) {
        await w.focus();
        if ('navigate' in w) { try { await w.navigate(url); } catch { /* cross-origin or not controlled */ } }
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});

// Offline support for the budget calendar.
// Network first for this app's own files: a fresh copy when online (and the cache is updated),
// the cached copy when offline. Requests to other origins (GitHub's API, Google Fonts) are never touched.
const CACHE = 'budget-v1';
const FILES = [
  './', './index.html', './budget-adapter.js',
  './vendor/app-sync/merge.js', './vendor/app-sync/github-store.js', './vendor/app-sync/engine.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('budget-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(req, copy)));
        }
        return res;
      })
      .catch(async () => (await caches.match(req))
        ?? (req.mode === 'navigate' ? await caches.match('./index.html') : undefined)
        ?? Response.error()),
  );
});

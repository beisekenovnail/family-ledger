// Offline support: the app shell is cached; Supabase API calls always go to the network.
const VERSION = 'fl-v28';
const SHELL = [
  './', './index.html', './styles.css', './config.js', './app.js', './store.js', './i18n.js',
  './categories.js', './rates.js', './util.js', './ai.js', './settings.js', './export.js', './xlsx-import.js',
  './recurring.js', './lock.js', './extras.js', './caticons.js', './docread.js', './translate.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('supabase.co') || url.hostname.includes('er-api.com')) return;
  // Network first, so updates arrive right away; cache when offline.
  // The app's own files skip the browser's 10-minute cache (they are checked with the server, which is
  // quick), so a new version shows up at the next opening or pull-to-refresh, without restarting.
  const own = url.origin === self.location.origin;
  const req = !own ? e.request : e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});

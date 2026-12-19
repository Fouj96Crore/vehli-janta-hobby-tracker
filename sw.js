/* Offline-first service worker: precache the app shell, serve from cache, refresh in the background. */
const CACHE = 'hhm-v20';
const SHELL = ['./', './index.html', './styles.css', './app.js', './icons.js', './gurbani.js', './banis.js', './manifest.webmanifest',
  './sync.css', './sync-config.js', './sync.js', './vendor/supabase.js',
  './fonts/fraunces.woff2', './fonts/nunito-sans.woff2', './fonts/caveat.woff2', './img/icon-192.png', './img/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; }).catch(() => hit || caches.match('./index.html'));
    return hit || net;
  }));
});

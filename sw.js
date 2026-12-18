/* CRM GES : garde l'application sur le téléphone pour qu'elle s'ouvre sans réseau. Les données passent toujours par le serveur. */
const CACHE = 'ges-crm-v4';
const BASE = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/favicon.svg', '/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // la page : d'abord le réseau (version à jour), sinon la copie gardée
    e.respondWith(fetch(r).then(rep => { const c = rep.clone(); caches.open(CACHE).then(x => x.put('/index.html', c)); return rep; }).catch(() => caches.match('/index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(rep => { if (rep.ok) { const c = rep.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return rep; })));
});

// Shataf Tycoon offline support: network first (so updates arrive at once), cache as fallback.
const CACHE = 'shataf-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  e.respondWith(fetch(req).then(res => {
    if(res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(async () => {
    const hit = await caches.match(req, {ignoreSearch: true});
    if(hit) return hit;
    if(req.mode === 'navigate') return (await caches.match('./')) || (await caches.match('./index.html')) || Response.error();
    return Response.error();
  }));
});

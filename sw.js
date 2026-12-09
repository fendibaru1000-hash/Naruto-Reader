const CACHE_NAME = 'naruto-novel-reader-kyubi-5.5.1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  const isHtml = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html');
  if (isHtml) {
    // Network-First for HTML so GitHub updates load cleanly without losing localStorage/IndexedDB!
    e.respondWith(fetch(e.request).then(r => {
      if (r && r.status === 200 && r.type === 'basic') {
        const cl = r.clone();
        caches.open(CACHE_NAME).then(ca => ca.put(e.request, cl));
      }
      return r;
    }).catch(() => caches.match(e.request).then(c => c || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => {
    if (r && r.status === 200 && r.type === 'basic') {
      const cl = r.clone();
      caches.open(CACHE_NAME).then(ca => ca.put(e.request, cl));
    }
    return r;
  }).catch(() => caches.match('./index.html'))));
});

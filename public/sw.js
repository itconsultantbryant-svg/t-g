// Minimal PWA shell cache (sandbox). Payment pages are never cached with data.
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/api/')) return; // always network for money data
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

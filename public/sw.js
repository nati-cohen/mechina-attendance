self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  return self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // PWA basic fetch handler
  e.respondWith(
    fetch(e.request).catch(() => new Response('מצב לא מקוון. אנא התחבר לאינטרנט.'))
  );
});

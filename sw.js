const CACHE_NAME = 'distok-v14-shell';
const CORE_ASSETS = [
  './',
  './index.html',
  './css/style.css?v=13',
  './css/print.css?v=4',
  './js/presets/cafe.js?v=4',
  './js/storage.js?v=4',
  './js/renderer-canvas.js?v=4',
  './js/renderer-pdf.js?v=4',
  './js/app.js?v=12',
  './assets/blog/whatsapp-vouchers.svg',
  './assets/blog/event-tokens-24.svg',
  './assets/blog/numbered-tracking.svg',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.pathname.startsWith('/_vercel/')) return;

  // Network-first with cache fallback so code updates apply immediately while working offline
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

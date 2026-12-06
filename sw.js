const CACHE_VERSION = 'mlijoan-v2.4.1';
const CORE_ASSETS = [
  './js/commerce.js?v=2.4.1', './js/storefront.js?v=2.4.1', './js/admin-content.js?v=2.4.1', './css/commerce.css?v=2.4.1',
  './', './index.html', './landing.html', './auth.html', './dashboard.html', './admin.html', './offline.html',
  './manifest.json?v=2.4.1', './css/main.css?v=2.4.1', './css/landing.css?v=2.4.1', './css/admin.css?v=2.4.1',
  './js/data.js?v=2.4.1', './js/app.js?v=2.4.1', './js/admin.js?v=2.4.1', './js/pwa.js?v=2.4.1',
  './js/icons.js?v=2.4.1', './js/customer.js?v=2.4.1', './js/auth-session.js?v=2.4.1', './css/unified.css?v=2.4.1',
  './js/admin-store.js?v=2.4.1',
  './js/admin-domain.js?v=2.4.1', './js/admin-fixes.js?v=2.4.1',
  './js/catalog.js?v=2.4.1', './js/product-editor.js?v=2.4.1', './js/pos-catalog.js?v=2.4.1', './js/transfer-review.js?v=2.4.1', './css/inventory.css?v=2.4.1',
  './images/logo.png', './images/icon-192.png', './images/icon-512.png', './images/icon-maskable-512.png',
  './images/sembako.png', './images/fresh_produce.png', './images/promo_banner.png', './images/hero_banner.png', './images/banner_sembako.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('mlijoan-') && key !== CACHE_VERSION).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => {
          const page = new URL(event.request.url);
          page.search = '';
          page.hash = '';
          return (await caches.match(event.request)) || (await caches.match(page.href)) || (await caches.match('./index.html')) || caches.match('./offline.html');
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      const fromNetwork = fetch(event.request).then(response => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
      return fromNetwork.catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
    })
  );
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data?.text() }; }
  const options = {
    body: data.body || 'Ada kabar baru dari warung Mlijoan.',
    icon: './images/icon-192.png', badge: './images/icon-192.png', vibrate: [160, 80, 160],
    data: { url: data.url || './index.html' },
    actions: [{ action: 'view', title: 'Lihat sekarang' }, { action: 'dismiss', title: 'Nanti' }]
  };
  event.waitUntil(self.registration.showNotification(data.title || 'Mlijoan', options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action !== 'dismiss') event.waitUntil(self.clients.openWindow(event.notification.data.url));
});

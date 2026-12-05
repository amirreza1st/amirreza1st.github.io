const CACHE = 'blu-prompt-v1';
const ASSETS = [
  './',
  './index.html',
  './prompts.html',
  './course.html',
  './about.html',
  './contact.html',
  './admin.html',
  './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  
  const url = new URL(e.request.url);
  const isHTML = e.request.headers.get('accept')?.includes('text/html');

  if (isHTML) {
    // برای صفحات HTML، اول سراغ اینترنت برو، اگه نبود از کش بیار
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
  } else {
    // برای بقیه فایل‌ها (عکس، CSS، JS)، اول از کش بیار
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) return cached;
        return fetch(e.request).then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
          return res;
        }).catch(() => cached);
      })
    );
  }
});

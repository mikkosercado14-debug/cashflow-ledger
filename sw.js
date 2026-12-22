const CACHE = 'cashflow-shell-v3-40';

const root = new URL('./', self.location.href);
const shell = new URL('index.html', root).href;

const assets = [
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);

    await cache.addAll(
      assets.map(asset => new Request(
        new URL(asset, root),
        { cache: 'reload' }
      ))
    );

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith('cashflow-shell-') &&
          key !== CACHE
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== root.origin ||
    !url.pathname.startsWith(root.pathname)
  ) return;

  const isShell =
    url.pathname === root.pathname ||
    url.pathname === new URL(shell).pathname;

  if (request.mode === 'navigate' && isShell) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);

      try {
        const response = await fetch(request, {
          cache: 'no-store',
          signal: AbortSignal.timeout(8000)
        });

        if (!response.ok)
          throw new Error('Network unavailable');

        try {
          await cache.put(shell, response.clone());
        } catch (error) {
          console.warn('Cache update failed', error);
        }

        return response;

      } catch (error) {
        return await cache.match(shell)
          || Response.error();
      }
    })());

    return;
  }

  if (assets.slice(1).some(asset =>
    url.href === new URL(asset, root).href
  )) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return await cache.match(request)
        || fetch(request);
    })());
  }
});

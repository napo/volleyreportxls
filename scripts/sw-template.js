// SPDX-FileCopyrightText: 2026 Maurizio Napolitano <maurizio.napolitano@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later

// Service worker of the web version (made by scripts/sw-plugin.ts, which fills in the two
// placeholders below). Makes the app work offline after the first visit.
// - The files of one build are cached together under a versioned name; a new build never
//   mixes with the old one.
// - A new worker waits: the app asks the user ("Update now") and only then sends SKIP_WAITING.
// - Only same-origin GET requests are handled: sign-in and cloud services pass untouched.
const CACHE = 'volleyreport-__CACHE_VERSION__';
const PRECACHE = __PRECACHE__;
const scope = self.registration.scope;
const url = (path) => new URL(path, scope).href;

self.addEventListener('install', (event) => {
  // No skipWaiting here: the user decides when to switch.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((p) => new Request(url(p), { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('volleyreport-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

// The OAuth return page must always come from the network.
const NEVER = [url('oauth-callback.html')];

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const target = new URL(request.url);
  if (target.origin !== self.location.origin || !request.url.startsWith(scope)) return;
  if (NEVER.some((n) => request.url.startsWith(n))) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // The app is one page (routes in the hash): every navigation to the start page is the shell.
      const key = request.mode === 'navigate' && (target.pathname === new URL(scope).pathname || target.pathname.endsWith('/index.html')) ? url('index.html') : request;
      const hit = await cache.match(key, { ignoreSearch: request.mode === 'navigate' });
      if (hit) return hit;
      const response = await fetch(request);
      // Other files of the site (images of the guide, printable forms) are kept once seen.
      if (response.ok && response.type === 'basic') cache.put(request, response.clone()).catch(() => {});
      return response;
    })(),
  );
});

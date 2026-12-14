/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<string | { url: string; revision: string | null }>;
};

// Updates are applied immediately: a new worker takes over as soon as it installs, because players used to
// keep the previous build for days (a waiting worker only activates once every tab is closed, so an open
// game tab served 36px buttons and the old compass forever). The page shows a "new version" banner and
// reloads when it is safe to do so (see src/updatebanner.ts).
self.addEventListener('install', () => {
  void self.skipWaiting();
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') void self.skipWaiting();
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim();
      // Tell every open page that the code under it just changed, so it can offer a reload.
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) client.postMessage({ type: 'THORNVAEL_UPDATED' });
    })(),
  ),
);

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// The editor and wiki are their own pages, so offline navigation to them must not fall back to the game.
// Navigation is network-first: the HTML names the hashed chunks, so a cached page is what pins a player to
// the previous build (index.html was precached with every asset hash of the deploy that produced it).
// Assets themselves stay cached; only the tiny HTML is revalidated, and the precached copy still covers
// offline play and a first-ever offline visit.
const shellPage = createHandlerBoundToURL('index.html');
registerRoute(
  new NavigationRoute(
    async (context) => {
      try {
        const fresh = await fetch(context.request, { cache: 'no-cache' });
        if (fresh && fresh.ok) return fresh;
      } catch {
        // Offline: fall through to the precached shell below.
      }
      return shellPage(context);
    },
    { denylist: [/editor\.html$/, /wiki\.html$/] },
  ),
);

// Cache visited portraits, townart, itemicons, wiki illustrations/minimaps, and loadscreens lazily without bloating the initial precache.
registerRoute(
  ({ url }) =>
    /\.(?:jpg|jpeg|webp)$/i.test(url.pathname) ||
    ((url.pathname.includes('/townart/') || url.pathname.includes('/wiki/') || url.pathname.includes('/itemicons/')) && /\.png$/i.test(url.pathname)),
  new CacheFirst({
    cacheName: 'thornvael-media-v1',
    plugins: [
      {
        handlerDidError: async () => new Response(null, { status: 503, statusText: 'Offline' }),
      },
    ],
  }),
);

// Unit sprite atlases are loaded on demand per mission and cached lazily instead of upfront precache.
registerRoute(
  ({ url }) => url.pathname.includes('/sprites/') && /\.(?:png|json)$/i.test(url.pathname),
  new CacheFirst({
    cacheName: 'thornvael-sprites-v1',
    plugins: [
      {
        handlerDidError: async () => new Response(null, { status: 503, statusText: 'Offline' }),
      },
    ],
  }),
);

// The owner's main theme: network-first, never added to the install precache and never written
// into the runtime audio cache. WebKit refuses to serve byte-range media out of Cache Storage,
// so Range requests go straight to the network. A non-Range request (Safari's probe, a prefetch)
// falls back to the chapter cache copy the player already downloaded for offline play, if any.
registerRoute(
  ({ url }) => url.pathname.endsWith('/audio/music_main_theme.m4a'),
  async ({ request }) => {
    if (request.headers.has('range')) return fetch(request);
    try {
      return await fetch(request);
    } catch {
      const hit = await caches.match(request.url);
      if (hit) return hit;
      return new Response(null, { status: 503, statusText: 'Offline' });
    }
  },
);

// Sounds are not precached: they come from the chapter cache (see offline.ts) or runtime cache, else the network.
// Return a clean 503 offline response instead of rejecting inside respondWith (prevents WebKit "Load failed" errors).
registerRoute(
  ({ url }) => url.pathname.endsWith('.m4a'),
  async ({ request }) => {
    const hit = await caches.match(request.url);
    if (hit) return hit;
    try {
      const res = await fetch(request);
      if (res.status === 200) {
        const cache = await caches.open('thornvael-audio-v1');
        void cache.put(request.url, res.clone()).catch(() => undefined);
      }
      return res;
    } catch {
      return new Response(null, { status: 503, statusText: 'Offline' });
    }
  },
);

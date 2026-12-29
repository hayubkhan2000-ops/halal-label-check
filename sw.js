// Keeps the whole app on the phone. Label readers live in their own cache so updates never delete them.
const V = 'app-a1bc0ad6e5', READERS = 'readers-v1';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'match.js', 'rules.js', 'ai.js', 'store.js', 'layout.js', 'ocr-worker.js', 'heap.js', 'data/lexicon.json', 'manifest.webmanifest', 'vendor/ort.wasm.min.mjs', 'vendor/ort-wasm-simd-threaded.mjs', 'vendor/ort-wasm-simd-threaded.wasm', 'vendor/barlow-600.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await Promise.all(SHELL.map(async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); await c.put(u, r); })); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('app-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    if (u.pathname.includes('/models/')) { const c = await caches.open(READERS), h = await c.match(e.request, { ignoreSearch: true }); if (h) return h; return fetch(e.request); }
    const c = await caches.open(V), h = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')); return h || fetch(e.request);
  })());
});

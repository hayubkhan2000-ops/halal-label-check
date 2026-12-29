// Keeps the whole app on the phone. Label readers live in their own cache so updates never delete them.
const V = 'app-9b4fedadcb', READERS = 'readers-v1';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'match.js', 'rules.js', 'ai.js', 'store.js', 'layout.js', 'ocr-worker.js', 'heap.js', 'lexicon.json', 'manifest.webmanifest', 'privacy.html', 'qr.svg', 'ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm', 'barlow-600.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await Promise.all(SHELL.map(async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); await c.put(u, r); })); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('app-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    if (/\.(onnx|txt)$/.test(u.pathname)) { const c = await caches.open(READERS), h = await c.match(e.request, { ignoreSearch: true }); if (h) return h; const r = await fetch(e.request); if (r.ok && r.status === 200 && !u.search && e.request.cache !== 'no-store') { const k = r.clone(); e.waitUntil(c.put(u.href, k).catch(() => {})); } return r; }
    const c = await caches.open(V), h = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')); return h || fetch(e.request);
  })());
});

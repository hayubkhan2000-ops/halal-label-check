// Everything is kept on the phone: past checks in IndexedDB, small settings in localStorage.
let dbp; const open = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('halal-label', 1); r.onupgradeneeded = () => r.result.createObjectStore('checks', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (mode, f) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('checks', mode), q = f(t.objectStore('checks')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
export const put = c => tx('readwrite', s => s.put(c)); export const get = id => tx('readonly', s => s.get(id)); export const del = id => tx('readwrite', s => s.delete(id)); export const wipe = () => tx('readwrite', s => s.clear());
export const list = async () => (await tx('readonly', s => s.getAll())).sort((a, b) => b.at - a.at);
export const cfg = { get(k, d) { try { const v = localStorage.getItem('hl.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { v === null ? localStorage.removeItem('hl.' + k) : localStorage.setItem('hl.' + k, JSON.stringify(v)); } catch {} } };

// ---- label readers for offline use
const MB = 1048576; export const CACHE = 'readers-v1';
export const PACKS = [
  { id: 'latin', name: 'European languages', eg: 'Italian, English, German, French, Spanish, Polish, Turkish', packs: ['latin'], files: ['det.onnx', 'latin.onnx', 'latin.txt'], mb: 12.3, core: true },
  { id: 'arabic', name: 'Arabic, Persian, Urdu', eg: 'العربية، فارسی، اردو', packs: ['arabic'], files: ['arabic.onnx', 'arabic.txt'], mb: 7.7 },
  { id: 'east', name: 'Chinese, Japanese, Korean', eg: '中文、日本語、한국어', packs: ['cjk', 'korean'], files: ['cjk.onnx', 'cjk.txt', 'korean.onnx', 'korean.txt'], mb: 28.8 },
  { id: 'other', name: 'Cyrillic, Greek, Thai, Hindi', eg: 'Русский, Ελληνικά, ไทย, हिन्दी', packs: ['cyrillic', 'el', 'th', 'devanagari'], files: ['cyrillic.onnx', 'cyrillic.txt', 'el.onnx', 'el.txt', 'th.onnx', 'th.txt', 'devanagari.onnx', 'devanagari.txt'], mb: 30.4 },
];
const url = f => new URL('./' + f, document.baseURI).href;
export async function have() { if (!('caches' in window)) return new Set(); const c = await caches.open(CACHE), out = new Set(); for (const p of PACKS) { let ok = true; for (const f of p.files) if (!(await c.match(url(f)))) { ok = false; break; } if (ok) out.add(p.id); } return out; }
// single readers that are complete on the phone, also from a half-finished download
export async function onPhone() { if (!('caches' in window)) return []; const c = await caches.open(CACHE), has = async f => !!(await c.match(url(f))); if (!(await has('det.onnx'))) return []; const out = []; for (const n of PACKS.flatMap(p => p.packs)) if (await has(n + '.onnx') && await has(n + '.txt')) out.push(n); return out; }
export async function fetchPacks(ids, onProgress) {
  const c = await caches.open(CACHE), files = PACKS.filter(p => ids.includes(p.id)).flatMap(p => p.files), total = PACKS.filter(p => ids.includes(p.id)).reduce((a, p) => a + p.mb * MB, 0); let done = 0;
  for (const f of files) {
    const hit = await c.match(url(f)); if (hit) { done += +(hit.headers.get('content-length') || 0) || (await hit.clone().blob()).size; onProgress(done / total); continue; }
    const r = await fetch(url(f), { cache: 'no-store' }); if (!r.ok) throw new Error('download'); const rd = r.body.getReader(), parts = []; for (;;) { const { done: d, value } = await rd.read(); if (d) break; parts.push(value); done += value.length; onProgress(Math.min(.995, done / total)); }
    const blob = new Blob(parts, { type: f.endsWith('.txt') ? 'text/plain;charset=utf-8' : 'application/octet-stream' }); await c.put(url(f), new Response(blob, { headers: { 'content-type': blob.type, 'content-length': String(blob.size) } }));
  }
  onProgress(1); try { await navigator.storage?.persist?.(); } catch {}
}
export async function dropPack(id) { const c = await caches.open(CACHE); for (const f of PACKS.find(p => p.id === id).files) await c.delete(url(f)); }

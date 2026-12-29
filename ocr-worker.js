// On-device text reader: PP-OCRv5 detection + per-script recognition, run with ONNX Runtime (WebAssembly).
import { heapMB } from './heap.js'; // must load before the runtime
import * as ort from './vendor/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href;
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
ort.env.logLevel = 'error';

const MODEL = n => new URL(`./models/${n}`, import.meta.url).href;
const sessions = new Map();   // name -> session, in least-recently-used order
const dicts = new Map();
const MAX_LIVE = 3;

async function getSession(name) {
  if (sessions.has(name)) { const s = sessions.get(name); sessions.delete(name); sessions.set(name, s); return s; }
  const r = await fetch(MODEL(name + '.onnx'));
  if (!r.ok) throw new Error(`reader-missing:${name}`);
  const buf = new Uint8Array(await r.arrayBuffer());
  const s = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', enableCpuMemArena: false, enableMemPattern: false });
  sessions.set(name, s);
  for (const [k, v] of sessions) {
    if (sessions.size <= MAX_LIVE) break;
    if (k === 'det' || k === name) continue;
    sessions.delete(k); try { await v.release(); } catch {}
  }
  return s;
}
async function getDict(name) {
  if (dicts.has(name)) return dicts.get(name);
  const r = await fetch(MODEL(name + '.txt'));
  if (!r.ok) throw new Error(`reader-missing:${name}`);
  let lines = (await r.text()).split('\n').map(l => l.replace(/\r$/, ''));
  if (lines[lines.length - 1] === '') lines.pop();
  const d = [''].concat(lines, [' ']);
  dicts.set(name, d); return d;
}

// ---------- detection ----------
function resizeToTensor(img, W, H) {
  // area-ish resize via 2x2 supersampling, BGR + ImageNet normalisation as in PaddleOCR
  const out = new Float32Array(3 * W * H), { data, width: w, height: h } = img;
  const sx = w / W, sy = h / H, n = W * H, mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  const ss = sx > 1.4 ? 2 : 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
      const fx = Math.min(w - 1.001, Math.max(0, (x + (i + .5) / ss) * sx - .5)), fy = Math.min(h - 1.001, Math.max(0, (y + (j + .5) / ss) * sy - .5));
      const x0 = fx | 0, y0 = fy | 0, ax = fx - x0, ay = fy - y0, x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
      const p = (y0 * w + x0) * 4, q = (y0 * w + x1) * 4, s = (y1 * w + x0) * 4, t = (y1 * w + x1) * 4;
      const a = (1 - ax) * (1 - ay), c = ax * (1 - ay), d = (1 - ax) * ay, e = ax * ay;
      r += data[p] * a + data[q] * c + data[s] * d + data[t] * e;
      g += data[p + 1] * a + data[q + 1] * c + data[s + 1] * d + data[t + 1] * e;
      b += data[p + 2] * a + data[q + 2] * c + data[s + 2] * d + data[t + 2] * e;
    }
    const k = y * W + x, z = ss * ss * 255;
    out[k] = (b / z - mean[0]) / std[0]; out[n + k] = (g / z - mean[1]) / std[1]; out[2 * n + k] = (r / z - mean[2]) / std[2];
  }
  return out;
}
function hull(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length > 1 && c(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length > 1 && c(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  lo.pop(); up.pop(); return lo.concat(up);
}
function minRect(h) {
  let best = null;
  for (let i = 0; i < h.length; i++) {
    const a = h[i], b = h[(i + 1) % h.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    if (!L) continue;
    const ux = dx / L, uy = dy / L; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of h) { const u = p[0] * ux + p[1] * uy, v = -p[0] * uy + p[1] * ux; if (u < a0) a0 = u; if (u > a1) a1 = u; if (v < b0) b0 = v; if (v > b1) b1 = v; }
    const area = (a1 - a0) * (b1 - b0);
    if (!best || area < best.area) best = { area, ux, uy, a0, a1, b0, b1 };
  }
  if (!best) return null;
  let { ux, uy, a0, a1, b0, b1 } = best, w = a1 - a0, hh = b1 - b0;
  const cu = (a0 + a1) / 2, cv = (b0 + b1) / 2, cx = cu * ux - cv * uy, cy = cu * uy + cv * ux;
  let ang = Math.atan2(uy, ux);
  while (ang > Math.PI / 4) { ang -= Math.PI / 2; [w, hh] = [hh, w]; }
  while (ang <= -Math.PI / 4) { ang += Math.PI / 2; [w, hh] = [hh, w]; }
  return { cx, cy, w, h: hh, ang };
}
async function detect(img, limit) {
  const long = Math.max(img.width, img.height), sc = Math.min(1.6, limit / long);
  const W = Math.max(32, Math.round(img.width * sc / 32) * 32), H = Math.max(32, Math.round(img.height * sc / 32) * 32);
  const s = await getSession('det');
  const out = await s.run({ x: new ort.Tensor('float32', resizeToTensor(img, W, H), [1, 3, H, W]) });
  const t = out[s.outputNames[0]], P = t.data, oh = t.dims[2], ow = t.dims[3];
  const seen = new Uint8Array(ow * oh), stack = new Int32Array(ow * oh), boxes = [], fx = img.width / ow, fy = img.height / oh;
  for (let i = 0; i < P.length; i++) {
    if (seen[i] || P[i] <= 0.3) continue;
    let n = 0, sum = 0, cnt = 0; stack[n++] = i; seen[i] = 1;
    const L = new Map();
    while (n) {
      const k = stack[--n], x = k % ow, y = (k / ow) | 0; sum += P[k]; cnt++;
      const r = L.get(y); if (!r) L.set(y, [x, x]); else { if (x < r[0]) r[0] = x; if (x > r[1]) r[1] = x; }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= ow || Y >= oh) continue;
        const q = Y * ow + X; if (!seen[q] && P[q] > 0.3) { seen[q] = 1; stack[n++] = q; }
      }
    }
    if (cnt < 12 || sum / cnt < 0.5) continue;
    const pts = []; for (const [y, [a, b]] of L) pts.push([a, y], [b + 1, y], [a, y + 1], [b + 1, y + 1]);
    const r = minRect(hull(pts)); if (!r || Math.min(r.w, r.h) < 3) continue;
    const d = r.w * r.h * 1.5 / (2 * (r.w + r.h));
    r.w += 2 * d; r.h += 2 * d;
    boxes.push({ cx: r.cx * fx, cy: r.cy * fy, w: r.w * fx, h: r.h * fy, ang: r.ang });
  }
  t.dispose?.();
  return boxes;
}

// ---------- recognition ----------
function crop(img, b) {
  const { data, width: iw, height: ih } = img; let { w, h, ang } = b;
  if (h >= 1.5 * w) { ang += Math.PI / 2; [w, h] = [h, w]; if (b.vertUp) ang += Math.PI; }
  const H = 48, W = Math.max(48, Math.min(3200, Math.ceil(H * w / h / 8) * 8)), out = new Float32Array(3 * H * W), n = H * W;
  const c = Math.cos(ang), s = Math.sin(ang), kx = w / W, ky = h / H, ss = ky > 1.5 ? (ky > 3 ? 3 : 2) : 1, z = 1 / (ss * ss * 127.5);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, bl = 0;
    for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
      const u = (x + (i + .5) / ss) * kx - w / 2, v = (y + (j + .5) / ss) * ky - h / 2;
      let X = b.cx + u * c - v * s - .5, Y = b.cy + u * s + v * c - .5;
      X = X < 0 ? 0 : X > iw - 1.001 ? iw - 1.001 : X; Y = Y < 0 ? 0 : Y > ih - 1.001 ? ih - 1.001 : Y;
      const x0 = X | 0, y0 = Y | 0, ax = X - x0, ay = Y - y0, p = (y0 * iw + x0) * 4, q = p + 4, t = p + iw * 4, m = t + 4;
      const A = (1 - ax) * (1 - ay), B = ax * (1 - ay), C = (1 - ax) * ay, D = ax * ay;
      r += data[p] * A + data[q] * B + data[t] * C + data[m] * D;
      g += data[p + 1] * A + data[q + 1] * B + data[t + 1] * C + data[m + 1] * D;
      bl += data[p + 2] * A + data[q + 2] * B + data[t + 2] * C + data[m + 2] * D;
    }
    const k = y * W + x; out[k] = bl * z - 1; out[n + k] = g * z - 1; out[2 * n + k] = r * z - 1;
  }
  return { t: out, W };
}
function rtlFix(s) { // PaddleOCR stores Arabic script right-to-left; put it back in reading order
  const out = []; let cur = '';
  for (const c of s) { if (/[a-zA-Z0-9 :*./%+-]/.test(c)) cur += c; else { if (cur) out.push(cur); cur = ''; out.push(c); } }
  if (cur) out.push(cur); return out.reverse().join('');
}
async function recognise(pack, line) {
  const s = await getSession(pack), dict = await getDict(pack);
  const o = await s.run({ x: new ort.Tensor('float32', line.t, [1, 3, 48, line.W]) });
  const t = o[s.outputNames[0]], [, T, C] = t.dims, D = t.data; let prev = 0, txt = '', sum = 0, n = 0;
  for (let i = 0; i < T; i++) {
    let m = 0, mv = -1; for (let c = 0, k = i * C; c < C; c++, k++) if (D[k] > mv) { mv = D[k]; m = c; }
    if (m && m !== prev) { txt += dict[m]; sum += mv; n++; } prev = m;
  }
  t.dispose?.();
  if (pack === 'arabic' && /[\u0600-\u06ff]/.test(txt)) txt = rtlFix(txt);
  return { text: txt.trim(), conf: n ? sum / n : 0, n };
}
const NATIVE = { latin: /[a-zà-ɏ]/gi, arabic: /[\u0600-\u06ff]/g, cyrillic: /[\u0400-\u04ff]/g, devanagari: /[\u0900-\u097f]/g, el: /[\u0370-\u03ff]/g, korean: /[\uac00-\ud7af]/g, th: /[\u0e00-\u0e7f]/g, cjk: /[\u3040-\u30ff\u3400-\u9fff]/g };
const digitsOnly = s => !/[^\d\s.,;:%()/+\-*€$£gmlkcalJE]/i.test(s);
// a reader's own script appearing in its output is evidence it is the right reader
const score = (pack, r, box) => {
  if (!r.text) return 0;
  const solid = r.text.replace(/[\s.,;:%()/+\-*'"·、，。：；（）]/g, '');
  if (!solid) return 0;
  const m = (r.text.match(NATIVE[pack]) || []).length, letters = solid.replace(/\d/g, '').length;
  // far fewer characters than the line has room for means the reader skipped letters it does not know
  const room = Math.max(box.w, box.h) / Math.min(box.w, box.h) * 1.5, dens = Math.min(1, solid.length / (room * 0.55));
  const share = letters ? m / letters : 1;
  return r.conf * (pack === 'latin' ? 1 : 0.55 + 0.45 * Math.min(1, share * 1.3)) * (dens < 1 ? 0.35 + 0.65 * dens : 1);
};

async function read({ image, packs, force, limit }, progress) {
  const img = { data: image.data, width: image.width, height: image.height };
  progress('find', 0);
  let boxes = await detect(img, limit || 1600);
  // very small print: look again at a finer scale
  const long = Math.max(img.width, img.height), base = limit || 1600, hs = boxes.map(b => Math.min(b.w, b.h) * Math.min(1.6, base / long)).sort((a, b) => a - b), med = hs[hs.length >> 1] || 0;
  if (long > base * 1.15 && (med < 17 || !boxes.length)) { progress('find', .5); boxes = await detect(img, Math.min(long, 2560)); }
  boxes = boxes.filter(b => Math.min(b.w, b.h) >= 7);
  if (boxes.length > 260) boxes = boxes.sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 260);
  const lines = boxes.map(b => ({ box: b, res: null, pack: null, sc: 0 }));
  if (!lines.length) return { lines: [] };
  const primary = force && packs.includes(force) ? force : packs.includes('latin') ? 'latin' : packs[0];
  let done = 0; const tick = extra => progress('read', Math.min(.99, ++done / (lines.length * 1.15 + (extra || 0))));
  const attempt = async (l, pack) => {
    const r = await recognise(pack, crop(img, l.box)), sc = score(pack, r, l.box);
    if (sc > l.sc) { l.sc = sc; l.res = r; l.pack = pack; } return { r, sc };
  };
  for (const l of lines) { await attempt(l, primary); tick(); }
  if (!force) {
    const others = packs.filter(p => p !== primary);
    const weak = lines.filter(l => l.sc < 0.93 && !(l.res && digitsOnly(l.res.text) && l.sc > .8));
    if (others.length && weak.length) {
      const probe = weak.slice().sort((a, b) => b.box.w / b.box.h * b.box.h - a.box.w / a.box.h * a.box.h).filter((_, i, a) => i < 5 || i === Math.floor(a.length / 2)).slice(0, 6);
      const wins = new Map();
      for (const p of others) {
        progress('script', others.indexOf(p) / others.length);
        for (const l of probe) { const before = l.sc; const { r, sc } = await attempt(l, p); if (sc > before + 0.03 && (r.text.match(NATIVE[p]) || []).length >= 2) wins.set(p, (wins.get(p) || 0) + 1); }
      }
      // keep readers that are still the best on at least one probe line
      const keep = [...new Set(probe.map(l => l.pack))].filter(p => p !== primary && wins.has(p));
      const rest = weak.filter(l => !probe.includes(l)); done = 0;
      for (const p of keep) for (const l of rest) { await attempt(l, p); progress('read', Math.min(.99, ++done / (rest.length * keep.length))); }
    }
  }
  return { lines: lines.filter(l => l.res && l.res.text && l.sc > 0.45).map(l => ({ text: l.res.text, conf: l.res.conf, pack: l.pack, ...l.box })) };
}

let busy = Promise.resolve();
self.onmessage = e => {
  const { id, type, payload } = e.data;
  busy = busy.then(async () => {
    try {
      let result;
      if (type === 'read') result = await read(payload, (stage, p) => self.postMessage({ id, progress: { stage, p } }));
      else if (type === 'warm') { await getSession('det'); await getSession('latin'); await getDict('latin'); result = true; }
      if (type === 'read') result.heap = heapMB();
      self.postMessage({ id, result });
    } catch (err) { self.postMessage({ id, error: String(err && err.message || err) }); }
  });
};

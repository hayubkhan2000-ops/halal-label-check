// Turns the separate lines the reader found into readable text, column by column.
export function layout(lines) {
  if (!lines.length) return { text: '', conf: 0, spans: [] };
  const w = lines.reduce((a, l) => a + l.w, 0), ang = lines.reduce((a, l) => a + l.ang * l.w, 0) / w, c = Math.cos(-ang), s = Math.sin(-ang);
  const L = lines.map(l => { const x = l.cx * c - l.cy * s, y = l.cx * s + l.cy * c; return { ...l, x0: x - l.w / 2, x1: x + l.w / 2, y, y0: y - l.h / 2, y1: y + l.h / 2 }; }).sort((a, b) => a.y - b.y);
  const par = L.map((_, i) => i), root = i => par[i] === i ? i : (par[i] = root(par[i]));
  const row = (a, b) => Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > .55 * Math.min(a.h, b.h);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], r = a.h / b.h; if (r < .55 || r > 1.8) continue; const h = Math.min(a.h, b.h);
    if (row(a, b)) { if (Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1) < 1.6 * h) par[root(i)] = root(j); }
    else { const gap = Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1), ov = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0); if (gap < .7 * h && ov > .3 * Math.min(a.w, b.w)) par[root(i)] = root(j); }
  }
  const blocks = new Map(); L.forEach((l, i) => { const r = root(i); if (!blocks.has(r)) blocks.set(r, []); blocks.get(r).push(l); });
  const out = [...blocks.values()].map(b => {
    const rows = []; for (const l of b) { const r = rows.find(r => row(r[0], l)); r ? r.push(l) : rows.push([l]); }
    const rtl = b.filter(l => l.pack === 'arabic').length > b.length / 2;
    return { y: Math.min(...b.map(l => l.y0)), x: Math.min(...b.map(l => l.x0)), rows: rows.map(r => r.sort((p, q) => rtl ? q.x0 - p.x0 : p.x0 - q.x0)) };
  }).sort((a, b) => a.y - b.y || a.x - b.x);
  // keep each line's place in the text, so its sharpness and position can be judged on its own
  let text = ''; const spans = [];
  out.forEach((b, i) => { if (i) text += '\n\n'; b.rows.forEach((r, j) => { if (j) text += '\n'; r.forEach((l, k) => { if (k) text += ' '; spans.push([text.length, text.length + l.text.length, Math.round(l.conf * 100), l.edge ? 1 : 0]); text += l.text; }); }); });
  const n = lines.reduce((a, l) => a + l.text.length, 0);
  return { text, spans, conf: lines.reduce((a, l) => a + l.conf * l.text.length, 0) / Math.max(1, n) };
}

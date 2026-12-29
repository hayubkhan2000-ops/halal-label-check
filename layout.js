// Turns the separate lines the reader found into readable text, column by column.
export function layout(lines, lost = []) {
  if (!lines.length) return { text: '', conf: 0, spans: [], boxes: [], gone: lost };
  const w = lines.reduce((a, l) => a + l.w, 0), ang = lines.reduce((a, l) => a + l.ang * l.w, 0) / w, c = Math.cos(-ang), s = Math.sin(-ang);
  const flat = l => { const x = l.cx * c - l.cy * s, y = l.cx * s + l.cy * c; return { ...l, x0: x - l.w / 2, x1: x + l.w / 2, y, y0: y - l.h / 2, y1: y + l.h / 2 }; }, L = lines.map(flat).sort((a, b) => a.y - b.y);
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
  let text = ''; const spans = [], boxes = [];
  out.forEach((b, i) => { if (i) text += '\n\n'; b.rows.forEach((r, j) => { if (j) text += '\n'; r.forEach((l, k) => { if (k) text += ' '; boxes.push(l); spans.push([text.length, text.length + l.text.length, Math.round(l.conf * 100), l.edge ? 1 : 0]); text += l.text; }); }); });
  const n = lines.reduce((a, l) => a + l.text.length, 0);
  return { text, spans, boxes, gone: lost.map(flat), conf: lines.reduce((a, l) => a + l.conf * l.text.length, 0) / Math.max(1, n) };
}
// how many unread lines touch the ingredient list? (inList says which part of the text is the list)
export function unread(L, inList) {
  if (!L.gone.length) return 0; const l = L.boxes.filter((_, i) => inList(L.spans[i][0], L.spans[i][1])); if (!l.length) return L.gone.length;
  const h = l.map(b => b.h).sort((a, b) => a - b)[l.length >> 1], X0 = Math.min(...l.map(b => b.x0)), X1 = Math.max(...l.map(b => b.x1)), Y0 = Math.min(...l.map(b => b.y0)), Y1 = Math.max(...l.map(b => b.y1));
  return L.gone.filter(g => g.y1 > Y0 - .9 * h && g.y0 < Y1 + 1.3 * h && Math.min(g.x1, X1) - Math.max(g.x0, X0) > .25 * Math.min(g.x1 - g.x0, X1 - X0)).length;
}

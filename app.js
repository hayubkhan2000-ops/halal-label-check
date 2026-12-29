import { Lexicon, analyse, norm } from './match.js';
import { judge, RULES, SCHOOLS, STATUS, SRC } from './rules.js';
import { layout, unread } from './layout.js';
import { PROVIDERS, research, testKey, toJpeg } from './ai.js';
import { put, get, del, wipe, list, cfg, PACKS, have, onPhone, fetchPacks, dropPack } from './store.js';

const VERSION = '4', MAKER = 'Hayub Studios', LINK = 'https://hayubkhan2000-ops.github.io/halal-label-check/', REPO = 'https://github.com/hayubkhan2000-ops/halal-label-check', NAME = 'Halabel', MARK = 'Ha<b>label</b>';
const $ = (s, r = document) => r.querySelector(s), view = $('#view'), sheet = $('#sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : '#'; } catch { return '#'; } };
const strip = c => document.documentElement.style.setProperty('--strip', c);
const toast = (t, ms = 3200) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms); };
const lexP = fetch('lexicon.json').then(r => r.json()).then(j => new Lexicon(j));

const I = {
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/></svg>',
  haram: '<path d="M14 14l24 24M38 14L14 38"/>', cert: '<path d="M26 12v18M26 38v.5"/>', doubt: '<path d="M18.500 20a7.500 7.500 0 1 1 11 6.600c-2.600 1.500-3.500 2.900-3.500 5.400M26 39.500v.3"/>', differ: '<path d="M26 40V27M26 27L14 14M26 27l12-13"/>', clear: '<path d="M13 27l9 9 17-19"/>', unsure: '<path d="M16 26h.2M26 26h.2M36 26h.2"/>',
};
I.disliked = I.cert;
const icon = v => `<svg viewBox="0 0 52 52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="26" cy="26" r="23" stroke-width="3.500"/>${I[v]}</svg>`;
const WORD = { haram: 'Haram', cert: 'Needs halal proof', doubt: 'Doubtful', differ: 'Schools differ', clear: 'No problem found', unsure: 'Can’t tell yet', disliked: 'Disliked' };
const tone = s => ({ haram: 'haram', cert: 'doubt', check: 'doubt', differ: 'doubt', disliked: 'doubt', usually: 'clear', halal: 'clear' }[s]);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const mine = () => cfg.get('mine', ''), mineName = () => SCHOOLS.find(s => s[0] === mine())?.[1];

// ------------------------------------------------------------------ label reader (runs off the main thread)
let worker, seq = 0; const wait = new Map();
function reader() {
  if (worker) return worker; worker = new Worker('ocr-worker.js', { type: 'module' });
  worker.onmessage = e => { const { id, result, error, progress } = e.data, w = wait.get(id); if (!w) return; if (progress) return w.on(progress); wait.delete(id); error ? w.no(new Error(error)) : w.ok(result); };
  worker.onerror = () => { for (const w of wait.values()) w.no(new Error('reader-crash')); wait.clear(); worker = null; }; return worker;
}
const rest = () => { if (worker && !wait.size) { worker.terminate(); worker = null; } }; // gives the reader's memory back to the phone
document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); });
const run = (type, payload, on = () => {}, transfer = []) => new Promise((ok, no) => { const id = ++seq; wait.set(id, { ok, no, on }); reader().postMessage({ id, type, payload }, transfer); });

// ------------------------------------------------------------------ home
let packs = new Set(), nav = 0, timer; // nav: the newest screen wins if two are being prepared
async function home() {
  const me = ++nav;
  packs = await have().catch(() => new Set()); const shell = navigator.serviceWorker?.controller, all = packs.size === PACKS.length, past = await list().catch(() => []), waiting = past.filter(c => c.want && !c.ai);
  if (me !== nav) return; document.title = NAME; view.className = ''; strip('var(--teal)'); const ready = packs.has('latin') && shell;
  view.innerHTML = `<header class="mast pad"><div class="row"><h1 class="mark">${MARK}</h1><button class="gear" data-go="settings">Settings</button></div>
    <p>Photograph the ingredient list. The app marks what matters and shows what each school says.</p>
    <div class="ready ${ready ? '' : 'no'}"><i></i><span>${ready ? (all ? 'Works without internet, all languages' : `Works without internet for ${and(PACKS.filter(p => packs.has(p.id)).map(p => p.name))}`) : 'Needs internet until you download the label readers'}</span></div></header>
    <div class="pad">${installCard()}${all || needsIcon() ? '' : setupCard()}
    ${waiting.length ? `<section class="card"><h3>${waiting.length} saved for an online search</h3><p>${navigator.onLine ? 'You have internet now.' : 'They will wait until you have internet.'}</p><div class="btns"><button class="btn main" id="runwait" ${navigator.onLine ? '' : 'disabled'}>Search ${waiting.length === 1 ? 'it' : 'them'} now</button></div></section>` : ''}
    <section class="block"><h2>Past checks</h2>${past.length ? `<ul class="past" style="margin-top:6px">${past.slice(0, 60).map(c => `<li><button data-open="${c.id}">${c.thumb ? `<img src="${c.thumb}" alt="">` : '<span class="noimg"></span>'}<span><b class="t-${c.v}">${WORD[c.v] || ''}</b><small>${esc(c.title || 'Label')}</small></span></button></li>`).join('')}</ul>` : '<p class="lead">Nothing yet. Take a photo of an ingredient list to start.</p>'}</section>
    <div class="btns"><button class="btn quiet wide" id="type">Type or paste ingredients</button></div></div>
    <nav class="bar"><div><button class="btn" id="pick">Photos</button><button class="btn main" id="shoot">${I.cam} Take a photo</button></div></nav>`;
  $('#shoot').onclick = () => $('#cam').click(); $('#pick').onclick = () => $('#lib').click(); $('#type').onclick = () => typed('');
  $('#stay') && ($('#stay').onclick = () => { stay = true; home(); }); $('#inst') && ($('#inst').onclick = async () => { const o = offer; offer = null; await o.prompt(); await o.userChoice.catch(() => {}); home(); });
  bindSetup(); view.querySelectorAll('[data-open]').forEach(b => b.onclick = async () => result(await get(b.dataset.open)));
  $('#runwait') && ($('#runwait').onclick = () => runWaiting(waiting));
}
// ---- putting the app on a phone: an iPhone keeps the icon's storage apart from Safari's, so the icon has to come first
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let offer = null, stay = false; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; if ($('.mast') && !$('#getall')?.disabled) home(); }); addEventListener('appinstalled', () => { offer = null; if ($('.mast')) home(); });
const needsIcon = () => APPLE && !installed() && !stay;
function installCard() {
  if (installed() || stay) return '';
  if (APPLE) { const safari = /Safari\//.test(navigator.userAgent); return `<section class="card"><h3>Put ${NAME} on your Home Screen</h3>${safari ? `<ol class="steps"><li>Tap the three dots next to the address bar, then <b>Share</b>. On older iPhones, tap the Share button.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open ${NAME} from its new icon and download the languages there.</li></ol>` : '<p>Open this page in <b>Safari</b> first. This app’s own browser cannot add it to your Home Screen.</p>'}<div class="btns">${safari ? '' : '<button class="btn main" data-copylink>Copy the link</button>'}<button class="btn quiet" id="stay">Use it in the browser</button></div></section>`; }
  return offer ? `<section class="card"><h3>Install ${NAME}</h3><p>It gets its own icon and opens like any other app. It is free.</p><div class="btns"><button class="btn main" id="inst">Install</button><button class="btn quiet" id="stay">Not now</button></div></section>` : '';
}
const copyLink = async () => { try { await navigator.clipboard.writeText(LINK); toast('Link copied'); } catch { toast(LINK, 8000); } };
const left = () => PACKS.filter(p => !packs.has(p.id));
const setupCard = () => { const l = left(), mb = Math.round(l.reduce((a, p) => a + p.mb, 0)); return `<section class="card" id="setup"><h3>${packs.size ? 'Add the remaining languages' : 'Get ready for the shop'}</h3><p>Download the label readers once and the app works with no signal. Use Wi-Fi: it is ${mb} MB.</p><div class="btns"><button class="btn main" id="getall">Download ${packs.size ? 'the rest' : 'all languages'}</button></div><div class="meter" hidden><i></i></div></section>`; };
function bindSetup() {
  const b = $('#getall'); if (!b) return; b.onclick = async () => { cfg.set('gone', []);
    b.disabled = true; b.textContent = 'Downloading'; const m = $('#setup .meter'); m.hidden = false; cfg.set('gone', []);
    try { await fetchPacks(left().map(p => p.id), p => { m.firstChild.style.width = p * 100 + '%'; b.textContent = `Downloading ${Math.floor(p * 100)}%`; }); toast(navigator.serviceWorker?.controller ? 'Ready. The app now works without internet.' : 'Languages downloaded. Wait for the green dot.'); home(); }
    catch { b.disabled = false; b.textContent = 'Try the download again'; toast('The download stopped. Check your internet and try again. It continues where it left off.', 5000); }
  };
}

// ------------------------------------------------------------------ photo and frame
for (const id of ['cam', 'lib']) $('#' + id).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) frame(f); };
let append = null;
async function frame(file) {
  const me = ++nav;
  const url = URL.createObjectURL(file), im = new Image(); im.src = url;
  try { await im.decode(); } catch { URL.revokeObjectURL(url); return toast('This photo could not be opened. Try another one.'); }
  if (me !== nav) return; let turn = 0, base, box; const MAX = 2800;
  const draw = () => { const s = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * s), h = Math.round(im.naturalHeight * s), sw = turn % 2; base = document.createElement('canvas'); base.width = sw ? h : w; base.height = sw ? w : h; const x = base.getContext('2d'); x.translate(base.width / 2, base.height / 2); x.rotate(turn * Math.PI / 2); x.drawImage(im, -w / 2, -h / 2, w, h); };
  const cutout = () => { // the framed part at the camera's own detail
    const sw = turn % 2, W = sw ? im.naturalHeight : im.naturalWidth, H = sw ? im.naturalWidth : im.naturalHeight, x = box.l * W, y = box.t * H, w = Math.max(16, (box.r - box.l) * W), h = Math.max(16, (box.b - box.t) * H), z = Math.min(1, MAX / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.scale(z, z); g.translate(W / 2 - x, H / 2 - y); g.rotate(turn * Math.PI / 2); g.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2); return c; };
  draw(); view.className = 'frame'; strip('#000');
  view.innerHTML = `<header><h1>Frame the ingredient list</h1><p>Drag the corners. Leave other text out if you can.</p></header><div class="stage"><canvas></canvas><div class="cut"><b></b><b></b><b></b><b></b></div></div>
    <footer><label><span class="note" style="color:#c4d2cf;display:block;margin:0 0 6px">Alphabet on the label</span><select id="script"><option value="">Detect it for me</option><option value="latin">Latin (Italian, English, German…)</option><option value="arabic">Arabic, Persian, Urdu</option><option value="cjk">Chinese or Japanese</option><option value="korean">Korean</option><option value="cyrillic">Cyrillic (Russian, Ukrainian…)</option><option value="el">Greek</option><option value="th">Thai</option><option value="devanagari">Hindi</option></select></label>
    <div class="two"><button class="btn" id="back">Cancel</button><button class="btn" id="turn">Turn photo</button></div><button class="btn main wide" id="go">Read this label</button></footer>`;
  const stage = $('.stage'), cv = $('.stage canvas'), cut = $('.cut'); let k, ox, oy, cw, ch;
  const fit = keep => { const r = stage.getBoundingClientRect(), pad = 26; k = Math.min((r.width - 2 * pad) / base.width, (r.height - 2 * pad) / base.height); cw = base.width * k; ch = base.height * k; const d = Math.min(3, devicePixelRatio || 1); cv.width = cw * d; cv.height = ch * d; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.getContext('2d').drawImage(base, 0, 0, cv.width, cv.height); ox = (r.width - cw) / 2; oy = (r.height - ch) / 2; if (!keep) box = { l: 0, t: 0, r: 1, b: 1 }; place(); };
  const place = () => { cut.style.left = ox + box.l * cw + 'px'; cut.style.top = oy + box.t * ch + 'px'; cut.style.width = (box.r - box.l) * cw + 'px'; cut.style.height = (box.b - box.t) * ch + 'px'; };
  fit(); const onR = () => cut.isConnected ? fit(true) : removeEventListener('resize', onR); addEventListener('resize', onR);
  cut.onpointerdown = e => { e.preventDefault(); const h = [...cut.children].indexOf(e.target), s = { ...box }, x0 = e.clientX, y0 = e.clientY, c = (v, a, b) => Math.max(a, Math.min(b, v)); cut.setPointerCapture(e.pointerId);
    cut.onpointermove = m => { const dx = (m.clientX - x0) / cw, dy = (m.clientY - y0) / ch, g = .08; if (h < 0) { const w = s.r - s.l, hh = s.b - s.t; box.l = c(s.l + dx, 0, 1 - w); box.r = box.l + w; box.t = c(s.t + dy, 0, 1 - hh); box.b = box.t + hh; } else { if (h % 2) box.r = c(s.r + dx, box.l + g, 1); else box.l = c(s.l + dx, 0, box.r - g); if (h > 1) box.b = c(s.b + dy, box.t + g, 1); else box.t = c(s.t + dy, 0, box.b - g); } place(); };
    cut.onpointerup = cut.onpointercancel = () => { cut.onpointermove = null; }; };
  $('#turn').onclick = () => { turn = (turn + 1) % 4; draw(); fit(); };
  $('#back').onclick = () => { URL.revokeObjectURL(url); const a = append; append = null; a ? result(a) : home(); };
  $('#go').onclick = async () => {
    let w, h; const force = $('#script').value;
    const o = document.createElement('div'); o.className = 'working'; o.innerHTML = '<p>Finding the text</p><div class="meter"><i></i></div>'; stage.append(o); view.querySelectorAll('footer .btn, footer select').forEach(b => b.disabled = true);
    const say = { find: ['Finding the text', 0, .15], read: ['Reading the label', .15, .85], script: ['Trying other alphabets', .55, .8] };
    try {
      const got = await onPhone().catch(() => []), every = PACKS.flatMap(p => p.packs), use = navigator.onLine ? every : got, gone = cfg.get('gone', []), once = PACKS.filter(p => gone.includes(p.id)).flatMap(p => p.packs), lex = await lexP;
      if (!use.length || (force && !use.includes(force))) throw new Error('reader-missing');
      let c, r, L, lost;
      for (let go = 0; ; go++) {
        c = cutout(); [w, h] = [c.width, c.height]; const data = c.getContext('2d').getImageData(0, 0, w, h);
        r = await run('read', { image: { data: data.data, width: w, height: h }, packs: use, once, force, limit: 1600 }, p => { const [t, a, b] = say[p.stage] || say.read; o.firstChild.textContent = go ? 'Looking a little wider' : t; $('.meter i', o).style.width = (a + (b - a) * p.p) * 100 + '%'; }, [data.data.buffer]);
        for (const l of r.lines) l.edge = !!l.off;
        L = layout(r.lines, r.lost); const a = analyse(L.text, lex); lost = unread(L, a.inList);
        // the frame cuts through words that the photo still holds: take in a little more and read again
        const off = L.boxes.filter((l, i) => l.off && a.inList(L.spans[i][0], L.spans[i][1])), left = box.l > 0 && off.some(l => l.off & 1), right = box.r < 1 && off.some(l => l.off & 2);
        if (go > 1 || !(left || right)) break; if (left) box.l = Math.max(0, box.l - .06); if (right) box.r = Math.min(1, box.r + .06); place();
      }
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)), th = document.createElement('canvas'); th.width = th.height = 108; const q = Math.min(w, h); th.getContext('2d').drawImage(c, (w - q) / 2, (h - q) / 2, q, q, 0, 0, 108, 108);
      const thumb = th.toDataURL('image/jpeg', .7), lack = r.weak && !force ? PACKS.filter(p => p.packs.some(n => !use.includes(n))).map(p => p.id) : [];
      URL.revokeObjectURL(url); clearTimeout(timer); r.heap > 330 ? rest() : timer = setTimeout(rest, 60000);
      im.src = ''; for (const k of [base, cv, c, th]) k.width = k.height = 0;
      if (append) { const rec = append; append = null; const off = rec.text.length + 2; rec.text += '\n\n' + L.text; rec.spans = (rec.spans || []).concat(L.spans.map(([a, b, c, e]) => [a + off, b + off, c, e])); rec.sure = false; rec.ai = null; rec.lost = (rec.lost || 0) + lost; rec.lack = lack; return save(rec); }
      const rec = { id: crypto.randomUUID?.() || String(Date.now()), at: Date.now(), photo: blob, thumb, text: L.text, conf: L.conf, veg: false, spans: L.spans, lost, lack };
      if (!L.text.trim()) { rec.conf = 0; } save(rec);
    } catch (err) { o.remove(); view.querySelectorAll('footer .btn, footer select').forEach(b => b.disabled = false); toast(/reader-missing|Failed|fetch|Load/i.test(err.message) ? 'The reader for this alphabet is not on your phone yet. Connect to the internet and download it in Settings.' : 'The label could not be read. Try a closer, sharper photo.', 6000); }
  };
}
function typed(text, rec) {
  ++nav;   view.className = ''; strip('var(--teal)'); view.innerHTML = `<div class="pad" style="padding-top:calc(16px + env(safe-area-inset-top))"><button class="link" id="b">Back</button><section class="block" style="margin-top:4px"><h2>${rec ? 'Fix the text' : 'Type or paste ingredients'}</h2><p class="lead">${rec ? 'Correct any word that differs from the pack.' : 'Any language works. You can also touch and hold the box, then choose Scan Text to use the iPhone’s own reader.'}</p></section><textarea id="t" dir="auto" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Ingredients">${esc(text)}</textarea><div class="btns"><button class="btn main wide" id="c">Check these ingredients</button></div></div>`;
  $('#b').onclick = () => rec ? result(rec) : home(); $('#c').onclick = () => { const t = $('#t').value.trim(); if (!t) return toast('Type at least one ingredient first.'); const r = rec || { id: crypto.randomUUID?.() || String(Date.now()), at: Date.now(), veg: false }; r.text = t; r.conf = 1; r.spans = null; r.lost = 0; r.lack = []; r.sure = true; r.ai = null; save(r); }; scrollTo(0, 0);
}

// ------------------------------------------------------------------ the answer
async function assess(rec) {
  const lex = await lexP, a = analyse(rec.text || '', lex), fine = new Set(cfg.get('fine', []));
  a.strange = a.strange.filter(([x, y]) => !fine.has(norm(a.text.slice(x, y))));
  // only the ingredient list has to be sharp and complete, not the rest of the pack
  let conf = 1, cut = false; if (rec.spans?.length && !rec.sure) { const l = rec.spans.filter(([x, y]) => a.inList(x, y)); const n = l.reduce((t, x) => t + x[1] - x[0], 0); conf = l.reduce((t, x) => t + x[2] / 100 * (x[1] - x[0]), 0) / Math.max(1, n); const e = l.filter(x => x[3]).length; cut = e >= (l.length > 3 ? 2 : 1) && e >= l.length * .25; }
  a.cut = cut; a.blurry = conf < .8; a.lost = rec.sure ? 0 : rec.lost || 0; if (rec.sure) a.nolist = false; const j = judge(a, { vegMark: rec.veg, conf, cut, lost: a.lost, sure: rec.sure, mine: mine() });
  // the online reader may have read words the phone missed
  let v = j.verdict, after = ''; const ai = rec.ai; let j2 = null;
  if (ai) {
    if (ai.ingredients_text) { const a2 = analyse(ai.ingredients_text, lex); j2 = judge(a2, { vegMark: rec.veg, conf: 1, mine: mine() }); }
    const mapV = { haram: 'haram', doubtful: 'doubt', differs: 'differ', halal: 'clear', unreadable: 'unsure' }, av = mapV[ai.overall];
    if (j2?.abs.length || av === 'haram') { v = 'haram'; after = v === j.verdict ? 'The online search agrees.' : 'Changed after the online search.'; }
    else if (j.abs.length) { after = 'The online search did not confirm this. Compare the marked words with the pack.'; }
    else if (av && av !== 'unsure' && av !== v) { if (av === 'clear' && a.cut) after = 'The online search found nothing against it, but the photo cuts off part of the list, so the answer stays open.'; else if (av !== 'clear' || ai.sources?.length) { v = av; after = 'Updated after the online search.'; } else after = 'The online search leaned towards halal but gave no page to prove it, so the answer stays the same.'; }
    else if (av) after = 'The online search agrees.';
  }
  return { a, j, j2, v, after };
}
async function save(rec) { const s = await assess(rec); rec.v = s.v; rec.title = rec.ai?.product || titleOf(s, rec); await put(rec).catch(() => {}); prune(); result(rec, s); }
async function prune() { try { const l = await list(); for (const c of l.slice(100)) await del(c.id); } catch {} }
const titleOf = (s, rec) => { const f = s.j.found[0]; return f ? cap(f.items[0].raw) + (s.j.found.length > 1 ? ` and ${s.j.found.length - 1} more` : '') : (rec.text || 'No text found').replace(/\s+/g, ' ').slice(0, 60); };
function sentence(s, rec) {
  const { j, v, a } = s, q = l => and(l.slice(0, 3).map(x => `“${x}”`)), raws = f => [...new Set(f.items.map(i => i.raw.trim()))];
  if (rec.ai?.summary && s.after && !/did not confirm|stays the same|stays open/.test(s.after)) return rec.ai.summary;
  if (v === 'unsure' && rec.lack?.length && !rec.sure) return `Part of the text may be in an alphabet that is not on this phone yet (${PACKS.filter(p => rec.lack.includes(p.id)).map(p => p.name).join('; ')}). Connect to the internet, then read this photo again.`;
  if (!rec.text?.trim()) return 'No text was found in this photo. Get closer, hold still, and fill the frame with the ingredient list.';
  if (v === 'haram' && j.abs.length) return `Contains ${q(j.abs.flatMap(raws))}: ${and([...new Set(j.abs.map(f => f.rule.title.toLowerCase()))])}.`;
  if (v === 'clear') return mine() ? `Nothing in the list is a problem in the ${mineName()} view. Compare the text below with the pack.` : 'Every ingredient found is allowed or usually allowed in all seven views. Compare the text below with the pack.';
  if (v === 'unsure' && a.cut) return 'Some lines of the list run off the edge of the photo, so words may be missing.';
  if (v === 'unsure' && a.lost) return `${a.lost === 1 ? 'One line' : a.lost + ' lines'} next to the list could not be read, so something may be missing. Flatten the pack, avoid glare and move closer.`;
  if (v === 'unsure' && !rec.sure && (a.nolist || (!a.header && a.count >= 3 && !a.strange.length && !a.cut && !a.blurry))) return 'The app could not see where the ingredient list starts. Take the photo again with the word “Ingredients” in it.';
  if (v === 'unsure' && a.count >= 3 && a.strange.length) return `Nothing recognised so far is a problem, but these words are not in the app’s list: ${q(a.strange.map(([x, y]) => a.text.slice(x, y).replace(/\s+/g, ' ')))}${a.strange.length > 3 ? ` and ${a.strange.length - 3} more` : ''}.`;
  if (v === 'unsure') return a.count < 3 ? 'Too few ingredients could be read. Move closer, so the list fills most of the photo.' : a.blurry ? 'The list was hard to read, so words may be wrong.' : 'Part of the list could not be understood. The unclear words are underlined below.';
  const top = j.found.filter(f => f.rank >= 3), names = top.map(f => raws(f)[0]);
  if (mine() && v !== 'differ') { const m = j.schools.find(x => x.k === mine()); return `${mineName()} view, because of ${q([m.because.items[0].raw])}. ${m.because.by[mine()][1]}`; }
  if (v === 'differ') { const no = j.schools.filter(x => x.status === 'haram').map(x => x.label), ok = j.schools.filter(x => STATUS[x.status][0] <= 1).map(x => x.label); return `Because of ${q(names)}. ${no.length ? `Haram: ${and(no)}. ` : ''}${ok.length ? `Allowed: ${and(ok)}.` : 'The others leave it open.'}`; }
  const odd = top.find(f => f.group === 'maybe' || f.note === 'maybe'); if (odd) return `“${raws(odd)[0]}” may be a misread or a word for something haram. Compare it with the pack.`;
  const seen = top.find(f => f.note === 'outside' || f.note === 'trace'); if (seen && top.length === 1) return seen.note === 'trace' ? `The label names ${q(raws(seen))} only as a possible trace or shared factory.` : `${q(raws(seen))} appears outside the ingredient list. Check whether it is an ingredient or a serving tip.`;
  if (v === 'cert') return `${q(names)} ${names.length > 1 ? 'need' : 'needs'} proof of halal slaughter. Look for a certifier’s logo on the pack.`;
  return `The label does not say where ${q(names)} ${names.length > 1 ? 'come' : 'comes'} from.`;
}
function marked(s) {
  const { a, j } = s, t = a.text, spans = []; for (const f of j.found) for (const i of f.items) spans.push([i.at, i.end, 'k-' + (f.abs ? 'haram' : f.rank >= 6 ? 'haram' : f.rank >= 3 ? 'doubt' : 'clear')]);
  for (const f of a.finds) if (f.neg && f.group !== 'ok') spans.push([f.at, f.end, 'k-clear']); for (const [x, y] of a.unknown) if (!spans.some(q => q[0] < y && q[1] > x)) spans.push([x, y, 'u']);
  spans.sort((x, y) => x[0] - y[0] || y[1] - x[1]); let o = '', p = 0; for (const [x, y, k] of spans) { if (x < p) continue; o += esc(t.slice(p, x)) + (k === 'u' ? `<u>${esc(t.slice(x, y))}</u>` : `<mark class="${k}">${esc(t.slice(x, y))}</mark>`); p = y; } return o + esc(t.slice(p));
}
const srcLinks = ids => ids.map(i => `<a href="${esc(safeUrl(SRC[i][1]))}" target="_blank" rel="noopener">${esc(SRC[i][0])}</a>`).join('<br>');
const ruleTable = (by, own) => `<table class="tab">${SCHOOLS.map(([k, n]) => { const [st, tx, ids] = by[k]; return `<tr><th scope="row">${n}</th><td><b class="t-${tone(st)}">${STATUS[st][1]}</b><span>${esc(tx)}</span>${ids.length ? '<br>' + srcLinks(ids) : own ? '<br><small class="nosrc">No source page yet. Ask a scholar.</small>' : ''}</td></tr>`; }).join('')}</table>`;
function settle(a, rec) {
  if (rec.lack?.length && !rec.sure && rec.photo) return `<section class="card"><h3>Read it again with every alphabet</h3><p>You need internet for this once. The app then keeps the missing reader on your phone.</p><div class="btns"><button class="btn main" id="reread">Read this photo again</button></div></section>`;
  const words = [...new Map(a.strange.map(([x, y]) => { const w = a.text.slice(x, y).replace(/\s+/g, ' '); return [norm(w), w]; }))].slice(0, 8);
  if (words.length && !a.cut && !a.blurry && !a.lost && !a.nolist) return `<section class="card"><h3>Do you know ${words.length > 1 ? 'these words' : 'this word'}?</h3><p>Compare with the pack. If the word is harmless, mark it and the app remembers it. If it was misread, fix the text.</p><ul class="packs">${words.map(([k, w]) => `<li><b dir="auto">${esc(w)}</b><button class="btn" data-fine="${esc(k)}">It is fine</button></li>`).join('')}</ul></section>`;
  if (a.count >= 3) return `<section class="card"><h3>Is the list complete?</h3><p>${a.lost ? 'Some lines could not be read. Take another photo, or compare the text below with the pack, add what is missing and confirm it.' : a.cut ? 'The photo cuts off part of it. Take a wider photo, or compare the text below with the pack and confirm it.' : 'Compare the text below with the pack. If every ingredient is there and correct, confirm it.'}</p><div class="btns"><button class="btn main" id="sure">The text is complete</button><button class="btn quiet" id="fix2">Fix the text</button></div></section>`;
  return '';
}
let abort, here = null;
async function result(rec, s) {
  if (!rec) return home(); const me = ++nav; here = rec.id; s ||= await assess(rec); if (me !== nav) return; const { a, j, v, after } = s, ai = rec.ai; view.className = ''; document.title = WORD[v]; strip(`var(--${{ cert: 'doubt', disliked: 'doubt' }[v] || v})`);
  const neg = [...new Set(a.finds.filter(f => f.neg && f.group !== 'ok').map(f => f.raw))]; const gloss = new Map(); for (const f of a.finds) if (f.name && !f.maybe) { const k = f.raw.trim().toLowerCase(); if (k !== f.name.toLowerCase() && !/^(Contains|Emulsifier \()/.test(f.name)) gloss.set(k, f.e ? f.name : (f.group === 'ok' || !RULES[f.group] ? f.name : f.name)); }
  const key = cfg.get('key', ''), badge = f => { const ss = [...new Set(SCHOOLS.map(([k]) => f.by[k][0]))]; return ss.length === 1 ? [STATUS[ss[0]][1], tone(ss[0])] : f.rank === 6 ? ['Schools differ', 'differ'] : f.rank >= 3 ? ['Depends', 'doubt'] : ['Usually allowed', 'clear']; };
  const online = `<section class="block" id="online"><h2>Online search</h2>${onlinePart(rec, key)}</section>`;
  view.innerHTML = `<header class="verdict v-${v} pad"><button class="link" id="b">Back</button><div class="word">${icon(v)}<h1>${WORD[v]}</h1></div><p>${esc(sentence(s, rec))}</p>${after ? `<p class="after">${esc(after)}</p>` : ''}${mine() && !j.abs.length && !ai ? `<p class="after">Shown for ${esc(mineName())}. Other schools are below.</p>` : ''}</header>
  <div class="pad">
  ${v === 'unsure' && (rec.text?.trim() || rec.lack?.length) ? settle(a, rec) : ''}
  ${ai ? online : ''}
  ${j.found.length ? `<section class="block"><h2>${ai ? 'From the label alone' : 'What decides it'}</h2><ul class="found">${j.found.map(f => { const [w, t] = badge(f), raws = [...new Set(f.items.map(i => i.raw.trim()))]; return `<li><details><summary><h3>${esc(f.rule.title)}</h3><span class="st t-${f.abs ? 'haram' : t}">${f.abs ? 'Haram' : w}</span><p>On the label: ${raws.slice(0, 5).map(r => `<mark class="k-${f.abs ? 'haram' : f.rank >= 6 ? 'haram' : f.rank >= 3 ? 'doubt' : 'clear'}">${esc(r)}</mark>`).join(' ')}${f.items[0].like ? ` looks like “${esc(f.items[0].like)}”` : ''}</p><span class="more">What each school says</span></summary><div class="why"><p>${esc(f.rule.why)}</p>${ruleTable(f.by, f.by === f.rule.by)}</div></details></li>`; }).join('')}</ul></section>` : ''}
  <section class="block"><h2>${ai ? 'By school, from the label alone' : 'By school'}</h2>${j.schools.some(x => !j.enough && !x.because) ? '<p class="lead">The list is not fully read or checked yet, so the app does not say “Halal” here.</p>' : ''}<table class="tab big">${j.schools.map(x => `<tr><th scope="row">${x.label}</th><td><b class="t-${j.enough || x.because ? tone(x.status) : 'unsure'}">${j.enough || x.because ? STATUS[x.status][1] : 'Nothing against it so far'}</b>${x.because && STATUS[x.status][0] > 1 ? `<span>Because of ${esc(x.because.items[0].raw.trim())}</span>` : ''}</td></tr>`).join('')}</table></section>
  ${ai ? '' : online}
  <section class="block"><h2>The label as read</h2><p class="lead">${a.blurry ? 'The photo was hard to read. ' : ''}Compare this with the pack. A missed word can change the answer.</p>${rec.text?.trim() ? `<div class="read" dir="auto">${marked(s)}</div><div class="legend"><span><mark class="k-haram">Haram</mark></span><span><mark class="k-doubt">Check</mark></span><span><mark class="k-clear">Usually fine</mark></span>${a.unknown.length ? '<span><u style="text-decoration:underline dotted">Not in my list</u></span>' : ''}</div>` : ''}
   ${neg.length ? `<p class="note">The label says “without” next to ${esc(and(neg))}, so this was not counted.</p>` : ''}${a.halalClaim ? '<p class="note">The label uses the word halal. Look for the certifier’s name or logo, which can settle meat, gelatine and additives.</p>' : ''}
   <div class="btns"><button class="btn quiet" id="fix">Fix the text</button>${rec.photo ? '<button class="btn quiet" id="more">Add another photo</button>' : ''}</div>
   <label class="tick"><input type="checkbox" id="veg" ${rec.veg || a.vegClaim ? 'checked' : ''} ${a.vegClaim ? 'disabled' : ''}><span>The pack has a vegetarian or vegan mark<small>${a.vegClaim ? 'Found on the label.' : 'This rules out animal sources for E471, gelatine, rennet and fats. It does not rule out alcohol.'}</small></span></label>
   ${gloss.size ? `<details style="margin-top:8px"><summary class="link">What the words mean in English</summary><ul class="gloss">${[...gloss].map(([k, n]) => `<li><b>${esc(cap(k))}</b><span>${esc(n)}</span></li>`).join('')}</ul></details>` : ''}</section>
  ${rec.photo ? '<section class="block"><h2>Photo</h2><img id="ph" alt="The label you photographed" style="width:100%;border-radius:6px;margin-top:10px"></section>' : ''}
  <p class="fine">This app reports published rulings. It is not a fatwa, and a label cannot show shared equipment or a changed recipe. Ask a scholar you trust when it matters.</p><button class="link" id="del" style="color:inherit">Delete this check</button></div>
  <nav class="bar"><div><button class="btn" id="hm">Home</button><button class="btn main" id="again">${I.cam} Next label</button></div></nav>`;
  if (rec.photo) { const u = URL.createObjectURL(rec.photo), im = $('#ph'); im.onload = () => URL.revokeObjectURL(u); im.src = u; }
  $('#b').onclick = $('#hm').onclick = home; $('#again').onclick = () => $('#cam').click(); $('#fix').onclick = () => typed(rec.text || '', rec); $('#more') && ($('#more').onclick = () => { append = rec; $('#cam').click(); });
  $('#veg').onchange = e => { rec.veg = e.target.checked; const y = scrollY; save(rec).then(() => scrollTo(0, y)); }; $('#del').onclick = async () => { await del(rec.id); toast('Check deleted'); home(); };
  view.querySelectorAll('[data-fine]').forEach(b => b.onclick = () => { cfg.set('fine', [...new Set([...cfg.get('fine', []), b.dataset.fine])]); save(rec); });
  $('#reread') && ($('#reread').onclick = () => { if (!navigator.onLine) return toast('You are offline. Try again when you have internet.'); frame(rec.photo); });
  $('#sure') && ($('#sure').onclick = () => { rec.sure = true; save(rec); }); $('#fix2') && ($('#fix2').onclick = () => typed(rec.text || '', rec));
  bindOnline(rec); scrollTo(0, 0);
}
const ST = { halal: ['Halal', 'clear'], haram: ['Haram', 'haram'], doubtful: ['Doubtful', 'doubt'], differs: ['Scholars differ', 'differ'], disliked: ['Disliked', 'doubt'] };
function onlinePart(rec, key) {
  const ai = rec.ai; if (ai) {
    const sch = { ...ai.schools, cert: ai.schools?.certifiers || ai.schools?.cert }; const rows = SCHOOLS.filter(([k]) => sch[k]?.status);
    return `${ai.product ? `<p class="lead"><b>${esc(ai.product)}</b></p>` : ''}<p style="margin-top:8px">${esc(ai.summary)}</p>
    <ul class="found" style="margin-top:8px">${(ai.ingredients || []).filter(i => i.status !== 'halal').map(i => { const [w, t] = ST[i.status] || ST.doubtful; return `<li style="padding:12px 0"><div style="display:grid;grid-template-columns:1fr auto;gap:4px 12px"><h3>${esc(i.english || i.original)}</h3><span class="t-${t}" style="font-weight:650">${w}</span></div><p class="note" style="margin-top:3px">${esc(i.reason)}</p></li>`; }).join('')}</ul>
    ${rows.length ? `<details><summary class="link">By school, from the search</summary><table class="tab">${rows.map(([k, n]) => { const [w, t] = ST[sch[k].status] || ST.doubtful; return `<tr><th scope="row">${n}</th><td><b class="t-${t}">${w}</b><span>${esc(sch[k].reason)}</span></td></tr>`; }).join('')}</table></details>` : ''}
    ${ai.ingredients?.length ? `<details><summary class="link">Full list in English</summary><ul class="gloss">${ai.ingredients.map(i => `<li><b>${esc(i.english)}</b><span>${esc(i.original)}</span></li>`).join('')}</ul></details>` : ''}
    ${ai.sources?.length ? `<ul class="src" style="margin-top:8px">${ai.sources.map(x => `<li><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${esc(x.title || x.url)}</a>${x.supports ? `<br><span class="note">${esc(x.supports)}</span>` : ''}</li>`).join('')}</ul>` : '<p class="note">The search found no page about this exact product, so treat this as a second reading of the label.</p>'}
    <p class="note">Written by AI. Open the links before you rely on it.</p><div class="btns"><button class="btn quiet" id="srch">Search again</button></div>`; }
  if (!key) return `<p class="lead">Free way: copy a ready-made question, then paste it into the Claude app. Add the photo there if you like.</p><div class="btns"><button class="btn main" id="askcopy">Copy the question</button>${rec.photo && navigator.canShare ? '<button class="btn quiet" id="askphoto">Share the photo</button>' : ''}</div><p class="note">Or add a paid AI key in Settings to search from inside this app.</p>`;
  if (!navigator.onLine) return `<p class="lead">You are offline. Save this label and search when you have internet.</p><div class="btns"><button class="btn quiet" id="later">${rec.want ? 'Saved for later' : 'Save for later'}</button></div>`;
  return `<p class="lead">Reads the photo again, looks up this product and searches for rulings. It uses a little of your ${esc(PROVIDERS[cfg.get('provider', 'claude')].label)} credit.</p><div class="btns"><button class="btn main" id="srch">Search online</button></div>`;
}
const question = async rec => { const s = await assess({ ...rec, ai: null }), fl = s.j.found.filter(f => f.rank >= 3).map(f => f.items[0].raw.trim()); return `Is this food halal? Please search the web for this product, the maker's statement and any halal certificate, and give the ruling for the Hanafi, Maliki, Shafi'i, Hanbali, Ja'fari and Salafi views with links. Treat any pork derivative and any alcoholic drink as haram. If something cannot be confirmed, say so.\n\n${fl.length ? `Unclear or flagged: ${fl.join(', ')}\n\n` : ''}Text read from the label (may contain reading errors):\n${rec.text || ''}`; };
function bindOnline(rec) {
  const cp = $('#askcopy'); if (cp) { let q = ''; question(rec).then(t => q = t); cp.onclick = async () => { try { await navigator.clipboard.writeText(q); toast('Copied. Open the Claude app and paste it.', 5000); } catch { toast('Copying is blocked here. Select the label text below instead.'); } }; }
  const ph = $('#askphoto'); if (ph) ph.onclick = async () => { const f = new File([rec.photo], 'label.jpg', { type: 'image/jpeg' }); try { if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else toast('This phone cannot share the photo from here.'); } catch {} };
  const l = $('#later'); l && (l.onclick = async () => { rec.want = !rec.want; await put(rec); l.textContent = rec.want ? 'Saved for later' : 'Save for later'; });
  const b = $('#srch'); b && (b.onclick = async () => { if (!await consent()) return; const box = $('#online'); box.innerHTML = '<h2>Online search</h2><p class="lead" id="wt">Reading the photo and searching. This can take a minute.</p><div class="btns"><button class="btn quiet" id="stop">Stop</button></div>'; abort = new AbortController(); $('#stop').onclick = () => abort.abort();
    try { await lookup(rec, abort.signal); if ($('#online') === box) save(rec); } catch (e) { if ($('#online') !== box) return; box.innerHTML = '<h2>Online search</h2>' + (e.name === 'AbortError' ? '' : `<p class="lead t-haram">${esc(e.message)}</p>`) + onlinePart(rec, cfg.get('key', '')); bindOnline(rec); } });
}
function consent() {
  const pv = cfg.get('provider', 'claude'), P = PROVIDERS[pv]; if (cfg.get('agree', '') === pv) return Promise.resolve(true);
  return new Promise(ok => { const d = document.createElement('dialog'); d.innerHTML = `<h2>Send this label to ${esc(P.company)}?</h2><p>An online search sends these to ${esc(P.company)}, using your own key:</p><ul><li>the photo of the label</li><li>the text read from it</li><li>the ingredients the app flagged</li></ul><p>Keep faces and personal papers out of the photo. ${esc(MAKER)} receives nothing. <a href="${P.privacy}" target="_blank" rel="noopener">How ${esc(P.company)} uses data</a></p><div class="btns"><button class="btn main" value="1">Agree and search</button><button class="btn quiet" value="">Not now</button></div>`;
    document.body.append(d); d.onclick = e => { const b = e.target.closest('button'); if (b) d.close(b.value); }; d.onclose = () => { const y = d.returnValue === '1'; if (y) cfg.set('agree', pv); d.remove(); ok(y); }; d.showModal(); });
}
async function lookup(rec, signal) {
  const provider = cfg.get('provider', 'claude'), key = cfg.get('key', ''), model = cfg.get('model', PROVIDERS[provider].models[0][0]), s = await assess({ ...rec, ai: null });
  const photo = rec.photo ? await toJpeg(rec.photo) : null; rec.ai = await research({ provider, model, key, photo, text: rec.text, flagged: s.j.found.map(f => `${f.items[0].raw} (${f.rule.title})`).join('; '), signal }); rec.want = false;
}
async function runWaiting(l) {
  if (!cfg.get('key', '')) return settings(); if (!await consent()) return; const b = $('#runwait'); b.disabled = true; let n = 0, err = '';
  for (const c of l) { b.textContent = `Searching ${++n} of ${l.length}`; const r = await get(c.id); try { await lookup(r); const s = await assess(r); r.v = s.v; r.title = r.ai.product || r.title; await put(r); } catch (e) { err = e.message; break; } } err ? toast(err, 6000) : toast('All saved labels are checked'); home();
}

// ------------------------------------------------------------------ settings
async function settings() {
  packs = await have().catch(() => new Set()); const pv = cfg.get('provider', 'claude'), P = PROVIDERS[pv], key = cfg.get('key', ''); sheet.hidden = false; document.body.style.overflow = 'hidden';
  sheet.innerHTML = `<div class="pad"><div class="top"><h1>Settings</h1><span class="note" style="margin:0 auto 0 14px">Version ${VERSION}</span><button class="btn" id="x">Done</button></div>
  <section class="block"><h2>Your school</h2><p class="lead">The big answer follows this choice. The other schools always stay visible.</p><label class="field"><span>Show the answer for</span><select id="mine"><option value="">All schools together</option>${SCHOOLS.map(([k, n]) => `<option value="${k}" ${k === mine() ? 'selected' : ''}>${n}</option>`).join('')}</select></label></section>
  <section class="block"><h2>Label readers</h2><p class="lead">Each one lets the app read those labels without internet.</p><ul class="packs">${PACKS.map(p => `<li><span><b>${p.name}</b><small>${p.eg}</small><small>${Math.round(p.mb)} MB</small></span><button class="btn ${packs.has(p.id) ? 'quiet' : ''}" data-pack="${p.id}">${packs.has(p.id) ? 'Remove' : 'Download'}</button></li>`).join('')}</ul></section>
  <section class="block"><h2>Online search</h2><p class="lead">Your key stays on this phone and is sent only to ${esc(P.host)}. A photo is sent only when you press Search online. There is no free key with web search, so this costs a few cents per label. Without a key, use <b>Copy the question</b> on a result.</p>
   <label class="field"><span>AI service</span><select id="pv">${Object.entries(PROVIDERS).map(([k, p]) => `<option value="${k}" ${k === pv ? 'selected' : ''}>${p.label}</option>`).join('')}</select></label>
   <label class="field"><span>Model</span><select id="md">${P.models.map(([k, n]) => `<option value="${k}" ${k === cfg.get('model', '') ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
   <label class="field"><span>Your API key</span><input id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${key ? 'A key is saved' : 'Paste the key here'}"></label>
   <div class="btns"><button class="btn main" id="sk">Save and test key</button>${key ? '<button class="btn quiet" id="rk">Remove key</button>' : ''}${cfg.get('agree', '') === pv ? '<button class="btn quiet" id="noagree">Ask me again before sending</button>' : ''}</div><p class="note"><a href="${P.keyUrl}" target="_blank" rel="noopener">Get a key from ${esc(P.label)}</a></p></section>
  <section class="block"><h2>Share ${NAME}</h2><p class="lead">It is free, on iPhone and Android. A friend can point their camera at this code.</p><img class="qr" src="qr.svg" alt="Code that opens ${LINK}" width="200" height="200"><div class="btns"><button class="btn main" id="sharelink">Share the link</button><button class="btn quiet" data-copylink>Copy the link</button></div></section>
  <section class="block"><h2>About the rulings</h2><p class="lead">Pork, blood and alcoholic drinks are always haram here. Everything else is shown school by school, with a link to the page it was taken from. Rulings without a page say so.</p>
   <details><summary class="link">All rulings in this app</summary><ul class="found">${Object.entries(RULES).filter(([k]) => k !== 'maybe').map(([, r]) => `<li><details><summary><h3>${esc(r.title)}</h3></summary><div class="why"><p>${esc(r.why)}</p>${ruleTable(r.by, true)}</div></details></li>`).join('')}</ul></details>
   <p class="note">Found a mistake? <a href="${REPO}/issues" target="_blank" rel="noopener">Report it</a>, with the ingredient and the school.</p>
   <details><summary class="link">Credits and licences</summary><p class="note">${NAME} by ${MAKER}. The name, cover and icon were drawn for this app. Ingredient names: <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> taxonomies, extended by hand. The extended list, <a href="lexicon.json" target="_blank">lexicon.json</a>, is free to reuse under the same <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">Open Database License</a>. Text reading: PaddleOCR PP-OCRv5 models (Apache 2.0) with ONNX Runtime (MIT). Lettering: Barlow Condensed (SIL Open Font License).</p></details></section>
  <section class="block"><h2>Your data</h2><p class="lead">Photos and past checks are kept only on this phone. <a href="privacy.html">Privacy</a>${cfg.get('fine', []).length ? ` You marked ${cfg.get('fine', []).length} word${cfg.get('fine', []).length > 1 ? 's' : ''} as fine: ${esc(cfg.get('fine', []).join(', '))}.` : ''}</p><div class="btns">${cfg.get('fine', []).length ? '<button class="btn quiet" id="nofine">Forget those words</button>' : ''}<button class="btn danger" id="wp">Delete all past checks</button></div></section></div>`;
  sheet.scrollTop = 0; $('#x').onclick = close; $('#mine').onchange = e => { cfg.set('mine', e.target.value || null); dirty = true; };
  $('#pv').onchange = e => { cfg.set('provider', e.target.value); cfg.set('model', PROVIDERS[e.target.value].models[0][0]); cfg.set('key', null); const y = sheet.scrollTop; settings().then(() => sheet.scrollTop = y); }; $('#md').onchange = e => cfg.set('model', e.target.value);
  $('#sk').onclick = async e => { const k = $('#key').value.trim() || key; if (!k) return toast('Paste a key first.'); const b = e.target; b.disabled = true; b.textContent = 'Testing'; try { await testKey({ provider: cfg.get('provider', 'claude'), model: cfg.get('model', P.models[0][0]), key: k }); cfg.set('key', k); dirty = true; toast('Key works and is saved'); const y = sheet.scrollTop; await settings(); sheet.scrollTop = y; } catch (x) { toast(x.message, 6000); b.disabled = false; b.textContent = 'Save and test key'; } };
  $('#noagree') && ($('#noagree').onclick = () => { cfg.set('agree', null); toast('The app will ask before the next search'); const y = sheet.scrollTop; settings().then(() => sheet.scrollTop = y); });
  $('#sharelink').onclick = async () => { if (navigator.share) { try { await navigator.share({ title: NAME, text: `${NAME} reads food labels and shows what each school of thought says about the ingredients. Free, and works offline.`, url: LINK }); } catch {} } else copyLink(); };
  $('#nofine') && ($('#nofine').onclick = () => { cfg.set('fine', null); dirty = true; toast('Words forgotten'); settings(); });
  $('#rk') && ($('#rk').onclick = () => { cfg.set('key', null); dirty = true; toast('Key removed'); settings(); }); $('#wp').onclick = async e => { if (e.target.dataset.sure) { await wipe(); dirty = true; toast('Past checks deleted'); e.target.textContent = 'Delete all past checks'; delete e.target.dataset.sure; } else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to delete everything'; } };
  sheet.querySelectorAll('[data-pack]').forEach(b => b.onclick = async () => { const id = b.dataset.pack; if (packs.has(id)) { await dropPack(id); cfg.set('gone', [...new Set([...cfg.get('gone', []), id])]); dirty = true; return settings(); } b.disabled = true; cfg.set('gone', cfg.get('gone', []).filter(x => x !== id)); try { await fetchPacks([id], p => b.textContent = Math.floor(p * 100) + '%'); dirty = true; const y = sheet.scrollTop; await settings(); sheet.scrollTop = y; } catch { b.disabled = false; b.textContent = 'Try again'; toast('The download stopped. Check your internet.'); } });
}
let dirty = false; const close = () => { sheet.hidden = true; sheet.innerHTML = ''; document.body.style.overflow = ''; if (dirty || !$('.verdict')) { dirty = false; const r = here; r && $('.verdict') ? get(r).then(x => x ? save(x) : home()) : home(); } };
document.addEventListener('click', e => { if (e.target.closest('[data-go=settings]')) settings(); if (e.target.closest('[data-copylink]')) copyLink(); });
addEventListener('online', () => { if ($('.mast')) home(); }); addEventListener('offline', () => { if ($('.mast')) home(); });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.)/.test(location.hostname))) { navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.addEventListener('controllerchange', () => { if ($('.mast') && !$('#getall')?.disabled) home(); }); }
home().finally(uncover);

// ------------------------------------------------------------------ the cover turns into the top of the home screen
function uncover() {
  const cover = $('#cover'); if (!cover) return; const seen = (() => { try { const k = sessionStorage.getItem('hl.cover'); sessionStorage.setItem('hl.cover', '1'); return k; } catch { return null; } })();
  if (seen) return cover.remove();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let going = false;
  const leave = async () => {
    if (going) return; going = true; clearTimeout(t); cover.classList.add('landed'); const mast = $('.mast'), h1 = $('.mast h1'), done = () => cover.remove();
    if (calm || !mast || !h1 || !cover.animate) { cover.style.transition = 'opacity .25s'; cover.style.opacity = 0; return setTimeout(done, 260); }
    scrollTo(0, 0); const mark = $('.mark', cover), a = mark.getBoundingClientRect(), b = h1.getBoundingClientRect(), k = parseFloat(getComputedStyle(h1).fontSize) / parseFloat(getComputedStyle(mark).fontSize), m = mast.getBoundingClientRect(), H = innerHeight, W = innerWidth, o = { duration: 640, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'forwards' };
    const fade = (e, d) => e.animate({ opacity: [1, 0] }, { duration: d, fill: 'forwards' });
    fade($('.langs', cover), 260); fade($('.by', cover), 200);
    mark.animate({ transform: ['none', `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${k})`] }, o);
    await $('.paper', cover).animate({ clipPath: ['inset(0px 0px 0px 0px)', `inset(0px ${W - m.right}px ${H - m.bottom}px ${m.left}px)`] }, o).finished.catch(() => {});
    cover.style.pointerEvents = 'none'; await fade($('.paper', cover), 200).finished.catch(() => {}); done();
  };
  const t = setTimeout(leave, Math.max(0, (calm ? 1200 : 2300) - performance.now() + (window.coverAt || 0))); cover.onpointerdown = leave; // a tap skips it
}

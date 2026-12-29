// Finds ingredients in label text, in any of the supported languages, without internet.
const FOLD = { 'ß': 'ss', 'æ': 'ae', 'ø': 'o', 'œ': 'oe', 'ł': 'l', 'đ': 'd', 'ı': 'i', 'ð': 'd', 'þ': 'th', '’': "'", '‘': "'", 'ʼ': "'", '`': "'",
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ئ': 'ي', 'ک': 'ك', 'ة': 'ه', 'ہ': 'ه', 'ھ': 'ه', 'ۃ': 'ه', 'ۂ': 'ه', 'ؤ': 'و', 'ں': 'ن', 'ـ': '',
  '\u200c': ' ', '\u200d': '', '\u200b': '', '\u200f': '', '\u200e': '', '\u00ad': '' };
const foldAll = s => { let o = ''; for (const c of s) o += c in FOLD ? FOLD[c] : c; return o; };
export function norm(s) {
  s = foldAll(s.normalize('NFKC').toLowerCase()).normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').normalize('NFC');
  return foldAll(s).normalize('NFC').replace(/[^\p{L}\p{N}\p{M}\u0900-\u097f\u0e00-\u0e7f]+/gu, ' ').replace(/\s+/g, ' ').trim();
}
const NS = '\\u3040-\\u30ff\\u3400-\\u9fff\\uac00-\\ud7af\\u0e00-\\u0e7f\\uff66-\\uff9f\\u3005';
const isNS = c => /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f\uff66-\uff9f\u3005]/.test(c);
const RX = (list) => new RegExp('^(?:' + list.trim().split(/\s+/).map(w => w.endsWith('*') ? w.slice(0, -1) + '.*' : w).join('|') + ')$', 'u');

const HEAD = `ingredients ingredient ingredienti ingredientes ingredienten ingredienser ingredienti: zutaten ainekset ainesosat skladniki sklad slozeni zlozenie sestavine sastojci sestava osszetevok ingrediente ingredients: съставки состав ингредиенты склад складники συστατικα icindekiler bilesenler sudedamosios sudetis sastavdalas sastavs koostisosad koostis المكونات مكونات المحتويات تركيبات اجزاء اجزا اجزاي रचना सामग्री अवयव संघटक bahan komposisi רכיבים מרכיבים innihald ingredientsliste`.split(/\s+/).map(norm);
const HEAD_NS = ['配料表', '配料', '原料', '成分', '原材料名', '原材料', '名称', '원재료명', '원재료', '성분', 'ส่วนประกอบ', 'ส่วนผสม'];
const HEAD_SUB = ['المكونات', 'مكونات', 'اجزاء', 'تركيبات', 'सामग्री'].map(norm);
const END = ['valori nutrizionali', 'dichiarazione nutrizionale', 'informazioni nutrizionali', 'valori medi', 'nutrition information', 'nutrition facts', 'nutrition declaration', 'nutritional information', 'typical values', 'nahrwert', 'nahrwerte', 'nahrwertangaben', 'nahrwertinformation', 'valeurs nutritionnelles', 'information nutritionnelle', 'informations nutritionnelles', 'declaration nutritionnelle', 'informacion nutricional', 'valores nutricionales', 'declaracao nutricional', 'informacao nutricional', 'voedingswaarde', 'naringsvarde', 'naeringsindhold', 'naeringsinnhold', 'ravintosisalto', 'wartosc odzywcza', 'vyzivove udaje', 'nutricni hodnoty', 'tapertek', 'valori nutritionale', 'пищевая ценность', 'поживна цінність', 'хранителна стойност', 'διατροφικη', 'besin degerleri', 'enerji ve besin', 'energia', 'energy', 'brennwert', 'القيمه الغذائيه', 'حقايق غذاييه', 'da consumarsi', 'conservare in', 'conservare', 'modalita di conservazione', 'consigli', 'modo d uso', 'best before', 'use by', 'store in', 'storage', 'keep refrigerated', 'serving suggestion', 'suitable for', 'mindestens haltbar', 'kuhl lagern', 'kuhl und trocken', 'a consommer', 'a conserver', 'conservar', 'consumir preferentemente', 'net weight', 'peso netto', 'da consumare', 'consumare preferibilmente', 'tenere in', 'in luogo fresco', 'confezionato', 'prodotto e confezionato', 'prodotto in', 'prodotto e distribuito', 'distribuito da', 'importato da', 'imported by', 'made in', 'packed in', 'packed by', 'lotto', 'smaltimento', 'servizio consumatori', 'numero verde', 'nutrition', 'nutrition typical', 'durchschnittliche nahrwerte', 'durchschnittliche', 'valeurs moyennes', 'a conserver', 'fabrique par', 'elabore', 'hergestellt', 'vertrieb', 'fabricado por', 'elaborado por', 'consumir', 'bewaren', 'forvaras', 'opbevares', 'oppbevares', 'sailytys', 'przechowywac', 'producent', 'saklama', 'keep in', 'once opened', 'for allergens', 'produced by', 'prodotto da', 'manufactured by', 'distributed by', 'хранить', 'срок годности'].map(norm);
const TRACE = ['puo contenere', 'tracce', 'may contain', 'may also contain', 'traces', 'kann spuren', 'spuren', 'kann enthalten', 'peut contenir', 'puede contener', 'trazas', 'pode conter', 'vestigios', 'kan sporen', 'kan bevatten', 'kan innehalla', 'spar av', 'kan indeholde', 'spor af', 'kan inneholde', 'saattaa sisaltaa', 'moze zawierac', 'muze obsahovat', 'moze obsahovat', 'stopy', 'moze sadrzavati', 'lahko vsebuje', 'tartalmazhat', 'nyomokban', 'poate contine', 'urme', 'может содержать', 'следы', 'може да съдържа', 'може містити', 'μπορει να περιεχει', 'ιχνη', 'eser miktarda', 'iz miktarda', 'icerebilir', 'قد يحتوي', 'ممكن است', 'moze sadrzati', 'u tragovima', 'tragove', 'tragovima', 'moguce prisustvo', 'var saturet', 'gali tureti', 'gali buti', 'pedsaku', 'возможно наличие', 'следов', 'возможны следы', 'voib sisaldada', 'jalgi', 'eventuelles', 'dans un atelier', 'produced in a facility', 'made in a facility', 'in a factory', 'stabilimento che', 'nello stabilimento', 'prodotto in uno stabilimento'].map(norm);
const TRACE_NS = ['可能含有', '本产品生产线', '微量', '製造工場', '同じ工場', '같은 제조시설', '같은 시설', 'อาจมี'];
const NEG = RX(`no non not without free senza sans ohne kein keine sin sem zonder geen utan inga uden ingen uten ilman bez nie fara без не χωρις δεν بدون خالي لا غير ללא بغير nicht contienenno`);
const NEG_AFTER = RX(`free frei freie freier freies vrij fri fritt frie icermez icermemektedir yoktur mentes مبرا रहित मुक्त नहीं`);
const NEG_NS_BEFORE = ['不含', '无', '無', '未添加', '不添加', '무', 'ไม่มี', 'ไม่ใส่', 'ปราศจาก', 'ไม่ผสม'], NEG_NS_AFTER = ['不使用', '無添加', '무첨가', '없음', 'を含まない', 'を使用していません', '-free'];
const NA_DRINK = RX(`alkoholfrei* alcoholvrij* alkoholfri* analcolic* alkolsuz безалкогольн* bezalkohol* nealko* alkoholiton* alkoholmentes* desalcoolis* dealcohol* dealcol* entalkohol* nonalcoholic αναλκοολ*`);
const FLAV = RX(`aroma* aromi* arom* flavour* flavor* geschmack* essenza essence sabor smaak smak smag gusto gout ароматизатор* аромат* αρωμα* aromasi نكهه طعم اسانس iz`);
const PLANT = RX(`vegetal* vegetabl* vegetali vegetable plant plants pflanz* plantaard* vegetabil* kasvi* roslinn* rostlinn* biljn* novenyi* растит* рослинн* φυτικ* bitkisel* نباتي* نباتيه گياهي soia soja soya soy sojove palma palm palme girasole sunflower sonnenblumen* tournesol girasol zonnebloem* colza raps* canola cocco coconut microbial* microbic* microbien* mikrobi* mikrobiell* fungal vegetarian* vegan* vegetarisch* sintetic* synthetic* synthetisch* synthetique* cellulos* mais corn नबाती वनस्पति`);
const PLANT_NS = ['植物', '大豆', '식물', '대두', 'พืช', '微生物', '합성', '合成', 'ถั่วเหลือง'];
const PLANT_OK = new Set(['additive', 'class_emulsifier', 'fat', 'rennet', 'enzyme', 'cysteine', 'casing', 'flavour']);
const GLUE = RX(`contain* contient contengono contiene contem enthalt enthalten bevat innehaller indeholder inneholder sisaltaa zawiera obsahuje sadrzi vsebuje tartalmaz contine содержит съдържа містить περιεχει icerir yang dengan dari untuk with from made using other others natural* naturel* natur* organic* biolog* origin* origine* herkunft agricoltur* agricultur* landwirtschaft poudre polvere pulver powder* proszk* concentr* konzentr* variable proportion* percent* pourcentage* produit produkt* product* prodotto продукт* issus issu avec dans quot sulfat* sulphat* solfat* chlor* clor* phosphat* fosfat* fosforan* oxyd* oxid* ossid* fumarat* thiamin* tiamin* biotin* biotyn* pyridoxin* piridoxin* retinol* cobalamin* manganes* manganese cuivre rame kupfer copper hierro iron eisen fer selen* gluconat* glukonian* ergocalcif* phytomenad* european europea fair trade commerce equitable grown fabrique* entier* ecreme* madagascar perou espana italie doppelt* dreifach* zweifach* fach fachen okologisk* ekologisk* inkl medel past weiss gelb kontrolliert* anbau animaux exprimes issue certain variabl* minimo massimo minimum maximum potassium sodium calcium magnesium zinc ferr* vitamin* витамин* vitamine agent* acidit* corrector* correttor* selon peso weight poids total totale italia italy france germany europe union yesil diverse various divers*`);
const VEG = RX(`vegan vegano vegana vegani vegane veganer veganistisch* vegansk* vegaani* weganski* vegansky veganske veganski веган* vegetarian vegetarians vegetariano vegetariana vegetariani vegetarien* vegetarier* vegetarisch* vegetarisk* wegetarian* vegetariansk* вегетариан* vejetaryen vejetaryenler نباتيين`);
const OUTSIDE = new Set(['pork', 'drink', 'blood', 'gelatin', 'gelatin_halalspecies', 'carmine', 'sausage', 'maybe']);
const CRIT = new Set(['pork', 'drink', 'blood']);
const FUZZ = new Set(['pork', 'drink', 'blood', 'gelatin', 'carmine', 'ethanol', 'sausage']);
const NOFUZZ = new Set(['marsala', 'porter', 'muscat', 'cassis', 'sherry', 'martini', 'campari', 'madere', 'moscato', 'passito', 'lardon', 'coppa', 'plasma', 'spirit', 'alcool', 'ginebra', 'schwarte', 'enchidos', 'alcohol']);

export class Lexicon {
  constructor(j) {
    this.groups = j.groups; this.concepts = j.concepts; this.enum = j.enum; this.map = new Map(); this.ns = new Map(); this.sub = []; this.maxN = 1; this.fuzz = []; const glue = new Set(j.glue);
    for (const line of j.phrases.split('\n')) {
      const t = line.indexOf('\t'), k = line.slice(0, t), v = line.slice(t + 1).split(';').map(x => { const [c, l] = x.split(':'); return { c: +c, l: l.split('.') }; });
      if (isNS(k[0]) || isNS(k[k.length - 1])) { const f = k[0]; if (!this.ns.has(f)) this.ns.set(f, []); this.ns.get(f).push([k.replace(/ /g, ''), v]); continue; }
      this.map.set(k, v); const n = k.split(' ').length; if (n > this.maxN) this.maxN = Math.min(9, n);
      const g = this.g(v[0].c);
      if (/[\u0600-\u06ff\u0590-\u05ff\u0900-\u097f]/.test(k) && glue.has(k)) this.sub.push([k, v, g !== 'ok']);
      if (FUZZ.has(g) && n === 1 && k.length >= 6 && /^[a-z]+$|^[\u0370-\u04ff]+$/.test(k) && !NOFUZZ.has(k)) this.fuzz.push([k, v]);
    }
    for (const a of this.ns.values()) a.sort((x, y) => y[0].length - x[0].length);
    this.words = new Set(); for (const k of this.map.keys()) for (const w of k.split(' ')) if (w.length >= 4) this.words.add(w);
    this.sub.sort((a, b) => b[0].length - a[0].length);
    this.stem = new Map(); for (const [s, c, l] of j.stems) { if (!this.stem.has(s)) this.stem.set(s, []); this.stem.get(s).push({ c, l: [l] }); if (FUZZ.has(this.g(c)) && s.length >= 6 && !NOFUZZ.has(s)) this.fuzz.push([s, [{ c, l: [l] }], 1]); }
  }
  g(c) { return this.groups[this.concepts[c][1]]; }
  name(c) { return this.concepts[c][0]; }
}

const near1 = (a, b) => { // edit distance <= 1
  const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false; let i = 0, j = 0, d = 0;
  while (i < la && j < lb) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (la > lb) i++; else if (lb > la) j++; else { if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; } } }
  return d + (la - i) + (lb - j) <= 1;
};

export function analyse(raw, lex) {
  let text = raw.replace(/\r/g, '');
  // words split over two lines with a hyphen: keep offsets by blanking the hyphen and break
  const toks = []; let seg = 0, sub = 0, sent = 0, blk = 0;
  const re = new RegExp(`[${NS}](?:\\n?[${NS}])*|[\\p{L}\\p{N}\\p{M}\\u200c]+|[^\\p{L}\\p{N}\\p{M}\\s]|\\n\\n+`, 'gu'); let m, last = null;
  while ((m = re.exec(text))) {
    const s = m[0], at = m.index;
    if (/^\n/.test(s)) { seg++; sub++; sent++; blk++; continue; }
    if (!/[\p{L}\p{N}\p{M}]/u.test(s[0])) {
      if (/[,;،、，；؛•·|*]/.test(s)) { if (s === ',' && /\d/.test(text[at - 1] || '') && /\d/.test(text[at + 1] || '')) continue; seg++; sub++; }
      else if (/[.。।]/.test(s)) { if (/\d/.test(text[at - 1] || '') && /\d/.test(text[at + 1] || '')) continue; if (/^[.。।]\s*(\S|$)/.test(text.slice(at))) { const w = last && !last.ns ? last.n : ''; if (w.length > 2 || !last) sent++; seg++; sub++; } }
      else if (/[:：]/.test(s)) sub++;
      continue;
    }
    if (isNS(s[0])) { last = { ns: true, raw: s, at, end: at + s.length, seg, sub, sent, blk, n: '' }; toks.push(last); continue; }
    // rejoin "gela-\ntina"
    if (last && !last.ns && /^-\s?\n\s*$/.test(text.slice(last.end, at)) && /^\p{Ll}/u.test(s)) { last.end = at + s.length; last.raw += s; last.n = norm(last.raw); last.joined = true; continue; }
    for (const w of norm(s).split(' ')) if (w) { last = { n: w, raw: s, at, end: at + s.length, seg, sub, sent, blk }; toks.push(last); }
  }
  const N = toks.length, hits = [];
  const take = (i, k, cands, extra) => { const h = { i, k, at: toks[i].at, end: toks[i + k - 1].end, seg: toks[i].seg, sent: toks[i].sent, cands, key: toks.slice(i, i + k).map(t => t.n).join(' '), ...extra }; for (let j = i; j < i + k; j++) toks[j].hit = h; hits.push(h); return h; };

  // ---- E-numbers
  const enumAt = (at, end, code) => { const c = lex.enum[code] ?? lex.enum[code.replace(/[a-h]$/, '')]; if (c === undefined) return false; const i = toks.findIndex(t => t.end > at), j = toks.findLastIndex(t => t.at < end); if (i < 0 || j < i || toks[i].hit) return false; take(i, j - i + 1, [{ c, l: ['xx'] }], { e: 'E' + code, at, end }); return true; };
  for (const x of text.matchAll(/(?<![\p{L}\p{N}])(?:[EeЕеΕε]\s?[-.]?\s?|INS\s?|SIN\s?|INS\.\s?)(\d{3,4})\s?([a-hA-H](?![\p{L}\p{N}]))?(?!\p{N})/gu)) enumAt(x.index, x.index + x[0].length, x[1] + (x[2] || '').toLowerCase());
  for (const x of text.matchAll(/[(（\[]([^()（）\[\]]{3,60})[)）\]]/g)) {
    const parts = [...x[1].matchAll(/(\d{3,4})\s?([a-h])?(?:\([ivx]+\))?/gi)]; const rest = x[1].replace(/(?:INS|SIN|E)?\s?\d{3,4}\s?[a-h]?(?:\([ivx]+\))?/gi, '').replace(/[\s,、，;/&+\-.和]|and/g, '');
    if (!parts.length || rest) continue; if (/%/.test(x[1])) continue;
    for (const p of parts) enumAt(x.index + 1 + p.index, x.index + 1 + p.index + p[0].trimEnd().length, p[1] + (p[2] || '').toLowerCase());
  }

  // ---- words in scripts written without spaces
  const kana2 = (s, i, L) => { const w = s.slice(i, i + L); if (L > 2 || !/^[\u3040-\u30ff]+$/.test(w) || w === 'ハム') return true; const cls = /[\u30a0-\u30ff]/.test(w) ? /[\u30a1-\u30ff]/ : /[\u3041-\u309f]/; return !cls.test(s[i - 1] || '') && !cls.test(s[i + L] || ''); };
  for (let i = 0; i < N; i++) if (toks[i].ns) {
    const t = toks[i]; let s = '', map = []; let o = t.at; for (const ch of t.raw) { if (ch !== '\n') for (const c of norm(ch) || ch) { s += c; map.push(o); } o += ch.length; }
    map.push(t.end); t.n = s; t.cov = 0; t.parts = [];
    for (let p = 0; p < s.length;) {
      const list = lex.ns.get(s[p]); let f = null; if (list) for (const e of list) if (s.startsWith(e[0], p) && kana2(s, p, e[0].length)) { f = e; break; }
      if (!f) { p++; continue; }
      const L = f[0].length, h = { i, k: 1, at: map[p], end: map[p + L] ?? t.end, seg: t.seg, sent: t.sent, cands: f[1], key: f[0], ns: true, pre: s.slice(Math.max(0, p - 5), p), post: s.slice(p + L, p + L + 10) };
      hits.push(h); t.parts.push(h); t.cov += L; p += L;
    }
    t.hit = t.parts.length ? t.parts[0] : null; t.share = s.length ? t.cov / s.length : 1;
  }

  // ---- words in scripts written with spaces: longest phrase first, then word stems, then glued words
  const look = w => lex.map.get(w);
  const stemOf = w => { for (let L = Math.min(w.length, 18); L >= 3; L--) { const e = lex.stem.get(w.slice(0, L)); if (e) return e; } return null; };
  const fixDigits = w => /\d/.test(w) && /\p{L}/u.test(w) ? [w.replace(/0/g, 'o').replace(/1/g, 'l').replace(/5/g, 's').replace(/8/g, 'b'), w.replace(/0/g, 'o').replace(/1/g, 'i').replace(/5/g, 's')] : [];
  for (let i = 0; i < N; i++) {
    const t = toks[i]; if (t.ns || t.hit) continue; let done = false;
    for (let k = Math.min(lex.maxN, N - i); k >= 1 && !done; k--) {
      if (k > 1) { let ok = true; for (let j = i; j < i + k; j++) if (toks[j].ns || toks[j].hit || toks[j].sub !== t.sub) { ok = false; break; } if (!ok) continue; }
      const key = toks.slice(i, i + k).map(x => x.n).join(' '); let e = look(key);
      if (!e && k === 1) { for (const f of fixDigits(t.n)) if ((e = look(f) || stemOf(f))) break; e = e || stemOf(t.n); if (!e && /^(ال|و|وال|بال|لل|ب)/.test(t.n)) e = look(t.n.replace(/^(وال|بال|ال|لل|و|ب)/, '')); if (!e && t.n.length > 4 && /s$/.test(t.n)) e = look(t.n.slice(0, -1)); }
      if (e) { const h = take(i, k, e); if (k === 1 && !look(key)) h.stem = true; i += k - 1; done = true; }
    }
    if (done || /^\d+$/.test(t.n)) continue;
    if (/[\u0600-\u06ff\u0590-\u05ff\u0900-\u097f]/.test(t.n) && t.n.length >= 5) { // glued words
      const found = []; let rest = t.n; for (const [k, v] of lex.sub) { const p = rest.indexOf(k); if (p >= 0) { found.push([k, v]); rest = rest.slice(0, p) + '\u0000'.repeat(k.length) + rest.slice(p + k.length); } if (found.length > 5) break; }
      if (found.length) { t.hit = {}; for (const [k, v] of found) hits.push(t.hit = { i, k: 1, at: t.at, end: t.end, seg: t.seg, sent: t.sent, cands: v, key: k, glued: true }); }
    } else if (/^[a-z]+$|^[\u0370-\u04ff]+$/.test(t.n) && t.n.length >= 9) {
      for (const [k, v] of lex.fuzz) if (k.length >= 6 && t.n.includes(k)) { take(i, 1, v, { glued: true }); break; }
    }
  }

  // ---- which languages is this part of the label in?
  hits.sort((a, b) => a.i - b.i || a.at - b.at);
  const W = 16, langAt = i => {
    const sc = {}; for (const h of hits) { if (Math.abs(h.i - i) > W || h.e) continue; const ls = new Set(h.cands.flatMap(c => c.l)); if (ls.has('xx') && ls.size === 1) continue; const w = (h.key.length >= 4 ? 1 : .3) * (1 + Math.min(3, h.k - 1) * .5) / Math.sqrt(ls.size); for (const l of ls) if (l !== 'xx') sc[l] = (sc[l] || 0) + w; }
    const top = Math.max(0, ...Object.values(sc)); return { sc, top };
  };
  const SEV = ['pork', 'drink', 'blood', 'sausage', 'gelatin', 'meat', 'ethanol'];
  const cache = new Map(), langs = {};
  for (const h of hits) {
    if (h.e) { h.c = h.cands[0].c; h.g = lex.g(h.c); continue; }
    const key = h.i; let L = cache.get(key); if (!L) cache.set(key, L = langAt(h.i));
    const need = !h.ns && h.key.length <= 3 ? .8 : .55, ok = c => c.l.includes('xx') || c.l.some(l => (L.sc[l] || 0) >= L.top * need), cs = h.cands.filter(ok);
    if (!h.ns && h.key.length <= 3 && h.cands.length === 1 && h.cands[0].l.length === 1 && h.cands[0].l[0] !== 'xx' && (L.sc[h.cands[0].l[0]] || 0) <= .31) { h.drop = true; h.c = h.cands[0].c; h.g = lex.g(h.c); continue; }
    let pick;
    if (cs.length) { const best = c => c.l.includes('xx') ? L.top * .9 : Math.max(...c.l.map(l => L.sc[l] || 0)); const mx = Math.max(...cs.map(best)); const near = cs.filter(c => best(c) >= mx * .9); near.sort((a, b) => { const x = SEV.indexOf(lex.g(a.c)), y = SEV.indexOf(lex.g(b.c)); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }); pick = near[0]; }
    else if (h.stem) { pick = h.cands[0]; if (L.top >= 2 || !CRIT.has(lex.g(pick.c))) h.drop = true; else h.maybe = true; }
    else { pick = h.cands[0]; const len = h.key.length; if (len <= 3) { h.drop = true; } else if (len <= 5 && CRIT.has(lex.g(pick.c))) h.maybe = true; else if (len <= 7 && !h.key.includes(' ') && !CRIT.has(lex.g(pick.c)) && !['ok', 'gelatin'].includes(lex.g(pick.c))) h.drop = true; }
    h.c = pick.c; h.g = lex.g(h.c);
    for (const l in L.sc) if (L.sc[l] === L.top) langs[l] = (langs[l] || 0) + 1;
  }

  // ---- where does the ingredient list start and stop?
  const ended = new Array(N).fill(false), zone = new Array(N).fill(null), trace = new Array(N).fill(false); let cur = null, header = false, traceSent = -1;
  const seqAt = (i, list) => list.some(p => { const w = p.split(' '); for (let j = 0; j < w.length; j++) if (!toks[i + j] || toks[i + j].n !== w[j]) return false; return true; });
  for (let i = 0; i < N; i++) {
    const t = toks[i];
    if (t.ns ? HEAD_NS.some(h => t.n.startsWith(norm(h))) : (HEAD.includes(t.n) || HEAD_SUB.some(h => t.n.startsWith(h)))) { cur = true; header = true; t.head = true; }
    else if (!t.ns && cur !== false && seqAt(i, END)) cur = false;
    if (t.ns ? TRACE_NS.some(x => t.n.includes(norm(x).replace(/ /g, ''))) : seqAt(i, TRACE)) traceSent = t.sent;
    zone[i] = cur; ended[i] = cur === false || cur === null; trace[i] = traceSent === t.sent;
  }

  // ---- adverts and storage advice are sentences, ingredient lists are not: tell them apart
  const real = t => t.ns ? t.share >= .5 : !!(t.hit && !t.hit.drop && t.hit.g !== 'stop' && t.hit.g !== 'class');
  const tally = key => { const m = new Map(); for (const t of toks) { if (t.head || /^\d+$/.test(t.n)) continue; const k = t[key]; const e = m.get(k) || { w: 0, c: 0 }; const x = t.ns ? Math.max(1, t.n.length / 4) : 1; e.w += x; if (real(t)) e.c += x; m.set(k, e); } return m; };
  const bySeg = tally('seg'), bySent = tally('sent'), isProse = t => { const a = bySeg.get(t.seg), b = bySent.get(t.sent); return !!(a && a.w >= 6 && a.c / a.w < .45) || !!(b && b.w >= 8 && b.c / b.w < .42); };
  let guessed = false, nolist = false;
  if (!header) { // no word like "Ingredients" in the photo: use the parts that look like a list
    // "salt 0.6 g" is a line of the nutrition table, not an ingredient
    const num = new Set(), unit = new Set(); for (const t of toks) { if (/^\d/.test(t.n)) num.add(t.seg); if (/^(\d+)?(g|gr|mg|mcg|µg|kcal|kj|г|мг|غ|جم|جرام|克|毫克|千焦)$/.test(t.n)) unit.add(t.seg); } const weighed = t => num.has(t.seg) && unit.has(t.seg);
    const lists = new Map(); for (const t of toks) { if (isProse(t)) continue; const e = lists.get(t.blk) || new Set(); if (real(t) && !weighed(t)) e.add(t.seg); lists.set(t.blk, e); }
    const good = new Set([...lists].filter(([, e]) => e.size >= 3).map(([b]) => b));
    guessed = true; nolist = !good.size; let open = true, b = -1; for (let i = 0; i < N; i++) { const t = toks[i]; if (t.blk !== b) { b = t.blk; open = !good.size || good.has(b); } if (!t.ns && seqAt(i, END)) open = false; zone[i] = open && (!good.size || !isProse(t)); ended[i] = !open; }
  } else { // after the first full stop of the list, full sentences are not ingredients
    let first = -1; for (let i = 0; i < N; i++) { if (toks[i].head) { first = toks[i].sent; continue; } if (zone[i] && first >= 0 && toks[i].sent > first && isProse(toks[i])) zone[i] = false; }
  }
  const bounded = header || guessed, prose = toks.map(t => isProse(t));

  // ---- context: "without", "flavour", "vegetable origin", traces
  const T = j => toks[j], same = (j, h) => T(j) && T(j).seg === h.seg;
  const veg = []; let halalClaim = false, na = false;
  for (let i = 0; i < N; i++) {
    const t = toks[i];
    if (!t.ns && VEG.test(t.n)) { let neg = false; for (let j = Math.max(0, i - 6); j < i; j++) if (NEG.test(T(j).n) && T(j).sent === t.sent) neg = true; veg.push(!neg); }
    if (/^(halal|halaal|helal|حلال|हलाल)$/.test(t.n) || (t.ns && /清真|ハラール|ハラル|할랄|ฮาลาล/.test(t.n))) { const p = T(i - 1); if (!(p && NEG.test(p.n))) halalClaim = true; }
  }
  const out = [];
  for (const h of hits) {
    if (h.drop) continue;
    const from = h.i, to = h.i + h.k - 1, around = (b, a) => { const r = []; for (let j = from - b; j <= to + a; j++) if ((j < from || j > to) && same(j, h)) r.push(T(j)); return r; };
    if (h.ns) {
      if (NEG_NS_BEFORE.some(x => h.pre.endsWith(norm(x).replace(/ /g, ''))) || NEG_NS_AFTER.some(x => h.post.startsWith(norm(x).replace(/ /g, '')))) h.neg = true;
      const ctx = toks.filter(t => t.seg === h.seg && Math.abs(t.i ?? 0) >= 0 && t.ns).map(t => t.n).join(' ');
      if (h.g === 'drink' && /^(香料|香精|风味|風味|味|향|フレーバー)/.test(h.post)) h.g = 'drinkflavour';
      if (PLANT_OK.has(h.g) && PLANT_NS.some(x => (h.pre + '|' + h.post).includes(x) || ctx.includes(x) && ctx.length < 24)) h.plant = true;
    } else {
      for (const t of around(4, 0)) if (NEG.test(t.n) && !(t.hit && t.hit !== h && t.n.length > 3)) h.neg = true;
      const nx = T(to + 1); if (nx && same(to + 1, h) && NEG_AFTER.test(nx.n)) h.neg = true;
      const nb = around(3, 3).map(t => t.n);
      if (h.g === 'drink' && nb.some(w => NA_DRINK.test(w)) || (h.g === 'drink' && around(0, 4).some((t, j, a) => NEG.test(t.n) && a[j + 1] && /^al[ck]o/.test(a[j + 1].n)))) { h.g = 'beer_na'; h.neg = false; na = true; }
      if (h.g === 'ethanol' && h.neg && around(4, 0).some(t => t.hit && t.hit.g === 'beer_na')) h.neg = true;
      if ((h.g === 'drink' || h.g === 'pork') && nb.some(w => FLAV.test(w)) && !h.key.includes(' ')) h.g = h.g === 'drink' ? 'drinkflavour' : (nb.some(w => /^natur/.test(w)) ? 'pork' : 'porkflavour');
      if (PLANT_OK.has(h.g) && around(5, 6).some(t => PLANT.test(t.n)) || (PLANT_OK.has(h.g) && h.key.split(' ').some(w => PLANT.test(w)))) h.plant = !around(5, 6).some(t => /^(animal|animale|animali|animaux|animales|animais|tierisch|dierlijk|zwierzec|zivocis|zivalsk|zivotinj|allati|животн|тварин|ζωικ|hayvansal|elainper|animalsk|animalisk)/.test(t.n));
      if (h.g === 'gelatin') { const a = around(4, 4); if (a.some(t => /^(beef|bovin|bovino|bovina|bovine|bovini|manzo|vitello|rind|rinder|boeuf|vacun|vacuno|ternera|sigir|wolow|hovez|marha|говяж|halal|chicken|pollo|poulet|huhn|poultry|okse|storfe|not$|nota|naut|naudan|βοει)/.test(t.n))) h.g = 'gelatin_halalspecies'; if (a.some(t => /^(fish|pesce|poisson|fisch|pescado|peixe|vis|fisk|ryb|balik)/.test(t.n))) h.plant = true; }
    }
    if (h.g === 'ok' && /gl[iy][ck]er|ester|stear|fett|gras|grass/.test(h.key) && h.key.split(' ').some(w => PLANT.test(w)) && around(0, 3).some(t => /^(animal|tierisch|dierlijk|животн|zwierz)/.test(t.n))) h.g = 'additive';
    if (T(from) && around(5, 5).some(t => /^(halal|halaal|helal|حلال)$/.test(t.n))) h.halal = true;
    if (h.g === 'class_emulsifier') { let j = to + 1, spec = false; for (; j <= to + 4 && T(j); j++) { if (T(j).seg > h.seg + 0 && !/[(:]/.test(text.slice(h.end, T(j).at))) break; const x = T(j).hit; if (x && x !== h && !x.drop && x.g !== 'class') { spec = true; break; } if (PLANT.test(T(j).n)) spec = true; } if (h.ns) spec = spec || /^[(（:：]/.test(text.slice(h.end).trimStart()); if (spec) continue; h.g = 'additive'; }
    if (h.g === 'class' || h.g === 'stop') continue;
    if (trace[h.i] && !toks[h.i].head) { if (CRIT.has(h.g)) h.trace = true; else continue; }
    h.out = bounded && !zone[h.i] && !(prose[h.i] && !ended[h.i] && (h.g === 'pork' || h.g === 'blood')); // pork named in a sentence still counts
    if (h.out && !OUTSIDE.has(h.g)) continue;
    out.push(h);
  }
  // "돼지고기", "सूअर का मांस": the general word for meat beside a pork word adds nothing
  for (let k = out.length - 1; k >= 0; k--) { const h = out[k]; if (h.g !== 'meat' || h.k > 1) continue; if (/^(meat|Lamb, goat or unnamed meat)/i.test(lex.name(h.c)) && out.some(o => o !== h && (o.g === 'pork' || (o.g === 'meat' && o.c !== h.c)) && o.seg === h.seg && (Math.abs(o.end - h.at) <= 6 || Math.abs(h.end - o.at) <= 6))) out.splice(k, 1); }
  // "12% vol"
  for (const x of text.matchAll(/(\d{1,2}(?:[.,]\d+)?)\s*%\s*(?:vol|abv|alc)/gi)) if (parseFloat(x[1].replace(',', '.')) > .5) out.push({ at: x.index, end: x.index + x[0].length, g: 'drink', c: -1, name: `Alcoholic drink (${x[1]}% alcohol)`, key: x[0], i: 0 });

  // ---- possible misreadings of a serious word
  const plausible = new Set(Object.keys(langs));
  for (let i = 0; i < N; i++) {
    const t = toks[i]; if (t.ns || t.hit || t.head || (bounded && !zone[i]) || t.n.length < 6 || !/^\p{L}+$/u.test(t.n) || trace[i]) continue;
    for (const [k, v, st] of lex.fuzz) { if (st && t.n.length > k.length + 4) continue; const cand = st ? t.n.slice(0, k.length + (t.n.length > k.length ? 1 : 0)) : t.n; if (near1(cand, k) || (st && near1(t.n.slice(0, k.length), k))) { if (!v.some(c => c.l.includes('xx') || c.l.some(l => plausible.has(l)))) continue; out.push({ at: t.at, end: t.end, i, g: 'maybe', like: k, was: lex.g(v[0].c), c: v[0].c, key: t.n, out: bounded && !zone[i] }); t.fz = true; break; } }
  }

  // ---- how much of the list did we understand?
  let known = 0, total = 0; const unknown = [];
  for (let i = 0; i < N; i++) {
    const t = toks[i]; if (bounded && !zone[i]) continue; if (t.head || trace[i]) continue;
    if (t.ns) { total += Math.max(1, t.n.length / 3); known += t.share * Math.max(1, t.n.length / 3); if (t.share < .3 && t.n.length > 1) unknown.push([t.at, t.end]); continue; }
    if (t.n.length < 4 || /^\d/.test(t.n)) continue; total++; if ((t.hit && !t.hit.drop) || lex.words.has(t.n) || GLUE.test(t.n) || PLANT.test(t.n) || VEG.test(t.n)) known++; else unknown.push([t.at, t.end]);
  }
  // items between commas where nothing at all was recognised: these must block a clean answer
  const items = new Map(); for (let i = 0; i < N; i++) { const t = toks[i]; if ((bounded && !zone[i]) || t.head || trace[i]) continue; if (!items.has(t.seg)) items.set(t.seg, []); items.get(t.seg).push(t); }
  const strange = [];
  for (const ts of items.values()) {
    if (ts.some(t => t.ns)) { for (const t of ts) if (t.ns) { const gap = t.n.length - t.cov; if (gap >= 2 && t.share < .5) strange.push([t.at, t.end]); } continue; }
    const body = ts.filter(t => t.n.length >= 4 && !(t.hit && t.hit.g === 'stop') && !/^\d/.test(t.n) && !GLUE.test(t.n) && !PLANT.test(t.n) && !VEG.test(t.n));
    if (body.length && !ts.some(t => t.hit && !t.hit.drop && t.hit.g !== 'stop')) strange.push([body[0].at, body[body.length - 1].end]);
  }
  const okHits = hits.filter(h => !h.drop && h.g !== 'stop' && h.g !== 'class' && (!bounded || zone[h.i]));
  const inList = (from, to) => !bounded || toks.some((t, i) => t.at < to && t.end > from && (zone[i] || t.head));
  const top = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
  return { text, finds: out.map(h => ({ at: h.at, end: h.end, group: h.g, name: h.name || lex.name(h.c), e: h.e, raw: text.slice(h.at, h.end).replace(/\s*\n\s*/g, h.ns ? '' : ' '), neg: !!h.neg, trace: !!h.trace, plant: !!h.plant, halal: !!h.halal, out: !!h.out, maybe: !!h.maybe || h.g === 'maybe', like: h.like, was: h.was })),
    header, nolist, inList, share: total ? known / total : 0, total: Math.round(total), count: okHits.length, unknown, strange, langs: top, vegClaim: veg.length > 0 && veg.every(Boolean), halalClaim };
}

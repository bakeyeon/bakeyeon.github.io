/* Home hero: letters of the world's scripts form a spinning globe, unroll into a Pacific-centred map,
   then analysis panels light up over it and it rolls back. Land points from assets/land-dots.js.
   The panels are decorative: their shapes echo the figures on the research page, not the data. */
(function () {
const hero = document.querySelector('.ghero');
if (!hero) return;
// ===================== panels =====================
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, at = {}, parent) => { const n = document.createElementNS(NS, tag); let st = '';
  for (const k in at) { const v = String(at[k]); if (v.startsWith('var(') && /^(fill|stroke|color)$/.test(k)) st += `${k}:${v};`; else n.setAttribute(k, v); }
  if (st) n.setAttribute('style', st); parent && parent.appendChild(n); return n; };
const tx = (p, x, y, s, at = {}) => { const t = el('text', { x, y, class: 'tick', ...at }, p); t.textContent = s; return t; };
let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const C = { cyan: 'var(--s1)', orange: 'var(--s2)', mint: 'var(--s3)', lilac: 'var(--s4)', pink: 'var(--s5)' };
const line = (p, pts, color) => el('path', { d: 'M' + pts.map(q => q.join(',')).join('L'), class: 'ln', stroke: color, color, pathLength: 1 }, p);

function grid(p, L, T, Rr, B, nx, ny) {
  for (let i = 0; i <= nx; i++) el('line', { x1: L + (Rr - L) * i / nx, x2: L + (Rr - L) * i / nx, y1: T, y2: B, class: 'grid' }, p);
  for (let i = 0; i <= ny; i++) el('line', { x1: L, x2: Rr, y1: T + (B - T) * i / ny, y2: T + (B - T) * i / ny, class: 'grid' }, p);
}
// self-similarity: one setting high throughout, the others vary item by item
(() => { const s = hero.querySelector('.g-ssim'); grid(s, 18, 4, 276, 112, 9, 4);
  ['하다', '먹다', '가다', '공부하다', '운동하다'].forEach((v, i) => tx(s, 18 + i * 60, 124, v, { 'font-size': 8 }));
  [[C.cyan, .9, .02], [C.orange, .62, .12], [C.mint, .55, .12], [C.lilac, .7, .1], [C.pink, .48, .14]].forEach(([c, base, j]) => {
    const pts = []; for (let i = 0; i < 10; i++) pts.push([18 + i * 28.6, 112 - (base + (R() - .5) * 2 * j) * 100]);
    line(s, pts, c); pts.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 1.8, fill: c, color: c, class: 'pt' }, s)); });
})();
// Q-Q plot: points on the diagonal, tails peeling off
(() => { const s = hero.querySelector('.g-qq'); grid(s, 10, 4, 156, 112, 4, 4);
  el('line', { x1: 10, y1: 112, x2: 156, y2: 4, stroke: C.orange, 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: .8 }, s);
  for (let i = 0; i < 26; i++) { const t = i / 25, tail = Math.pow(Math.abs(t - .5) * 2, 3) * 14 * Math.sign(t - .5);
    el('circle', { cx: 10 + t * 146, cy: 112 - t * 108 - tail + (R() - .5) * 4, r: 2, fill: C.cyan, color: C.cyan, class: 'pt' }, s); }
})();
// accuracy gap: coefficient and interval per cohort, zero line
(() => { const s = hero.querySelector('.g-gap'); const x0 = 140;
  el('line', { x1: x0, x2: x0, y1: 2, y2: 92, stroke: C.orange, 'stroke-dasharray': '3 3', 'stroke-width': 1 }, s);
  [['AU', 0, 22], ['UK', -48, 26], ['US', -42, 28]].forEach(([k, m, ci], i) => { const y = 18 + i * 30;
    tx(s, 2, y + 3, k, { 'font-size': 10 });
    el('line', { x1: x0 + m - ci, x2: x0 + m + ci, y1: y, y2: y, stroke: C.cyan, 'stroke-width': 1.6, color: C.cyan, class: 'pt' }, s);
    el('circle', { cx: x0 + m, cy: y, r: 3.4, fill: C.cyan, color: C.cyan, class: 'pt' }, s); });
})();
// particles vs emoji: positive uses track, negative uses drift apart
(() => { const s = hero.querySelector('.g-pe'); grid(s, 10, 4, 296, 104, 13, 4);
  const a = [], b = []; for (let i = 0; i < 14; i++) { const pos = i < 7, v = pos ? .72 + (R() - .5) * .2 : .3 + (R() - .5) * .3;
    a.push([10 + i * 22, 104 - v * 100]); b.push([10 + i * 22, 104 - (v + (pos ? (R() - .5) * .08 : (R() - .3) * .4)) * 100]); }
  line(s, a, C.cyan); line(s, b, C.orange);
  tx(s, 296, 116, 'DE particles · KO emoji', { 'text-anchor': 'end' });
})();
// SFF space: three clusters
(() => { const s = hero.querySelector('.g-sff'); grid(s, 6, 4, 186, 112, 5, 3);
  [[C.cyan, 60, 50], [C.mint, 110, 70], [C.lilac, 140, 36]].forEach(([c, cx, cy]) => { for (let i = 0; i < 14; i++)
    el('circle', { cx: cx + (R() - .5) * 44, cy: cy + (R() - .5) * 34, r: 2, fill: c, color: c, class: 'pt', opacity: .9 }, s); });
})();
// agreement matrix: strong diagonal
(() => { const s = hero.querySelector('.g-heat'); const n = 8, w = 140 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = i === j ? .8 + R() * .2 : Math.max(0, .45 - Math.abs(i - j) * .12 + R() * .15);
    el('rect', { x: 6 + j * w, y: 2 + i * (110 / n), width: w - 1, height: 110 / n - 1, fill: 'var(--heat)', 'fill-opacity': (v * .85).toFixed(2) }, s); }
})();
// IPA consonants
(() => { const cols = ['BILAB', 'LABDENT', 'DENTAL', 'ALVEOL', 'POSTALV', 'RETROFL', 'PALATAL', 'VELAR', 'UVULAR', 'GLOTTAL'];
  const rows = [['PLOSIVE', ['p b', '', '', 't d', '', 'ʈ ɖ', 'c ɟ', 'k ɡ', 'q ɢ', 'ʔ']], ['NASAL', ['m', 'ɱ', '', 'n', '', 'ɳ', 'ɲ', 'ŋ', 'ɴ', '']],
    ['TRILL', ['ʙ', '', '', 'r', '', '', '', '', 'ʀ', '']], ['FRICATIVE', ['ɸ β', 'f v', 'θ ð', 's z', 'ʃ ʒ', 'ʂ ʐ', 'ç ʝ', 'x ɣ', 'χ ʁ', 'h ɦ']],
    ['APPROX', ['', 'ʋ', '', 'ɹ', '', 'ɻ', 'j', 'ɰ', '', '']], ['LATERAL', ['', '', '', 'l', '', 'ɭ', 'ʎ', 'ʟ', '', '']]];
  const t = hero.querySelector('.g-ipa');
  t.innerHTML = '<tr><th></th>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr>' + rows.map(([r, cells]) => `<tr><th class="row">${r}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
})();

// ===================== letter globe =====================
const WORDS = [
  ['doch', 51, 9], ['please', 53, -3], ['blue · green', 40, -98], ['azul', 38, -6], ['qué tal', 20, -100], ['verde', -12, -58],
  ['푸르다', 41, 123], ['ね', 35, 142], ['นะ', 14, 101], ['蓝 · 绿', 30, 106], ['синий · голубой', 60, 60],
  ['नीला', 22, 79], ['أزرق', 24, 44], ['bluu', -6, 35],
];
const SCRIPTS = {
  latin: 'aeiounrstlmdkgbhpzwvyjäöüßéèñçãå', hangul: '가나다라마바사아자차카타파하요말글한국어푸르',
  kana: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはまやよらりるれろわん', han: '蓝绿字语言文中国人天地水火山木心月日',
  thai: 'กขคงจฉชซญดตถทนบปผพฟมยรลวสหอฮะา', cyr: 'абвгдежзийклмнопрстуфхцчшщыэюя',
  arab: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', deva: 'अआइउएकखगघचछजटडणतथदधनपफबभमयरलवशसह',
};
function scriptAt(lat, lon) {
  if (lat > 33 && lat < 43.5 && lon > 124 && lon < 131) return 'hangul';
  if (lat > 24 && lat < 46 && lon >= 129.5 && lon < 146) return 'kana';
  if (lat > 5 && lat < 21 && lon > 97 && lon < 106) return 'thai';
  if (lat > 6 && lat < 31 && lon > 68 && lon < 92) return 'deva';
  if (lat > 42 && lat < 52 && lon > 88 && lon < 120) return 'cyr';
  if ((lat >= 50 && lon > 27) || lon < -168 || (lat > 40 && lat < 55 && lon > 46 && lon < 87)) return 'cyr';
  if ((lat > 15 && lat < 37.5 && lon > -17 && lon < 35) || (lat > 12 && lat < 38 && lon >= 35 && lon < 63)) return 'arab';
  if (lat > 18 && lat < 53 && lon > 73 && lon < 135) return 'han';
  return 'latin';
}
const LAND = window.LAND || [];
const D = LAND.length, rad = Math.PI / 180;
const rnd = LAND.map((_, i) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); });
const CHARS = LAND.map(([la, lo], i) => { const set = SCRIPTS[scriptAt(la, lo)]; return set[Math.floor(rnd[(i * 7) % D] * set.length)]; });
const SIZE = LAND.map((_, i) => 7 + 15 * Math.pow(rnd[(i * 13 + 5) % D], 2.2));
const GLOW = LAND.map((_, i) => .55 + .45 * rnd[(i * 31 + 3) % D]);
const GLYPH_PX = 24;

const cv = hero.querySelector('.g-canvas'), ctx = cv.getContext('2d');
const fontSans = 'Montserrat, "Noto Sans KR", "Noto Sans JP", "Noto Sans Thai", "Noto Sans SC", "Noto Sans Devanagari", "Noto Sans Arabic", system-ui, sans-serif';
let W, H, sprites = {}, mapXY = [], wordMap = [];
const root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme === 'dark' || (!root.dataset.theme && mq.matches);

function buildSprites(dpr) {   // glowing letters, rendered once
  sprites = {};
  for (const ch of new Set(CHARS)) {
    const m = document.createElement('canvas'), pad = 10, font = `600 ${GLYPH_PX}px ${fontSans}`;
    const mc = m.getContext('2d'); mc.font = font;
    const w = Math.ceil(mc.measureText(ch).width) + pad * 2, h = GLYPH_PX + pad * 2;
    m.width = w * dpr; m.height = h * dpr;
    const c = m.getContext('2d'); c.scale(dpr, dpr); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (isDark()) { c.shadowColor = 'rgba(127, 230, 255, .95)'; c.shadowBlur = 9; c.fillStyle = '#eafaff'; }
    else { c.shadowColor = 'rgba(20, 80, 106, .35)'; c.shadowBlur = 5; c.fillStyle = '#ffffff'; }
    c.fillText(ch, w / 2, h / 2); c.shadowBlur = 0; c.fillText(ch, w / 2, h / 2);
    sprites[ch] = { c: m, w, h };
  }
}
function mapPos(lat, lon) {
  const l = ((lon - 150 + 540) % 360) - 180;
  const mh = Math.min(H * .9, W * .47), mw = mh * 1.97;
  const x = l / 180 * (.62 + .38 * Math.cos(lat * rad));
  return { x: W * .5 + x * mw / 2, y: H * .5 - lat / 90 * mh / 2 };
}
function layout() {
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildSprites(dpr);
  mapXY = LAND.map(([la, lo]) => mapPos(la, lo));
  wordMap = WORDS.map(([, la, lo]) => mapPos(la, lo));
}
const TILT = .36;
function globe(lat, lon, front, cx, cy, Rg) {
  const la = lat * rad, lo = (lon - front) * rad;
  const x = Math.cos(la) * Math.sin(lo), y = -Math.sin(la), z = Math.cos(la) * Math.cos(lo);
  const y2 = y * Math.cos(TILT) + z * Math.sin(TILT), z2 = z * Math.cos(TILT) - y * Math.sin(TILT);
  return { x: cx + x * Rg, y: cy + y2 * Rg, z: z2 };
}

// globe → unroll → map → analysis panels pop up → roll back
const GLOBE = 7, UNROLL = 2.4, MAP = 1.4, ANALYSE = 6.5, BACK = 2.6;
const B = [GLOBE, UNROLL, MAP, ANALYSE, BACK], CYCLE = B.reduce((a, b) => a + b), SPIN = 360 / CYCLE;
const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const clamp = p => Math.max(0, Math.min(1, p)), lerp = (a, b, e) => a + (b - a) * e;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// panels: one at a time they pop up at a fresh spot, stay a few seconds and fade, while the globe turns
const PANELS = [...hero.querySelectorAll('.panel')];
const offAt = new Map();
function spawn() {
  if (document.hidden || hero.classList.contains('analysing')) return;
  const now = performance.now();
  const free = PANELS.filter(p => p.offsetParent && !p.classList.contains('pop') && now - (offAt.get(p) || 0) > 900);
  if (!free.length) return;
  const p = free[Math.floor(Math.random() * free.length)];
  const hw = hero.clientWidth, hh = hero.clientHeight, pw = p.offsetWidth, ph = p.offsetHeight, narrow = hw < 700;
  // keep clear of the name in the bottom left
  let x, y, tries = 0;
  do {
    x = Math.random() * Math.max(0, hw - pw - 16) + 8;
    y = Math.random() * Math.max(0, hh * (narrow ? .5 : .78) - ph) + hh * .06;
    tries++;
  } while (!narrow && x < hw * .5 && y + ph > hh * .52 && tries < 12);
  p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.right = 'auto';
  p.classList.add('pop');
  setTimeout(() => { p.classList.remove('pop'); offAt.set(p, performance.now()); }, 4200 + Math.random() * 2600);
}
if (reduce) PANELS.forEach(p => p.classList.add('pop'));
else { spawn(); setTimeout(spawn, 500); setInterval(spawn, 1300); }
const offset = 0;
let running = false, seen = true;
function phaseAt(u) { let s = 0; for (let i = 0; i < B.length; i++) { if (u < s + B[i]) return [i, (u - s) / B[i]]; s += B[i]; } return [0, 0]; }

function wire(front, cx, cy, Rg, a) {   // faint latitude and longitude lines
  ctx.globalAlpha = a; ctx.strokeStyle = isDark() ? 'rgba(127,230,255,.5)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = .6;
  const seg = (pts) => { ctx.beginPath(); let on = false; for (const p of pts) { if (p.z > 0) { on ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); on = true; } else on = false; } ctx.stroke(); };
  for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 4) pts.push(globe(la, lo, front, cx, cy, Rg)); seg(pts); }
  for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 4) pts.push(globe(la, lo, front, cx, cy, Rg)); seg(pts); }
}

function draw(ms) {
  const t = reduce ? GLOBE + UNROLL + MAP + 1 : ms / 1000 + offset;
  const u = t % CYCLE, [ph, q] = phaseAt(u);
  const front = 150 + SPIN * (u - GLOBE);
  const narrow = W < 700;   // phones: a smaller globe up in the corner, clear of the text
  const Rg = narrow ? W * .62 : Math.max(H * .85, W * .33), cx = narrow ? W * .78 : W * .66, cy = narrow ? H * .22 : H * .6;   // bigger than the hero: cropped
  const GS = narrow ? 1 : Math.min(1.4, Rg / 320);                                    // letters grow with the globe
  hero.classList.toggle('analysing', ph === 3);
  ctx.clearRect(0, 0, W, H);

  // wireframe only while it is a globe
  const wa = ph === 0 ? 1 : ph === 1 ? 1 - clamp(q * 2) : ph === 4 ? clamp((q - .5) * 2) : 0;
  if (wa > 0) wire(front, cx, cy, Rg, .1 * wa);

  ctx.globalCompositeOperation = isDark() ? 'lighter' : 'source-over';   // in the dark, overlapping glows add up like neon
  const dim = ph === 3 ? lerp(1, .45, clamp(q * 3)) : ph === 4 ? lerp(.45, 1, clamp(q * 2)) : 1;
  for (let i = 0; i < D; i++) {
    const [lat, lon] = LAND[i], g = globe(lat, lon, front, cx, cy, Rg), m = mapXY[i];
    const LA = isDark() ? .4 : .6, gA = g.z > 0 ? LA * (.3 + .7 * g.z) : 0, mA = LA;
    const stag = Math.min(1, Math.abs(m.x - W * .5) / (W * .5)) * .4;
    let x, y, a, sq = 1, gs = 1;
    if (ph === 0) { x = g.x; y = g.y; a = gA; sq = Math.max(.3, g.z); gs = GS; }
    else if (ph === 1) { const e = ease(clamp((q - stag) / .6)); x = lerp(g.x, m.x, e); y = lerp(g.y, m.y, e); a = lerp(gA, mA, e); sq = lerp(Math.max(.3, g.z), 1, e); gs = lerp(GS, 1, e); }
    else if (ph === 2 || ph === 3) { x = m.x; y = m.y; a = mA; }
    else { const e = ease(clamp((q - (.4 - stag)) / .6)); x = lerp(m.x, g.x, e); y = lerp(m.y, g.y, e); a = lerp(mA, gA, e); sq = lerp(1, Math.max(.3, g.z), e); gs = lerp(1, GS, e); }
    a *= GLOW[i] * dim;
    if (a < .01) continue;
    const sp = sprites[CHARS[i]]; if (!sp) continue;
    const k = SIZE[i] * gs / GLYPH_PX, dw = sp.w * k * sq, dh = sp.h * k;
    ctx.globalAlpha = a; ctx.drawImage(sp.c, x - dw / 2, y - dh / 2, dw, dh);
  }
  ctx.globalCompositeOperation = 'source-over';

  // big words, sitting where they are spoken
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = isDark() ? '#eafaff' : '#ffffff';
  ctx.shadowColor = isDark() ? 'rgba(127,230,255,.8)' : 'rgba(20,80,106,.3)'; ctx.shadowBlur = isDark() ? 12 : 8;
  WORDS.forEach(([w, lat, lon], j) => {
    const g = globe(lat, lon, front, cx, cy, Rg), m = wordMap[j];
    const WA = isDark() ? .45 : .7, gA = g.z > .15 ? WA * g.z : 0, mA = WA;
    let x, y, a, size;
    if (ph === 0) { x = g.x; y = g.y; a = gA; size = (18 + 14 * g.z) * GS; }
    else if (ph === 1) { const e = ease(q); x = lerp(g.x, m.x, e); y = lerp(g.y, m.y, e); a = lerp(gA, mA, e); size = lerp((18 + 14 * g.z) * GS, 24, e); }
    else if (ph === 2) { x = m.x; y = m.y; a = mA; size = 24; }
    else if (ph === 3) { x = m.x; y = m.y; a = mA * (1 - clamp(q * 3)); size = 24; }
    else { x = g.x; y = g.y; a = gA * clamp((q - .5) * 2); size = (18 + 14 * g.z) * GS; }
    if (a < .01) return;
    ctx.globalAlpha = a; ctx.font = `600 ${Math.round(size)}px ${fontSans}`; ctx.fillText(w, x, y);
  });
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  if (!reduce && seen && !document.hidden) requestAnimationFrame(draw); else running = false;
}

const start = () => { if (!running) { running = true; requestAnimationFrame(draw); } };
layout();
addEventListener('resize', () => { layout(); if (reduce) requestAnimationFrame(draw); });
// redraw the letters in the other colours when the theme changes
const retheme = () => { layout(); if (reduce) requestAnimationFrame(draw); };
new MutationObserver(retheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
if (mq.addEventListener) mq.addEventListener('change', retheme);
// pause while the hero is scrolled away or the tab is hidden
if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && !reduce) start(); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce) start(); });
const fontsIn = document.fonts && document.fonts.load
  ? Promise.all(Object.values(SCRIPTS).map(set => document.fonts.load(`600 ${GLYPH_PX}px ${fontSans}`, set))).then(() => document.fonts.ready)
  : Promise.resolve();
fontsIn.catch(() => {}).then(() => { layout(); start(); });
})();

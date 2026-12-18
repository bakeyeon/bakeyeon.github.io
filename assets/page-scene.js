/* Subpage headers: a still frame from the home hero (the letter globe, or the world map it unrolls into),
   drawn once behind the title and redrawn when the theme or the size changes. Land points from assets/land-dots.js. */
(function () {
  const head = document.querySelector('.page-head');
  const LAND = window.LAND;
  if (!head || !LAND || !LAND.length) return;

  // which still each page shows: a globe turned to a longitude, or the flat map
  const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  const SCENES = {
    research: { map: true },
    experience: { front: 10 },      // Europe, Germany in front
    education: { front: 122 },      // Korea
    certificates: { front: 75 },    // Asia
    talks: { map: true }, talk: { map: true },
    news: { front: -60 },           // the Americas
    'grue-divide': { front: 140 },  // Korea and Australia, the two cohorts of the case
  };
  const scene = SCENES[page] || { front: 150 };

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
  const D = LAND.length, rad = Math.PI / 180;
  const rnd = LAND.map((_, i) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); });
  const CHARS = LAND.map(([la, lo], i) => { const set = SCRIPTS[scriptAt(la, lo)]; return set[Math.floor(rnd[(i * 7) % D] * set.length)]; });
  const SIZE = LAND.map((_, i) => 6 + 12 * Math.pow(rnd[(i * 13 + 5) % D], 2.2));
  const GLOW = LAND.map((_, i) => .55 + .45 * rnd[(i * 31 + 3) % D]);
  const GLYPH = 22, TILT = .36;
  const FONT = 'Montserrat, "Noto Sans KR", "Noto Sans JP", "Noto Sans Thai", "Noto Sans SC", "Noto Sans Devanagari", "Noto Sans Arabic", system-ui, sans-serif';

  const root = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.getAttribute('data-theme') === 'dark' || (!root.getAttribute('data-theme') && mq.matches);

  const cv = document.createElement('canvas');
  cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true');
  const sky = head.querySelector('.sky');
  head.insertBefore(cv, sky ? sky.nextSibling : head.firstChild);
  const ctx = cv.getContext('2d');

  function draw() {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = isDark(), narrow = W < 700;

    // glowing letters, rendered once per draw
    const sprites = {};
    for (const ch of new Set(CHARS)) {
      const m = document.createElement('canvas'), pad = 9, font = '600 ' + GLYPH + 'px ' + FONT;
      const mc = m.getContext('2d'); mc.font = font;
      const w = Math.ceil(mc.measureText(ch).width) + pad * 2, h = GLYPH + pad * 2;
      m.width = w * dpr; m.height = h * dpr;
      const c = m.getContext('2d'); c.scale(dpr, dpr); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (dark) { c.shadowColor = 'rgba(127, 230, 255, .95)'; c.shadowBlur = 8; c.fillStyle = '#eafaff'; }
      else { c.shadowColor = 'rgba(20, 80, 106, .35)'; c.shadowBlur = 5; c.fillStyle = '#ffffff'; }
      c.fillText(ch, w / 2, h / 2); c.shadowBlur = 0; c.fillText(ch, w / 2, h / 2);
      sprites[ch] = { c: m, w, h };
    }

    let place;
    if (scene.map) {   // the Pacific-centred map, stretched across the header
      const mw = Math.min(W * .98, H * 2.6), mh = mw / 1.97, ox = narrow ? W * .5 : W * .56;
      place = (lat, lon) => {
        const l = ((lon - 150 + 540) % 360) - 180, x = l / 180 * (.62 + .38 * Math.cos(lat * rad));
        return { x: ox + x * mw / 2, y: H * .5 - lat / 90 * mh / 2, z: 1 };
      };
    } else {           // a big globe, cropped by the header
      const R = narrow ? W * .55 : Math.max(H * .95, W * .2), cx = narrow ? W * .7 : W * .56, cy = narrow ? H * .42 : H * .62;
      place = (lat, lon) => {
        const la = lat * rad, lo = (lon - scene.front) * rad;
        const x = Math.cos(la) * Math.sin(lo), y = -Math.sin(la), z = Math.cos(la) * Math.cos(lo);
        return { x: cx + x * R, y: cy + y * Math.cos(TILT) * R + z * Math.sin(TILT) * R, z: z * Math.cos(TILT) - y * Math.sin(TILT) };
      };
      // faint latitude and longitude lines
      ctx.strokeStyle = dark ? 'rgba(127,230,255,.5)' : 'rgba(255,255,255,.9)'; ctx.lineWidth = .6; ctx.globalAlpha = .1;
      const seg = pts => { ctx.beginPath(); let on = false; for (const p of pts) { if (p.z > 0) { on ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); on = true; } else on = false; } ctx.stroke(); };
      for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 4) pts.push(place(la, lo)); seg(pts); }
      for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 4) pts.push(place(la, lo)); seg(pts); }
    }

    const base = dark ? (scene.map ? .2 : .3) : .5, k0 = scene.map ? 1 : 1.25;
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
    for (let i = 0; i < D; i++) {
      const p = place(LAND[i][0], LAND[i][1]); if (p.z <= 0) continue;
      const a = base * (scene.map ? 1 : .3 + .7 * p.z) * GLOW[i]; if (a < .01) continue;
      const sp = sprites[CHARS[i]], k = SIZE[i] * k0 / GLYPH, sq = scene.map ? 1 : Math.max(.3, p.z);
      const dw = sp.w * k * sq, dh = sp.h * k;
      ctx.globalAlpha = a; ctx.drawImage(sp.c, p.x - dw / 2, p.y - dh / 2, dw, dh);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = dark ? '#eafaff' : '#ffffff';
    ctx.shadowColor = dark ? 'rgba(127,230,255,.8)' : 'rgba(20,80,106,.3)'; ctx.shadowBlur = dark ? 10 : 7;
    WORDS.forEach(([w, lat, lon]) => {
      const p = place(lat, lon); if (p.z <= .15) return;
      ctx.globalAlpha = (dark ? .42 : .62) * (scene.map ? 1 : p.z);
      ctx.font = '600 ' + Math.round(scene.map ? 18 : 16 + 10 * p.z) + 'px ' + FONT; ctx.fillText(w, p.x, p.y);
    });
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }

  let t = 0; const later = () => { clearTimeout(t); t = setTimeout(draw, 120); };
  draw();
  addEventListener('resize', later);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (mq.addEventListener) mq.addEventListener('change', draw);
  // redraw once the script fonts are in, so Hangul, kana, Thai and the rest are not drawn in a fallback face
  if (document.fonts && document.fonts.load) {
    Promise.all(Object.values(SCRIPTS).map(set => document.fonts.load('600 ' + GLYPH + 'px ' + FONT, set)))
      .then(() => document.fonts.ready).then(draw, () => {});
  }
})();

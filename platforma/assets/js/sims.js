// Bosh sahifadagi kiçik simulyatsiyalar — har bir kitob uçun öz mavzusiga mos bittadan.
// Sichqonça (yoki barmoq) harakatiga javob beradi; körinmay qolganda töxtaydi.
// mountSim(canvas, bookId, { reduced }) → töxtatiş funksiyasi.

const TAU = Math.PI * 2;
const INK = '#EAF2FB', DIM = 'rgba(234,242,251,.28)', GRID = 'rgba(234,242,251,.09)';
const lerp = (a, b, t) => a + (b - a) * t;
const rot = (p, ay, ax) => { // Y, söng X öqi atrofida buriş
  let [x, y, z] = p; let c = Math.cos(ay), s = Math.sin(ay);[x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(ax); s = Math.sin(ax);[y, z] = [y * c - z * s, y * s + z * c]; return [x, y, z];
};
const proj = (p, W, H, f = 2.6, sc = .34) => { const k = f / (f + p[2]); return [W / 2 + p[0] * k * sc * Math.min(W, H) * 1.5, H / 2 - p[1] * k * sc * Math.min(W, H) * 1.5, k]; };
const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); };
const line = (g, a, b, c, w = 1.5) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };

// 1) Uç ölçovli modellaştiriş: Bezier egri çiziği va de Casteljau quriliși
function bezier(g, W, H, t, P, A) {
  const m = Math.min(W, H);
  const pts = [[W * .12, H * .78], [W * .28, H * .16], [P.on ? P.x : W * (.62 + .1 * Math.sin(t * .7)), P.on ? P.y : H * (.2 + .12 * Math.cos(t * .9))], [W * .88, H * .74]];
  for (let i = 0; i < 3; i++) line(g, pts[i], pts[i + 1], DIM, 1.2);
  g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, a = 1 - u; const x = a * a * a * pts[0][0] + 3 * a * a * u * pts[1][0] + 3 * a * u * u * pts[2][0] + u * u * u * pts[3][0], y = a * a * a * pts[0][1] + 3 * a * a * u * pts[1][1] + 3 * a * u * u * pts[2][1] + u * u * u * pts[3][1]; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.strokeStyle = A; g.lineWidth = Math.max(2.5, m * .011); g.lineCap = 'round'; g.stroke();
  const u = .5 + .5 * Math.sin(t * .8); let lvl = pts; const cols = ['#5CC8FF', '#4CD07D'];
  for (let k = 0; k < 3; k++) { const nx = []; for (let i = 0; i < lvl.length - 1; i++) nx.push([lerp(lvl[i][0], lvl[i + 1][0], u), lerp(lvl[i][1], lvl[i + 1][1], u)]); if (nx.length > 1) for (let i = 0; i < nx.length - 1; i++) line(g, nx[i], nx[i + 1], cols[k] || INK, 1.4); nx.forEach(q => dot(g, q[0], q[1], nx.length === 1 ? m * .017 : m * .008, nx.length === 1 ? INK : (cols[k] || INK))); lvl = nx; }
  pts.forEach((q, i) => { dot(g, q[0], q[1], m * .013, '#08162B'); g.beginPath(); g.arc(q[0], q[1], m * .013, 0, TAU); g.strokeStyle = i === 2 && P.on ? A : INK; g.lineWidth = 2; g.stroke(); });
  return `t = ${u.toFixed(2)}`;
}
// 2) 3D amaliy maşğulotlar: sfera primitivi va segmentlar soni
function sphere(g, W, H, t, P, A) {
  const seg = P.on ? Math.round(lerp(4, 28, Math.min(1, Math.max(0, P.x / W)))) : 4 + Math.round((.5 + .5 * Math.sin(t * .5)) * 20);
  const ay = t * .35, ax = .45, rings = Math.max(2, Math.round(seg / 2));
  const V = (i, j) => { const th = (i / rings) * Math.PI, ph = (j / seg) * TAU; return proj(rot([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], ay, ax), W, H, 2.6, .26); };
  for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) {
    const a = V(i, j), b = V(i, j + 1), c = i < rings ? V(i + 1, j) : null;
    const front = a[2] > 1 ? 1 : .32; if (i > 0 && i < rings) line(g, a, b, `rgba(234,242,251,${.75 * front})`, 1.2); if (c) line(g, a, c, `rgba(234,242,251,${.75 * front})`, 1.2);
  }
  for (let j = 0; j < seg; j++) line(g, V(Math.round(rings / 2), j), V(Math.round(rings / 2), j + 1), A, 2.4);
  return `Segments: ${seg}`;
}
// 3) Kompyuter grafikasi: Brezenxem algoritmi piksel törida
function bresenham(g, W, H, t, P, A) {
  const N = 22, c = Math.min(W, H) / N, ox = (W - c * N) / 2, oy = (H - c * N) / 2;
  g.strokeStyle = GRID; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= N; i++) { g.moveTo(ox + i * c, oy); g.lineTo(ox + i * c, oy + N * c); g.moveTo(ox, oy + i * c); g.lineTo(ox + N * c, oy + i * c); } g.stroke();
  let x0 = 3, y0 = N - 4, x1, y1;
  if (P.on) { x1 = Math.floor((P.x - ox) / c); y1 = Math.floor((P.y - oy) / c); } else { x1 = Math.round(N / 2 + Math.cos(t * .5) * 8); y1 = Math.round(N / 2 + Math.sin(t * .5) * 8); }
  x1 = Math.max(0, Math.min(N - 1, x1)); y1 = Math.max(0, Math.min(N - 1, y1));
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, x = x0, y = y0, n = 0;
  for (; ;) { g.fillStyle = A; g.globalAlpha = .9; g.fillRect(ox + x * c + 1.5, oy + y * c + 1.5, c - 3, c - 3); g.globalAlpha = 1; n++; if (x === x1 && y === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } }
  line(g, [ox + (x0 + .5) * c, oy + (y0 + .5) * c], [ox + (x1 + .5) * c, oy + (y1 + .5) * c], INK, 1.4);
  return `(${x0}, ${N - 1 - y0}) → (${x1}, ${N - 1 - y1}), ${n} px`;
}
// 4) OpenGL: perspektiv proyeksiya va yoritilgan kub
function cube(g, W, H, t, P, A) {
  const ay = t * .5, ax = .5 + .15 * Math.sin(t * .3);
  const L = P.on ? [(P.x / W - .5) * 2, -(P.y / H - .5) * 2, -1] : [Math.cos(t * .6), .6, -1]; const ln = Math.hypot(...L); L.forEach((v, i) => L[i] = v / ln);
  for (let i = -4; i <= 4; i++) { line(g, proj(rot([i * .4, -.62, -1.6], ay * .0 + .5, ax), W, H), proj(rot([i * .4, -.62, 1.6], .5, ax), W, H), GRID, 1); line(g, proj(rot([-1.6, -.62, i * .4], .5, ax), W, H), proj(rot([1.6, -.62, i * .4], .5, ax), W, H), GRID, 1); }
  const v = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(p => rot(p.map(q => q * .5), ay, ax));
  const F = [[0, 1, 2, 3, [0, 0, -1]], [5, 4, 7, 6, [0, 0, 1]], [4, 0, 3, 7, [-1, 0, 0]], [1, 5, 6, 2, [1, 0, 0]], [3, 2, 6, 7, [0, 1, 0]], [4, 5, 1, 0, [0, -1, 0]]];
  const rgb = A.match(/\w\w/g).map(h => parseInt(h, 16));
  F.map(f => ({ f, n: rot(f[4], ay, ax), z: (v[f[0]][2] + v[f[1]][2] + v[f[2]][2] + v[f[3]][2]) / 4 })).filter(o => o.n[2] < .15).sort((a, b) => b.z - a.z).forEach(({ f, n }) => {
    const d = Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]), k = .18 + .82 * d; g.beginPath(); f.slice(0, 4).forEach((i, q) => { const p = proj(v[i], W, H); q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath();
    g.fillStyle = `rgb(${rgb.map(c => Math.round(c * k)).join(',')})`; g.fill(); g.strokeStyle = 'rgba(8,22,43,.7)'; g.lineWidth = 1.2; g.stroke();
  });
  const lp = proj([-L[0] * 1.9, -L[1] * 1.9 + .2, -1.2], W, H); dot(g, lp[0], lp[1], 6, '#FFE08A'); g.beginPath(); g.arc(lp[0], lp[1], 13, 0, TAU); g.strokeStyle = 'rgba(255,224,138,.35)'; g.lineWidth = 2; g.stroke();
  return `N·L = ${Math.max(0, rot([0, 1, 0], ay, ax).reduce((a, n, i) => a + n * L[i], 0)).toFixed(2)}`;
}
// 5) Hajmli televideniye: çap va öng köz tasviri (anaglif), parallaks
function stereo(g, W, H, t, P) {
  const depth = P.on ? (P.x / W - .5) * 2 : Math.sin(t * .6); const sep = depth * Math.min(W, H) * .045;
  g.globalCompositeOperation = 'screen';
  for (const [col, s] of [['#FF3B4E', -1], ['#22D3EE', 1]]) {
    const ay = t * .4 + s * .06 * (1 + depth), M = 9;
    for (let i = 1; i < M; i++) { const th = (i / M) * Math.PI; g.beginPath(); for (let j = 0; j <= 48; j++) { const ph = (j / 48) * TAU; const p = proj(rot([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], ay, .35), W, H, 2.6, .25); j ? g.lineTo(p[0] + s * sep, p[1]) : g.moveTo(p[0] + s * sep, p[1]); } g.strokeStyle = col; g.lineWidth = 1.6; g.stroke(); }
    for (let j = 0; j < 10; j++) { const ph = (j / 10) * TAU; g.beginPath(); for (let i = 0; i <= 24; i++) { const th = (i / 24) * Math.PI; const p = proj(rot([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], ay, .35), W, H, 2.6, .25); i ? g.lineTo(p[0] + s * sep, p[1]) : g.moveTo(p[0] + s * sep, p[1]); } g.strokeStyle = col; g.lineWidth = 1.6; g.stroke(); }
  }
  g.globalCompositeOperation = 'source-over';
  return `Δ = ${sep >= 0 ? '+' : '−'}${Math.abs(sep * 2).toFixed(0)} px`;
}
// 6) Golografiya: ikki kogerent manba interferensiyasi
let buf = null;
function fringes(g, W, H, t, P) {
  const bw = 150, bh = Math.max(60, Math.round(bw * H / W)); if (!buf || buf.width !== bw || buf.height !== bh) { buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; }
  const b = buf.getContext('2d'), im = b.createImageData(bw, bh), d = im.data;
  const s1 = [bw * .3, bh * .5], s2 = P.on ? [P.x / W * bw, P.y / H * bh] : [bw * (.68 + .08 * Math.cos(t * .5)), bh * (.5 + .22 * Math.sin(t * .7))], k = .62, ph = t * 2.2;
  for (let y = 0, i = 0; y < bh; y++) for (let x = 0; x < bw; x++, i += 4) {
    const r1 = Math.hypot(x - s1[0], y - s1[1]), r2 = Math.hypot(x - s2[0], y - s2[1]); const a = (Math.cos(k * r1 - ph) + Math.cos(k * r2 - ph)) / 2, v = a * a;
    d[i] = 18 + v * 40; d[i + 1] = 40 + v * 200; d[i + 2] = 60 + v * 130; d[i + 3] = 255;
  }
  b.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(buf, 0, 0, W, H);
  dot(g, s1[0] / bw * W, s1[1] / bh * H, 5, '#FF9A62'); dot(g, s2[0] / bw * W, s2[1] / bh * H, 5, '#FF9A62');
  return `d = ${(Math.hypot(s1[0] - s2[0], s1[1] - s2[1]) * k / TAU).toFixed(1)} λ`;
}

export const SIMS = {
  'uch-olchovli': { draw: bezier, name: { uz: 'Bezier egri çiziği: de Casteljau quriliși', ru: 'Кривая Безье: построение де Кастельжо', en: 'Bézier curve: de Casteljau construction' }, hint: { uz: 'Boşqaruv nuqtasini suring', ru: 'Двигайте контрольную точку', en: 'Move the control point' } },
  'uslubiy-3d': { draw: sphere, name: { uz: 'Sfera primitivi: segmentlar soni', ru: 'Примитив «сфера»: число сегментов', en: 'Sphere primitive: segment count' }, hint: { uz: 'Öngga suring — segmentlar köpayadi', ru: 'Ведите вправо — сегментов больше', en: 'Move right for more segments' } },
  'kg-uslubiy': { draw: bresenham, name: { uz: 'Brezenxem algoritmi: kesmani piksellarga yoyiş', ru: 'Алгоритм Брезенхема: растеризация отрезка', en: 'Bresenham’s algorithm: rasterising a line' }, hint: { uz: 'Kesma uçini körsating', ru: 'Укажите конец отрезка', en: 'Point to the line’s end' } },
  opengl: { draw: cube, name: { uz: 'Perspektiv proyeksiya va yoritiş', ru: 'Перспективная проекция и освещение', en: 'Perspective projection and lighting' }, hint: { uz: 'Yoruğlik manbaini suring', ru: 'Двигайте источник света', en: 'Move the light source' } },
  htvt: { draw: stereo, name: { uz: 'Stereojuft va parallaks (anaglif)', ru: 'Стереопара и параллакс (анаглиф)', en: 'Stereo pair and parallax (anaglyph)' }, hint: { uz: 'Çapga-öngga suring — çuqurlik özgaradi', ru: 'Ведите влево-вправо — меняется глубина', en: 'Move left or right to change depth' } },
  golografiya: { draw: fringes, name: { uz: 'Ikki manba interferensiyasi', ru: 'Интерференция двух источников', en: 'Two-source interference' }, hint: { uz: 'Ikkinçi manbani suring', ru: 'Двигайте второй источник', en: 'Move the second source' } },
};

export function mountSim(cv, bookId, { reduced = false, accent = '#F59E1B', onInfo } = {}) {
  const sim = SIMS[bookId] || SIMS['uch-olchovli']; const g = cv.getContext('2d'); const P = { on: false, x: 0, y: 0 };
  let W = 0, H = 0, raf = 0, vis = true, t0 = performance.now(), last = '';
  const size = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const frame = (now) => {
    raf = 0; if (!cv.isConnected) return;
    g.clearRect(0, 0, W, H); const info = sim.draw(g, W, H, reduced && !P.on ? 2.2 : (now - t0) / 1000, P, accent);
    if (info !== last && onInfo) { last = info; onInfo(info); }
    if (vis && !document.hidden && (!reduced || P.on)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const move = (e) => { const r = cv.getBoundingClientRect(); P.on = true; P.x = e.clientX - r.left; P.y = e.clientY - r.top; kick(); };
  const leave = () => { P.on = false; kick(); };
  const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(cv);
  const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) kick(); }); io.observe(cv);
  const onVis = () => { if (!document.hidden) kick(); };
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move); cv.addEventListener('pointerleave', leave); document.addEventListener('visibilitychange', onVis);
  size(); kick();
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerdown', move); cv.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', onVis); };
}

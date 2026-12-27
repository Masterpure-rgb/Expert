// Bosh sahifadagi kiçik simulyatsiyalar — har bir kitob uçun öz mavzusiga mos bittadan.
// Sichqonça (yoki barmoq) harakatiga javob beradi; körinmay qolganda töxtaydi.
// mountSim(canvas, bookId, { reduced }) → töxtatiş funksiyasi. Kitobning öz simulyatsiyasi bölmasa — null (boşqa kitobniki körsatilmaydi).
import { keyboard, sound } from './simkb.js';
export { sound };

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

// 7) Veb tizimlar: ekran kengligi özgarsa, sahifa bloklari qayta joylaşadi (moslaşuvçan dizayn)
function responsive(g, W, H, t, P, A) {
  const k = P.on ? Math.min(1, Math.max(0, (P.x / W - .2) / .7)) : .5 + .5 * Math.sin(t * .55), px = Math.round(lerp(360, 1280, k)), cols = px < 600 ? 1 : px < 900 ? 2 : px < 1140 ? 3 : 4;
  const fw = lerp(W * .2, W * .66, k), fh = H * .62, x = W * .62 - fw / 2, y = H * .15, r = 8; const box = (a, b, w, h, c, q = 4) => { g.fillStyle = c; g.beginPath(); g.roundRect(a, b, w, h, q); g.fill(); };
  box(x, y, fw, fh, '#EDF2FA', r); g.save(); g.beginPath(); g.roundRect(x, y, fw, fh, r); g.clip(); box(x, y, fw, 16, '#C9D5E8', 0); ['#EF6A5B', '#F2BC4B', '#5CC26A'].forEach((c, i) => dot(g, x + 10 + i * 9, y + 8, 2.6, c));
  const p = 9, iw = fw - p * 2; let yy = y + 16 + p; box(x + p, yy, iw * .34, 9, A); if (cols > 1) for (let i = 0; i < 3; i++) box(x + fw - p - (i + 1) * iw * .12, yy, iw * .09, 9, '#A9B9D3'); else for (let i = 0; i < 3; i++) box(x + fw - p - 13, yy + i * 3.6, 13, 2, '#7F93B5', 1); yy += 17;
  box(x + p, yy, iw, fh * .2, A); box(x + p * 2, yy + fh * .06, iw * .46, 6, 'rgba(255,255,255,.9)', 3); box(x + p * 2, yy + fh * .06 + 11, iw * .3, 5, 'rgba(255,255,255,.6)', 3); yy += fh * .2 + p;
  const gp = 7, cw = (iw - gp * (cols - 1)) / cols, ch = fh * .26; for (let i = 0; i < 8; i++) { const cx = x + p + (i % cols) * (cw + gp), cy = yy + Math.floor(i / cols) * (ch + gp); box(cx, cy, cw, ch, '#fff'); box(cx, cy, cw, ch * .5, ['#BFD3F2', '#CFE8DA', '#F3DDBE', '#DDD0F0'][i % 4]); box(cx + 6, cy + ch * .62, cw * .6, 4, '#8FA2C2', 2); box(cx + 6, cy + ch * .8, cw * .4, 4, '#C3CEE0', 2); }
  g.restore(); line(g, [x, y - 9], [x + fw, y - 9], A, 1.6); line(g, [x, y - 13], [x, y - 5], A, 1.6); line(g, [x + fw, y - 13], [x + fw, y - 5], A, 1.6);
  return `${px} px → repeat(${cols}, 1fr)`;
}
// 8) Vizual effektlar: xromakey. Çiziqdan çapda — yaşil fon, öngda — almaştirilgan sahna
function chroma(g, W, H, t, P) {
  const cut = P.on ? P.x : W * (.56 + .22 * Math.sin(t * .6)); g.save(); g.beginPath(); g.rect(cut, 0, W - cut, H); g.clip();
  const sk = g.createLinearGradient(0, 0, 0, H * .8); sk.addColorStop(0, '#1B1F4B'); sk.addColorStop(.55, '#B4477A'); sk.addColorStop(1, '#F6A35C'); g.fillStyle = sk; g.fillRect(0, 0, W, H); dot(g, W * .8, H * .5, H * .1, '#FFE2A8');
  for (const [c, b, a, q] of [['#5B2B62', .58, .09, 1.7], ['#2E1B45', .68, .07, 2.9]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 40; i++) { const x = i / 40; g.lineTo(x * W, H * (b - a * Math.abs(Math.sin(x * 5 * q + q)) - .02 * Math.sin(x * 31))); } g.lineTo(W, H); g.fill(); }
  g.restore(); g.save(); g.beginPath(); g.rect(0, 0, cut, H); g.clip(); g.fillStyle = '#19A85B'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y] of [[.12, .2], [.12, .56], [.4, .14], [.86, .2], [.86, .56]]) { g.fillRect(x * W - 6, y * H - 1, 12, 2); g.fillRect(x * W - 1, y * H - 6, 2, 12); } g.restore();
  // oldingi qatlam: uçar
  const s = Math.min(W, H) * .0032, cx = W * .56, cy = H * .42 + Math.sin(t * 1.3) * H * .018; g.save(); g.translate(cx, cy); g.scale(s, s); g.rotate(Math.sin(t * .8) * .05);
  const e = (x, y, a, b, c, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fillStyle = c; g.fill(); };
  g.fillStyle = '#C9D3E2'; g.beginPath(); g.roundRect(-34, -6, 68, 70, 16); g.fill(); g.fillStyle = '#EEF3FA'; g.beginPath(); g.roundRect(-27, 2, 54, 66, 20); g.fill(); e(-37, 28, 10, 25, '#DCE4F0', .35); e(37, 28, 10, 25, '#DCE4F0', -.35); e(-13, 74, 11, 20, '#DCE4F0', .06); e(13, 74, 11, 20, '#DCE4F0', -.06);
  g.fillStyle = '#EB622B'; g.beginPath(); g.roundRect(-13, 22, 26, 15, 4); g.fill(); e(0, -30, 35, 33, '#F6F9FD'); e(0, -28, 26, 22, '#1C2A4A'); e(-9, -36, 9, 5, 'rgba(255,255,255,.55)', -.5); g.restore();
  line(g, [cut, 0], [cut, H], '#fff', 2); dot(g, cut, H * .5, 8, '#fff'); line(g, [cut - 3, H * .5 - 3], [cut - 3, H * .5 + 3], '#33415E', 1.5); line(g, [cut + 3, H * .5 - 3], [cut + 3, H * .5 + 3], '#33415E', 1.5);
  return `Key: ${Math.round((1 - cut / W) * 100)} %`;
}
// 9) Raqamli teleuzatkiç: 64-QAM yulduzçalari. Şovqin köpaysa, nuqtalar qöşni katakka ötib ketadi (xato)
let gauss = null;
function qam(g, W, H, t, P, A) {
  if (!gauss) gauss = Array.from({ length: 1400 }, () => { const r = Math.sqrt(-2 * Math.log(1 - Math.random())), a = Math.random() * TAU; return [r * Math.cos(a), r * Math.sin(a), Math.floor(Math.random() * 64)]; });
  const db = P.on ? lerp(12, 38, Math.min(1, Math.max(0, P.x / W))) : 26 + 9 * Math.sin(t * .5), sg = Math.sqrt(42 / 10 ** (db / 10) / 2), S = Math.min(W * .6, H * .66), c = S / 8, ox = W * .62 - S / 2, oy = H * .14;
  g.strokeStyle = 'rgba(234,242,251,.16)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 8; i++) { g.moveTo(ox + i * c, oy); g.lineTo(ox + i * c, oy + S); g.moveTo(ox, oy + i * c); g.lineTo(ox + S, oy + i * c); } g.stroke(); line(g, [ox + S / 2, oy], [ox + S / 2, oy + S], 'rgba(234,242,251,.4)', 1.2); line(g, [ox, oy + S / 2], [ox + S, oy + S / 2], 'rgba(234,242,251,.4)', 1.2);
  const off = Math.floor(t * 420) % gauss.length; let bad = 0; const N = 760; for (let i = 0; i < N; i++) { const q = gauss[(i + off) % gauss.length], nx = q[0] * sg, ny = q[1] * sg, er = Math.abs(nx) > 1 || Math.abs(ny) > 1, x = ox + ((q[2] % 8) + .5 + nx / 2) * c, y = oy + ((q[2] >> 3) + .5 + ny / 2) * c; if (er) bad++; if (x < ox - 3 || x > ox + S + 3 || y < oy - 3 || y > oy + S + 3) continue; g.fillStyle = er ? '#FF6B6B' : A; g.globalAlpha = .35 + .65 * i / N; g.fillRect(x - 1.4, y - 1.4, 2.8, 2.8); } g.globalAlpha = 1;
  return `MER ${db.toFixed(0)} dB, ${(bad / N * 100).toFixed(bad ? 1 : 0)} %`;
}

// 10) Maʼlumotlar bazasi: SQL sörovi jadvalni satrma-satr tekşiradi, mos satrlar natijaga ötadi
const BAHO = [['Aziza', 95], ['Bekzod', 66], ['Dilnoza', 88], ['Eldor', 47], ['Farida', 73], ['Jasur', 59], ['Kamola', 81], ['Laziz', 90]], fly = BAHO.map(() => 0);
function sql(g, W, H, t, P, A) {
  const lim = Math.round(P.on ? lerp(96, 40, Math.min(1, Math.max(0, P.y / H))) : 70 + 22 * Math.sin(t * .45)), m = Math.min(W, H), fs = Math.max(10.5, m * .034), rh = H * .062, x1 = W * .27, w1 = W * .29, x2 = W * .65, w2 = W * .3, y0 = H * .285, mono = 'ui-monospace, "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace';
  const tx = (s, x, y, c, f = `600 ${fs}px Inter, system-ui, sans-serif`, a = 'left') => { g.font = f; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); }, bx = (x, y, w, h, c, st) => { g.beginPath(); g.roundRect(x, y, w, h, 5); g.fillStyle = c; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 1.3; g.stroke(); } };
  const mf = `600 ${fs * 1.02}px ${mono}`; tx('SELECT * FROM baho', x1, H * .075, '#7CC8FF', mf); tx('WHERE ball >= ', x1, H * .145, '#7CC8FF', mf); g.font = mf; tx(String(lim), x1 + g.measureText('WHERE ball >= ').width, H * .145, '#FFB547', `800 ${fs * 1.15}px ${mono}`);
  bx(x1, y0 - rh, w1, rh - 4, 'rgba(234,242,251,.12)'); tx('ism', x1 + 10, y0 - rh / 2 - 2, 'rgba(234,242,251,.75)', mf); tx('ball', x1 + w1 - 10, y0 - rh / 2 - 2, 'rgba(234,242,251,.75)', mf, 'right'); g.strokeStyle = GRID; g.lineWidth = 1.2; g.strokeRect(x2, y0 - rh, w2, rh * 9);
  const R = BAHO.map((r, i) => [r[1], i]).filter(r => r[0] >= lim).map(r => r[1]), scan = t * 3.2 % 8;
  BAHO.forEach((r, i) => { const ok = r[1] >= lim, y = y0 + i * rh; fly[i] += ((ok ? 1 : 0) - fly[i]) * .09; bx(x1, y, w1, rh - 4, ok ? 'rgba(76,208,125,.16)' : 'rgba(234,242,251,.05)', Math.floor(scan) === i ? '#FFB547' : ok ? 'rgba(76,208,125,.55)' : null); tx(r[0], x1 + 10, y + rh / 2 - 2, ok ? INK : 'rgba(234,242,251,.5)'); tx(String(r[1]), x1 + w1 - 10, y + rh / 2 - 2, ok ? '#4CD07D' : 'rgba(234,242,251,.5)', mf, 'right'); });
  BAHO.forEach((r, i) => { const k = fly[i]; if (k < .02) return; const at = R.indexOf(i), ty = y0 - rh + (at < 0 ? R.length : at) * rh + 4; r.y = r.y === undefined ? ty : r.y + (ty - r.y) * .14; const x = lerp(x1 + 20, x2 + 5, k), y = lerp(y0 + i * rh, r.y, k); g.globalAlpha = Math.min(1, k * 1.2); bx(x, y, w2 - 10, rh - 5, '#12402F', '#4CD07D'); tx(r[0], x + 9, y + rh / 2 - 2, INK); tx(String(r[1]), x + w2 - 19, y + rh / 2 - 2, '#4CD07D', mf, 'right'); g.globalAlpha = 1; });
  return `ball >= ${lim}: ${R.length} / 8`;
}

export const SIMS = {
  'uch-olchovli': { draw: bezier, name: { uz: 'Bezier egri çiziği: de Casteljau quriliși', ru: 'Кривая Безье: построение де Кастельжо', en: 'Bézier curve: de Casteljau construction' }, hint: { uz: 'Boşqaruv nuqtasini suring', ru: 'Двигайте контрольную точку', en: 'Move the control point' } },
  'uslubiy-3d': { draw: sphere, name: { uz: 'Sfera primitivi: segmentlar soni', ru: 'Примитив «сфера»: число сегментов', en: 'Sphere primitive: segment count' }, hint: { uz: 'Öngga suring — segmentlar köpayadi', ru: 'Ведите вправо — сегментов больше', en: 'Move right for more segments' } },
  'kg-uslubiy': { draw: bresenham, name: { uz: 'Brezenxem algoritmi: kesmani piksellarga yoyiş', ru: 'Алгоритм Брезенхема: растеризация отрезка', en: 'Bresenham’s algorithm: rasterising a line' }, hint: { uz: 'Kesma uçini körsating', ru: 'Укажите конец отрезка', en: 'Point to the line’s end' } },
  opengl: { draw: cube, name: { uz: 'Perspektiv proyeksiya va yoritiş', ru: 'Перспективная проекция и освещение', en: 'Perspective projection and lighting' }, hint: { uz: 'Yoruğlik manbaini suring', ru: 'Двигайте источник света', en: 'Move the light source' } },
  htvt: { draw: stereo, name: { uz: 'Stereojuft va parallaks (anaglif)', ru: 'Стереопара и параллакс (анаглиф)', en: 'Stereo pair and parallax (anaglyph)' }, hint: { uz: 'Çapga-öngga suring — çuqurlik özgaradi', ru: 'Ведите влево-вправо — меняется глубина', en: 'Move left or right to change depth' } },
  golografiya: { draw: fringes, name: { uz: 'Ikki manba interferensiyasi', ru: 'Интерференция двух источников', en: 'Two-source interference' }, hint: { uz: 'Ikkinçi manbani suring', ru: 'Двигайте второй источник', en: 'Move the second source' } },
  informatika: { make: keyboard, unit: 6, sound: true, name: { uz: 'Klaviatura: har bir belgi — son va bitlar', ru: 'Клавиатура: каждый знак — это число и биты', en: 'Keyboard: every character is a number and bits' }, hint: { uz: 'Tugmalar ustida yuring yoki yozib köring', ru: 'Проведите по клавишам или печатайте', en: 'Sweep over the keys or just type' } },
  'veb-tizimlari': { draw: responsive, unit: 4, name: { uz: 'Moslaşuvçan sahifa', ru: 'Адаптивная страница', en: 'Responsive page' }, hint: { uz: 'Çapga-öngga suring — ekran kengligi özgaradi', ru: 'Ведите влево-вправо — меняется ширина экрана', en: 'Move left or right to resize the screen' } },
  'vizual-effektlar': { draw: chroma, unit: 9, name: { uz: 'Xromakey: yaşil fonni almaştiriş', ru: 'Хромакей: замена зелёного фона', en: 'Chroma key: replacing the green screen' }, hint: { uz: 'Çiziqni suring', ru: 'Двигайте линию', en: 'Drag the line' } },
  'malumotlar-bazasi': { draw: sql, unit: 8, name: { uz: 'SQL sörovi: şartga mos satrlarni tanlaş', ru: 'Запрос SQL: отбор строк по условию', en: 'SQL query: selecting rows by a condition' }, hint: { uz: 'Yuqoriga-pastga suring — WHERE şarti özgaradi', ru: 'Ведите вверх-вниз — меняется условие WHERE', en: 'Move up or down to change the WHERE condition' } },
  'nec-30w': { draw: qam, unit: 14, name: { uz: '64-QAM: signal sifati va xatolar', ru: '64-QAM: качество сигнала и ошибки', en: '64-QAM: signal quality and errors' }, hint: { uz: 'Çapga suring — şovqin va qizil xatolar köpayadi', ru: 'Ведите влево — больше шума и ошибок', en: 'Move left for more noise and errors' } },
};

export function mountSim(cv, bookId, { reduced = false, accent = '#F59E1B', onInfo, onSound = () => { } } = {}) {
  const sim = SIMS[bookId]; if (!sim) return null; const g = cv.getContext('2d'); const P = { on: false, x: 0, y: 0 };
  let W = 0, H = 0, raf = 0, vis = true, over = false, t0 = performance.now(), last = '';
  const size = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const ins = sim.make ? sim.make({ cv, accent, kick, onSound }) : null;
  const frame = (now) => {
    raf = 0; if (!cv.isConnected) return;
    const act = ins ? ins.busy() : P.on; g.clearRect(0, 0, W, H); const info = ins ? ins.draw(g, W, H, reduced && !act) : sim.draw(g, W, H, reduced && !P.on ? 2.2 : (now - t0) / 1000, P, accent);
    if (info !== last && onInfo) { last = info; onInfo(info); }
    if (vis && !document.hidden && (!reduced || act)) kick();
  };
  const pos = (e) => { const r = cv.getBoundingClientRect(); P.x = e.clientX - r.left; P.y = e.clientY - r.top; };
  const move = (e) => { pos(e); P.on = over = true; if (ins) ins.move(P.x, P.y, e.buttons > 0); kick(); };
  const down = (e) => { pos(e); P.on = over = true; if (ins) { try { cv.setPointerCapture(e.pointerId); } catch { } ins.down(P.x, P.y); } kick(); };
  const up = () => { if (ins) ins.up(); kick(); };
  const leave = () => { P.on = over = false; if (ins) ins.leave(); kick(); };
  const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(cv);
  const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) kick(); }); io.observe(cv);
  const L = [[cv, 'pointermove', move], [cv, 'pointerdown', down], [cv, 'pointerleave', leave], [document, 'visibilitychange', () => { if (!document.hidden) kick(); }]];
  if (ins) {
    // sahifadagi boşqa maydonga yozilayotgan, oyna oçiq yoki Ctrl/Alt/Win bosilgan bölsa aralaşmaydi; probel sahifani faqat klaviatura ustida turganda suriltirmaydi
    const key = (dn) => (e) => { if (!vis || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('.scrim')) { if (dn) return; } const a = document.activeElement, own = a === cv || over; if (dn && !own && a && a !== document.body) return; if (dn && a && a !== cv && a.matches('input, textarea, select, [contenteditable]')) return; if (ins.key(e, dn) && dn && own && /^(?: |Backspace|Enter|\/|')$/.test(e.key)) e.preventDefault(); kick(); };
    L.push([cv, 'pointerup', up], [cv, 'pointercancel', leave], [document, 'keydown', key(true)], [document, 'keyup', key(false)], [window, 'blur', leave]);
  }
  L.forEach(([o, n, f]) => o.addEventListener(n, f)); size(); kick();
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); L.forEach(([o, n, f]) => o.removeEventListener(n, f)); if (ins) ins.leave(); };
}

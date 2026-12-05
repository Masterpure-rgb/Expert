// Bosh sahifadagi tirik kub: muqovadagi «boşqaruv qafasi» + Catmull–Clark böyiça silliqlangan sirt (6 → 24 → 96 yoq).
function cube() {
  const V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(p => [p[0] * 1.15, p[1] * .8, p[2] * .9]);
  const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]];
  return { V, F };
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const avg = (pts) => sc(pts.reduce(add, [0, 0, 0]), 1 / pts.length);
function catmullClark({ V, F }) {
  const fp = F.map(f => avg(f.map(i => V[i])));
  const ek = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  const edges = new Map();
  F.forEach((f, fi) => f.forEach((a, k) => { const b = f[(k + 1) % f.length]; const key = ek(a, b); if (!edges.has(key)) edges.set(key, { a, b, faces: [] }); edges.get(key).faces.push(fi); }));
  const ep = new Map(); for (const [key, e] of edges) ep.set(key, avg([V[e.a], V[e.b], ...e.faces.map(fi => fp[fi])]));
  const nv = V.map((p, i) => {
    const fs = F.map((f, fi) => (f.includes(i) ? fi : -1)).filter(x => x >= 0);
    const es = [...edges.values()].filter(e => e.a === i || e.b === i);
    const n = fs.length, Fa = avg(fs.map(fi => fp[fi])), R = avg(es.map(e => avg([V[e.a], V[e.b]])));
    return sc(add(add(Fa, sc(R, 2)), sc(p, n - 3)), 1 / n);
  });
  const NV = [...nv], fidx = fp.map(p => NV.push(p) - 1), eidx = new Map();
  for (const [key, p] of ep) eidx.set(key, NV.push(p) - 1);
  const NF = [];
  F.forEach((f, fi) => f.forEach((a, k) => { const b = f[(k + 1) % f.length], z = f[(k + f.length - 1) % f.length]; NF.push([a, eidx.get(ek(a, b)), fidx[fi], eidx.get(ek(z, a))]); }));
  return { V: NV, F: NF };
}

export function mountHero(canvas, { reduced = false } = {}) {
  const ctx = canvas.getContext('2d');
  const cage = cube(); const levels = [cage, catmullClark(cage)]; levels.push(catmullClark(levels[1]));
  let W = 0, H = 0, dpr = 1, raf = 0, t0 = performance.now(), alive = true;
  const resize = () => { const r = canvas.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  const css = getComputedStyle(document.documentElement);
  const col = (n, d) => (css.getPropertyValue(n).trim() || d);
  function frame(now) {
    if (!alive) return;
    const t = reduced ? 1.2 : Math.max(0, (now - t0) / 1000);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const ay = t * 0.35 + 0.6, ax = -0.45 + Math.sin(t * 0.3) * 0.08;
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const S = Math.min(W, H) * 0.2, ox = W * 0.6, oy = H * 0.42;
    const proj = (p) => { let x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1]; const y2 = y * cx - z * sx, z2 = y * sx + z * cx; const f = 7 / (7 + z2); return [ox + x * S * f, oy - y2 * S * f, z2]; };
    const lvl = reduced ? 2 : [1, 2, 2, 0][Math.floor((t % 12) / 3)];
    const mesh = levels[lvl];
    const P = mesh.V.map(proj);
    const light = [-0.4, 0.7, -0.6]; const ln = Math.hypot(...light); const L = light.map(v => v / ln);
    const faces = mesh.F.map(f => {
      const a = mesh.V[f[0]], b = mesh.V[f[1]], c = mesh.V[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
      const rn = [n[0] * cy + n[2] * sy, n[1], -n[0] * sy + n[2] * cy]; const rz = rn[1] * sx + rn[2] * cx;
      return { f, z: f.reduce((s, i) => s + P[i][2], 0) / f.length, lam: Math.max(0, -(n[0] * L[0] + n[1] * L[1] + n[2] * L[2])), front: rz < 0 };
    }).sort((p, q) => q.z - p.z);
    // yer soyasi
    ctx.save(); ctx.translate(ox, oy + S * 1.25); ctx.scale(1, .22); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, S * 1.5); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, S * 1.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // sirt
    for (const fc of faces) {
      if (!fc.front) continue;
      const k = 0.42 + 0.58 * fc.lam; const r = Math.round(150 + 75 * k), gg = Math.round(162 + 72 * k), b = Math.round(184 + 60 * k);
      ctx.beginPath(); fc.f.forEach((i, j) => (j ? ctx.lineTo(P[i][0], P[i][1]) : ctx.moveTo(P[i][0], P[i][1]))); ctx.closePath();
      ctx.fillStyle = `rgb(${r},${gg},${b})`; ctx.fill();
      ctx.strokeStyle = 'rgba(70,90,120,.35)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // boşqaruv qafasi (töq sariq) va çöqqilar
    const C = cage.V.map(p => proj(sc(p, 1.06)));
    const acc = col('--accent', '#F59E1B');
    ctx.strokeStyle = acc; ctx.lineWidth = 1.6; ctx.globalAlpha = .95;
    const drawn = new Set();
    cage.F.forEach(f => f.forEach((a, k) => { const b = f[(k + 1) % 4]; const key = a < b ? a + '_' + b : b + '_' + a; if (drawn.has(key)) return; drawn.add(key); ctx.beginPath(); ctx.moveTo(C[a][0], C[a][1]); ctx.lineTo(C[b][0], C[b][1]); ctx.stroke(); }));
    ctx.globalAlpha = 1;
    C.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#0B1B33'; ctx.stroke(); });
    // XYZ gizmo
    const gz = [W * 0.9, H * 0.1], ax3 = [[1, 0, 0, col('--x', '#FF5A5F')], [0, 1, 0, col('--y', '#3DD68C')], [0, 0, 1, col('--z', '#5B8CFF')]];
    ax3.forEach(([x, y, z, c]) => { const p = proj([x * .5, y * .5, z * .5]), o = proj([0, 0, 0]); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(gz[0], gz[1]); ctx.lineTo(gz[0] + (p[0] - o[0]) * .9, gz[1] + (p[1] - o[1]) * .9); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(gz[0] + (p[0] - o[0]) * .9, gz[1] + (p[1] - o[1]) * .9, 3, 0, 7); ctx.fill(); });
    canvas.dataset.faces = String(mesh.F.length);
    if (!reduced) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  const io = new IntersectionObserver(([e]) => { if (reduced) return; if (e.isIntersecting && !raf) raf = requestAnimationFrame(frame); else if (!e.isIntersecting) { cancelAnimationFrame(raf); raf = 0; } });
  io.observe(canvas);
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}

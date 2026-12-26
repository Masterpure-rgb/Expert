// Simulyatsiya sahifalari uçun yordamçilar: model + boşqaruv + öziga tekşiriladigan topşiriq
export * from '../i/sim.js'; import { el, grid, canvas, range, seg, check, btn, stats, num } from '../i/sim.js';
export const say = (host, h = '') => { const p = el(`<p class="note" aria-live="polite" style="margin:4px 0 0;min-height:3.2em">${h}</p>`); host.append(p); return (t) => { p.innerHTML = t; }; };
export const near = (a, b, e) => Math.abs(a - b) <= e, g = (s) => `<span class="good">${s}</span>`, b = (s) => `<span class="bad">${s}</span>`;
// f — model (x, W, H, P, t); ctl — boşqaruvlar; up(P, done, C) → { s: körsatkiçlar, t: izoh }
export const lab = (f, P0, ctl, st, up, o = {}) => (h, done) => {
  const [s, ct] = grid(h), P = { ...P0 }, C = {}; let Sx = null, sy = null, on = false; const go = () => { if (!on) return; const r = up(P, done, C) || {}; Sx && r.s && Sx(r.s); sy(r.t || ''); cv.redraw(); };
  const cv = canvas(s, { ratio: .54, min: 380, max: 520, anim: true, label: o.label || 'Simulyatsiya', ...(o.cv || {}), draw: (x, W, H, t) => { o.tick && o.tick(P, t, go); f(x, W, H, P, t); }, drag: o.drag ? (k, X, Y, W, H) => { const r = o.drag(P, k, X, Y, W, H, C); if (r && k !== 'hover') go(); return r; } : undefined });
  if (st) Sx = stats(ct, st); sy = say(ct);
  for (const q of ctl) { if (q.seg) C[q.k] = seg(ct, q.seg, P[q.k], (v) => { P[q.k] = v; q.on && q.on(P, C); go(); }, q.label); else if (q.check) C[q.k] = check(ct, q.check, P[q.k], (v) => { P[q.k] = v ? 1 : 0; q.on && q.on(P, C); go(); }); else if (q.btn) C[q.k || q.btn] = btn(ct, q.btn, () => { q.on(P, C); go(); }, q.cls || ''); else if (q.bits) { const r = el('<div class="row" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px"></div>'); ct.append(r); for (let i = 0; i < 8; i++) { const v = 128 >> i, e = btn(r, String(v), () => { P[q.k] ^= v; e.classList.toggle('on', !!(P[q.k] & v)); e.setAttribute('aria-pressed', !!(P[q.k] & v)); go(); }, 'sm'); e.classList.toggle('on', !!(P[q.k] & v)); } } else C[q.k] = range(ct, { fmt: (v) => num(v), ...q, val: q.inv ? q.inv(P[q.k]) : P[q.k], on: (v) => { P[q.k] = q.map ? q.map(v) : v; q.on && q.on(P, C); go(); } }); }
  if (o.after) ct.append(el(`<p class="note" style="margin:0">${o.after}</p>`)); on = true; go();
};

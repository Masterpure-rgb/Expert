/* Interaktiv egri çiziqlar: Bezier (de Casteljau), B-Spline, NURBS oğirligi */
  function canvasBox(el, h) {
    const c = document.createElement('canvas'); el.appendChild(c);
    const ctx = c.getContext('2d');
    function fit() { const w = el.clientWidth, r = window.devicePixelRatio || 1; c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; ctx.setTransform(r, 0, 0, r, 0, 0); }
    fit(); return { c, ctx, fit, W: () => el.clientWidth, H: h };
  }
  function draggable(cv, pts, redraw, toPx, toW) {
    let drag = -1;
    const pos = e => { const r = cv.c.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return [t.clientX - r.left, t.clientY - r.top]; };
    const down = e => { const [x, y] = pos(e); let best = -1, bd = 28; pts.forEach((p, i) => { const [px, py] = toPx(p); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } }); if (best >= 0) { drag = best; e.preventDefault(); } };
    const move = e => { if (drag < 0) return; e.preventDefault(); const [x, y] = pos(e); pts[drag] = toW([x, y]); redraw(); };
    const up = () => { drag = -1; };
    cv.c.addEventListener('mousedown', down); cv.c.addEventListener('touchstart', down, { passive: false });
    window.addEventListener('mousemove', move); window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', up); window.addEventListener('touchend', up);
  }
  const COL = { poly: '#6F8BB0', curve: '#FF7568', pt: '#5CC8FF', aux: ['#FFB547', '#4CD07D', '#B79BFF'], bs: '#4CD07D' };
  function slider(el, label, min, max, step, val, fmt) {
    const w = document.createElement('label'); w.className = 'sl';
    w.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output>${fmt(val)}</output>`;
    el.appendChild(w); const inp = w.querySelector('input'), out = w.querySelector('output');
    return { inp, set: v => out.textContent = fmt(v) };
  }
export function bezier(el, T) {
      const cv = canvasBox(el, 300); const P = [[0.08, 0.85], [0.25, 0.12], [0.75, 0.12], [0.92, 0.85]];
      const ctrl = document.createElement('div'); ctrl.className = 'ctrl'; el.appendChild(ctrl);
      const s = slider(ctrl, 't', 0, 1, 0.01, 0.4, v => (+v).toFixed(2).replace('.', ','));
      const info = document.createElement('p'); info.className = 'mono'; el.appendChild(info);
      const toPx = p => [p[0] * cv.W(), p[1] * cv.H], toW = q => [Math.min(1, Math.max(0, q[0] / cv.W())), Math.min(1, Math.max(0, q[1] / cv.H))];
      const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      function draw() {
        const t = +s.inp.value, c = cv.ctx; c.clearRect(0, 0, cv.W(), cv.H);
        c.lineWidth = 1.5; c.strokeStyle = COL.poly; c.setLineDash([5, 4]); c.beginPath(); P.forEach((p, i) => { const q = toPx(p); i ? c.lineTo(...q) : c.moveTo(...q); }); c.stroke(); c.setLineDash([]);
        c.strokeStyle = COL.curve; c.lineWidth = 3; c.beginPath();
        for (let k = 0; k <= 100; k++) { const u = k / 100; let L = P.map(p => p.slice()); while (L.length > 1) L = L.slice(1).map((p, i) => lerp(L[i], p, u)); const q = toPx(L[0]); k ? c.lineTo(...q) : c.moveTo(...q); }
        c.stroke();
        let L = P.map(p => p.slice()), lvl = 0;
        while (L.length > 1) { L = L.slice(1).map((p, i) => lerp(L[i], p, t)); c.strokeStyle = COL.aux[lvl % 3]; c.fillStyle = COL.aux[lvl % 3]; c.lineWidth = 2;
          if (L.length > 1) { c.beginPath(); L.forEach((p, i) => { const q = toPx(p); i ? c.lineTo(...q) : c.moveTo(...q); }); c.stroke(); }
          L.forEach(p => { const q = toPx(p); c.beginPath(); c.arc(q[0], q[1], L.length === 1 ? 7 : 4, 0, 7); c.fill(); }); lvl++; }
        P.forEach((p, i) => { const q = toPx(p); c.fillStyle = '#0B1D37'; c.strokeStyle = COL.pt; c.lineWidth = 2.5; c.beginPath(); c.arc(q[0], q[1], 9, 0, 7); c.fill(); c.stroke(); c.fillStyle = COL.pt; c.font = '600 12px Inter, sans-serif'; c.fillText('P' + i, q[0] + 11, q[1] - 10); });
        const b = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3];
        info.textContent = `B₀,₃=${b[0].toFixed(3).replace('.', ',')}  B₁,₃=${b[1].toFixed(3).replace('.', ',')}  B₂,₃=${b[2].toFixed(3).replace('.', ',')}  B₃,₃=${b[3].toFixed(3).replace('.', ',')}  Σ=${(b[0] + b[1] + b[2] + b[3]).toFixed(3).replace('.', ',')}`;
        s.set(t);
      }
      s.inp.oninput = draw; draggable(cv, P, draw, toPx, toW); window.addEventListener('resize', () => { cv.fit(); draw(); }); draw();
}
export function bspline(el, T) {
      const cv = canvasBox(el, 300); const P = [[0.05, 0.8], [0.18, 0.2], [0.33, 0.75], [0.5, 0.2], [0.65, 0.78], [0.8, 0.25], [0.95, 0.7]];
      const ctrl = document.createElement('div'); ctrl.className = 'ctrl'; el.appendChild(ctrl);
      const s = slider(ctrl, T.degree, 1, 5, 1, 3, v => 'p = ' + v);
      const leg = document.createElement('p'); leg.className = 'legend'; leg.innerHTML = `<i style="background:${COL.curve}"></i>Bezier (n = 6) &nbsp; <i style="background:${COL.bs}"></i>B-Spline`; el.appendChild(leg);
      const toPx = p => [p[0] * cv.W(), p[1] * cv.H], toW = q => [Math.min(1, Math.max(0, q[0] / cv.W())), Math.min(1, Math.max(0, q[1] / cv.H))];
      const N = (i, p, u, U) => { if (p === 0) return (U[i] <= u && u < U[i + 1]) ? 1 : 0; let a = 0, b = 0; if (U[i + p] !== U[i]) a = (u - U[i]) / (U[i + p] - U[i]) * N(i, p - 1, u, U); if (U[i + p + 1] !== U[i + 1]) b = (U[i + p + 1] - u) / (U[i + p + 1] - U[i + 1]) * N(i + 1, p - 1, u, U); return a + b; };
      const knots = (n, p) => { const U = []; for (let i = 0; i <= p; i++) U.push(0); const inner = n - p - 1; for (let i = 1; i <= inner; i++) U.push(i / (inner + 1)); for (let i = 0; i <= p; i++) U.push(1); return U; };
      const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
      function draw() {
        const p = +s.inp.value, c = cv.ctx; c.clearRect(0, 0, cv.W(), cv.H);
        c.lineWidth = 1.5; c.strokeStyle = COL.poly; c.setLineDash([5, 4]); c.beginPath(); P.forEach((q, i) => { const r = toPx(q); i ? c.lineTo(...r) : c.moveTo(...r); }); c.stroke(); c.setLineDash([]);
        const n = P.length - 1; c.strokeStyle = COL.curve; c.lineWidth = 2.5; c.beginPath();
        for (let k = 0; k <= 160; k++) { const t = k / 160; let x = 0, y = 0; for (let i = 0; i <= n; i++) { const b = binom(n, i) * t ** i * (1 - t) ** (n - i); x += b * P[i][0]; y += b * P[i][1]; } const r = toPx([x, y]); k ? c.lineTo(...r) : c.moveTo(...r); } c.stroke();
        const U = knots(P.length, p); c.strokeStyle = COL.bs; c.lineWidth = 3.5; c.beginPath();
        for (let k = 0; k <= 200; k++) { const u = Math.min(k / 200, 1 - 1e-9); let x = 0, y = 0; for (let i = 0; i < P.length; i++) { const b = N(i, p, u, U); x += b * P[i][0]; y += b * P[i][1]; } const r = toPx([x, y]); k ? c.lineTo(...r) : c.moveTo(...r); } c.stroke();
        P.forEach((q, i) => { const r = toPx(q); c.fillStyle = '#0B1D37'; c.strokeStyle = COL.pt; c.lineWidth = 2.5; c.beginPath(); c.arc(r[0], r[1], 9, 0, 7); c.fill(); c.stroke(); c.fillStyle = COL.pt; c.font = '600 12px Inter, sans-serif'; c.fillText('P' + i, r[0] + 11, r[1] - 10); });
        s.set(p);
      }
      s.inp.oninput = draw; draggable(cv, P, draw, toPx, toW); window.addEventListener('resize', () => { cv.fit(); draw(); }); draw();
}
export function nurbs(el, T) {
      const cv = canvasBox(el, 320);
      const ctrl = document.createElement('div'); ctrl.className = 'ctrl'; el.appendChild(ctrl);
      const s = slider(ctrl, T.weight, 0.1, 3, 'any', Math.SQRT1_2, v => 'w = ' + (+v).toFixed(3).replace('.', ','));
      const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = '√2/2'; ctrl.appendChild(b);
      const info = document.createElement('p'); info.className = 'mono'; el.appendChild(info);
      const C = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0]], U = [0, 0, 0, .25, .25, .5, .5, .75, .75, 1, 1, 1];
      const N = (i, p, u) => { if (p === 0) return (U[i] <= u && u < U[i + 1]) ? 1 : 0; let a = 0, bb = 0; if (U[i + p] !== U[i]) a = (u - U[i]) / (U[i + p] - U[i]) * N(i, p - 1, u); if (U[i + p + 1] !== U[i + 1]) bb = (U[i + p + 1] - u) / (U[i + p + 1] - U[i + 1]) * N(i + 1, p - 1, u); return a + bb; };
      function draw() {
        const w = +s.inp.value, W = C.map((_, i) => i % 2 ? w : 1), c = cv.ctx, cx = cv.W() / 2, cy = cv.H / 2, R = Math.min(cv.W(), cv.H) * 0.33;
        const px = q => [cx + q[0] * R, cy - q[1] * R]; c.clearRect(0, 0, cv.W(), cv.H);
        c.strokeStyle = '#33557F'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
        c.strokeStyle = COL.poly; c.setLineDash([5, 4]); c.beginPath(); C.forEach((q, i) => { const r = px(q); i ? c.lineTo(...r) : c.moveTo(...r); }); c.stroke(); c.setLineDash([]);
        c.strokeStyle = COL.curve; c.lineWidth = 3.5; c.beginPath(); let dmax = 0;
        for (let k = 0; k <= 400; k++) { const u = Math.min(k / 400, 1 - 1e-9); let x = 0, y = 0, d = 0; for (let i = 0; i < 9; i++) { const nb = N(i, 2, u) * W[i]; x += nb * C[i][0]; y += nb * C[i][1]; d += nb; } x /= d; y /= d; dmax = Math.max(dmax, Math.abs(Math.hypot(x, y) - 1)); const r = px([x, y]); k ? c.lineTo(...r) : c.moveTo(...r); } c.stroke();
        C.slice(0, 8).forEach((q, i) => { const r = px(q); c.fillStyle = i % 2 ? '#F59E1B' : '#0B1D37'; c.strokeStyle = COL.pt; c.lineWidth = 2; c.beginPath(); c.arc(r[0], r[1], i % 2 ? 7 : 6, 0, 7); c.fill(); c.stroke(); });
        info.textContent = `${T.dev}: ${(dmax * 100).toFixed(3).replace('.', ',')}%  ${dmax < 1e-6 ? '✓ ' + T.exact : ''}`; s.set(w);
      }
      s.inp.oninput = draw; b.onclick = () => { s.inp.value = Math.SQRT1_2; draw(); }; window.addEventListener('resize', () => { cv.fit(); draw(); }); draw();
}

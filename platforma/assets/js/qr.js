// Ixçam QR kod generatori (bayt rejimi, ECC: M, 1–20 versiyalar, avtomatik niqob).
// ISO/IEC 18004 böyiça; tashqi kutubxonasiz. Natija — modullar matritsasi (true = qora).
const EC_M = { // [ecc kodsözlar/blok, [bloklar guruh1, kodsöz], [guruh2...]]
  1: [10, [1, 16]], 2: [16, [1, 28]], 3: [26, [1, 44]], 4: [18, [2, 32]], 5: [24, [2, 43]],
  6: [16, [4, 27]], 7: [18, [4, 31]], 8: [22, [2, 38], [2, 39]], 9: [22, [3, 36], [2, 37]], 10: [26, [4, 43], [1, 44]],
  11: [30, [1, 50], [4, 51]], 12: [22, [6, 36], [2, 37]], 13: [22, [8, 37], [1, 38]], 14: [24, [4, 40], [5, 41]],
  15: [24, [5, 41], [5, 42]], 16: [28, [7, 45], [3, 46]], 17: [28, [10, 46], [1, 47]], 18: [26, [9, 43], [4, 44]],
  19: [26, [3, 44], [11, 45]], 20: [26, [3, 41], [13, 42]],
};
const ALIGN = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90]];

// GF(256)
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); for (let j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= mul(g[j], EXP[i]); } g = ng; } return g; }
function rsRem(data, n) { const g = rsGen(n); const r = data.concat(new Array(n).fill(0)); for (let i = 0; i < data.length; i++) { const c = r[i]; if (c) for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], c); } return r.slice(data.length); }

function capacity(v) { const e = EC_M[v]; let n = 0; for (let k = 1; k < e.length; k++) n += e[k][0] * e[k][1]; return n; }

export function qrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(text));
  let v = 1;
  for (; v <= 20; v++) { const lenBits = v < 10 ? 8 : 16; if (4 + lenBits + bytes.length * 8 <= capacity(v) * 8) break; }
  if (v > 20) throw new Error('QR: matn juda uzun');
  const cap = capacity(v), lenBits = v < 10 ? 8 : 16;
  const bits = [];
  const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, lenBits); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; data.length < cap; p++) data.push(p % 2 ? 0x11 : 0xec);
  // bloklar
  const e = EC_M[v], ecn = e[0], blocks = []; let off = 0;
  for (let k = 1; k < e.length; k++) for (let b = 0; b < e[k][0]; b++) { const d = data.slice(off, off + e[k][1]); off += e[k][1]; blocks.push({ d, ec: rsRem(d, ecn) }); }
  const seq = []; const maxD = Math.max(...blocks.map(b => b.d.length));
  for (let i = 0; i < maxD; i++) blocks.forEach(b => { if (i < b.d.length) seq.push(b.d[i]); });
  for (let i = 0; i < ecn; i++) blocks.forEach(b => seq.push(b.ec[i]));
  // matritsa
  const N = 17 + 4 * v, M = [], F = [];
  for (let i = 0; i < N; i++) { M.push(new Array(N).fill(false)); F.push(new Array(N).fill(false)); }
  const set = (r, c, val) => { M[r][c] = val; F[r][c] = true; };
  const finder = (r0, c0) => { for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) { const rr = r0 + r, cc = c0 + c; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue; const on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6)) || (r >= 2 && r <= 4 && c >= 2 && c <= 4); set(rr, cc, on); } };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const al = ALIGN[v];
  for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue; const r = al[i], c = al[j]; for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1); }
  // format va versiya joylarini band qiliş
  for (let i = 0; i < 9; i++) { if (!F[8][i]) set(8, i, false); if (!F[i][8]) set(i, 8, false); }
  for (let i = 0; i < 8; i++) { set(8, N - 1 - i, false); set(N - 1 - i, 8, false); }
  set(N - 8, 8, true);
  if (v >= 7) { let rem = v; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25); const vb = (v << 12) | rem; for (let i = 0; i < 18; i++) { const bit = ((vb >>> i) & 1) === 1; const a = N - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, bit); set(b, a, bit); } }
  // maʼlumotlarni joylaş
  const dbits = []; seq.forEach(b => { for (let i = 7; i >= 0; i--) dbits.push((b >>> i) & 1); });
  let bi = 0, up = true;
  for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let k = 0; k < N; k++) { const r = up ? N - 1 - k : k; for (let j = 0; j < 2; j++) { const cc = c - j; if (F[r][cc]) continue; M[r][cc] = bi < dbits.length ? dbits[bi] === 1 : false; bi++; } } up = !up; }
  // niqob tanlaş
  const masks = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];
  const formatBits = (mask) => { const d = (0 << 3) | mask; let rem = d; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537); return ((d << 10) | rem) ^ 0x5412; };
  const apply = (mask) => {
    const A = M.map(row => row.slice());
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!F[r][c] && masks[mask](r, c)) A[r][c] = !A[r][c];
    const fb = formatBits(mask);
    const bit = (i) => ((fb >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) A[i][8] = bit(i);
    A[7][8] = bit(6); A[8][8] = bit(7); A[8][7] = bit(8);
    for (let i = 9; i < 15; i++) A[8][14 - i] = bit(i);
    for (let i = 0; i < 8; i++) A[8][N - 1 - i] = bit(i);
    for (let i = 8; i < 15; i++) A[N - 15 + i][8] = bit(i);
    A[N - 8][8] = true;
    return A;
  };
  const penalty = (A) => {
    let p = 0;
    for (let r = 0; r < N; r++) { let run = 1; for (let c = 1; c < N; c++) { if (A[r][c] === A[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (let c = 0; c < N; c++) { let run = 1; for (let r = 1; r < N; r++) { if (A[r][c] === A[r - 1][c]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) { const x = A[r][c]; if (x === A[r + 1][c] && x === A[r][c + 1] && x === A[r + 1][c + 1]) p += 3; }
    const pat = [true, false, true, true, true, false, true];
    for (let r = 0; r < N; r++) for (let c = 0; c <= N - 7; c++) { let okH = true, okV = true; for (let k = 0; k < 7; k++) { if (A[r][c + k] !== pat[k]) okH = false; if (A[c + k][r] !== pat[k]) okV = false; } if (okH) p += 40; if (okV) p += 40; }
    let dark = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (A[r][c]) dark++;
    p += Math.floor(Math.abs(dark * 100 / (N * N) - 50) / 5) * 10;
    return p;
  };
  let best = null, bestP = Infinity;
  for (let m = 0; m < 8; m++) { const A = apply(m); const p = penalty(A); if (p < bestP) { bestP = p; best = A; } }
  return best;
}

// SVG satri (tashqi oq hoşiya bilan) — DOM'ga xavfsiz qöyiş uçun faqat raqamlardan iborat
export function qrSvg(text, { size = 220, dark = '#0B1B33', light = '#FFFFFF', margin = 3 } = {}) {
  const m = qrMatrix(text), n = m.length, t = n + margin * 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) d += `M${c + margin} ${r + margin}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" width="${size}" height="${size}" shape-rendering="crispEdges" role="img"><rect width="${t}" height="${t}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}

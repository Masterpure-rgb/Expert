// GLB (glTF 2.0) öquvçi va model tekşiruvçisi. Brauzerda ham, serverda ham (backend/glbworker.mjs) aynan şu kod işlaydi:
// talaba yuklaşdan oldin körgan natija server bahosi bilan bir xil böladi.
const CT = { 5120: [Int8Array, 1, 127], 5121: [Uint8Array, 1, 255], 5122: [Int16Array, 2, 32767], 5123: [Uint16Array, 2, 65535], 5125: [Uint32Array, 4, 1], 5126: [Float32Array, 4, 1] };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
const OKEXT = new Set(['KHR_mesh_quantization', 'KHR_texture_transform', 'KHR_materials_unlit', 'KHR_materials_emissive_strength', 'KHR_materials_ior', 'KHR_materials_specular', 'KHR_materials_clearcoat', 'KHR_materials_transmission', 'KHR_materials_volume', 'KHR_materials_sheen', 'KHR_materials_anisotropy', 'KHR_materials_iridescence', 'KHR_lights_punctual', 'EXT_texture_webp']);
export const LIMIT_TRIS = 600000;
export class GlbError extends Error { constructor(code, extra) { super(code); this.code = code; this.extra = extra; } }
const fail = (c, x) => { throw new GlbError(c, x); };

const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const trs = (n) => {
  if (n.matrix) return n.matrix.slice();
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
};
const det3 = (m) => m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);

function imageSize(b) {
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length > 24 && d.getUint32(0) === 0x89504E47) return { type: 'png', w: d.getUint32(16), h: d.getUint32(20) };
  if (b.length > 4 && d.getUint16(0) === 0xFFD8) { let o = 2; while (o + 9 < b.length) { if (b[o] !== 0xFF) { o++; continue; } const m = b[o + 1]; if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { type: 'jpeg', w: d.getUint16(o + 7), h: d.getUint16(o + 5) }; if (m === 0xFF || (m >= 0xD0 && m <= 0xD9)) { o += m === 0xFF ? 1 : 2; continue; } o += 2 + d.getUint16(o + 2); } }
  if (b.length > 30 && d.getUint32(0) === 0x52494646 && d.getUint32(8) === 0x57454250) { const k = String.fromCharCode(b[12], b[13], b[14], b[15]); if (k === 'VP8X') return { type: 'webp', w: 1 + (b[24] | b[25] << 8 | b[26] << 16), h: 1 + (b[27] | b[28] << 8 | b[29] << 16) }; if (k === 'VP8 ') return { type: 'webp', w: (b[26] | b[27] << 8) & 0x3FFF, h: (b[28] | b[29] << 8) & 0x3FFF }; if (k === 'VP8L') return { type: 'webp', w: 1 + (b[21] | (b[22] & 0x3F) << 8), h: 1 + (b[22] >> 6 | b[23] << 2 | (b[24] & 0xF) << 10) }; }
  return { type: '?', w: 0, h: 0 };
}

// ---------- faylni öqiş: barça nusxalar dunyo koordinatasida, uçburçaklarga ajratilgan
export function parseGlb(buf) {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf); if (u8.byteLength < 20) fail('notglb');
  const ab = u8.byteOffset % 4 ? u8.slice().buffer : u8.buffer, base = u8.byteOffset % 4 ? 0 : u8.byteOffset, len = u8.byteLength, dv = new DataView(ab, base, len);
  if (dv.getUint32(0, true) !== 0x46546C67) fail('notglb'); if (dv.getUint32(4, true) !== 2) fail('version');
  let o = 12, js = null, bin = null;
  while (o + 8 <= len) { const n = dv.getUint32(o, true), t = dv.getUint32(o + 4, true); if (o + 8 + n > len) fail('cut'); if (t === 0x4E4F534A && !js) { try { js = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, base + o + 8, n))); } catch { fail('json'); } } else if (t === 0x004E4942 && !bin) bin = [base + o + 8, n]; o += 8 + n + (n % 4 ? 4 - n % 4 : 0); }
  if (!js) fail('json');
  for (const e of js.extensionsRequired || []) if (!OKEXT.has(e)) fail(/draco/i.test(e) ? 'draco' : /meshopt/i.test(e) ? 'meshopt' : /basisu/i.test(e) ? 'basisu' : 'ext', e);
  const view = (i) => { const v = (js.bufferViews || [])[i]; if (!v || !bin || (js.buffers[v.buffer] || {}).uri) fail('external'); if ((v.byteOffset || 0) + v.byteLength > bin[1]) fail('cut'); return { at: bin[0] + (v.byteOffset || 0), n: v.byteLength, st: v.byteStride || 0 }; };
  const acc = (i, asIdx) => {
    const a = (js.accessors || [])[i]; if (!a) fail('json'); if (a.sparse) fail('sparse'); const [T, sz, mx] = CT[a.componentType] || fail('json'), nc = NC[a.type], out = asIdx ? new Uint32Array(a.count) : new Float32Array(a.count * nc);
    if (a.bufferView == null) return { d: out, n: a.count, nc }; if (a.count > LIMIT_TRIS * 6) fail('big');
    const v = view(a.bufferView), st = v.st || sz * nc, s0 = v.at + (a.byteOffset || 0), k = a.normalized && !asIdx ? 1 / mx : 1; if ((a.byteOffset || 0) + st * (a.count - 1) + sz * nc > v.n) fail('cut');
    const tight = st === sz * nc && s0 % sz === 0;
    if (tight) { const src = new T(ab, s0, a.count * nc); if (k === 1) out.set(src); else for (let q = 0; q < src.length; q++) out[q] = src[q] * k; }
    else { const D = new DataView(ab), rd = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType]; for (let q = 0; q < a.count; q++) for (let c = 0; c < nc; c++) out[q * nc + c] = D[rd](s0 + q * st + c * sz, true) * k; }
    return { d: out, n: a.count, nc };
  };
  const images = (js.images || []).map((im) => { if (im.bufferView == null) { if (!/^data:/.test(im.uri || '')) fail('external'); const [h, d] = im.uri.split(','), s = atob(d), by = Uint8Array.from(s, c => c.charCodeAt(0)); return { name: im.name || '', mime: h.slice(5).split(';')[0], bytes: by, ...imageSize(by) }; } const v = view(im.bufferView), by = new Uint8Array(ab, v.at, v.n); return { name: im.name || '', mime: im.mimeType, bytes: by, ...imageSize(by) }; });
  const texImg = (t) => { if (!t) return -1; const x = (js.textures || [])[t.index]; if (!x) return -1; const w = x.extensions && x.extensions.EXT_texture_webp; return w ? w.source : x.source ?? -1; };
  const mats = (js.materials || []).map(m => { const p = m.pbrMetallicRoughness || {}; return { name: m.name || '', color: p.baseColorFactor || [1, 1, 1, 1], metal: p.metallicFactor ?? 1, rough: p.roughnessFactor ?? 1, base: texImg(p.baseColorTexture), mr: texImg(p.metallicRoughnessTexture), normal: texImg(m.normalTexture), occ: texImg(m.occlusionTexture), emi: texImg(m.emissiveTexture), emission: m.emissiveFactor || [0, 0, 0], alpha: m.alphaMode || 'OPAQUE', double: !!m.doubleSided }; });
  const prims = [], nodes = []; let tris = 0;
  const walk = (i, M, d) => {
    const n = (js.nodes || [])[i]; if (!n || d > 60) return; const L = trs(n), W = mul(M, L); if (n.mesh != null) {
      nodes.push({ name: n.name || '', mesh: n.mesh, scale: [0, 4, 8].map(k => Math.hypot(L[k], L[k + 1], L[k + 2])), rot: n.rotation || [0, 0, 0, 1] });
      const flip = det3(W) < 0;
      for (const p of js.meshes[n.mesh].primitives) {
        if (p.extensions && p.extensions.KHR_draco_mesh_compression) fail('draco'); if ((p.mode ?? 4) < 4 || p.attributes.POSITION == null) continue;
        const P = acc(p.attributes.POSITION), N = p.attributes.NORMAL != null ? acc(p.attributes.NORMAL) : null, U = p.attributes.TEXCOORD_0 != null ? acc(p.attributes.TEXCOORD_0) : null;
        let I = p.indices != null ? acc(p.indices, true).d : Uint32Array.from({ length: P.n }, (_, q) => q);
        if (p.mode === 5 || p.mode === 6) { const T = []; for (let q = 2; q < I.length; q++) p.mode === 6 ? T.push(I[0], I[q - 1], I[q]) : q % 2 ? T.push(I[q - 1], I[q - 2], I[q]) : T.push(I[q - 2], I[q - 1], I[q]); I = Uint32Array.from(T); }
        for (const q of I) if (q >= P.n) fail('cut');
        tris += I.length / 3 | 0; if (tris > LIMIT_TRIS) fail('big', tris);
        const pos = new Float32Array(P.n * 3), D = P.d; for (let q = 0; q < P.n; q++) { const x = D[q * 3], y = D[q * 3 + 1], z = D[q * 3 + 2]; for (let c = 0; c < 3; c++) pos[q * 3 + c] = W[c] * x + W[4 + c] * y + W[8 + c] * z + W[12 + c]; }
        let nor = null; if (N) { nor = new Float32Array(N.n * 3); const a = W, C = [a[5] * a[10] - a[6] * a[9], a[6] * a[8] - a[4] * a[10], a[4] * a[9] - a[5] * a[8], a[2] * a[9] - a[1] * a[10], a[0] * a[10] - a[2] * a[8], a[1] * a[8] - a[0] * a[9], a[1] * a[6] - a[2] * a[5], a[2] * a[4] - a[0] * a[6], a[0] * a[5] - a[1] * a[4]], s = flip ? -1 : 1; for (let q = 0; q < N.n; q++) { const x = N.d[q * 3], y = N.d[q * 3 + 1], z = N.d[q * 3 + 2]; let X = C[0] * x + C[3] * y + C[6] * z, Y = C[1] * x + C[4] * y + C[7] * z, Z = C[2] * x + C[5] * y + C[8] * z; const l = Math.hypot(X, Y, Z) * s || 1; nor[q * 3] = X / l; nor[q * 3 + 1] = Y / l; nor[q * 3 + 2] = Z / l; } }
        if (flip) { I = I.slice(); for (let q = 0; q + 2 < I.length; q += 3) { const t = I[q + 1]; I[q + 1] = I[q + 2]; I[q + 2] = t; } }
        prims.push({ pos, nor, uv: U ? U.d : null, idx: I, mat: p.material ?? -1 });
      }
    } for (const c of n.children || []) walk(c, W, d + 1);
  };
  const sc = (js.scenes || [])[js.scene ?? 0]; const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; if (sc) for (const i of sc.nodes || []) walk(i, ID, 0);
  if (!tris) fail('empty');
  return { prims, mats, images, nodes, bytes: len, gen: (js.asset && js.asset.generator) || '', anims: (js.animations || []).length };
}

// ---------- ölçovlar
export function analyze(g) {
  const lo = [1e30, 1e30, 1e30], hi = [-1e30, -1e30, -1e30]; let tris = 0, verts = 0;
  for (const p of g.prims) { tris += p.idx.length / 3 | 0; verts += p.pos.length / 3; for (let i = 0; i < p.pos.length; i++) { const c = i % 3, v = p.pos[i]; if (!Number.isFinite(v)) fail('nan'); if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } }
  const size = hi.map((v, i) => v - lo[i]), diag = Math.hypot(...size) || 1, eps = diag * 2e-6;
  // bir joydagi çöqqilarni birlaştiramiz (eksport keskin qirra va UV çokida çöqqini ikkilantiradi)
  const map = new Map(), W = []; const key = (x, y, z) => Math.round((x - lo[0]) / eps) + '_' + Math.round((y - lo[1]) / eps) + '_' + Math.round((z - lo[2]) / eps);
  const T = new Int32Array(tris * 3); let t = 0;
  for (const p of g.prims) { const id = new Int32Array(p.pos.length / 3); for (let i = 0; i < id.length; i++) { const x = p.pos[i * 3], y = p.pos[i * 3 + 1], z = p.pos[i * 3 + 2], k = key(x, y, z); let q = map.get(k); if (q === undefined) { q = W.length / 3; map.set(k, q); W.push(x, y, z); } id[i] = q; } for (let i = 0; i + 2 < p.idx.length; i += 3) { T[t++] = id[p.idx[i]]; T[t++] = id[p.idx[i + 1]]; T[t++] = id[p.idx[i + 2]]; } }
  const nv = W.length / 3, par = Int32Array.from({ length: nv }, (_, i) => i), find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const E = new Map(); let degen = 0, area = 0;
  for (let i = 0; i < T.length; i += 3) {
    const a = T[i], b = T[i + 1], c = T[i + 2]; if (a === b || b === c || a === c) { degen++; continue; }
    par[find(a)] = find(b); par[find(b)] = find(c);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? p * nv + q : q * nv + p, e = E.get(k), d = p < q ? 1 : 4096; E.set(k, (e || 0) + d); }
    const ux = W[b * 3] - W[a * 3], uy = W[b * 3 + 1] - W[a * 3 + 1], uz = W[b * 3 + 2] - W[a * 3 + 2], vx = W[c * 3] - W[a * 3], vy = W[c * 3 + 1] - W[a * 3 + 1], vz = W[c * 3 + 2] - W[a * 3 + 2]; area += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  }
  let open = 0, non = 0, twist = 0; for (const e of E.values()) { const f = e % 4096, r = Math.floor(e / 4096), n = f + r; if (n === 1) open++; else if (n > 2) non++; else if (f !== 1) twist++; }
  // har bir ajralgan bölakning işorali hajmi: manfiy bölsa, normallari içkariga qaragan
  const vol = new Map(); for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i] * 3, T[i + 1] * 3, T[i + 2] * 3], r = find(T[i]); vol.set(r, (vol.get(r) || 0) + ((W[a] - lo[0]) * ((W[b + 1] - lo[1]) * (W[c + 2] - lo[2]) - (W[b + 2] - lo[2]) * (W[c + 1] - lo[1])) - (W[a + 1] - lo[1]) * ((W[b] - lo[0]) * (W[c + 2] - lo[2]) - (W[b + 2] - lo[2]) * (W[c] - lo[0])) + (W[a + 2] - lo[2]) * ((W[b] - lo[0]) * (W[c + 1] - lo[1]) - (W[b + 1] - lo[1]) * (W[c] - lo[0]))) / 6); }
  let volume = 0, inside = 0; for (const v of vol.values()) { volume += v; if (v < -1e-9 * diag ** 3) inside++; }
  // UV
  let uvPr = 0, uvZero = 0, uvTri = 0; const den = [];
  for (const p of g.prims) { if (!p.uv) continue; uvPr++; for (let i = 0; i + 2 < p.idx.length; i += 3) { const [a, b, c] = [p.idx[i], p.idx[i + 1], p.idx[i + 2]], U = p.uv, P = p.pos; const ua = Math.abs((U[b * 2] - U[a * 2]) * (U[c * 2 + 1] - U[a * 2 + 1]) - (U[c * 2] - U[a * 2]) * (U[b * 2 + 1] - U[a * 2 + 1])) / 2; const u = [0, 1, 2].map(k => P[b * 3 + k] - P[a * 3 + k]), v = [0, 1, 2].map(k => P[c * 3 + k] - P[a * 3 + k]), A3 = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; if (A3 < 1e-14 * diag * diag) continue; uvTri++; if (ua < 1e-12) { uvZero++; continue; } den.push([Math.sqrt(ua / A3), A3]); } }
  den.sort((a, b) => a[0] - b[0]); const tot = den.reduce((s, d) => s + d[1], 0), pc = (f) => { let s = 0; for (const d of den) { s += d[1]; if (s >= f * tot) return d[0]; } return den.length ? den[den.length - 1][0] : 0; };
  const used = new Set(g.prims.map(p => p.mat)), um = [...used].filter(i => i >= 0).map(i => g.mats[i]).filter(Boolean), tex = (k) => um.filter(m => m[k] >= 0).length;
  const imgs = g.images.map(i => ({ w: i.w, h: i.h, type: i.type, kb: Math.round(i.bytes.length / 1024) }));
  // geometriya izi: bir xil modelni qayta topşirişni aniqlaş uçun
  let h1 = 2166136261, h2 = 5381; const q = (v, c) => Math.round((v - lo[c]) / diag * 4000); const S = new Float64Array(nv); for (let i = 0; i < nv; i++) S[i] = q(W[i * 3], 0) * 16802001 + q(W[i * 3 + 1], 1) * 4099 + q(W[i * 3 + 2], 2); S.sort(); for (let i = 0; i < nv; i++) { const v = S[i] % 4294967291 | 0; h1 = Math.imul(h1 ^ v, 16777619); h2 = Math.imul(h2, 33) ^ v; }
  return { tris, verts, welded: nv, meshes: g.nodes.length, size, min: lo, max: hi, open, non, twist, degen, parts: vol.size, inside, volume, area, mats: um.length, unmat: used.has(-1), named: um.filter(m => m.name && !/^(material|default)([._ ]?\d*)?$/i.test(m.name)).length, base: tex('base'), normal: tex('normal'), mr: tex('mr'), pbr: um.map(m => [m.metal, m.rough]), images: imgs, uvAll: uvPr === g.prims.length, uvZero: uvTri ? uvZero / uvTri : 1, uvSpread: den.length ? pc(.9) / Math.max(1e-12, pc(.1)) : 0, scaleOk: g.nodes.every(n => n.scale.every(s => Math.abs(s - 1) < .001)), bytes: g.bytes, gen: g.gen, anims: g.anims, sig: (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16) + nv.toString(16), _W: W, _T: T };
}

// ---------- loyiha şartlari. Har bir şart: [id, bajarildimi, ölçangan qiymat]
const cm = (v) => Math.round(v * 1000) / 10;
function feet(m) { // polga tegib turgan alohida tayançlar soni: pol sathidagi nuqtalar uçburçak qirralari böylab birlaştiriladi
  const y0 = m.min[1], tol = Math.max(.004, m.size[1] * .01), W = m._W, on = (v) => W[v * 3 + 1] < y0 + tol, par = new Map(), find = (v) => { while (par.get(v) !== v) { par.set(v, par.get(par.get(v))); v = par.get(v); } return v; }, join = (a, b) => { a = find(a); b = find(b); if (a !== b) par.set(a, b); };
  for (let v = 0; v < W.length / 3; v++) if (on(v)) par.set(v, v); if (!par.size) return 0;
  for (let i = 0; i < m._T.length; i += 3) { const q = [m._T[i], m._T[i + 1], m._T[i + 2]].filter(on); for (let k = 1; k < q.length; k++) join(q[0], q[k]); }
  const near = Math.max(m.size[0], m.size[2]) * .03, V = [...par.keys()]; if (V.length < 3000) for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.hypot(W[V[i] * 3] - W[V[j] * 3], W[V[i] * 3 + 2] - W[V[j] * 3 + 2]) < near) join(V[i], V[j]);
  return new Set(V.map(find)).size;
}
function revolve(m) { // aylanma jismmi: halqalar (bir xil y va r) neçta çöqqidan iborat, profil va devor
  const W = m._W, cx = (m.min[0] + m.max[0]) / 2, cz = (m.min[2] + m.max[2]) / 2, R = Math.max(m.size[0], m.size[2]) / 2, H = m.size[1], g = new Map(); let n = 0;
  const pts = []; for (let i = 0; i < W.length; i += 3) { const r = Math.hypot(W[i] - cx, W[i + 2] - cz); pts.push([W[i + 1], r]); } pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [y, r] of pts) { const k = Math.round((y - m.min[1]) / H * 700) + '_' + Math.round(r / R * 350); g.set(k, (g.get(k) || 0) + 1); }
  // panjara çegarasiga tuşgan halqa ikkiga bölinişi mumkin: qöşni kataklar bilan birga sanaymiz
  const at = (y, r) => { const a = Math.round((y - m.min[1]) / H * 700), b = Math.round(r / R * 350); let s = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s += g.get((a + i) + '_' + (b + j)) || 0; return s; };
  let ring = 0; const cnt = []; for (const [y, r] of pts) { if (r < R * .02) { ring++; continue; } const s = at(y, r); if (s >= 6) { ring++; cnt.push(s); } n++; }
  const B = 60, out = new Array(B).fill(0); // taşqi profil: qirralar böylab ham ölçanadi
  for (let i = 0; i < m._T.length; i += 3) for (let e = 0; e < 3; e++) { const a = m._T[i + e] * 3, b = m._T[i + (e + 1) % 3] * 3; for (let s = 0; s <= 6; s++) { const f = s / 6, x = W[a] + (W[b] - W[a]) * f - cx, y = W[a + 1] + (W[b + 1] - W[a + 1]) * f, z = W[a + 2] + (W[b + 2] - W[a + 2]) * f - cz, k = Math.min(B - 1, Math.floor((y - m.min[1]) / H * B)); out[k] = Math.max(out[k], Math.hypot(x, z)); } }
  const body = out.slice(2, -1).filter(x => x > 0), V = out.reduce((s, r) => s + Math.PI * r * r * H / B, 0);
  let turn = 0, dir = 0, last = out[1]; for (let k = 2; k < B; k++) { const d = out[k] - last; if (Math.abs(d) > R * .03) { const s = Math.sign(d); if (dir && s !== dir) turn++; dir = s; last = out[k]; } }
  cnt.sort((a, b) => a - b); return { ring: ring / Math.max(1, pts.length), seg: cnt.length ? cnt[Math.floor(cnt.length * .2)] : 0, ratio: Math.max(...body) / Math.max(1e-9, Math.min(...body)), solid: Math.abs(m.volume) / V, turn };
}
// asl modeldan çetlaniş: asl nuqtadan topşirilgan sirtgaça masofa (balandlikka nisbatan)
export function deviation(m, ref) {
  const W = m._W, T = m._T, H = ref.h, c = Math.max(H / 24, 1e-6), G = new Map(), k3 = (a, b, d) => a + '_' + b + '_' + d, f = (v) => Math.floor(v / c);
  for (let i = 0; i < T.length; i += 3) { const v = [T[i] * 3, T[i + 1] * 3, T[i + 2] * 3], a = [0, 1, 2].map(k => f(Math.min(...v.map(q => W[q + k])))), b = [0, 1, 2].map(k => f(Math.max(...v.map(q => W[q + k])))); if ((b[0] - a[0] + 1) * (b[1] - a[1] + 1) * (b[2] - a[2] + 1) > 4000) continue; for (let x = a[0]; x <= b[0]; x++) for (let y = a[1]; y <= b[1]; y++) for (let z = a[2]; z <= b[2]; z++) { const k = k3(x, y, z); let L = G.get(k); if (!L) G.set(k, L = []); L.push(i); } }
  const dist = (p, i) => { const A = T[i] * 3, B = T[i + 1] * 3, C = T[i + 2] * 3, s = (a, b) => [W[a] - W[b], W[a + 1] - W[b + 1], W[a + 2] - W[b + 2]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const ab = s(B, A), ac = s(C, A), ap = [p[0] - W[A], p[1] - W[A + 1], p[2] - W[A + 2]], d1 = d(ab, ap), d2 = d(ac, ap), at = (u, v) => Math.hypot(ap[0] - ab[0] * u - ac[0] * v, ap[1] - ab[1] * u - ac[1] * v, ap[2] - ab[2] * u - ac[2] * v); if (d1 <= 0 && d2 <= 0) return at(0, 0); const bp = [p[0] - W[B], p[1] - W[B + 1], p[2] - W[B + 2]], d3 = d(ab, bp), d4 = d(ac, bp); if (d3 >= 0 && d4 <= d3) return at(1, 0); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3), 0); const cp = [p[0] - W[C], p[1] - W[C + 1], p[2] - W[C + 2]], d5 = d(ab, cp), d6 = d(ac, cp); if (d6 >= 0 && d5 <= d6) return at(0, 1); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return at(1 - w, w); } const de = 1 / (va + vb + vc); return at(vb * de, vc * de); };
  const D = []; for (const p of ref.p) { const q = p.map(f); let best = 1e9; for (let r = 0; r <= 2 && best > r * c; r++) { for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) { if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) !== r) continue; const L = G.get(k3(q[0] + x, q[1] + y, q[2] + z)); if (L) for (const i of L) { const e = dist(p, i); if (e < best) best = e; } } } D.push(Math.min(best, 3 * c)); }
  D.sort((a, b) => a - b); return { avg: D.reduce((s, x) => s + x, 0) / D.length / H, p95: D[Math.floor(D.length * .95)] / H };
}
export function checkProject(k, m, ref) {
  const H = m.size[1], big = Math.max(...m.size), C = [], add = (id, ok, val) => C.push([id, !!ok, val]); const closed = () => add('closed', m.open === 0 && m.non === 0, [m.open, m.non]), out = () => add('normals', m.twist === 0 && m.inside === 0, [m.twist, m.inside]), pot = (n) => n > 0 && (n & (n - 1)) === 0;
  if (k === 1) { add('tris', m.tris >= 60 && m.tris <= 5000, m.tris); add('height', H >= .3 && H <= 1.3 && big <= 1.5, cm(H)); add('floor', Math.abs(m.min[1]) <= .01, cm(m.min[1])); const f = feet(m); add('feet', f >= 3, f); closed(); out(); add('scale', m.scaleOk, null); add('mat', m.mats >= 1 && !m.unmat && m.named >= 1, m.mats); }
  if (k === 2) { const r = revolve(m); add('tris', m.tris >= 500 && m.tris <= 20000, m.tris); add('height', H >= .12 && H <= .6, cm(H)); add('revolve', r.ring >= .9, Math.round(r.ring * 100)); add('segs', r.seg >= 24, r.seg); add('neck', r.ratio >= 1.25 && r.turn >= 1, Math.round(r.ratio * 100) / 100); add('hollow', r.solid <= .6 && r.solid > .005, Math.round(r.solid * 100)); closed(); out(); add('scale', m.scaleOk, null); }
  if (k === 3) { add('tris', m.tris >= 100 && m.tris <= 20000, m.tris); add('size', big >= .03 && big <= 5, cm(big)); add('uv', m.uvAll && m.uvZero <= .01, Math.round((1 - m.uvZero) * 1000) / 10); add('density', m.uvSpread > 0 && m.uvSpread <= 4, Math.round(m.uvSpread * 100) / 100); add('base', m.base >= 1, m.base); add('maps', m.normal + m.mr >= 1, m.normal + m.mr); add('texsize', m.images.length > 0 && m.images.every(i => pot(i.w) && pot(i.h) && i.w <= 2048 && i.h <= 2048), m.images.map(i => i.w + '×' + i.h).slice(0, 4).join(', ')); add('file', m.bytes <= 12e6, Math.round(m.bytes / 1e5) / 10); add('scale', m.scaleOk, null); }
  if (k === 4) { const d = ref ? deviation(m, ref) : { p95: 1, avg: 1 }; add('tris', m.tris >= 1500 && m.tris <= 10000, m.tris); add('shape', d.p95 <= .006, Math.round(d.p95 * 10000) / 100); add('uv', m.uvAll && m.uvZero <= .02, Math.round((1 - m.uvZero) * 1000) / 10); add('nmap', m.normal >= 1, m.normal); add('texsize', m.images.length > 0 && m.images.every(i => pot(i.w) && pot(i.h) && i.w <= 2048 && i.h <= 2048), m.images.map(i => i.w + '×' + i.h).slice(0, 4).join(', ')); add('file', m.bytes <= 4e6, Math.round(m.bytes / 1e5) / 10); add('scale', m.scaleOk, null); }
  if (k === 5) { add('tris', m.tris >= 300 && m.tris <= 50000, m.tris); add('size', big >= .02 && big <= 20, cm(big)); add('normals', m.inside === 0, [m.twist, m.inside]); add('uv', m.uvAll && m.uvZero <= .02, Math.round((1 - m.uvZero) * 1000) / 10); add('base', m.base >= 1, m.base); add('mat', m.mats >= 1 && !m.unmat && m.named >= 1, m.mats); add('texsize', m.images.length > 0 && m.images.every(i => pot(i.w) && pot(i.h) && i.w <= 4096 && i.h <= 4096), m.images.map(i => i.w + '×' + i.h).slice(0, 4).join(', ')); add('file', m.bytes <= 15e6, Math.round(m.bytes / 1e5) / 10); add('scale', m.scaleOk, null); }
  return C;
}
export const pub = (m) => { const { _W, _T, ...x } = m; return x; };

// ---------- yoziş (namuna modellar va «texturasiz stul» kabi maşq fayllari uçun)
export function writeGlb(list, { gen = 'Expert' } = {}) {
  const bv = [], ac = [], ch = []; let off = 0; const put = (ta, target) => { const b = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength), pad = (4 - b.length % 4) % 4; bv.push({ buffer: 0, byteOffset: off, byteLength: b.length, ...(target ? { target } : {}) }); ch.push(b, new Uint8Array(pad)); off += b.length + pad; return bv.length - 1; };
  const meshes = [], nodes = [], materials = []; for (const m of list) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.pos[i]); hi[i % 3] = Math.max(hi[i % 3], m.pos[i]); } const at = {}; ac.push({ bufferView: put(m.pos, 34962), componentType: 5126, count: m.pos.length / 3, type: 'VEC3', min: lo.map(Math.fround), max: hi.map(Math.fround) }); at.POSITION = ac.length - 1; if (m.nor) { ac.push({ bufferView: put(m.nor, 34962), componentType: 5126, count: m.nor.length / 3, type: 'VEC3' }); at.NORMAL = ac.length - 1; } if (m.uv) { ac.push({ bufferView: put(m.uv, 34962), componentType: 5126, count: m.uv.length / 2, type: 'VEC2' }); at.TEXCOORD_0 = ac.length - 1; } const small = m.pos.length / 3 < 65536; ac.push({ bufferView: put(small ? Uint16Array.from(m.idx) : Uint32Array.from(m.idx), 34963), componentType: small ? 5123 : 5125, count: m.idx.length, type: 'SCALAR' }); const pr = { attributes: at, indices: ac.length - 1 }; if (m.mat) { materials.push({ name: m.mat.name, pbrMetallicRoughness: { baseColorFactor: m.mat.color, metallicFactor: m.mat.metal ?? 0, roughnessFactor: m.mat.rough ?? .6 } }); pr.material = materials.length - 1; } meshes.push({ name: m.name, primitives: [pr] }); nodes.push({ name: m.name, mesh: meshes.length - 1, ...(m.node || {}) }); }
  const js = { asset: { version: '2.0', generator: gen }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors: ac, bufferViews: bv, buffers: [{ byteLength: off }], ...(materials.length ? { materials } : {}) };
  let j = new TextEncoder().encode(JSON.stringify(js)); const jp = (4 - j.length % 4) % 4, tot = 12 + 8 + j.length + jp + 8 + off, out = new Uint8Array(tot), d = new DataView(out.buffer); d.setUint32(0, 0x46546C67, true); d.setUint32(4, 2, true); d.setUint32(8, tot, true); d.setUint32(12, j.length + jp, true); d.setUint32(16, 0x4E4F534A, true); out.set(j, 20); out.fill(32, 20 + j.length, 20 + j.length + jp); let o = 20 + j.length + jp; d.setUint32(o, off, true); d.setUint32(o + 4, 0x004E4942, true); o += 8; for (const c of ch) { out.set(c, o); o += c.length; } return out;
}

// Sertifikat: A4 (yotiq) varaq brauzerda çiziladi, PNG va PDF bölib yuklanadi.
// Çapdagi tör şakli sertifikat raqamidan hosil böladi: har bir raqamga bitta şakl töğri keladi, tekşiriş sahifasi ham uni qayta çizadi.
import { qrMatrix } from './qr.js';

const TX = {
  uz: { kurs: 'Kurs sertifikati', pro: 'Professional sertifikat', to: 'Uşbu sertifikat egasi', did: 'quyidagi kurs dasturini töliq bajardi', didPro: 'quyidagi dasturning barça kurslarini töliq bajardi', work: '{t} ta mavzu testi, {t} ta amaliy topşiriq, kurs imtihoni va 3D loyiha', workPro: '4 ta kurs va mutaxassis tekşirgan yakuniy iş', hours: 'Hajmi', h: '{n} soat', date: 'Berilgan sana', id: 'Raqami', by: 'Dastur muallifi', check: 'Haqiqiyligini tekşiriş', note: 'Sertifikatni Expert öquv platformasi bergan. U davlat namunasidagi hujjat emas.', shape: 'Tör şakli sertifikat raqamidan hosil bölgan', demo: 'NAMUNA' },
  ru: { kurs: 'Сертификат курса', pro: 'Профессиональный сертификат', to: 'Настоящий сертификат подтверждает, что', did: 'полностью выполнил(а) программу курса', didPro: 'полностью выполнил(а) все курсы программы', work: 'Тесты и практические задания по {t} темам, экзамен курса и 3D-проект', workPro: '4 курса и итоговая работа, проверенная специалистом', hours: 'Объём', h: '{n} ч', date: 'Дата выдачи', id: 'Номер', by: 'Автор программы', check: 'Проверить подлинность', note: 'Сертификат выдан учебной платформой Expert. Он не является документом государственного образца.', shape: 'Форма сетки построена из номера сертификата', demo: 'ОБРАЗЕЦ' },
  en: { kurs: 'Course Certificate', pro: 'Professional Certificate', to: 'This certifies that', did: 'has completed every requirement of the course', didPro: 'has completed every course of the program', work: 'Tests and practical tasks on {t} topics, a course exam and a 3D project', workPro: '4 courses and a final piece reviewed by a specialist', hours: 'Workload', h: '{n} hours', date: 'Date of issue', id: 'Number', by: 'Program author', check: 'Verify this certificate', note: 'Issued by the Expert learning platform. This is not a state-recognized qualification.', shape: 'The mesh is generated from the certificate number', demo: 'SAMPLE' },
};
const MON = { uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
export const certDate = (ts, l) => { const d = new Date(ts + 5 * 3600e3), D = d.getUTCDate(), M = MON[l][d.getUTCMonth()], Y = d.getUTCFullYear(); return l === 'uz' ? `${Y}-yil ${D}-${M}` : l === 'ru' ? `${D} ${M} ${Y} г.` : `${D} ${M} ${Y}`; };
const HEAD = '"Adventor","Inter Display","Inter",sans-serif', BODY = '"Inter",sans-serif';

function rng(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (a, b, f) => { const p = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',')})`; };
// tör halqa: seed — raqam; colors — bölaklar rangi (professional sertifikatda törtta kurs rangi); lit — yongan bölaklar
export function drawForm(c, cx, cy, R, seed, colors, { bg = '#08162B', lit = null, spin = 0, dim = '#5C7798' } = {}) {
  const r = rng(seed), n1 = 3 + Math.floor(r() * 5), m1 = 1 + Math.floor(r() * 3), n2 = 2 + Math.floor(r() * 7), m2 = 2 + Math.floor(r() * 3), a1 = .10 + r() * .10, a2 = .05 + r() * .07, p1 = r() * 6.283, p2 = r() * 6.283, tw = Math.floor(r() * 3) - 1, tube = .40 + r() * .08, U = 72, V = 22;
  const ax = -.95 - r() * .25, az = r() * 6.283 + spin, ca = Math.cos(ax), sa = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az), P = [];
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const u = i / U * 6.28318, v = j / V * 6.28318 + tw * u, q = tube + a1 * Math.cos(n1 * u + m1 * v + p1) * .8 + a2 * Math.cos(n2 * u - m2 * v + p2), w = 1 + q * Math.cos(v), x = w * Math.cos(u), y = w * Math.sin(u), z = q * Math.sin(v) * 1.05, X = x * cz - y * sz, Y = x * sz + y * cz; P.push([X, Y * ca - z * sa, Y * sa + z * ca]); }
  const Q = []; for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = P[i * (V + 1) + j], b = P[(i + 1) * (V + 1) + j], d = P[(i + 1) * (V + 1) + j + 1], e = P[i * (V + 1) + j + 1], nx = (b[1] - a[1]) * (e[2] - a[2]) - (b[2] - a[2]) * (e[1] - a[1]), ny = (b[2] - a[2]) * (e[0] - a[0]) - (b[0] - a[0]) * (e[2] - a[2]), nz = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]), l = Math.hypot(nx, ny, nz) || 1; Q.push([a, b, d, e, (a[2] + b[2] + d[2] + e[2]) / 4, Math.abs(nz / l), Math.floor(i / U * colors.length), (nx * .35 - ny * .75 + nz * .55) / l]); }
  Q.sort((a, b) => a[4] - b[4]); const s = R / 1.62; c.lineJoin = 'round'; c.lineWidth = Math.max(.5, R * .0042);
  for (const [a, b, d, e, z, , k, sh] of Q) { const on = !lit || lit[k], col = on ? colors[k] : dim, f = Math.max(0, Math.min(1, (z + 1.2) / 2.4)), g = Math.max(0, Math.abs(sh)); c.beginPath(); c.moveTo(cx + a[0] * s, cy + a[1] * s); for (const p of [b, d, e]) c.lineTo(cx + p[0] * s, cy + p[1] * s); c.closePath(); c.fillStyle = mix(bg, col, on ? .05 + .26 * g * f : .02 + .05 * g * f); c.fill(); c.strokeStyle = mix(bg, col, on ? .22 + .78 * f : .12 + .26 * f); c.stroke(); }
}
function fit(c, txt, max, size, face, w = 700) { let s = size; c.font = `${w} ${s}px ${face}`; const n = c.measureText(txt).width; if (n > max) { s = size * max / n; c.font = `${w} ${s}px ${face}`; } return s; }
function wrap(c, txt, max) { const L = []; let l = ''; for (const w of txt.split(' ')) { const t = l ? l + ' ' + w : w; if (c.measureText(t).width > max && l) { L.push(l); l = w; } else l = t; } L.push(l); return L; }

export async function certFonts() { if (!document.fonts || !document.fonts.load) return; const s = 'AĞÖŞÇöğşç Жя 0123'; await Promise.all([`700 40px "Adventor"`, `700 40px "Inter Display"`, `400 40px "Inter"`, `500 40px "Inter"`, `600 40px "Inter"`, `700 40px "Inter"`].map(f => document.fonts.load(f, s).catch(() => { }))); }
// cert: { id, k, name, ts }; plan: data/course.json; w — kenglik (piksel)
export async function drawCert(cv, cert, plan, { lang = 'uz', w = 1754, demo = false, lit = null, url = '', author = 'S.N. Ibodullayev' } = {}) {
  await certFonts(); const T = TX[lang] || TX.uz, W = w, H = Math.round(w * 210 / 297), S = W / 297, c = cv.getContext('2d'); cv.width = W; cv.height = H; const L = (o) => o[lang] || o.uz;
  const pro = cert.k === 'pro', it = pro ? plan.program : plan.courses.find(x => String(x.k) === String(cert.k)), cols = pro ? plan.courses.map(x => x.hi) : [it.hi], ink = '#0B1B33', soft = '#4A5C75', col = pro ? '#8A6410' : it.color; c.textBaseline = 'alphabetic';
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); const PW = 98 * S; c.fillStyle = '#08162B'; c.fillRect(0, 0, PW, H);
  c.save(); c.beginPath(); c.rect(0, 0, PW, H); c.clip(); drawForm(c, PW * .5, H * .5, 45 * S, cert.id, cols, { lit }); c.restore();
  // logotip
  const lx = 11 * S, ly = 13 * S, u = S * .30; c.save(); c.translate(lx, ly); c.scale(u, u); c.strokeStyle = '#F59E1B'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, 9); c.lineTo(16, 2); c.lineTo(28, 9); c.lineTo(28, 24); c.lineTo(16, 31); c.lineTo(4, 24); c.closePath(); c.moveTo(4, 9); c.lineTo(16, 16); c.lineTo(28, 9); c.moveTo(16, 16); c.lineTo(16, 31); c.stroke(); c.restore();
  c.fillStyle = '#FFFFFF'; c.font = `700 ${7.2 * S}px ${HEAD}`; c.fillText('Expert', lx + 11.4 * S, ly + 7.6 * S);
  c.fillStyle = '#A9BCD0'; c.font = `400 ${2.75 * S}px ${BODY}`; wrap(c, T.shape, 76 * S).forEach((l, i) => c.fillText(l, lx, H - 14.5 * S + i * 3.9 * S)); c.fillText(cert.id, lx, H - 19 * S);
  const x = 113 * S, mw = 168 * S; let y = 33 * S;
  c.fillStyle = col; const ks = fit(c, pro ? T.pro : T.kurs, mw, 10.5 * S, HEAD); c.fillText(pro ? T.pro : T.kurs, x, y); y += 21 * S;
  c.fillStyle = soft; c.font = `400 ${4 * S}px ${BODY}`; c.fillText(T.to, x, y); y += 15.5 * S;
  c.fillStyle = ink; fit(c, cert.name, mw, 13.2 * S, HEAD); c.fillText(cert.name, x, y); y += 15 * S;
  c.fillStyle = soft; c.font = `400 ${4 * S}px ${BODY}`; c.fillText(pro ? T.didPro : T.did, x, y); y += 12 * S;
  c.fillStyle = ink; const title = pro ? L(it.title) : L(it.title); fit(c, title, mw, 8.2 * S, HEAD); c.fillText(title, x, y); y += 8.4 * S;
  c.fillStyle = soft; c.font = `400 ${3.7 * S}px ${BODY}`; for (const l of wrap(c, (pro ? T.workPro : T.work.split('{t}').join(it.units.length)), mw)) { c.fillText(l, x, y); y += 5.3 * S; } y += 6.4 * S;
  // körsatilgan bilim va könikmalar
  const items = pro ? plan.courses.map(q => [L(q.title), q.color]) : L(it.skills).map(q => [/^glTF/.test(q) ? q : q[0].toUpperCase() + q.slice(1), it.color]); c.font = `500 ${3.7 * S}px ${BODY}`;
  items.forEach(([s, k], i) => { const q = x + (i % 2) * 86 * S, yy = y + Math.floor(i / 2) * 8.6 * S; c.fillStyle = k; c.fillRect(q, yy - 3 * S, 2.6 * S, 2.6 * S); c.fillStyle = ink; fit(c, s, 78 * S, 3.7 * S, BODY, 500); c.fillText(s, q + 5 * S, yy - .5 * S); }); y = 172 * S;
  // pastki qator
  const qz = 27 * S, qx = x + mw - qz, qy = H - 16 * S - qz; c.strokeStyle = '#D5DEE9'; c.lineWidth = Math.max(1, .25 * S); c.beginPath(); c.moveTo(x, qy - 5.5 * S); c.lineTo(x + mw, qy - 5.5 * S); c.stroke();
  const cell = (k, v, q, yy) => { c.fillStyle = soft; c.font = `400 ${3.1 * S}px ${BODY}`; c.fillText(k, q, yy); c.fillStyle = ink; c.font = `600 ${4.1 * S}px ${BODY}`; c.fillText(v, q, yy + 5.7 * S); };
  cell(T.date, certDate(cert.ts, lang), x, qy + 3.2 * S); cell(T.hours, T.h.replace('{n}', it.hours), x + 62 * S, qy + 3.2 * S); cell(T.id, cert.id, x, qy + 16.2 * S); cell(T.by, author, x + 62 * S, qy + 16.2 * S);
  const M = qrMatrix(url || 'https://expert.3davr.uz/sertifikat/' + cert.id), n = M.length, q = qz / n; c.fillStyle = ink; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (M[i][j]) { const a = Math.round(qx + j * q), b = Math.round(qy + i * q); c.fillRect(a, b, Math.round(qx + (j + 1) * q) - a, Math.round(qy + (i + 1) * q) - b); }
  c.fillStyle = soft; c.font = `400 ${2.75 * S}px ${BODY}`; { const a = c.measureText(T.check).width; c.textAlign = 'right'; c.fillText(T.check, x + mw, H - 8.4 * S); c.textAlign = 'left'; fit(c, T.note, mw - a - 8 * S, 2.75 * S, BODY, 400); c.fillText(T.note, x, H - 8.4 * S); } c.textAlign = 'left';
  if (demo) { c.save(); c.translate(x + mw / 2, H * .53); c.rotate(-.42); c.textAlign = 'center'; c.font = `700 ${34 * S}px ${HEAD}`; c.fillStyle = 'rgba(11,27,51,.07)'; c.fillText(T.demo, 0, 0); c.restore(); }
  return cv;
}
const blobOf = (cv, type, q) => new Promise(r => cv.toBlob(r, type, q));
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); };
export async function certPng(cert, plan, o) { const cv = await drawCert(document.createElement('canvas'), cert, plan, { ...o, w: 3508 }); return blobOf(cv, 'image/png'); }
// bitta A4 varaqli PDF: rasm 300 dpi, tekşiriş manzili esa bosiladigan havola
export async function certPdf(cert, plan, o) {
  const cv = await drawCert(document.createElement('canvas'), cert, plan, { ...o, w: 3508 }), jpg = new Uint8Array(await (await blobOf(cv, 'image/jpeg', .94)).arrayBuffer()), E = new TextEncoder(), out = [], at = []; let len = 0; const put = (d) => { const b = typeof d === 'string' ? E.encode(d) : d; out.push(b); len += b.length; }, obj = (i, d) => { at[i] = len; put(`${i} 0 obj\n`); (Array.isArray(d) ? d : [d]).forEach(put); put('\nendobj\n'); };
  const PW = 841.89, PH = 595.28, u = o.url || 'https://expert.3davr.uz/sertifikat/' + cert.id, mm = PW / 297, hex = (s) => 'FEFF' + [...s].map(ch => { const n = ch.codePointAt(0); return n > 65535 ? '' : n.toString(16).padStart(4, '0'); }).join(''), body = `q ${PW} 0 0 ${PH} 0 0 cm /I Do Q`;
  put('%PDF-1.4\n%\u00e2\u00e3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Contents 4 0 R/Resources<</XObject<</I 5 0 R>>>>/Annots[6 0 R]>>`); obj(4, `<</Length ${body.length}>>stream\n${body}\nendstream`);
  obj(5, [`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`, jpg, '\nendstream']); obj(6, `<</Type/Annot/Subtype/Link/Rect[${(254 * mm).toFixed(1)} ${(6 * mm).toFixed(1)} ${(281 * mm).toFixed(1)} ${(43 * mm).toFixed(1)}]/Border[0 0 0]/A<</S/URI/URI(${u})>>>>`); obj(7, `<</Title<${hex(cert.name + ' — ' + cert.id)}>/Creator(Expert)>>`);
  const x = len; put(`xref\n0 8\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6, 7].map(i => String(at[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 8/Root 1 0 R/Info 7 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(out, { type: 'application/pdf' });
}
export async function saveCert(cert, plan, kind, o) { const b = await (kind === 'pdf' ? certPdf : certPng)(cert, plan, o); save(b, `Expert_sertifikat_${cert.id}.${kind}`); }

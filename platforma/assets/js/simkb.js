// Boş sahifadagi klaviatura (Informatika): sichqonça yurgizilsa yoki tugma bosilsa — tugma yonadi, çiqillaydi, belgi kodi va bitlari körinadi.
// Tovuş fayldan emas, şu yerda hosil qilinadi. Brauzer qoidasi: sahifada birinçi bosişgaça ovoz çiqmaydi.
const INK = '#EAF2FB';
const row = (s) => [...s].map(c => [c, 1]);
const ROWS = [
  [0, [...row('1234567890'), ['⌫', 2.75, 'Backspace']]],
  [.35, row('QWERTYUIOPÖĞ')],
  [.6, [...row('ASDFGHJKLŞÇ'), ['⏎', 1.15, 'Enter']]],
  [1, [...row('ZXCVBNM,.?'), ['⇧', 1.75, 'Shift']]],
  [3, [[' ', 6, 'Space']]],
];
const COLS = 12.75;
// jismoniy klaviatura: belgi töğri kelmasa (rusça terim va h.k.) tugmaning joyiga qaraladi
const CODE = { BracketLeft: 'Ö', BracketRight: 'Ğ', Semicolon: 'Ş', Quote: 'Ç', Comma: ',', Period: '.', Slash: '?', Space: ' ', Enter: '⏎', NumpadEnter: '⏎', Backspace: '⌫', ShiftLeft: '⇧', ShiftRight: '⇧' };
const NAME = { ' ': '␣' }, CTRL = { '⌫': 8, '⏎': 13 };
const WORDS = ['INFORMATIKA', 'ALGORITM', 'ŞIFRLAŞ', 'DASTUR'];
const LS = 'xp.snd';

// ---------- tovuş
let AC = null, out = null, noise = null, lastT = 0;
const muted = () => { try { return localStorage.getItem(LS) === '0'; } catch { return false; } };
const wake = () => {
  if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); const c = AC.createDynamicsCompressor(); out = AC.createGain(); out.gain.value = .55; out.connect(c); c.connect(AC.destination); noise = AC.createBuffer(1, AC.sampleRate * .06, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (AC.state !== 'running') return AC.resume().catch(() => { });
};
// tugma ovozi: qisqa çiqilliş (şovqin) + korpusning past «tuq»i. vol — kuç, big — katta tugma, up — qöyib yuborilganda
function clack(vol, pan, big, up) {
  if (!AC || AC.state !== 'running' || muted()) return; const t = AC.currentTime; if (t - lastT < .018) return; lastT = t;
  let to = out; if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan * .6; p.connect(out); to = p; }
  const n = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); n.buffer = noise; f.type = 'bandpass'; f.frequency.value = (up ? 3600 : 2300) + Math.random() * 700 - (big ? 700 : 0); f.Q.value = 1.1;
  g.gain.setValueAtTime(vol * .9, t); g.gain.exponentialRampToValueAtTime(.0008, t + (up ? .014 : .026)); n.connect(f); f.connect(g); g.connect(to); n.start(t); n.stop(t + .05);
  const o = AC.createOscillator(), h = AC.createGain(), hz = (big ? 125 : 205) + Math.random() * 24; o.type = 'triangle'; o.frequency.setValueAtTime(up ? hz * 1.6 : hz, t); o.frequency.exponentialRampToValueAtTime(hz * .55, t + .05);
  h.gain.setValueAtTime(vol * (up ? .22 : .6), t); h.gain.exponentialRampToValueAtTime(.0008, t + (big ? .085 : .055)); o.connect(h); h.connect(to); o.start(t); o.stop(t + .1);
}
export const sound = { first: () => (muted() || (AC && AC.state === 'running') ? null : Promise.resolve(wake())), on: () => !!AC && AC.state === 'running' && !muted(), set(v) { try { localStorage.setItem(LS, v ? '1' : '0'); } catch { } return v ? wake() : null; } };

const hex = (a) => (a.match(/\w\w/g) || ['f5', '9e', '1b']).map(h => parseInt(h, 16));
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

export function keyboard({ cv, accent, kick, onSound }) {
  const A = hex(accent), Al = A.map(v => Math.round(v + (255 - v) * .34)), KEYS = [], by = {};
  ROWS.forEach(([ind, ks], r) => { let x = ind; for (const [c, w, code] of ks) { const k = { c, x, r, w, down: 0, y: 0, glow: 0, big: w > 1.5, code }; KEYS.push(k); by[c] = k; x += w; } });
  const font = getComputedStyle(cv).fontFamily || 'Inter, sans-serif', pressed = new Set(), waves = [], enc = new TextEncoder();
  let G = null, hover = null, text = '', cur = 'I', busyTill = 0, userAt = -1e9, auto = { w: 0, i: 0, at: 0, hold: null }, now0 = performance.now(), ptr = null;
  const geo = (W, H) => { // keng oynada muqova çapda turadi: klaviatura uning yonidan boşlanadi; tor oynada muqova pastda
    const wide = matchMedia('(min-width: 961px)').matches, x0 = wide ? W * .235 : W * .03, w = (wide ? W * .975 : W * .97) - x0, u = w / COLS, top = wide ? H * .315 : Math.max(108, H * .29); return { W, H, wide, x0, u, top, d: u * .17, ch: u * 1.02 };
  };
  const at = (px, py) => { if (!G) return null; const r = Math.floor((py - G.top) / G.ch); return KEYS.find(k => k.r === r && px >= G.x0 + k.x * G.u && px < G.x0 + (k.x + k.w) * G.u) || null; };
  const wave = (k, s) => { waves.push({ x: k.x + k.w / 2, y: k.r + .5, t: performance.now(), s }); if (waves.length > 12) waves.shift(); };
  const type = (k, ch) => { if (k.c === '⌫') text = text.slice(0, -1); else if (k.c === '⏎') text = ''; else if (k.c !== '⇧') text = (text + ch).slice(-15); };
  const live = () => { const n = performance.now(); if (n - userAt > 5000) { text = ''; if (auto.hold) { auto.hold.down = 0; auto.hold = null; } } userAt = n; busyTill = n + 1400; kick(); };
  const pan = (k) => (k.x + k.w / 2) / COLS * 2 - 1;
  const press = (k, ch = k.c) => { live(); k.down = 1; if (k.c !== '⇧') cur = ch; type(k, ch); wave(k, 1); clack(k.big ? .95 : .8, pan(k), k.big); };
  const lift = (k) => { if (!k.down) return; k.down = 0; busyTill = performance.now() + 900; clack(.3, pan(k), k.big, true); kick(); };
  const brush = (k) => { live(); k.down = .55; if (k.c !== '⇧') cur = k.c; wave(k, .5); clack(.42, pan(k), k.big); };

  const move = (x, y, isDown) => { const k = at(x, y); if (k === hover) return; if (hover && !pressed.has(hover)) hover.down = 0; hover = k; if (!k) return; if (isDown) { if (ptr) { lift(ptr); } ptr = k; press(k); } else brush(k); };
  const down = (x, y) => { const p = wake(), k = at(x, y); if (p && p.then) p.then(() => { onSound(); if (k) clack(.8, pan(k), k.big); }); onSound(); hover = k; if (k) { ptr = k; press(k); } };
  const up = () => { if (ptr) { lift(ptr); if (ptr === hover) ptr.down = .3; ptr = null; } };
  const leave = () => { up(); if (hover) hover.down = 0; hover = null; kick(); };
  const key = (e, isDown) => {
    const ch = e.key.length === 1 ? e.key : '', U = ch.toLocaleUpperCase('en'), k = by[U] && U !== ' ' ? by[U] : by[CODE[e.code] || (/^(?:Key|Digit)(.)$/.exec(e.code) || [])[1]]; if (!k) return false;
    if (isDown) { if (!e.repeat || k.c === '⌫') { const p = wake(); if (p && p.then) p.then(onSound); pressed.add(k); press(k, by[U] === k && ch ? ch : k.c); } } else if (pressed.delete(k)) lift(k); return true;
  };

  const drawKey = (g, k, dt) => {
    const { x0, u, top, d, ch } = G, gap = u * .09, rr = Math.max(2.5, u * .17); k.y += (k.down - k.y) * Math.min(1, dt * 26);
    let L = k.down * .75; const n = performance.now(); for (const w of waves) { const s = (n - w.t) / 1000, r = Math.hypot(k.x + k.w / 2 - w.x, (k.r + .5 - w.y) * 1.05), q = r - s * 11; L += w.s * .8 * Math.exp(-q * q * .9) * Math.exp(-s * 2.6); }
    k.glow += (Math.min(1, L) - k.glow) * Math.min(1, dt * 18); const X = x0 + k.x * u + gap / 2, Y = top + k.r * ch, w = k.w * u - gap, h = ch - gap - d, dy = k.y * d * .85, sp = !!CTRL[k.c] || k.c === '⇧' || k.c === ' ';
    g.fillStyle = mix([7, 15, 32], A, k.glow * .55); g.beginPath(); g.roundRect(X, Y + d, w, h, rr); g.fill();
    const base = sp ? [24, 42, 76] : [34, 56, 96], f = g.createLinearGradient(0, Y + dy, 0, Y + dy + h); f.addColorStop(0, mix(base.map(v => v * 1.18), Al, k.glow)); f.addColorStop(1, mix(base.map(v => v * .84), A, k.glow)); g.fillStyle = f; g.beginPath(); g.roundRect(X, Y + dy, w, h, rr); g.fill();
    g.strokeStyle = `rgba(234,242,251,${(.1 + .4 * k.glow).toFixed(3)})`; g.lineWidth = 1; g.stroke();
    if (k.c !== ' ') { g.fillStyle = `rgba(234,242,251,${sp ? .75 : .94})`; g.font = `600 ${(u * (sp ? .44 : .46)).toFixed(1)}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k.c, X + w / 2, Y + dy + h / 2 + u * .02); }
  };

  const idle = (n) => { // heç kim tegmaganda özi yozib turadi (ovozsiz)
    if (n < auto.at) return; const w = WORDS[auto.w];
    if (auto.hold) { auto.hold.down = 0; auto.hold = null; auto.at = n + 170; return; }
    if (auto.i > w.length) { auto.w = (auto.w + 1) % WORDS.length; auto.i = 0; text = ''; auto.at = n + 350; return; }
    if (auto.i === w.length) { auto.i++; auto.at = n + 1500; return; }
    if (!auto.i) text = ''; const c = w[auto.i++], k = by[c]; k.down = 1; cur = c; text += c; wave(k, .8); auto.hold = k; auto.at = n + 130;
  };

  let prev = now0;
  const draw = (g, W, H, still) => {
    const n = performance.now(), dt = Math.min(.05, (n - prev) / 1000 || .016); prev = n; G = geo(W, H); const { wide, x0, u, top, ch, d } = G;
    if (still) { text = text || 'INFORMATIKA'; } else if (n - userAt > 6000 && !pressed.size && !ptr) idle(n);
    while (waves.length && n - waves[0].t > 1600) waves.shift();
    // korpus
    const pad = u * .28, kh = ch * 5; g.fillStyle = '#0C1A33'; g.beginPath(); g.roundRect(x0 - pad, top - pad, COLS * u + pad * 2, kh + pad * 2 - d * .3, u * .4); g.fill(); g.strokeStyle = `rgba(${Al.join(',')},.35)`; g.lineWidth = 1; g.stroke();
    for (const k of KEYS) drawKey(g, k, dt);
    // yuqorida: belgi, yozilgan matn va bitlar
    const bx = wide ? x0 : W * .03, bs = wide ? Math.min(H * .15, 62) : 46, by0 = top - pad - bs - (wide ? H * .028 : 8), code = CTRL[cur] || cur.codePointAt(0), bytes = CTRL[cur] ? [CTRL[cur]] : [...enc.encode(cur)];
    g.fillStyle = `rgba(${A.join(',')},.9)`; g.beginPath(); g.roundRect(bx, by0, bs, bs, bs * .2); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${bs * .56}px ${font}`; g.fillText(NAME[cur] || cur, bx + bs / 2, by0 + bs * .53);
    const tx = bx + bs + 12, fs = wide ? Math.min(17, W * .034) : 14.5; g.textAlign = 'left'; g.font = `600 ${fs}px ${font}`; g.fillStyle = INK; g.fillText(text, tx, by0 + bs * .24); const cw = g.measureText(text).width; if (still || n % 1000 < 560) { g.fillStyle = `rgb(${Al.join(',')})`; g.fillRect(tx + cw + 2, by0 + bs * .24 - fs * .56, 2, fs * 1.12); }
    const nb = bytes.length, avail = W * .97 - tx, cell = Math.min(wide ? 17 : 15, (avail - (nb - 1) * 8) / (nb * 8)), cy = by0 + bs - cell * 1.2; let cx = tx;
    bytes.forEach((b) => { for (let i = 7; i >= 0; i--) { const on = b >> i & 1; g.fillStyle = on ? `rgb(${Al.join(',')})` : 'rgba(234,242,251,.1)'; g.beginPath(); g.roundRect(cx, cy, cell - 2.5, cell * 1.2, 3); g.fill(); g.fillStyle = on ? '#0B1226' : 'rgba(234,242,251,.7)'; g.font = `700 ${(cell * .72).toFixed(1)}px ${font}`; g.textAlign = 'center'; g.fillText(on, cx + (cell - 2.5) / 2, cy + cell * .63); cx += cell; } cx += 8; });
    return `${NAME[cur] || cur} = ${code}${nb > 1 ? `, ${nb} bayt` : ''}`;
  };
  return { draw, move, down, up, leave, key, busy: () => performance.now() < busyTill || !!hover || pressed.size > 0 || !!ptr };
}

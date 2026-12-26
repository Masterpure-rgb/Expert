// Kontent himoyasi: nusxalaş, bosib çiqariş, saqlaş va skrinşotga qarşi çoralar.
// Brauzer operatsion tizim skrinşotini töliq taqiqlay olmaydi — şuning uçun uçta qatlam işlaydi:
//   1) töxtatiş  — nusxalaş, kontekst menyu, sudrab oliş, çop etiş, sahifani saqlaş yöllari yopiladi;
//   2) payqaş    — PrintScreen, oynadan çiqiş, boşqa ilovaga ötiş paytida matn va video xiralaşadi, voqea jurnalga yoziladi;
//   3) izlaş     — har bir sahifada foydalanuvçining şaxsiy suv belgisi va matn içida körinmas raqamli iz (kimdan sizganini aniqlaş uçun).
import { state, t, esc, icon, $, $$ } from './core.js';

const Z0 = '​', Z1 = '‌', ZM = '⁠';
const fnv = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return (x >>> 0).toString(16).padStart(8, '0'); };
export const fpCode = (u) => (u && (u.fp || fnv(String(u.uid)))) || '';
export function fpMark(hex) { let bits = ''; for (const c of hex) bits += parseInt(c, 16).toString(2).padStart(4, '0'); return ZM + [...bits].map(b => (b === '1' ? Z1 : Z0)).join('') + ZM; }
export function fpDecode(text) {
  const out = new Set(); const re = new RegExp(ZM + '([' + Z0 + Z1 + ']{32})' + ZM, 'g'); let m;
  while ((m = re.exec(text))) { let hex = ''; const bits = [...m[1]].map(c => (c === Z1 ? '1' : '0')).join(''); for (let i = 0; i < 32; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16); out.add(hex); }
  return [...out];
}
// Matndagi har bir yirik xatboşiga körinmas iz qöşiladi (nusxa köçirilganda birga ketadi).
export function fpEmbed(root, hex) {
  if (!hex || root.textContent.includes(ZM)) return; const mark = fpMark(hex);
  $$('p, li', root).forEach(p => {
    if (p.textContent.length < 90 || p.closest('pre, .m, .eq, figure')) return;
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (n.parentElement.closest('.m, code')) continue; const i = n.nodeValue.indexOf(' ', 12); if (i > 0) { n.nodeValue = n.nodeValue.slice(0, i) + mark + n.nodeValue.slice(i); break; } }
  });
}

const maskUser = (u) => (u.phone ? u.phone.replace(/(\+998)(\d{2})\d{3}(\d{2})(\d{2})/, '$1 $2 *** $3 $4') : (u.email || '').replace(/^(.{2}).*(@.*)$/, '$1***$2'));
export function wmLabel(u = state.user) { if (!u) return ''; const c = fpCode(u).toUpperCase(); return `${maskUser(u)} · ID ${c.slice(0, 4)}-${c.slice(4)}`; }
const SITE_MARK = 'expert.3davr.uz'; // mehmonning şaxsiy belgisi yöq: suratda hiç bölmasa manba körinib turadi
// Belgi matnni qoplamaydi: qoronği fonda «lighten», yoruğida «darken» aralaştiriladi, şuning uçun harf ustiga tuşsa harf rangi özgarmaydi (app.css, webguard.js).
const INK = { light: 'rgba(84,98,120,.14)', sepia: 'rgba(96,70,28,.15)', dark: 'rgba(150,172,200,.14)', any: 'rgba(122,136,156,.18)' };
// Bitta belgi: yirik ID, ostida kim ekani yoki sayt nomi va sana. h — rasm balandligi: uzun matnda belgilar orasi şu bilan siyraklaşadi.
function markUrl(u, ink, site, h = 104) {
  const d = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), c = u ? fpCode(u).toUpperCase() : '', a = u ? `ID ${c.slice(0, 4)}-${c.slice(4)}` : SITE_MARK, b = u ? `${site ? SITE_MARK : maskUser(u)} · ${d}` : d;
  const fs = (z, q) => Math.min(z, 196 / (q.length * .57)).toFixed(1), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="${h}"><g transform="translate(8 74) rotate(-14)" font-family="Arial, sans-serif" font-weight="700" fill="${ink}"><text font-size="${fs(23, a)}">${esc(a)}</text><text y="18" font-size="${fs(12.5, b)}">${esc(b)}</text></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
// Matn maydoni orqasidagi yengil belgi: har 560 pikselda bitta, navbat bilan çapda va öngda. Telefon ekranida ham kamida bittasi körinadi,
// demak suratga olinsa ham kimning ekrani ekani bilinib turadi. Olib taşlansa yoki fon rangi almaşsa, qayta qöyiladi.
const WM_STEP = 560;
export function watermark(host, { video = false } = {}) {
  const u = state.user; if (!host) return () => { };
  if (video) return floatMark(host, u);
  const tone = () => (['light', 'sepia'].includes(host.dataset.rt) ? host.dataset.rt : state.theme === 'light' ? 'light' : 'dark'); let el, now, css, mo;
  const make = () => { mo && mo.disconnect(); el && el.remove(); now = tone(); el = document.createElement('div'); el.className = 'wm-tile'; el.setAttribute('aria-hidden', 'true'); el.dataset.tone = now; el.style.backgroundImage = `${markUrl(u, INK[now], false, WM_STEP * 2)}, ${markUrl(u, INK[now], true, WM_STEP * 2)}`; css = el.getAttribute('style'); host.append(el); mo.observe(host, { childList: true, attributes: true, attributeFilter: ['data-rt', 'class'] }); mo.observe(el, { attributes: true }); };
  mo = new MutationObserver(() => { if (!el.isConnected || el.parentNode !== host || el.className !== 'wm-tile' || el.getAttribute('style') !== css || el.hidden || tone() !== now) make(); });
  host.classList.add('wm-host'); make();
  return () => { mo.disconnect(); el.remove(); };
}

// Video uçun: butun kadrni qoplaydigan belgi örniga bitta kiçik yozuv, u har 10 soniyada boşqa joyga sakraydi —
// tomoşaga xalaqit bermaydi, lekin yozib yoki suratga olingan videoda kimniki ekani körinadi. Mehmonda sayt nomi turadi.
function floatMark(host, u) {
  const spots = [[4, 14], [56, 7], [6, 42], [58, 44], [30, 24], [8, 57], [52, 58], [32, 50]]; let i = Math.floor(Math.random() * spots.length), el, css, timer, mo;
  const place = () => { i = (i + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length; el.style.left = spots[i][0] + '%'; el.style.top = spots[i][1] + '%'; css = el.getAttribute('style'); };
  const make = () => { mo && mo.disconnect(); el && el.remove(); el = document.createElement('div'); el.className = 'wm-float'; el.setAttribute('aria-hidden', 'true'); el.textContent = u ? wmLabel(u) : SITE_MARK; place(); host.append(el); mo.observe(host, { childList: true }); mo.observe(el, { attributes: true, childList: true, characterData: true, subtree: true }); };
  mo = new MutationObserver(() => { if (!el.isConnected || el.className !== 'wm-float' || el.hidden || el.getAttribute('style') !== css || el.textContent !== (u ? wmLabel(u) : SITE_MARK)) make(); });
  host.classList.add('wm-host'); make(); timer = setInterval(place, 10000);
  return () => { clearInterval(timer); mo.disconnect(); el.remove(); };
}

let lastLog = {};
function secLog(type, extra) {
  const k = type; const now = Date.now(); if (lastLog[k] && now - lastLog[k] < 8000) return; lastLog[k] = now;
  const where = location.hash.split('?')[0].slice(0, 80);
  try { state.api.secLog && state.api.secLog(type, where, extra); } catch { }
}
let shieldTimer = 0, shieldHold = 0;
const shieldTimer0 = () => Date.now() < shieldHold; // skrinşot payqalganda himoya belgilangan vaqtgaça turadi
function shield(on, ms = 0) {
  document.body.dataset.shield = t('sec.shield'); document.body.classList.toggle('shielded', on);
  if (on) $$('video').forEach(v => { try { v.pause(); } catch { } });
  clearTimeout(shieldTimer); shieldHold = on && ms ? Date.now() + ms : 0; if (on && ms) shieldTimer = setTimeout(() => shield(false), ms);
}
let warnEl, warnTimer = 0;
function warn(msg) {
  if (!warnEl) { warnEl = document.createElement('div'); warnEl.className = 'sec-warn'; warnEl.setAttribute('role', 'alert'); document.body.append(warnEl); }
  warnEl.innerHTML = `${icon('lock')}<span>${esc(msg)}</span>`; warnEl.classList.add('on');
  clearTimeout(warnTimer); warnTimer = setTimeout(() => warnEl.classList.remove('on'), 4200);
}
const inProtected = (n) => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return !!(el && el.closest && el.closest('.protected')); };
const editable = (el) => !!(el && el.closest && el.closest('input, textarea, [contenteditable="true"], .allow-copy'));
const anyProtected = () => !!document.querySelector('.protected');
// öqiş va dars sahifalarida hamma matn belgilanmaydi (kabinet, boşqaruv, şartlar va sertifikatda oçiq); app.js har ötişda body[data-sel] ni qöyadi
const sealed = () => document.body.dataset.sel === 'off';
const inSealed = (n) => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return inProtected(el) || !!(sealed() && el && el.closest && el.closest('#view')); };

const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), touch = () => matchMedia('(pointer: coarse)').matches;
export function initProtect() {
  if (window.__xpProtect) return; window.__xpProtect = true;
  const d = document; watchExt();
  // nusxalaş va kesib oliş: himoyalangan matndan buferga faqat ogohlantiriş tuşadi
  ['copy', 'cut'].forEach(ev => d.addEventListener(ev, (e) => {
    const sel = d.getSelection(); const node = sel && sel.anchorNode;
    const ne = node && (node.nodeType === 1 ? node : node.parentElement);
    if (editable(e.target) || editable(ne) || !(inSealed(node) || inSealed(e.target))) return;
    e.preventDefault(); try { e.clipboardData.setData('text/plain', t('sec.copied')); } catch { }
    warn(t('sec.noCopy')); secLog('copy');
  }, true));
  d.addEventListener('contextmenu', (e) => { if (editable(e.target)) return; if (inProtected(e.target) || e.target.closest('img, video, canvas') || (inSealed(e.target) && !e.target.closest('a[href]'))) { e.preventDefault(); warn(t('sec.noMenu')); secLog('menu'); } }, true);
  d.addEventListener('dragstart', (e) => { if (inProtected(e.target) || (e.target.closest && e.target.closest('img, video'))) e.preventDefault(); }, true);
  d.addEventListener('selectstart', (e) => { const el = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (inSealed(el) && !editable(el)) e.preventDefault(); }, true);
  // klaviatura: çop etiş, saqlaş, manba kodi, işlab çiquvçi asboblari, ekran surati
  d.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase(); const mod = e.ctrlKey || e.metaKey;
    if (k === 'printscreen') return snap();
    if (!anyProtected() && !sealed()) return;
    // skrinşot tugmalari tizimga yetib bormasidan oldin yopiladi: Windowsda Win (Win+Shift+S, Win+PrtSc, Win+G), Macda Cmd+Shift
    if (anyProtected() && (mac ? e.metaKey && e.shiftKey && (k === 'shift' || k === 'meta') : k === 'meta' || k === 'os')) { shield(true, 1500); return; }
    if (mod && ['p', 's', 'u'].includes(k) && !e.shiftKey) { e.preventDefault(); warn(t(k === 'p' ? 'sec.noPrint' : 'sec.noSave')); secLog(k === 'p' ? 'print' : 'save'); return; }
    if (k === 'f12' || (mod && e.shiftKey && ['i', 'j', 'c'].includes(k)) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k))) { e.preventDefault(); secLog('devtools'); return; }
    if ((e.metaKey && e.shiftKey && ['s', '3', '4', '5', '6'].includes(k))) { shield(true, 3500); warn(t('sec.noShot')); secLog('screenshot', { key: k }); }
    if (mod && k === 'a' && !editable(e.target)) e.preventDefault();
  }, true);
  d.addEventListener('keyup', (e) => { if ((e.key || '').toLowerCase() === 'printscreen') snap(); }, true);
  function snap() {
    if (!anyProtected()) return;
    shield(true, 3500); warn(t('sec.noShot')); secLog('screenshot', { key: 'prtsc' });
    try { navigator.clipboard && navigator.clipboard.writeText(t('sec.copied')).catch(() => { }); } catch { }
  }
  // oynadan çiqiş (ekran yozuvçi, qirqiş vositasi, boşqa ilova): kontent xiralaşadi. Sahifa içidagi iframe’ga ötiş hisobga olinmaydi.
  window.addEventListener('blur', () => { setTimeout(() => { if (!anyProtected()) return; const a = d.activeElement; if (a && a.tagName === 'IFRAME') return; shield(true); }, 0); });
  window.addEventListener('focus', () => { if (!shieldTimer0()) shield(false); });
  d.addEventListener('visibilitychange', () => { if (d.hidden && anyProtected()) shield(true); else if (!d.hidden && (d.hasFocus() || touch()) && !shieldTimer0()) shield(false); });
  // telefon: uç barmoq bilan surib skrinşot oliş (Xiaomi, Oppo, Vivo, Realme, OnePlus…) — uçinçi barmoq tekkan zahoti yopiladi
  d.addEventListener('touchstart', (e) => { if (e.touches.length >= 3 && anyProtected()) { shield(true, 3000); warn(t('sec.noShot')); secLog('screenshot', { key: 'touch3' }); } }, { capture: true, passive: true });
  // sahifaga qaytilganda himoya darhol olinadi (ulaşiş oynasi yoki yangi yorliqdan qaytgandan keyin «focus» kelmay qolişi mumkin)
  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'touchstart']) d.addEventListener(ev, () => { if (d.body.classList.contains('shielded') && !d.hidden && !shieldTimer0() && (ev !== 'pointermove' || d.hasFocus())) shield(false); }, true);
  window.addEventListener('beforeprint', () => { if (anyProtected()) { secLog('print'); } });
  // video: «rasm içida rasm» va masofaviy ekranga uzatiş öçiriladi
  d.addEventListener('enterpictureinpicture', (e) => { try { d.exitPictureInPicture(); } catch { } secLog('pip'); }, true);
}

// interaktiv ilova (/web/) sahifalari ham şu belgini köyadi: u alohida hujjat, şuning uçun yozuv localStorage orqali beriladi
// ---------- brauzer kengaytmalariga qarşi (Test Solver, Allow Copy va şunga öxşaşlar)
// Ular user-select ni majburan yoqadi va bizning hodisalarni töxtatadi. Şuning uçun uçta alohida tösiq: kuçli CSS (app.css), siçqonça bosilişida
// belgilaşni boşlatmaslik, belgilangan joyni şu zahoti boşatiş (hodisa töxtatilsa ham taymer işlaydi).
const FREE = 'a, button, input, textarea, select, option, label, summary, canvas, video, audio, iframe, [contenteditable="true"], [role="button"], [role="slider"], [draggable="true"], .allow-copy';
let ext = false, press = false; const extCbs = new Set();
export const extActive = () => ext;
function setExt() { if (ext) return; ext = true; document.body.dataset.ext = t('sec.extBlock'); document.body.classList.add('ext-on'); const tell = () => (sealed() || anyProtected() ? warn(t('sec.ext')) : setTimeout(tell, 1200)); tell(); secLog('ext'); extCbs.forEach(f => f()); }
function dropSel() {
  const s = document.getSelection(); if (!s || s.type !== 'Range' || !s.rangeCount) return; const f = document.activeElement; if (f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && s.anchorNode === s.focusNode && s.anchorNode.contains(f)) return; /* maydon içidagi yozuvni belgilaş mumkin */ const own = (n) => editable(n && (n.nodeType === 1 ? n : n.parentElement)); if (own(s.anchorNode) && own(s.focusNode)) return;
  const r = s.getRangeAt(0), hit = [sealed() ? document.querySelector('#view') : null, ...document.querySelectorAll('.protected')].some(b => b && r.intersectsNode(b)); if (!hit) return;
  const long = press && s.toString().trim().length > 2; s.removeAllRanges(); if (long) setExt(); // CSS taqiqlagan joyda siçqonça bilan belgilandi — demak kengaytma aralaşgan
}
function watchExt() {
  const d = document, probe = d.createElement('i'); probe.className = 'xp-probe'; probe.setAttribute('aria-hidden', 'true'); d.body.append(probe);
  const look = () => { if (!probe.isConnected) d.body.append(probe); const c = getComputedStyle(probe), v = c.userSelect || c.webkitUserSelect; if (v && v !== 'none') setExt(); };
  // javob topuvçi kengaytmaning oynasi: u sahifaga öz elementini qöşadi
  const named = (n) => { if (n.nodeType !== 1 || n.id === 'app' || n.classList.contains('scrim')) return; const x = ((n.shadowRoot && n.shadowRoot.textContent) || '') + (n.textContent || ''); if (x.length < 4000 && /\b(test|quiz|exam)\s*solver\b|no answer found/i.test(x)) setExt(); };
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { named(n); setTimeout(() => named(n), 400); }))); mo.observe(d.body, { childList: true }); mo.observe(d.documentElement, { childList: true });
  d.addEventListener('selectionchange', dropSel, true); setInterval(() => { if (!d.hidden) dropSel(); }, 120); setInterval(() => { if (!d.hidden) look(); }, 1500); look();
  for (const [ev, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) window.addEventListener(ev, () => { v ? press = true : setTimeout(() => { press = false; }, 300); }, true);
  window.addEventListener('mousedown', (e) => {
    const n = e.target; if (e.button !== 0 || !n.closest || n.closest(FREE) || !inSealed(n)) return; const b = n.getBoundingClientRect(); if (e.clientX - b.left > n.clientWidth + n.clientLeft && n.clientWidth || e.clientY - b.top > n.clientHeight + n.clientTop && n.clientHeight) return; // aylantiriş çiziği
    e.preventDefault(); const a = d.activeElement; if (a && a !== d.body && a.blur && !a.contains(n)) a.blur();
  }, true);
}

export function saveMark() { try { localStorage.setItem('xp.wm2', `${markUrl(state.user, INK.any, false)}, ${markUrl(state.user, INK.any, true)}`); localStorage.removeItem('xp.wm'); } catch { } }
// test savollari: matn kabi töliq himoya
export function protectBox(el) { el.classList.add('protected', 'strict'); return watermark(el); }

// Himoyalangan matn maydonini tayyorlaş: belgilar, suv belgisi, körinmas iz.
export function protectText(reader, prose) {
  reader.classList.add('protected');
  const u = state.user; if (u) fpEmbed(prose, fpCode(u));
  $$('img', prose).forEach(i => { i.draggable = false; });
  if (reader.dataset.code === '1') $$('pre', prose).forEach(x => x.classList.add('allow-copy'));
  return watermark(reader);
}
export function protectVideo(player) {
  if (!player) return () => { };
  player.classList.add('protected');
  const v = $('video', player);
  if (v) {
    v.disablePictureInPicture = true; v.setAttribute('disablepictureinpicture', ''); v.setAttribute('disableremoteplayback', '');
    // töliq ekran pleyer qutisi bilan birga oçiladi — suv belgisi töliq ekranda ham qoladi
    if (player.requestFullscreen) {
      v.setAttribute('controlslist', 'nodownload noremoteplayback nofullscreen');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fs-btn'; b.setAttribute('aria-label', t('lab.full')); b.innerHTML = icon('max');
      b.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else player.requestFullscreen().catch(() => { }); };
      v.addEventListener('dblclick', (e) => { e.preventDefault(); b.click(); });
      player.append(b);
    } else v.setAttribute('controlslist', 'nodownload noremoteplayback');
  }
  return watermark(player, { video: true });
}

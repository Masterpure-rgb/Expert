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
function tileUrl(label, ink) {
  const d = new Date().toISOString().slice(0, 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="250"><g transform="rotate(-24 210 125)" font-family="Arial, sans-serif" font-weight="700" fill="${ink}"><text x="18" y="96" font-size="15">${esc(label)}</text><text x="18" y="118" font-size="12">${d} · Expert</text><text x="230" y="214" font-size="15">${esc(label)}</text></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
// Öqiş maydoni yoki pleyer ustiga takrorlanuvçi şaxsiy suv belgisi. Olib taşlansa, qayta qöyiladi.
export function watermark(host, { video = false } = {}) {
  const u = state.user; if (!host || !u) return () => { };
  if (video) return floatMark(host, u);
  const light = !video && ['light', 'sepia'].includes(host.dataset.rt);
  const make = () => { const el = document.createElement('div'); el.className = 'wm-tile'; el.setAttribute('aria-hidden', 'true'); el.style.backgroundImage = tileUrl(wmLabel(u), light ? 'rgba(20,30,50,.055)' : video ? 'rgba(255,255,255,.13)' : 'rgba(234,242,251,.05)'); return el; };
  let el = make(); host.classList.add('wm-host'); host.append(el);
  const mo = new MutationObserver(() => { if (!el.isConnected || el.style.display || el.style.opacity || el.style.visibility) { el.remove(); el = make(); host.append(el); } });
  mo.observe(host, { childList: true, subtree: false, attributes: true, attributeFilter: ['style', 'class'] });
  return () => { mo.disconnect(); el.remove(); };
}

// Video uçun: butun kadrni qoplaydigan belgi örniga bitta kiçik yozuv, u har 20 soniyada boşqa joyga köçadi —
// tomoşaga xalaqit bermaydi, lekin yozib olingan videoda kimniki ekani körinib turadi.
function floatMark(host, u) {
  const spots = [[4, 6], [58, 8], [6, 44], [60, 48], [30, 26], [8, 76], [56, 74], [32, 60]]; let i = Math.floor(Math.random() * spots.length), el, timer;
  const place = () => { i = (i + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length; el.style.left = spots[i][0] + '%'; el.style.top = spots[i][1] + '%'; };
  const make = () => { el = document.createElement('div'); el.className = 'wm-float'; el.setAttribute('aria-hidden', 'true'); el.textContent = wmLabel(u); place(); host.append(el); };
  host.classList.add('wm-host'); make(); timer = setInterval(place, 20000);
  const mo = new MutationObserver(() => { if (!el.isConnected || el.style.display || el.style.opacity || el.style.visibility) { el.remove(); make(); } });
  mo.observe(host, { childList: true, attributes: true, attributeFilter: ['style', 'class'] });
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

export function initProtect() {
  if (window.__xpProtect) return; window.__xpProtect = true;
  const d = document;
  // nusxalaş va kesib oliş: himoyalangan matndan buferga faqat ogohlantiriş tuşadi
  ['copy', 'cut'].forEach(ev => d.addEventListener(ev, (e) => {
    const sel = d.getSelection(); const node = sel && sel.anchorNode;
    const ne = node && (node.nodeType === 1 ? node : node.parentElement);
    if (editable(e.target) || editable(ne) || !(inProtected(node) || inProtected(e.target))) return;
    e.preventDefault(); try { e.clipboardData.setData('text/plain', t('sec.copied')); } catch { }
    warn(t('sec.noCopy')); secLog('copy');
  }, true));
  d.addEventListener('contextmenu', (e) => { if (editable(e.target)) return; if (inProtected(e.target) || e.target.closest('img, video, canvas')) { e.preventDefault(); warn(t('sec.noMenu')); secLog('menu'); } }, true);
  d.addEventListener('dragstart', (e) => { if (inProtected(e.target) || (e.target.closest && e.target.closest('img, video'))) e.preventDefault(); }, true);
  d.addEventListener('selectstart', (e) => { const el = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (inProtected(el) && !editable(el)) e.preventDefault(); }, true);
  // klaviatura: çop etiş, saqlaş, manba kodi, işlab çiquvçi asboblari, ekran surati
  d.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase(); const mod = e.ctrlKey || e.metaKey;
    if (k === 'printscreen') return snap();
    if (!anyProtected()) return;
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
  window.addEventListener('focus', () => shield(false));
  d.addEventListener('visibilitychange', () => { if (d.hidden && anyProtected()) shield(true); else if (!d.hidden && d.hasFocus()) shield(false); });
  // sahifaga qaytilganda himoya darhol olinadi (ulaşiş oynasi yoki yangi yorliqdan qaytgandan keyin «focus» kelmay qolişi mumkin)
  for (const ev of ['pointerdown', 'pointermove', 'keydown', 'touchstart']) d.addEventListener(ev, () => { if (d.body.classList.contains('shielded') && !d.hidden && !shieldTimer0()) shield(false); }, true);
  window.addEventListener('beforeprint', () => { if (anyProtected()) { secLog('print'); } });
  // video: «rasm içida rasm» va masofaviy ekranga uzatiş öçiriladi
  d.addEventListener('enterpictureinpicture', (e) => { try { d.exitPictureInPicture(); } catch { } secLog('pip'); }, true);
}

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

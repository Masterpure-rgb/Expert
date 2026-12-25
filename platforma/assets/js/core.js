// Umumiy yordamçilar: til, ikonka, formatlaş, toast, modal, ulaşiş, router.
import { DICT } from './i18n.js';
import { ICONS } from './icons.js';
import { qrSvg } from './qr.js';

export const CFG = window.EXPERT_PLATFORM || {};
export const state = { lang: 'uz', theme: 'dark', catalog: null, user: null, api: null };
const listeners = {};
export const on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
export const emit = (ev, data) => (listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });

// ---------- xotira (localStorage xatosiz)
export const ls = {
  get(k, d = null) { try { const v = localStorage.getItem('xp.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('xp.' + k, JSON.stringify(v)); } catch { /* xotira tölgan yoki bloklangan */ } },
  del(k) { try { localStorage.removeItem('xp.' + k); } catch { } },
};

// ---------- til
export function t(key, vars) {
  let s = (DICT[state.lang] && DICT[state.lang][key]) ?? DICT.uz[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(v);
  return s;
}
export const L = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[state.lang] || o.uz || o.en || ''));
export const LANGS = ['uz', 'ru', 'en'];
export const LOCALE = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB' };

// ---------- HTML xavfsizligi
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const attr = esc;
export function icon(name, cls = '') { const p = ICONS[name]; if (!p) return ''; return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`; }

// ---------- formatlaş
export const fmtNum = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/ /g, ' ');
export const fmtPrice = (n) => fmtNum(n);
export const cur = () => ({ uz: 'söm', ru: 'сум', en: 'UZS' }[state.lang]);
export function fmtDur(sec) { sec = Math.round(sec || 0); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, '0')}`; }
const UZ_M = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export function fmtDate(ts) {
  const d = new Date(ts); if (isNaN(d)) return '';
  if (state.lang === 'uz') return `${d.getDate()}-${UZ_M[d.getMonth()]}, ${d.getFullYear()}`;
  try { return d.toLocaleDateString(LOCALE[state.lang], { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return d.toISOString().slice(0, 10); }
}
// sana va aniq vaqt: «25-dekabr, 2026, 07:31:05»
export function fmtDT(ts, sec = false) { const d = new Date(ts), z = (n) => String(n).padStart(2, '0'); return ts && !isNaN(d) ? `${fmtDate(ts)}, ${z(d.getHours())}:${z(d.getMinutes())}${sec ? ':' + z(d.getSeconds()) : ''}` : ''; }
export function fmtAgo(ts) {
  const d = Math.max(0, (Date.now() - ts) / 1000);
  if (state.lang === 'uz') { if (d < 60) return 'hozirgina'; if (d < 3600) return `${Math.round(d / 60)} daqiqa oldin`; if (d < 86400) return `${Math.round(d / 3600)} soat oldin`; return `${Math.round(d / 86400)} kun oldin`; }
  const rtf = new Intl.RelativeTimeFormat(LOCALE[state.lang], { numeric: 'auto' });
  if (d < 60) return rtf.format(0, 'second'); if (d < 3600) return rtf.format(-Math.round(d / 60), 'minute');
  if (d < 86400) return rtf.format(-Math.round(d / 3600), 'hour'); return rtf.format(-Math.round(d / 86400), 'day');
}
export const initials = (name) => (name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

// ---------- DOM
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export function h(html) { const tpl = document.createElement('template'); tpl.innerHTML = html.trim(); return tpl.content.firstElementChild; }

// ---------- xabarnoma
export function toast(msg, type = 'ok', ms = 3200) {
  let box = $('.toasts'); if (!box) { box = h('<div class="toasts" role="status" aria-live="polite"></div>'); document.body.append(box); }
  const el = h(`<div class="toast ${type === 'err' ? 'err' : ''}">${icon(type === 'err' ? 'alert' : type === 'info' ? 'info' : 'checkc')}<div>${msg}</div></div>`);
  box.append(el); setTimeout(() => el.remove(), ms);
}

// ---------- modal (telefonda pastdan çiqadigan varaq)
let modalStack = [];
export function modal(inner, { wide = false, label = '', onClose } = {}) {
  const lastFocus = document.activeElement;
  const scrim = h(`<div class="scrim"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(label)}"><button class="icon-btn x" data-close aria-label="${esc(t('close'))}">${icon('x')}</button><div class="mbody"></div></div></div>`);
  const box = $('.mbody', scrim);
  if (typeof inner === 'string') box.innerHTML = inner; else box.append(inner);
  const close = () => { scrim.remove(); modalStack = modalStack.filter(m => m !== api); document.removeEventListener('keydown', onKey); if (!modalStack.length) document.body.style.overflow = ''; onClose && onClose(); lastFocus && lastFocus.focus && lastFocus.focus(); };
  const onKey = (e) => { if (e.key === 'Escape' && modalStack[modalStack.length - 1] === api) close(); if (e.key === 'Tab') trap(e); };
  const trap = (e) => { const f = $$('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])', scrim).filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } };
  scrim.addEventListener('click', (e) => { if (e.target === scrim || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.append(scrim); document.body.style.overflow = 'hidden';
  const api = { el: box, scrim, close };
  modalStack.push(api);
  setTimeout(() => { const f = $('input:not([type=checkbox]), .btn-primary, button:not(.x)', box); f && f.focus(); }, 30);
  return api;
}
export const closeModals = () => [...modalStack].forEach(m => m.close());
export function confirmBox(text, okLabel = t('delete'), danger = true) {
  return new Promise((res) => {
    const m = modal(`<h2>${esc(text)}</h2><div class="btn2" style="margin-top:18px"><button class="btn btn-ghost" data-close>${t('cancel')}</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${esc(okLabel)}</button></div>`, { onClose: () => res(false) });
    $('[data-ok]', m.el).onclick = () => { res(true); m.close(); };
  });
}

// ---------- havola va ulaşiş
export function absUrl(hash) { const base = location.href.split('#')[0].split('?')[0]; return base + '?lang=' + state.lang + (hash ? '#' + hash.replace(/^#/, '') : ''); }
// öz serverida — /k/<kitob>/<mavzu> körinişidagi toza havola: Telegram va boşqa tarmoqlarda muqova hamda sarlavha bilan çiqadi
export function shareUrl(hash) {
  const m = /^#?\/((?:k\/[\w-]+(?:\/\d+)?)|(?:video\/[\w-]+)|(?:sertifikat\/[\w-]+))(?:$|\?)/.exec(hash || '');
  return m && state.api && state.api.mode === 'server' ? location.origin + '/' + m[1] + (state.lang === 'uz' ? '' : '?lang=' + state.lang) : absUrl(hash);
}
export function qr(text, size = 200) { return qrSvg(text, { size }); }
export function shareSheet({ title, hash, kind, id }) {
  const url = shareUrl(hash);
  const tg = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title);
  const m = modal(`
    <h2>${t('share.title')}</h2><p class="lead">${esc(title)}</p>
    <div class="stack">
      <div class="qr-box">${qr(url, 196)}</div>
      <p class="muted small" style="text-align:center">${t('share.scan')}</p>
      <div class="input-group"><input readonly value="${esc(url)}" aria-label="${t('share.link')}"><button class="btn btn-sm btn-ghost" style="margin:5px;border:0" data-copy>${icon('copy', 'ico-sm')} ${t('copy')}</button></div>
      <div class="btn2">
        <a class="btn btn-cyan" href="${esc(tg)}" target="_blank" rel="noopener" data-ch="telegram">${icon('send', 'ico-sm')} ${t('share.telegram')}</a>
        <button class="btn btn-ghost" data-dl>${icon('download', 'ico-sm')} ${t('share.download')}</button>
      </div>
      ${navigator.share ? `<button class="btn btn-ghost" data-native>${icon('share', 'ico-sm')} ${t('share.native')}</button>` : ''}
    </div>`, { label: t('share.title') });
  const track = (ch) => state.api && state.api.track('share', kind, id, { ch });
  $('[data-copy]', m.el).onclick = async () => { try { await navigator.clipboard.writeText(url); } catch { $('input', m.el).select(); document.execCommand('copy'); } toast(t('copied')); track('link'); };
  $('[data-ch]', m.el).onclick = () => track('telegram');
  $('[data-dl]', m.el).onclick = () => { const svg = qrSvg(url, { size: 1024 }); const a = document.createElement('a'); a.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); a.download = (id || 'expert') + '-qr.svg'; a.click(); track('qr'); };
  const n = $('[data-native]', m.el); if (n) n.onclick = async () => { try { await navigator.share({ title, url }); track('native'); } catch { } };
}

// ---------- router (#/yöl?soröv)
export function parseHash() {
  const raw = (location.hash || '#/').slice(1);
  const [p, q] = raw.split('?');
  const parts = p.split('/').filter(Boolean).map(decodeURIComponent);
  return { parts, query: new URLSearchParams(q || ''), raw };
}
export const go = (hash) => { if (location.hash === '#' + hash) emit('route'); else location.hash = hash; };

// ---------- server yoki admin bergan HTML uçun oddiy tozalağiç (script, iframe, on* atributlar, javascript: havolalar olib taşlanadi)
const BAD_TAGS = new Set(['SCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'LINK', 'META', 'STYLE', 'BASE', 'FRAME', 'FRAMESET']);
export function sanitize(html) {
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  const walk = (node) => {
    for (const el of Array.from(node.children)) {
      if (BAD_TAGS.has(el.tagName)) { el.remove(); continue; }
      for (const a of Array.from(el.attributes)) {
        const n = a.name.toLowerCase(), v = a.value.trim().toLowerCase();
        if (n.startsWith('on') || n === 'srcdoc' || ((n === 'href' || n === 'src' || n === 'xlink:href' || n === 'action') && (v.startsWith('javascript:') || v.startsWith('vbscript:') || (v.startsWith('data:') && !v.startsWith('data:image/'))))) el.removeAttribute(a.name);
      }
      if (el.tagName === 'A' && el.getAttribute('target') === '_blank') el.setAttribute('rel', 'noopener noreferrer');
      walk(el);
    }
  };
  walk(tpl.content);
  return tpl.innerHTML;
}

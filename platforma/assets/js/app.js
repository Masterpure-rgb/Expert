// Expert platformasi — asosiy ilova: qobiq, router va sahifalar.
import { CFG, state, on, emit, ls, t, L, LANGS, esc, sanitize, icon, fmtNum, fmtPrice, cur, fmtDur, fmtDate, fmtDT, fmtAgo, initials, $, $$, h, toast, modal, confirmBox, absUrl, qr, shareSheet, shareUrl, closeModals, parseHash, go } from './core.js';
import { createDemoApi } from './api-demo.js';
import { initProtect, protectText, protectVideo, saveMark } from './protect.js';
import { bookify } from './justify.js';
import { interactive } from './interactive.js';
import { watchLock } from './watch.js';

// toza havola bilan kirilgan (masalan /k/uch-olchovli/6): ilova manziliga aylantiriladi
{ const m = /^\/((?:k\/[\w-]+(?:\/\d+)?)|(?:video\/[\w-]+)|(?:sertifikat\/[\w-]+))\/?$/i.exec(location.pathname); if (m) history.replaceState(null, '', '/' + location.search + '#/' + m[1]); }
const root = document.getElementById('app');
let disposers = [];
// sertifikat dasturi: server rejimida va savollar banki yuklangan bölsa körinadi; moduli kerak bölganda yuklanadi
const hasCourse = () => (state.api && state.api.course ? state.api.course() : 0);
const courseCtx = () => ({ book, unitOf, unitLabel, videosOf, authFlow, route, setTitle, notFound, renderNav: () => $$('[data-ck]').forEach(a => { a.hidden = !hasCourse(); }), disposers: () => disposers });
const courseMod = async () => { const m = await import('./course.js'); m.setup(courseCtx()); return m; };
const contrMod = () => import('./contract.js'); // şartnomalar: faqat kerak bölganda yuklanadi
const COURSE_BOOK = 'uch-olchovli';
const offerSub = (b, o) => t('offer.' + o + 'S') + (o === 'full' && b.id === COURSE_BOOK && hasCourse() ? ' + ' + t('offer.certS') : '');
const dispose = () => { disposers.forEach(f => { try { f(); } catch { } }); disposers = []; };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad2 = (n) => String(n).padStart(2, '0');

// ================= katalog
function mergeOverrides(cat, ov) {
  if (!ov) return { ...cat };
  const books = cat.books.map(b => {
    const o = ov.books && ov.books[b.id]; if (!o) return b;
    const units = b.units.map(u => (o.units && o.units[u.n] ? { ...u, ...o.units[u.n] } : u));
    const extra = o.units ? Object.values(o.units).filter(u => u._new && !b.units.some(x => x.n === u.n)) : [];
    return { ...b, ...o, units: [...units, ...extra].sort((a, c) => a.n - c.n), blocks: o.blocks || b.blocks };
  });
  const newBooks = ov.books ? Object.values(ov.books).filter(b => b._new && !cat.books.some(x => x.id === b.id)).map(b => ({ units: [], blocks: [], stats: {}, offers: ['ebook'], ...b })) : [];
  const vids = cat.videos.map(v => (ov.videos && ov.videos[v.id] ? { ...v, ...ov.videos[v.id] } : v));
  const newVids = ov.videos ? Object.values(ov.videos).filter(v => v._new && !cat.videos.some(x => x.id === v.id)) : [];
  const offers = { ...cat.offers, ...(ov.offers || {}) };
  return { ...cat, books: [...books, ...newBooks].filter(b => !b._deleted), videos: [...vids, ...newVids].filter(v => !v._deleted), offers };
}
export async function reloadCatalog() {
  // öz serverida kitobning interaktiv ilovasi /web/ ostida turadi (GitHub Pages'da — bir pogʻona yuqorida)
  const base = state.baseCatalog || (state.baseCatalog = await fetch('data/catalog.json', { cache: 'no-cache' }).then(r => r.text()).then(s => JSON.parse(state.api.mode === 'server' ? s.replace(/"\.\.\//g, '"web/') : s)));
  const ov = state.api.admin && state.api.admin.overrides ? await state.api.admin.overrides() : null;
  state.catalog = mergeOverrides(base, ov); state.allBooks = state.catalog.books; state.allVideos = state.catalog.videos; applyVisibility();
}
// admin yopgan kitob saytda körinmaydi; uni avval sotib olgan öquvçida esa oçiq qoladi
function applyVisibility() {
  if (!state.catalog || !state.allBooks) return; const mine = state.api.entitlements ? state.api.entitlements() : {}; const shut = new Set(state.allBooks.filter(b => b.hidden && !mine[b.id]).map(b => b.id));
  state.catalog.books = state.allBooks.filter(b => !shut.has(b.id)); const off = new Set(state.allBooks.filter(b => b.videosOff).map(b => b.id)), full = (id) => !!mine[id] && ['full', 'inst'].includes(mine[id].offer);
  state.allVideos.forEach(v => { v.isOff = !!(v.off || off.has(v.book)); }); state.catalog.videos = state.allVideos.filter(v => !shut.has(v.book) && (!v.isOff || full(v.book)));
}
const isAdm = () => !!(state.api && state.api.isAdmin && state.api.isAdmin());
const book = (id) => state.catalog.books.find(b => b.id === id) || (isAdm() ? (state.allBooks || []).find(b => b.id === id) : undefined);
const closedNote = (b) => b && b.hidden && isAdm() ? `<div class="note warn" style="margin:14px 0 0">${icon('lock')}<span>${t('closed.admin')} <a href="#/admin/kitoblar">${t('closed.open')}</a></span></div>` : '';
const unitOf = (b, n) => b && b.units.find(u => u.n === Number(n));
const blockOf = (b, u) => (b.blocks || []).find(x => x.n === u.block);
// yopiq kitob videolarini ham admin köradi (tekşiriş va yuklaş uçun)
const allVids = () => (isAdm() && state.allVideos) || state.catalog.videos;
const videosOf = (b, u) => allVids().filter(v => v.book === b.id && v.unit === u.n).sort((a, c) => a.part - c.part);
const isSoon = (v) => !!(state.api.videoPending && state.api.videoPending(v));
const lessonVideos = (bid) => (bid ? allVids() : state.catalog.videos).filter(v => v.lesson > 0 && !isSoon(v) && (!bid || v.book === bid));
const videoById = (id) => allVids().find(v => v.id === id);
// har mavzuga bitta video tuşgan kitob: «1-dars, 2-qism» örniga mavzu raqami yoziladi
const soloVids = (bid) => !allVids().some(v => v.book === bid && v.part > 1);
const offerOf = (bid, o) => state.catalog.offers[bid + ':' + o];
const sfx = (b) => b.unitKind === 'bob' ? 'B' : b.unitKind === 'lab' ? 'L' : b.kind === 'uslubiy' ? 'U' : '';
const unitLabel = (b, n) => { const u = unitOf(b, n); return u && u.tag ? L(u.tag) : Number(n) === 0 ? t('unit.intro') : t('unit.n' + sfx(b), { n }); };
const nUnits = (b) => (b.stats && b.stats.units) || b.units.filter(u => u.n > 0).length;
const freeCount = (b) => b.units.filter(u => u.free).length;
// töliq paket faqat videolari yoqilgan kitobda sotiladi: videosi öçirilgan kitobda böş paket taklif qilinmaydi
const offersOf = (b) => (b.offers || []).filter(o => o !== 'full' || (state.allVideos || state.catalog.videos).some(v => v.book === b.id && v.lesson > 0 && !v.isOff));
const minPrice = (b) => Math.min(...offersOf(b).map(o => (offerOf(b.id, o) || {}).price || Infinity));

// ================= qobiq
const BRAND_SVG = `<svg class="brand-mark" viewBox="0 0 34 34" aria-hidden="true"><rect x="1" y="1" width="32" height="32" rx="9" fill="var(--surface-2)" stroke="var(--line-2)"/><path d="M11 13l6-3.5 6 3.5v7l-6 3.5-6-3.5z" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 13l6 3.5 6-3.5M17 16.5V24" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linejoin="round"/><circle cx="17" cy="16.5" r="1.6" fill="#fff"/><path d="M6 28h5" stroke="var(--x)" stroke-width="2" stroke-linecap="round"/><path d="M6 28v-5" stroke="var(--y)" stroke-width="2" stroke-linecap="round"/><circle cx="6" cy="28" r="1.4" fill="var(--z)"/></svg>`;
const footBooks = () => (state.catalog ? state.catalog.books : []).map(b => `<a href="#/k/${esc(b.id)}" title="${esc(L(b.title))}"><i style="background:${esc(b.accent || '#5CC8FF')}"></i><span>${esc(L(b.title))}</span></a>`).join('');
function renderShell() {
  document.documentElement.lang = state.lang;
  document.documentElement.dataset.theme = state.theme;
  const u = state.user;
  root.innerHTML = `
    ${state.api.mode === 'demo' ? `<div class="demo-band"><span class="l">${t('demoBand')}</span><span class="s">${t('demoBandShort')}</span></div>` : ''}
    <header class="top"><div class="top-in">
      <a class="brand" href="#/" aria-label="Expert">${BRAND_SVG}<span><span class="brand-name">${esc(CFG.name || 'Expert')}</span><span class="brand-sub">${t('brandSub')}</span></span></a>
      <nav class="nav" aria-label="${t('nav.home')}">
        <a href="#/kutubxona" data-nav="kutubxona">${t('nav.library')}</a>
        <a href="#/video" data-nav="video">${t('nav.videos')}</a>
        <a href="#/kurs" data-nav="kurs" data-ck ${hasCourse() ? '' : 'hidden'}>${t('nav.course')}</a>
        <a href="#/narxlar" data-nav="narxlar">${t('nav.pricing')}</a>
      </nav>
      <span class="top-sp"></span>
      <button class="icon-btn" data-search aria-label="${t('search')}">${icon('search')}</button>
      <div class="lang-sw hide-m" role="group" aria-label="${t('language')}">${LANGS.map(l => `<button data-lang="${l}" aria-pressed="${l === state.lang}">${l.toUpperCase()}</button>`).join('')}</div>
      <button class="icon-btn hide-m" data-theme-toggle aria-label="${t('theme')}">${icon(state.theme === 'dark' ? 'sun' : 'moon')}</button>
      ${u ? `<span class="avatar-w" data-wait><a class="avatar" href="#/kabinet" aria-label="${t('nav.account')}" title="${esc(u.name || u.email || u.phone)}">${u.photo ? `<img src="${esc(u.photo)}" alt="">` : esc(initials(u.name || u.email || u.phone))}</a></span>`
        : `<button class="btn btn-primary btn-sm" data-login>${icon('login', 'ico-sm')} ${t('login')}</button>`}
    </div></header>
    <main id="view" tabindex="-1"></main>
    <footer class="foot"><div class="wrap">
      <div class="foot-in">
        <div class="foot-col"><h6>${t('foot.platform')}</h6><a href="#/kutubxona">${t('nav.library')}</a><a href="#/video">${t('nav.videos')}</a><a href="#/kurs" data-ck ${hasCourse() ? '' : 'hidden'}>${t('nav.course')}</a><a href="#/narxlar">${t('nav.pricing')}</a><a href="${state.api.mode === 'server' ? 'web/' : '../'}">${t('foot.site')}</a></div>
        <div class="foot-col foot-books"><h6>${t('foot.books')}</h6>${footBooks()}</div>
        <div class="foot-col"><h6>${t('foot.legal')}</h6><a href="#/maxfiylik">${t('legal.privacy')}</a><a href="#/shartlar">${t('legal.terms')}</a></div>
        <div class="foot-col foot-help"><h6>${t('foot.help')}</h6><p>${t('foot.helpS')}</p>
          ${CFG.contact && CFG.contact.telegram ? `<a class="btn btn-ghost btn-sm foot-tg" href="${esc(CFG.contact.telegram)}" target="_blank" rel="noopener">${icon('send', 'ico-sm')} ${esc(CFG.contact.telegram.replace(/^https?:\/\/t\.me\//, '@'))}</a>` : ''}</div>
      </div>
      <div class="foot-bar">
        <a class="brand foot-brand" href="#/">${BRAND_SVG}<span class="brand-name">${esc(CFG.name || 'Expert')}</span></a>
        <span class="foot-pay">${icon('card', 'ico-sm')} ${t('foot.pay')}: ${(CFG.payments && CFG.payments.payme && CFG.payments.payme.merchantId) ? 'Payme, Click, Uzcard, Humo, Visa, Mastercard' : `${t('buy.card')} (Uzcard, Humo)`}</span>
        <div class="lang-sw" role="group" aria-label="${t('language')}">${LANGS.map(l => `<button data-lang="${l}" aria-pressed="${l === state.lang}">${l.toUpperCase()}</button>`).join('')}</div>
      </div>
    </div></footer>
    <nav class="tabbar" aria-label="${t('nav.home')}">
      <a href="#/" data-nav="">${icon('home')}<span>${t('nav.home')}</span></a>
      <a href="#/kutubxona" data-nav="kutubxona">${icon('library')}<span>${t('nav.library')}</span></a>
      <a href="#/video" data-nav="video">${icon('screen')}<span>${t('nav.videos')}</span></a>
      <a href="#/kurs" data-nav="kurs" data-ck ${hasCourse() ? '' : 'hidden'}>${icon('award')}<span>${t('nav.course')}</span></a>
      <a href="#/kabinet" data-nav="kabinet">${icon('user')}<span>${t('nav.account')}</span></a>
    </nav>`;
  $$('[data-lang]').forEach(b => b.onclick = () => setLang(b.dataset.lang));
  const th = $('[data-theme-toggle]'); if (th) th.onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; ls.set('theme', state.theme); renderShell(); route(true); };
  const lg = $('[data-login]'); if (lg) lg.onclick = () => authFlow();
  $('[data-search]').onclick = searchModal;
}
function setLang(l) { if (!LANGS.includes(l)) return; state.lang = l; ls.set('lang', l); renderShell(); route(true); }
function markNav(first) { $$('[data-nav]').forEach(a => a.setAttribute('aria-current', a.dataset.nav === (first || '') ? 'page' : 'false')); }

// ================= router
let lastPath = '';
async function route(keepScroll = false) {
  dispose();
  const { parts, query, raw } = parseHash();
  const path = raw.split('?')[0];
  const view = $('#view'); if (!view) return;
  document.body.dataset.sel = ['admin', 'kabinet', 'sertifikat', 'maxfiylik', 'shartlar', 'shartnoma', 'qr'].includes(parts[0]) ? 'on' : 'off'; saveMark();
  markNav(parts[0] === 'k' ? 'kutubxona' : parts[0] === 'sertifikat' ? 'kurs' : parts[0]);
  if (!keepScroll && path !== lastPath) { window.scrollTo(0, 0); if (lastPath != null) closeModals(); }
  lastPath = path;
  try {
    const [a, b, c] = parts;
    if (!a) return home(view);
    if (a === 'kutubxona') return library(view);
    if (a === 'k' && b && !c) return bookPage(view, b);
    if (a === 'k' && b && c) return topicPage(view, b, c, query.get('tab') || 'matn');
    if ((a === 'video' || a === 'videolar') && !b) return videosPage(view);
    if (a === 'video' && b) return watchPage(view, b);
    if (a === 'narxlar') return pricing(view);
    if (a === 'kurs') return hasCourse() || b === 'model' ? await (await courseMod()).page(view, b, c) : notFound(view);
    if (a === 'sertifikat' && b) return state.api.mode === 'server' ? await (await courseMod()).certPage(view, b) : notFound(view);
    if (a === 'kabinet') { await account(view, b || ''); navIntoView(view); return paintWait(); }
    if (a === 'admin') { await adminPage(view, b || ''); navIntoView(view); return paintWait(); }
    if (a === 'maxfiylik' || a === 'shartlar') return legal(view, a);
    if (a === 'shartnoma' && b && state.api.contract) return await (await contrMod()).contractPage(view, b, { authFlow, route, setTitle });
    if (a === 'kirish') { home(view); return authFlow(); }
    if (a === 'qr' && b) return qrApprove(view, b);
    notFound(view);
  } catch (e) { console.error(e); view.innerHTML = `<div class="wrap empty">${icon('alert')}<h3>${t('err.generic')}</h3></div>`; } finally { paintWait(); if (state.user && state.api.contract && state.api.contract.pending().length) contrMod().then(m => m.askPending(parts[0])); }
}
// adminda: tasdiq kutayotgan tölovlar soni avatar yonida va menyuda körinadi
function paintWait() {
  const n = state.api.waiting ? state.api.waiting() : 0;
  $$('[data-wait]').forEach(w => { let d = $('.dot', w); if (!n) { d && d.remove(); return; } if (!d) { d = document.createElement('span'); d.className = 'dot'; w.append(d); } d.textContent = n > 99 ? '99+' : n; });
  const kc = state.api.waitCourse ? state.api.waitCourse() : 0; $$('[data-cnt]').forEach(c => { c.textContent = n - kc; c.hidden = !(n - kc); }); $$('[data-cntk]').forEach(c => { c.textContent = kc; c.hidden = !kc; });
}
on('wait', paintWait);
// telefonda bölimlar qatori yon tomonga suriladi: joriy bölim körinib tursin
const navIntoView = (view) => { const n = $('.acc-nav', view), a = n && $('[aria-current="page"]', n); if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; };
function setTitle(s) { document.title = (s ? s + ' — ' : '') + (CFG.name || 'Expert'); }

// ================= komponentlar
function coverHtml(b, extra = '') {
  if (b.cover) return `<div class="cover ${extra}"><img src="${esc(b.cover)}" alt="${esc(L(b.title))}" loading="lazy"></div>`;
  return `<div class="cover cover-gen ${extra}" style="--cg:${esc(b.accent || '#0C9488')}" role="img" aria-label="${esc(L(b.title))}">
    <div class="cg-org">${esc(L(b.org) || '').toUpperCase()}</div><div class="cg-art"></div>
    <div class="cg-kind">${esc(L(b.kindLabel))}</div><div class="cg-title">${esc(b.title.uz || L(b.title))}</div><div class="cg-auth">${esc((b.authors || []).join(', '))}</div></div>`;
}
function bookCard(b) {
  const acc = state.api.access(b.id), p = progressPct(b);
  const vids = lessonVideos(b.id).length;
  return `<a class="card bk" href="#/k/${esc(b.id)}" style="--bk:${esc(b.accent || '#5CC8FF')}">
    <div class="bk-stage">${coverHtml(b)}</div>
    <div class="bk-body"><span class="bk-kind">${esc(L(b.kindLabel))}</span><h3>${esc(L(b.title))}</h3><div class="auth">${esc((b.authors || []).join(', '))}</div>
      <div class="bk-meta">${nUnits(b)} ${t('book.units' + sfx(b))}${vids ? `, ${vids} ${t('book.videos')}` : ''}</div>
      <div class="bk-foot">${acc.text ? `<span class="badge badge-free">${icon('checkc')} ${t('book.owned')}</span>` : `<span class="badge badge-free">${t('book.freeUnits', { n: freeCount(b) })}</span>`}
        ${p > 0 ? `<span class="small muted">${t('book.progress', { p })}</span>` : (acc.text ? '' : isFinite(minPrice(b)) ? `<span class="price">${fmtPrice(minPrice(b))}<small>${cur()}</small></span>` : `<span class="small muted">${t('book.noPrice')}</span>`)}</div>
    </div></a>`;
}
function videoCard(v, { showLesson = true } = {}) {
  const b = book(v.book); const open = v.free || (b && state.api.access(b.id).video);
  const pos = state.api.videoPos(v.id); const pct = pos && pos.dur ? Math.min(100, Math.round(pos.sec / pos.dur * 100)) : 0;
  const title = !v.lesson ? t('video.about') : b && soloVids(v.book) ? unitLabel(b, v.unit) : `${showLesson ? t('video.lesson', { n: v.lesson }) + ', ' : ''}${t('video.part', { n: v.part })}`;
  return `<a class="vcard" href="#/video/${esc(v.id)}">
    <div class="vthumb"><img src="${esc(v.poster)}" alt="" loading="lazy">${open && !isSoon(v) ? '' : '<span class="lockveil"></span>'}
      <span class="st">${v.isOff && isAdm() ? `<span class="badge badge-lock">${icon('lock')} ${t('video.off')}</span>` : isSoon(v) ? `<span class="badge badge-soon">${t('video.soon')}</span>` : v.free ? `<span class="badge badge-free">${t('unit.free')}</span>` : open ? '' : `<span class="badge badge-lock">${icon('lock')} ${t('unit.locked')}</span>`}</span>
      <span class="dur">${fmtDur(v.duration)}</span>${pct ? `<span class="pbar"><i style="width:${pct}%"></i></span>` : ''}</div>
    <h4>${esc(v.title)}</h4><div class="meta">${esc(title)}</div></a>`;
}
function progressPct(b) {
  const p = state.api.progress(b.id); const n = b.units.length || 1;
  const sum = b.units.reduce((s, u) => { const x = p.units[u.n]; return s + (x ? (x.done ? 100 : Math.min(95, x.read || 0)) : 0); }, 0);
  return Math.round(sum / n);
}
function unitStatus(b, u) {
  const p = state.api.progress(b.id).units[u.n];
  if (p && p.done) return `<span class="badge badge-free">${icon('check')} ${t('unit.done')}</span>`;
  if (u.free) return `<span class="badge badge-free">${t('unit.free')}</span>`;
  if (state.api.access(b.id).text) return p && p.read ? `<span class="small muted">${p.read}%</span>` : '';
  return `<span class="badge badge-lock">${icon('lock')}</span>`;
}
function unitRow(b, u) {
  const blk = blockOf(b, u); const vids = videosOf(b, u); const p = state.api.progress(b.id).units[u.n];
  return `<a class="unit ${p && p.done ? 'done' : ''}" href="#/k/${esc(b.id)}/${u.n}" style="${blk ? `--bc:${blk.color};--bc-hi:${blk.hi}` : ''}">
    <span class="num">${u.num || u.n || icon('book', 'ico-sm')}</span>
    <div><h4>${esc(L(u.title))}</h4>${state.lang !== 'uz' ? `<div class="alt">${esc(u.title.uz)}</div>` : ''}
      <div class="sub"><span>${icon('text')} ${t('unit.min', { n: u.minutes })}</span>${vids.length ? `<span>${icon('video')} ${vids.length}</span>` : ''}${u.lab ? `<span${p && p.lab && p.lab[0] >= p.lab[1] ? ' class="lab-ok"' : ''}>${icon(p && p.lab && p.lab[0] >= p.lab[1] ? 'checkc' : 'lab')} ${t('unit.lab')}${p && p.lab ? ` ${p.lab[0]}/${p.lab[1]}` : ''}</span>` : ''}${u.figures ? `<span>${icon('image')} ${u.figures}</span>` : ''}</div></div>
    ${unitStatus(b, u)}</a>`;
}
function socialRow(kind, id, title, hash) {
  const liked = state.api.isLiked(kind, id), saved = state.api.isSaved(kind, id);
  return `<div class="social" data-social="${esc(kind)}|${esc(id)}">
    <button class="btn btn-sm btn-ghost" data-like aria-pressed="${liked}">${icon('heart', 'ico-sm')} <span>${t(liked ? 'liked' : 'like')}</span></button>
    <button class="btn btn-sm btn-ghost" data-save aria-pressed="${saved}">${icon('bookmark', 'ico-sm')} <span>${t(saved ? 'bookmarked' : 'bookmark')}</span></button>
    <button class="btn btn-sm btn-ghost" data-share data-title="${esc(title)}" data-hash="${esc(hash)}">${icon('share', 'ico-sm')} <span>${t('share.title')}</span></button></div>`;
}
function wireSocial(scope) {
  $$('[data-social]', scope).forEach(box => {
    const [kind, id] = box.dataset.social.split('|');
    const lk = $('[data-like]', box), sv = $('[data-save]', box), sh = $('[data-share]', box);
    const paint = () => { const l = state.api.isLiked(kind, id), s = state.api.isSaved(kind, id); lk.setAttribute('aria-pressed', l); $('span', lk).textContent = t(l ? 'liked' : 'like'); lk.style.color = l ? 'var(--danger)' : ''; sv.setAttribute('aria-pressed', s); $('span', sv).textContent = t(s ? 'bookmarked' : 'bookmark'); sv.style.color = s ? 'var(--accent)' : ''; };
    lk.onclick = async () => { if (state.api.mode !== 'demo' && !state.user && !(await authFlow())) return; await state.api.toggleLike(kind, id); paint(); refreshCounts(scope); };
    sv.onclick = async () => { await state.api.toggleSave(kind, id); paint(); };
    sh.onclick = () => shareSheet({ title: sh.dataset.title, hash: sh.dataset.hash, kind, id });
    paint();
  });
}
async function refreshCounts(scope) {
  if (!state.api.publicStats) return;
  for (const el of $$('[data-counts]', scope)) {
    const [kind, id] = el.dataset.counts.split('|'); const c = await state.api.counts(kind, id);
    el.innerHTML = `<span>${icon('eye', 'ico-sm')} ${fmtNum(c.views)} ${t('views')}</span><span>${icon('heart', 'ico-sm')} ${fmtNum(c.likes)}</span><span>${icon('share', 'ico-sm')} ${fmtNum(c.shares)}</span>`;
  }
}
function trackOnce(type, kind, id) { const k = 'xp.seen.' + type + kind + id; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { } state.api.track(type, kind, id); }

// ================= bosh sahifa
function home(view) {
  setTitle('');
  const b0 = state.catalog.books[0];
  const allUnits = state.catalog.books.reduce((s, b) => s + (b.kind !== 'uslubiy' ? nUnits(b) : 0), 0);
  const lessons = lessonVideos();
  const labs = state.catalog.books.reduce((n, b) => n + b.units.filter(u => u.lab && u.n > 0).length, 0);
  const cont = continueItems();
  view.innerHTML = `<div class="page-enter">
    <section class="hero" data-hero></section>
    ${cont.length ? `<section class="section" style="padding-bottom:0"><div class="wrap"><div class="section-h"><h2>${t('home.continue')}</h2></div><div class="continue">${cont.join('')}</div></div></section>` : ''}
    <section class="section"><div class="wrap">
      <div class="section-h"><div><h2>${t('home.libraryT')}</h2><p>${t('home.librarySub')}</p></div><a class="btn btn-ghost btn-sm hide-m" href="#/kutubxona">${t('home.allBooks')}</a></div>
      <div class="books">${state.catalog.books.map(bookCard).join('')}</div>
    </div></section>
    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="section-h"><div><h2>${t('home.videosT')}</h2><p>${t('home.videosSub')}</p></div><a class="btn btn-ghost btn-sm" href="#/video">${t('home.allVideos')}</a></div>
      <div class="vrow">${state.catalog.videos.filter(v => (v.lesson <= 2 && v.book === COURSE_BOOK) || (v.free && v.lesson)).slice(0, 9).map(v => videoCard(v)).join('')}</div>
    </div></section>
    ${hasCourse() && book(COURSE_BOOK) ? `<section class="section" style="padding-top:0"><div class="wrap"><a class="card kband" href="#/kurs"><div><h2>${t('home.certT')}</h2><p>${t('home.certS')}</p><span class="btn btn-primary">${t('home.certB')}</span></div><canvas data-form aria-hidden="true"></canvas></a></div></section>` : ''}
    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="section-h"><h2>${t('home.howT')}</h2></div>
      <div class="steps">${[1, 2, 3].map(i => `<div class="card step"><h3>${t('home.how' + i + 'T')}</h3><p>${t('home.how' + i)}</p></div>`).join('')}</div>
    </div></section></div>`;
  const fm = $('[data-form]', view); if (fm) import('./cert.js').then(({ drawForm }) => { const s = fm.clientWidth * 2; if (!s) return; fm.width = s; fm.height = s * .62; drawForm(fm.getContext('2d'), s / 2, s * .31, s * .47, 'EX-NAMUNA', ['#19C3B1', '#C890F9', '#F883AC', '#FF8F57'], { bg: state.theme === 'light' ? '#FFFFFF' : '#10233F' }); }).catch(() => { });
  // bugungi kitob: har kuni navbatdagi kitob (Toşkent vaqti), pastdagi muqovalar bilan boşqasini tanlasa böladi
  const books = state.catalog.books; const heroEl = $('[data-hero]', view); if (!books.length) { heroEl.remove(); return; }
  let cur = Math.floor((Date.now() + 5 * 3600e3) / 86400e3) % books.length, stopSim = null;
  const paintHero = () => {
    const b = books[cur]; const first = b.units.find(u => u.free) || b.units[0]; const labU = b.units.find(u => u.lab && u.n > 0);
    if (stopSim) { stopSim(); stopSim = null; }
    heroEl.style.setProperty('--bk', b.accent || '#F59E1B');
    heroEl.innerHTML = `<div class="wrap hero-in">
      <div class="hero-txt">
        <p class="hero-day">${t('hero.today')}</p>
        <h1>${esc(L(b.title))}</h1>
        <p class="hero-auth">${esc(L(b.kindLabel))}. ${esc((b.authors || []).join(', '))}</p>
        <p class="hero-lead">${esc(L(b.about).split(/(?<=[.!?])\s/)[0])}</p>
        <div class="hero-cta"><a class="btn btn-primary btn-lg" href="#/k/${esc(b.id)}/${first.n}">${icon('book')} ${t('hero.start')}</a><a class="btn btn-ghost btn-lg" href="#/k/${esc(b.id)}">${t('hero.toc')}</a></div>
        <div class="hero-pick" role="group" aria-label="${t('hero.others')}">${books.map((x, i) => `<button class="hp" data-pick="${i}" aria-pressed="${i === cur}" aria-label="${esc(L(x.title))}" title="${esc(L(x.title))}">${coverHtml(x)}</button>`).join('')}</div>
        <p class="hero-sum">${t('hero.sum', { b: books.length, u: allUnits, v: lessons.length, l: labs })}</p>
      </div>
      <div class="hero-stage">
        <a class="hero-cover" href="#/k/${esc(b.id)}" aria-label="${esc(L(b.title))}">${coverHtml(b)}</a>
        <div class="hero-sim" data-sim="${esc(b.id)}"><canvas tabindex="0"></canvas>
          <div class="hs-cap"><div><b data-sn></b><span data-sh></span></div><span class="hs-info mono" data-si></span></div>
          <button class="hs-snd" data-snd hidden></button>${labU ? `<a class="hs-open" data-lab href="#/k/${esc(b.id)}/${labU.n}?tab=lab">${icon('lab', 'ico-sm')} ${t('hero.openLab')}</a>` : ''}</div>
      </div></div>`;
    $$('[data-pick]', heroEl).forEach(x => x.onclick = () => { cur = Number(x.dataset.pick); paintHero(); });
    import('./sims.js').then(({ mountSim, SIMS, sound }) => {
      const cv = $('.hero-sim canvas', heroEl); if (!cv || cv.closest('.hero-sim').dataset.sim !== b.id) return; const m = SIMS[b.id];
      if (!m) { // kitobning öz simulyatsiyasi hali yöq: birinçi videosining rasmi turadi
        const v = lessonVideos(b.id)[0]; cv.removeAttribute('tabindex'); $('.hs-cap', heroEl).remove(); if (v && v.poster) { cv.outerHTML = `<img class="hs-img" src="${esc(v.poster)}" alt="">`; } return;
      }
      $('[data-sn]', heroEl).textContent = L(m.name); $('[data-sh]', heroEl).textContent = L(m.hint); cv.setAttribute('aria-label', `${L(m.name)}. ${L(m.hint)}`);
      const lu = m.unit && b.units.find(u => u.n === m.unit && u.lab), la = $('[data-lab]', heroEl); if (lu && la) la.href = `#/k/${b.id}/${lu.n}?tab=lab`;
      const sb = $('[data-snd]', heroEl), paintSnd = () => { const on = sound.on(); sb.innerHTML = `${icon(on ? 'snd' : 'sndoff', 'ico-sm')} <span>${t(on ? 'hero.sndOff' : 'hero.sndOn')}</span>`; sb.setAttribute('aria-pressed', on); };
      if (m.sound) { sb.hidden = false; paintSnd(); sb.onclick = async () => { await sound.set(!sound.on()); paintSnd(); }; }
      const stop = mountSim(cv, b.id, { reduced: reducedMotion, accent: b.accent || '#F59E1B', onSound: paintSnd, onInfo: (v) => { const el = $('[data-si]', heroEl); if (el) el.textContent = v; } });
      // brauzer ovozga birinçi bosişdan keyin ruxsat beradi: sahifaning istalgan joyi bosilsa yetadi
      const wake = () => { const p = sound.first(); if (p) p.then(paintSnd); }; if (m.sound) { if (navigator.userActivation && navigator.userActivation.hasBeenActive) wake(); document.addEventListener('pointerdown', wake); document.addEventListener('keydown', wake); }
      stopSim = () => { stop(); document.removeEventListener('pointerdown', wake); document.removeEventListener('keydown', wake); };
    });
  };
  paintHero(); disposers.push(() => stopSim && stopSim());
}
function continueItems() {
  const out = [];
  for (const b of state.catalog.books) {
    const p = state.api.progress(b.id); if (!p.last) continue; const u = unitOf(b, p.last); if (!u) continue;
    const pct = progressPct(b);
    out.push(`<a class="card cont-item" href="#/k/${b.id}/${u.n}"><span class="ring" style="--p:${pct}"><span>${pct}%</span></span><div><b style="display:block;font-size:15px">${esc(L(u.title))}</b><span class="small muted">${esc(L(b.title))}, ${unitLabel(b, u.n)}</span></div></a>`);
  }
  return out;
}

// ================= kutubxona
function library(view) {
  setTitle(t('nav.library'));
  view.innerHTML = `<div class="wrap page-enter section"><div class="section-h"><div><h2 style="font-size:clamp(28px,4vw,40px)">${t('home.libraryT')}</h2><p>${t('home.librarySub')}</p></div></div>
    ${[['lib.books', b => b.kind !== 'uslubiy'], ['lib.guides', b => b.kind === 'uslubiy']].map(([k, f]) => { const xs = state.catalog.books.filter(f); return xs.length ? `<h3 class="lib-h">${t(k)} <span class="n">${xs.length}</span></h3><div class="books">${xs.map(bookCard).join('')}</div>` : ''; }).join('')}</div>`;
}

// ================= kitob sahifasi
function bookPage(view, id) {
  const b = book(id); if (!b) return notFound(view, id);
  setTitle(L(b.title)); trackOnce('view', 'book', b.id);
  const acc = state.api.access(b.id); const p = state.api.progress(b.id); const pct = progressPct(b);
  const vids = lessonVideos(b.id);
  const startN = p.last || (b.units[0] && b.units[0].n) || 1;
  const groups = (b.blocks && b.blocks.length) ? b.blocks.map(bl => ({ bl, units: b.units.filter(u => u.block === bl.n) })).filter(g => g.units.length) : [{ bl: null, units: b.units }];
  view.innerHTML = `<div class="wrap page-enter">${closedNote(b)}
    <nav class="crumbs"><a href="#/kutubxona">${t('nav.library')}</a>${icon('right')}<span>${esc(L(b.title))}</span></nav>
    <div class="bk-head">
      ${coverHtml(b)}
      <div>
        <span class="badge badge-cyan">${esc(L(b.kindLabel))}</span>
        <h1>${esc(L(b.title))}</h1>
        ${b.author && b.author.v ? `<div class="bk-author"><img src="api/author?book=${esc(b.id)}&v=${Number(b.author.v)}" alt="${esc(L(b.author.name))}" width="76" height="95"><div><b>${esc(L(b.author.name) || (b.authors || []).join(', '))}</b><span>${esc(L(b.author.role) || t('book.author'))}</span></div></div>` : `<div class="auth">${esc((b.authors || []).join(', '))}</div>`}
        <div class="small muted" style="margin-top:4px">${esc(L(b.org))}${b.year ? ', ' + b.year : ''}</div>
        <p class="about" data-about>${esc(L(b.about))}</p>
        ${b.grif ? `<div class="bk-grif">${icon('checkc')}<div><p>${esc(L(b.grif))}</p><a href="#/k/${b.id}/0">${t('book.grif')}</a></div></div>` : ''}
        <div class="bk-stats">
          <div class="bk-stat"><b>${nUnits(b)}</b><span>${t('book.units' + sfx(b))}</span></div>
          ${b.pages ? `<div class="bk-stat"><b>${b.pages}</b><span>${t('book.pages')}</span></div>` : ''}
          ${b.stats && b.stats.figures ? `<div class="bk-stat"><b>${b.stats.figures}</b><span>${t('book.figures')}</span></div>` : ''}
          ${vids.length ? `<div class="bk-stat"><b>${vids.length}</b><span>${t('book.videos')}</span></div>` : (b.stats && b.stats.examples ? `<div class="bk-stat"><b>${b.stats.examples}</b><span>${t('book.examples')}</span></div>` : '')}
        </div>
        <div class="hero-cta" style="margin-top:22px">
          <a class="btn btn-primary" href="#/k/${b.id}/${startN}">${icon('book')} ${t(p.last ? 'book.continue' : 'book.start')}</a>
          ${vids.length ? `<a class="btn btn-ghost" href="#/video/${vids[0].id}">${icon('playc')} ${t('video.lesson', { n: 1 })}</a>` : ''}
        </div>
        ${pct ? `<div style="margin-top:16px;max-width:420px"><div class="progress"><i style="width:${pct}%"></i></div><div class="small muted" style="margin-top:6px">${t('book.progress', { p: pct })}</div></div>` : ''}
      </div>
      <aside class="card buy" data-buy>${buyCard(b)}</aside>
    </div>
    <section style="padding-bottom:48px">
      <div class="section-h"><h2>${t('book.curriculum')}</h2><span class="badge badge-free">${t('book.freeUnits', { n: freeCount(b) })}</span></div>
      <div class="curr">${groups.map(g => `<div class="card blk" style="${g.bl ? `--bc:${g.bl.color};--bc-hi:${g.bl.hi}` : ''}">
        ${g.bl ? `<div class="blk-h" style="padding:14px 16px 6px"><span class="dot"></span>${g.bl.n}. ${esc(L(g.bl.name))}</div>` : ''}
        ${g.units.map(u => unitRow(b, u)).join('')}</div>`).join('')}</div>
    </section></div>`;
  bookify($('[data-about]', view), state.lang); wireBuy(view, b); wireSocial(view); refreshCounts(view);
}
function buyCard(b) {
  const acc = state.api.access(b.id);
  const offers = offersOf(b).map(o => ({ id: o, ...offerOf(b.id, o) })).filter(o => o.price);
  const social = socialRow('book', b.id, L(b.title), '#/k/' + b.id) + (state.api.publicStats ? `<div class="counts" data-counts="book|${esc(b.id)}"></div>` : '');
  const qrBox = `<div class="divider" style="margin-top:18px">${t('book.qrT')}</div><div class="qr-box" style="margin-top:8px">${qr(absUrl('#/k/' + b.id), 132)}</div><p class="small muted" style="text-align:center;margin-top:6px">${t('book.qrS')}</p>`;
  if (acc.text && (acc.video || !offers.some(o => o.id === 'full'))) return `<div class="owned">${icon('checkc')} ${t('book.owned')}</div>${social}${qrBox}`;
  if (!offers.length) return `<p class="small muted">${t('book.noPrice')}</p>${social}${qrBox}`;
  const avail = acc.text ? offers.filter(o => o.id === 'full') : offers;
  const ebook = offers.find(o => o.id === 'ebook');
  return `<h3>${t('book.chooseOffer')}</h3>
    ${acc.text ? `<div class="owned" style="margin-bottom:10px">${icon('checkc')} ${t('offer.ebook')}</div>` : ''}
    ${avail.map((o, i) => { const price = acc.text && ebook ? o.price - ebook.price : o.price; return `<label class="offer"><input type="radio" name="offer" value="${o.id}" ${i === avail.length - 1 ? 'checked' : ''}><div><b>${t('offer.' + o.id)}</b><span>${offerSub(b, o.id)}</span></div><span class="price" style="font-size:17px">${fmtPrice(price)}</span></label>`; }).join('')}
    <button class="btn btn-primary btn-block" data-buy-go style="margin-top:4px">${icon('card', 'ico-sm')} ${t('book.buy')}</button>
    <p class="small muted" style="text-align:center;margin-top:8px">${cur()}, ${t('book.forever')}. ${CFG.payments && CFG.payments.card && CFG.payments.card.number ? t('buy.card') : 'Payme, Click'}</p>
    ${social}${qrBox}`;
}
function wireBuy(scope, b) {
  const go_ = $('[data-buy-go]', scope); if (!go_) return;
  go_.onclick = () => { const o = ($('input[name=offer]:checked', scope) || {}).value || 'full'; checkoutFlow(b, o); };
}

// ================= mavzu sahifasi
async function topicPage(view, bid, n, tab) {
  const b = book(bid); const u = unitOf(b, n); if (!b || !u) return notFound(view, bid);
  setTitle(`${unitLabel(b, u.n)}: ${L(u.title)}`);
  const blk = blockOf(b, u); const vids = videosOf(b, u); const acc = state.api.access(b.id);
  const idx = b.units.indexOf(u), prev = b.units[idx - 1], next = b.units[idx + 1];
  const tabs = [['matn', 'text', t('unit.read')]];
  if (vids.length) tabs.push(['video', 'video', t('unit.watch'), vids.length]);
  if (u.lab) tabs.push(['lab', 'lab', t('unit.lab')]);
  if (u.audio || u.audioPage) tabs.push(['audio', 'audio', t('unit.audio')]);
  const work = b.id === COURSE_BOOK && u.n > 0 && hasCourse() > 0;
  const quiz = !work && state.api.quiz && state.api.quiz.count(b.id, u.n) > 0;
  if (u.test || work || quiz) tabs.push(['test', work ? 'award' : 'test', t(work ? 'unit.work' : 'unit.test')]);
  if (!tabs.some(x => x[0] === tab)) tab = 'matn';
  trackOnce('view', 'unit', b.id + '/' + u.n);
  state.api.setProgress(b.id, u.n, {});
  const style = blk ? `--bc:${blk.color};--bc-hi:${blk.hi}` : '';
  view.innerHTML = `<div class="wrap page-enter" style="${style}">${closedNote(b)}
    <nav class="crumbs"><a href="#/kutubxona">${t('nav.library')}</a>${icon('right')}<a href="#/k/${b.id}">${esc(L(b.title))}</a>${icon('right')}<span>${unitLabel(b, u.n)}</span></nav>
    <header class="topic-head">
      <div class="kicker">${blk ? `<span class="chip"><span class="dot" style="width:9px;height:9px;border-radius:3px;background:${blk.color}"></span>${esc(L(blk.name))}</span>` : ''}<span class="chip">${unitLabel(b, u.n)}</span>${u.free ? `<span class="badge badge-free">${t('unit.free')}</span>` : acc.text ? '' : `<span class="badge badge-lock">${icon('lock')} ${t('unit.locked')}</span>`}</div>
      <h1>${esc(L(u.title))}</h1>${state.lang !== 'uz' ? `<div class="alt">${esc(u.title.uz)}</div>` : ''}
      ${socialRow('unit', b.id + '/' + u.n, L(u.title), `#/k/${b.id}/${u.n}`)}
      ${state.api.publicStats ? `<div class="counts" data-counts="unit|${esc(b.id + '/' + u.n)}"></div>` : ''}
    </header>
    <nav class="tabs" role="tablist">${tabs.map(([k, ic, lab, cnt]) => `<a role="tab" href="#/k/${b.id}/${u.n}?tab=${k}" aria-selected="${k === tab}">${icon(ic, 'ico-sm')} ${lab}${cnt ? ` <span class="n">${cnt}</span>` : ''}</a>`).join('')}</nav>
    <div data-tab></div>
    <nav class="pager" style="margin-bottom:40px">
      ${prev ? `<a class="card prev" href="#/k/${b.id}/${prev.n}"><span>${icon('left', 'ico-sm')} ${t('topic.prev')}</span><b>${esc(unitLabel(b, prev.n))}. ${esc(L(prev.title))}</b></a>` : ''}
      ${next ? `<a class="card next" href="#/k/${b.id}/${next.n}"><span>${t('topic.next')} ${icon('right', 'ico-sm')}</span><b>${esc(unitLabel(b, next.n))}. ${esc(L(next.title))}</b></a>` : ''}
    </nav></div>`;
  wireSocial(view); refreshCounts(view);
  { const tb = $('.tabs', view), on = $('[aria-selected="true"]', tb); if (on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft - tb.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2; }
  const box = $('[data-tab]', view);
  if (tab === 'matn') return textTab(box, b, u, vids);
  if (tab === 'video') return videoTab(box, b, u, vids, $('.tabs', view));
  if (tab === 'lab') return labTab(box, b, u);
  if (tab === 'audio') return audioTab(box, b, u);
  if (tab === 'test') { if (work && await (await courseMod()).workTab(box, b, u) !== false) return; if (quiz) { trackOnce('view', 'test', b.id + '/' + u.n); return (await import('./quiz.js')).quizTab(box, b, u); } return testTab(box, b, u); }
}
function readerPrefs() { return { fs: ls.get('r.fs', 18), rt: ls.get('r.rt', state.theme === 'light' ? 'light' : 'sepia'), rf: ls.get('r.rf', 'serif') }; }
async function textTab(box, b, u, vids) {
  const P = readerPrefs(); const acc = state.api.access(b.id);
  const prog = state.api.progress(b.id).units[u.n] || {};
  const ideaBlock = `<div class="idea">
      ${u.idea ? `<div class="lead"><b>${t(b.kind === 'uslubiy' ? 'topic.goal' : 'topic.idea')}</b>${esc(u.idea)}</div>` : ''}
      ${u.outcomes && u.outcomes.length ? `<div><div class="lbl" style="margin-bottom:8px;font-family:var(--font)">${t('topic.outcomes')}:</div><ul class="outcomes">${u.outcomes.map(o => `<li>${icon('checkc')}<span>${esc(o)}</span></li>`).join('')}</ul></div>` : ''}
      ${u.keywords && u.keywords.length ? `<div><div class="lbl" style="margin-bottom:8px;font-family:var(--font)">${t('topic.keywords')}</div><div class="kw">${u.keywords.map(k => `<span>${esc(k)}</span>`).join('')}</div></div>` : ''}
    </div>`;
  box.innerHTML = `<div class="topic-layout">
    <nav class="toc" aria-label="${t('topic.sections')}"><h5>${t('topic.sections')}</h5><div data-toc></div></nav>
    <div>
      <div class="rtools">
        <div class="seg" aria-label="${t('topic.font')}"><button data-fs="-1" aria-label="A−">A−</button><button data-fs="1" aria-label="A+">A+</button></div>
        <div class="seg">${['light', 'sepia', 'dark'].map(k => `<button data-rt="${k}" aria-pressed="${P.rt === k}">${t('topic.' + k)}</button>`).join('')}</div>
        <div class="seg">${['serif', 'sans'].map(k => `<button data-rf="${k}" aria-pressed="${P.rf === k}">${t('topic.' + k)}</button>`).join('')}</div>
        <span class="small muted" style="margin-left:auto">${icon('clock', 'ico-sm')} ${t('topic.reading', { n: u.minutes })}</span>
      </div>
      <article class="reader" data-rt="${P.rt}" data-rf="${P.rf}" style="--fs:${P.fs}px"><div class="prose" data-prose>${ideaBlock}<div class="skeleton" style="height:320px"></div></div></article>
    </div>
    <aside class="aside">
      <div class="card"><h5 data-rpl>${t('book.progress', { p: prog.done ? 100 : (prog.read || 0) })}</h5><div class="progress"><i data-rp style="width:${prog.done ? 100 : (prog.read || 0)}%"></i></div>
        <button class="btn ${prog.done ? 'btn-free' : 'btn-ghost'} btn-block btn-sm" style="margin-top:12px" data-done>${icon('checkc', 'ico-sm')} ${t(prog.done ? 'topic.isDone' : 'topic.markDone')}</button></div>
      <div class="card"><div class="facts" style="margin:0">${u.figures ? `<span class="fact"><b>${u.figures}</b> ${t('book.figures')}</span>` : ''}${u.examples ? `<span class="fact"><b>${u.examples}</b> ${t('book.examples')}</span>` : ''}<span class="fact"><b>${u.minutes}</b> ${t('unit.min', { n: '' }).trim()}</span></div></div>
      ${vids.length ? `<div class="card"><h5>${t('unit.watch')}</h5>${videoCard(vids[0], { showLesson: true })}</div>` : ''}
      ${u.lab ? `<a class="card" style="display:flex;gap:12px;align-items:center;color:var(--text);text-decoration:none" href="#/k/${b.id}/${u.n}?tab=lab">${icon('lab', 'ico-lg')}<div><b style="display:block;font-size:14px">${t('lab.title')}</b><span class="small muted">${esc(u.lab.title)}</span></div></a>` : ''}
      <div class="card" style="text-align:center"><h5>${t('topic.qrT')}</h5><div class="qr-box">${qr(absUrl(`#/k/${b.id}/${u.n}`), 120)}</div></div>
    </aside></div>`;
  const reader = $('.reader', box), prose = $('[data-prose]', box);
  $$('[data-fs]', box).forEach(x => x.onclick = () => { const v = Math.max(15, Math.min(24, readerPrefs().fs + Number(x.dataset.fs))); ls.set('r.fs', v); reader.style.setProperty('--fs', v + 'px'); });
  $$('[data-rt]', box).forEach(x => x.onclick = () => { ls.set('r.rt', x.dataset.rt); reader.dataset.rt = x.dataset.rt; $$('[data-rt]', box).forEach(y => y.setAttribute('aria-pressed', y === x)); });
  $$('[data-rf]', box).forEach(x => x.onclick = () => { ls.set('r.rf', x.dataset.rf); reader.dataset.rf = x.dataset.rf; $$('[data-rf]', box).forEach(y => y.setAttribute('aria-pressed', y === x)); });
  const doneBtn = $('[data-done]', box);
  doneBtn.onclick = () => { const cur_ = (state.api.progress(b.id).units[u.n] || {}).done; state.api.setProgress(b.id, u.n, { done: !cur_, read: 100 }); doneBtn.className = `btn ${!cur_ ? 'btn-free' : 'btn-ghost'} btn-block btn-sm`; doneBtn.innerHTML = `${icon('checkc', 'ico-sm')} ${t(!cur_ ? 'topic.isDone' : 'topic.markDone')}`; if (!cur_) toast(t('topic.isDone')); };

  let res;
  try { res = await state.api.unitHtml(b, u); } catch { res = { error: true }; }
  if (!prose.isConnected) return;
  if (res.html) {
    prose.lang = b.lang || 'uz'; reader.dataset.code = b.kind === 'uslubiy' ? '1' : '0';
    prose.innerHTML = (b.kind === 'uslubiy' ? '' : ideaBlock) + sanitize(res.html);
    $$('.muallif img', prose).forEach(i => { i.onerror = () => i.closest('.muallif').remove(); }); // surat olib taşlangan bölsa
    disposers.push(bookify(prose, b.lang));
    disposers.push(protectText(reader, prose));
    const hs = $$('h2[id]', prose);
    if (!hs.length) { $('.toc', box).hidden = true; $('.topic-layout', box).classList.add('no-toc'); }
    $('[data-toc]', box).innerHTML = hs.map(h2 => `<a href="#" data-to="${esc(h2.id)}">${esc(h2.textContent)}</a>`).join('');
    $$('[data-to]', box).forEach(a => a.onclick = (e) => { e.preventDefault(); const el = document.getElementById(a.dataset.to); el && el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('[data-to]', box).forEach(a => a.classList.toggle('on', a.dataset.to === e.target.id)); }), { rootMargin: '-20% 0px -70% 0px' });
    hs.forEach(x => io.observe(x)); disposers.push(() => io.disconnect());
    const bar = h('<div class="readbar" style="width:0"></div>'); document.body.append(bar); disposers.push(() => bar.remove());
    let lastSaved = prog.read || 0, tick = 0;
    const onScroll = () => {
      const r = reader.getBoundingClientRect(); const total = r.height - innerHeight * .6; const pct = Math.max(0, Math.min(100, (-r.top + innerHeight * .25) / total * 100));
      bar.style.width = pct + '%';
      if (pct > lastSaved + 4 && Date.now() - tick > 1500) { tick = Date.now(); lastSaved = pct; state.api.setProgress(b.id, u.n, { read: pct }); const rp = $('[data-rp]', box); if (rp) rp.style.width = Math.round(pct) + '%'; const rl = $('[data-rpl]', box); if (rl) rl.textContent = t('book.progress', { p: Math.round(pct) }); }
    };
    addEventListener('scroll', onScroll, { passive: true }); disposers.push(() => removeEventListener('scroll', onScroll));
  } else if (res.locked) {
    const loggedIn = !!state.user;
    prose.innerHTML = `<div class="locked">${ideaBlock}<div class="fade">${u.preview || ''}${u.sections && u.sections.length ? `<h2>${t('topic.sections')}</h2><ol>${u.sections.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}</div>
      <div class="unlock">${icon(res.locked === 'paid' ? 'lock' : 'shield', 'ico-lg')}
        ${res.locked === 'rate' ? `<h3>${t('sec.rateT')}</h3><p>${t('sec.rate')}</p>` : res.locked === 'server' ? `<h3>${t('book.owned')}</h3><p>${t('topic.serverOnly')}</p>`
        : `<h3>${t('topic.lockedT')}</h3><p>${t('topic.lockedS')}</p><div class="acts">${offersOf(b).map(o => { const of = offerOf(b.id, o); return of ? `<button class="btn ${o === 'full' ? 'btn-primary' : 'btn-ghost'}" data-offer="${o}">${t('offer.' + o)}: ${fmtPrice(of.price)} ${cur()}</button>` : ''; }).join('')}${loggedIn ? '' : `<button class="btn btn-ghost" data-login2>${icon('login', 'ico-sm')} ${t('topic.loginToUnlock')}</button>`}</div>`}
      </div></div>`;
    $$('[data-offer]', prose).forEach(x => x.onclick = () => checkoutFlow(b, x.dataset.offer));
    const l2 = $('[data-login2]', prose); if (l2) l2.onclick = () => authFlow().then(() => route(true));
    $('[data-toc]', box).innerHTML = (u.sections || []).map(s => `<a>${esc(s)}</a>`).join('');
  } else {
    prose.innerHTML = ideaBlock + `<div class="empty">${icon('alert')}<h3>${t('err.network')}</h3></div>`;
  }
}
function videoTab(box, b, u, vids, tabsEl) {
  if (!vids.length) { box.innerHTML = `<div class="empty">${icon('video')}<h3>${t('video.none')}</h3></div>`; return; }
  const cur_ = vids.find(v => v.id === (parseHash().query.get('v'))) || vids[0];
  box.innerHTML = `<div class="vlayout"><div data-player></div><div class="plist"><h3 style="font-size:16px;margin-bottom:6px">${t('video.parts')}</h3>${vids.map(v => `<a class="pitem" href="#/k/${b.id}/${u.n}?tab=video&v=${v.id}" aria-current="${v.id === cur_.id}"><div class="vthumb"><img src="${esc(v.poster)}" alt="" loading="lazy"><span class="dur">${fmtDur(v.duration)}</span></div><div><b>${esc(v.title)}</b><span>${vids.length > 1 ? t('video.part', { n: v.part }) : unitLabel(b, u.n)}${v.free ? ', ' + t('unit.free') : ''}</span></div></a>`).join('')}</div></div>`;
  mountPlayer($('[data-player]', box), cur_, b);
}
// C++ / OpenGL laboratoriyasi (i8) ikki tilda: sayt tili manzil orqali beriladi
const labUrl = (x) => x && /(^|\/)i8\//.test(x) ? x + (x.includes('?') ? '&' : '?') + 'til=' + (state.lang === 'ru' ? 'ru' : 'uz') : x;
function labTab(box, b, u) {
  box.innerHTML = `<div style="padding:24px 0 8px">
    <div class="toolbar"><div><h3 style="font-size:20px">${esc(u.lab.title)}</h3><p class="muted small" data-labn>${t('lab.desc')}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${u.sim ? `<a class="btn btn-ghost btn-sm" href="${esc(u.sim.url)}" target="_blank" rel="noopener">${icon('screen', 'ico-sm')} ${t('lab.sim')}</a>` : ''}<a class="btn btn-cyan btn-sm" href="${esc(labUrl(u.lab.url))}" target="_blank" rel="noopener">${icon('max', 'ico-sm')} ${t('lab.full')}</a></div></div>
    <div class="frame"><iframe src="${esc(labUrl(u.lab.url))}" title="${esc(u.lab.title)}" loading="lazy" allow="fullscreen; xr-spatial-tracking; accelerometer; gyroscope" referrerpolicy="no-referrer"></iframe></div></div>`;
  trackOnce('view', 'lab', b.id + '/' + u.n);
  labNow = { f: $('iframe', box), n: $('[data-labn]', box), b, u };
}
// laboratoriya sahifasi bajarilgan vazifalar soni va öz balandligini yuboradi
let labNow = null;
addEventListener('message', (e) => {
  const d = e.data, L_ = labNow; if (!L_ || !L_.f.isConnected || e.source !== L_.f.contentWindow || !d || d.expertLab !== 1) return;
  const h = Number(d.h), n = Math.round(Number(d.total)) || 0, k = Math.min(n, Math.round(Number(d.done)) || 0);
  if (h > 200 && matchMedia('(min-width: 900px)').matches) L_.f.parentNode.style.height = Math.min(4000, Math.max(460, Math.ceil(h) + 2)) + 'px';
  if (!(n > 0 && n < 200)) return;
  L_.n.innerHTML = k >= n ? `<b class="lab-ok">${icon('checkc', 'ico-sm')} ${t('lab.allDone', { n })}</b>` : t('lab.tasks', { k, n });
  const was = (state.api.progress(L_.b.id).units[L_.u.n] || {}).lab || [0, 0];
  if (k > was[0] || (k && n !== was[1])) state.api.setProgress(L_.b.id, L_.u.n, { lab: [k, n] });
});
function audioTab(box, b, u) {
  if (!u.audio && u.audioPage) {
    box.innerHTML = `<div class="lab"><div class="toolbar"><div><h3 style="font-size:20px">${esc(u.audioPage.title)}</h3><p class="muted small">${t('audio.pageDesc')}</p></div>
      <a class="btn btn-cyan btn-sm" href="${esc(labUrl(u.audioPage.url))}" target="_blank" rel="noopener">${icon('max', 'ico-sm')} ${t('lab.full')}</a></div>
      <div class="frame"><iframe src="${esc(labUrl(u.audioPage.url))}" title="${esc(u.audioPage.title)}" loading="lazy" allow="autoplay; fullscreen" referrerpolicy="no-referrer"></iframe></div></div>`;
    labNow = { f: $('iframe', box), b, u }; trackOnce('view', 'audio', b.id + '/' + u.n); return;
  }
  box.innerHTML = `<div style="padding:24px 0;max-width:720px"><div class="card audio-card">${icon('audio', 'ico-lg')}<h3>${t('audio.title')}</h3><p class="muted">${t('audio.desc')}</p><audio controls preload="none" src="${esc(u.audio)}"></audio></div></div>`;
  $('audio', box).addEventListener('play', () => trackOnce('view', 'audio', b.id + '/' + u.n), { once: true });
}
function testTab(box, b, u) {
  box.innerHTML = `<div style="padding:24px 0 8px">
    <div class="toolbar"><div><h3 style="font-size:20px">${t('test.title')}</h3><p class="muted small">${t(/\/i\d*\/t\//.test(u.test) ? 'test.self' : 'test.desc')}</p></div>
      <a class="btn btn-cyan btn-sm" href="${esc(u.test)}" target="_blank" rel="noopener">${icon('max', 'ico-sm')} ${t('lab.full')}</a></div>
    <div class="frame frame-test"><iframe src="${esc(u.test)}" title="${esc(t('test.title'))}" loading="lazy" referrerpolicy="no-referrer"></iframe></div></div>`;
  trackOnce('view', 'test', b.id + '/' + u.n);
}

// ================= video pleyer
async function mountPlayer(el, v, b, next = null) {
  if (isSoon(v)) {
    el.innerHTML = `<div class="player"><div class="player-lock"><img src="${esc(v.poster)}" alt=""><div>${icon('clock', 'ico-lg')}<h3>${t('video.soonT')}</h3><p>${t('video.soonS')}</p>${b && v.unit ? `<a class="btn btn-primary" href="#/k/${esc(b.id)}/${v.unit}">${icon('book', 'ico-sm')} ${t('video.readTopic')}</a>` : ''}</div></div></div><h2 style="font-size:22px;margin-top:16px">${esc(v.title)}</h2>`; return;
  }
  let src = state.api.videoSrc(v, b && b.id);
  if (src && typeof src.then === 'function') { el.innerHTML = '<div class="player skeleton"></div>'; src = await src; if (!el.isConnected) return; } const vtt = state.api.videoVtt ? state.api.videoVtt(v, b && b.id) : null;
  if (!src) {
    const loggedIn = !!state.user;
    if (b && state.api.access(b.id).video) { el.innerHTML = `<div class="player"><div class="player-lock"><img src="${esc(v.poster)}" alt=""><div>${icon('shield', 'ico-lg')}<h3>${t('book.owned')}</h3><p>${t('video.serverOnly')}</p></div></div></div><h2 style="font-size:22px;margin-top:16px">${esc(v.title)}</h2>`; return; }
    el.innerHTML = `<div class="player"><div class="player-lock"><img src="${esc(v.poster)}" alt=""><div>${icon('lock', 'ico-lg')}<h3>${t('video.lockedT')}</h3><p>${t('video.lockedS', { n: lessonVideos(v.book).length })}</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary" data-buyv>${t('offer.full')}: ${fmtPrice((offerOf(v.book, 'full') || {}).price || 0)} ${cur()}</button>${loggedIn ? '' : `<button class="btn btn-ghost" style="color:#fff" data-loginv>${t('login')}</button>`}</div></div></div></div>
      <h2 style="font-size:22px;margin-top:16px">${esc(v.title)}</h2>`;
    const bb = $('[data-buyv]', el); if (bb) bb.onclick = () => checkoutFlow(book(v.book), 'full');
    const lb = $('[data-loginv]', el); if (lb) lb.onclick = () => authFlow().then(() => route(true));
    return;
  }
  const wm = '';
  el.innerHTML = `<div class="player"><video controls playsinline preload="metadata" controlslist="nodownload" poster="${esc(v.poster)}" src="${esc(src)}">${vtt ? `<track kind="subtitles" srclang="uz" label="Oʻzbekça" src="${esc(vtt)}">` : ''}</video>${wm ? `<div class="wm">${esc(wm)}</div>` : ''}</div>
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px;align-items:start">
      <div><h2 style="font-size:22px">${esc(v.title)}</h2><div class="small muted" style="margin-top:4px">${v.lesson ? (b && soloVids(v.book) ? unitLabel(b, v.unit) : `${t('video.lesson', { n: v.lesson })}, ${t('video.part', { n: v.part })}`) + ', ' : ''}${t('video.minutes', { n: Math.round(v.duration / 60) })}</div></div>
      ${socialRow('video', v.id, v.title, '#/video/' + v.id)}
    </div>
    ${vtt ? '<section class="card iq-strip" data-iq hidden></section>' : ''}
    <div class="speed"><span class="small muted">${t('video.speed')}:</span><div class="seg">${[0.75, 1, 1.25, 1.5, 2].map(s => `<button data-sp="${s}" aria-pressed="${s === 1}">${s}×</button>`).join('')}</div><span class="small muted vkeys">${t('video.keys')}</span></div>
    ${vtt ? `<details class="card vtext" data-vtext><summary>${icon('text', 'ico-sm')}<b>${t('video.text')}</b><span class="small muted">${t('video.textS')}</span></summary><div class="vtext-in"></div></details>` : ''}
    ${state.api.publicStats ? `<div class="counts" data-counts="video|${esc(v.id)}"></div>` : ''}`;
  wireSocial(el); refreshCounts(el);
  const video = $('video', el);
  const at = Number(parseHash().query.get('t')), pos = at > 0 ? { sec: at } : state.api.videoPos(v.id);
  // birinçi körişda oldinga surib bölmaydi (tanişuv videosi va admin bundan mustasno)
  const plr = $('.player', el), store = { get: () => state.api.videoPos(v.id) || {}, set: (x) => state.api.patchVideo(v.id, x) }, adm = isAdm(), guard = watchLock({ video, player: plr, store, free: !v.lesson || adm });
  if (v.lesson && adm) { const n = $('.speed', el); n && n.insertAdjacentHTML('afterend', `<p class="small muted" style="margin-top:8px">${t('video.adminFree')}</p>`); }
  video.addEventListener('loadedmetadata', () => { if (pos && pos.sec > 5 && pos.sec < video.duration - (guard.locked() ? 1 : 10)) { const to = guard.start(pos.sec); if (at > 0 && to < at - 1) guard.tell(t('video.lockSeek')); if (to > 5) video.currentTime = to; } }, { once: true });
  let lastSave = 0, counted = false;
  video.addEventListener('timeupdate', () => {
    if (!counted && video.currentTime > 5) { counted = true; trackOnce('view', 'video', v.id); }
    if (Date.now() - lastSave > 4000) { lastSave = Date.now(); guard.save(); state.api.setVideoPos(v.id, video.currentTime, video.duration); }
  });
  video.addEventListener('ended', () => { state.api.setVideoPos(v.id, video.duration, video.duration); if (v.lesson) state.api.track('complete', 'video', v.id); if (next) disposers.push(upNext($('.player', el), next)); });
  const savedRate = Number(ls.get('v.rate', 1)); if ([0.75, 1.25, 1.5, 2].includes(savedRate)) { video.playbackRate = savedRate; $$('[data-sp]', el).forEach(y => y.setAttribute('aria-pressed', Number(y.dataset.sp) === savedRate)); }
  if (vtt) { const u = b && v.unit ? unitOf(b, v.unit) : null; disposers.push(lessonText($('[data-vtext]', el), video, vtt), interactive({ el, player: plr, video, url: vtt, id: v.id, lab: u && u.lab ? u.lab : null, guard, store })); }
  disposers.push(videoKeys(video, $('.player', el)));
  $$('[data-sp]', el).forEach(x => x.onclick = () => { video.playbackRate = Number(x.dataset.sp); ls.set('v.rate', video.playbackRate); $$('[data-sp]', el).forEach(y => y.setAttribute('aria-pressed', y === x)); });
  disposers.push(protectVideo($('.player', el)));
  const wmEl = $('.wm', el); if (wmEl) { const iv = setInterval(() => { wmEl.style.top = (4 + Math.random() * 80) + '%'; wmEl.style.right = (3 + Math.random() * 60) + '%'; }, 20000); disposers.push(() => clearInterval(iv)); }
  disposers.push(() => { try { guard.off(); if (video.currentTime) state.api.setVideoPos(v.id, video.currentTime, video.duration); video.pause(); } catch { } });
}
// klaviatura: boşliq, strelkalar, F, C, M — kiritiş maydonida bölmasa
function videoKeys(video, player) {
  const on = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/.test(e.target.tagName) || e.target.isContentEditable || document.querySelector('.scrim') || player.classList.contains('iq-open')) return;
    const k = e.key.toLowerCase(); const seek = (d) => { video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + d)); };
    if (e.target === video && (k === ' ' || k.startsWith('arrow'))) return; // brauzerning öz boşqaruvi işlaydi
    if (k === ' ' || k === 'k') video.paused ? video.play().catch(() => { }) : video.pause(); else if (k === 'arrowleft') seek(-5); else if (k === 'arrowright') seek(5); else if (k === 'j') seek(-10); else if (k === 'l') seek(10);
    else if (k === 'm') video.muted = !video.muted; else if (k === 'f') { const b = $('.fs-btn', player); b && b.click(); } else if (k === 'c') { const tr = video.textTracks[0]; if (tr) tr.mode = tr.mode === 'showing' ? 'disabled' : 'showing'; } else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', on); return () => document.removeEventListener('keydown', on);
}
// dars matni: subtitr gaplari röyxati — bosilsa video öşa joyga ötadi, video yurganda joriy gap ajratiladi
function lessonText(box, video, url) {
  if (!box) return () => { };
  const inner = $('.vtext-in', box); let cues = null, cur = -1, dead = false;
  const sec = (s) => s.trim().replace(',', '.').split(':').reduce((a, x) => a * 60 + Number(x), 0);
  const parse = (txt) => { const out = []; for (const bl of txt.replace(/\r/g, '').split(/\n\n+/)) { const ls_ = bl.split('\n'); const i = ls_.findIndex(x => x.includes('-->')); if (i < 0) continue; const [a, b] = ls_[i].split('-->'); const tx = ls_.slice(i + 1).join(' ').replace(/<[^>]+>/g, '').trim(); if (tx) out.push({ a: sec(a), b: sec(b.trim().split(/\s/)[0]), t: tx }); } return out; };
  // qisqa bölaklar tugallangan gapga birlaştiriladi
  const join = (cs) => { const out = []; for (const c of cs) { const p = out[out.length - 1]; if (p && !/[.!?…:»]$/.test(p.t) && c.a - p.b < 1.2) { p.t += ' ' + c.t; p.b = c.b; } else out.push({ ...c }); } return out; };
  const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
  const paint = () => { if (!cues || !box.open) return; let i = -1; const n = video.currentTime + .15; for (let q = 0; q < cues.length && cues[q].a <= n; q++) i = q; if (i === cur) return; cur = i; $$('[aria-current]', inner).forEach(x => x.removeAttribute('aria-current')); const el = i >= 0 && $(`[data-c="${i}"]`, inner); if (el) { el.setAttribute('aria-current', 'true'); const f = $('[data-follow]', inner), L_ = $('.vlines', inner); if (f && f.checked && !video.paused) L_.scrollTo({ top: el.offsetTop - L_.offsetTop - L_.clientHeight / 2 + el.clientHeight / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } };
  const load = async () => {
    if (cues || dead) return; cues = [];
    try { const r = await fetch(url, { credentials: 'same-origin' }); if (!r.ok) throw 0; cues = join(parse(await r.text())); } catch { cues = null; box.remove(); return; }
    inner.innerHTML = `<div class="vtext-bar"><input class="input" type="search" placeholder="${t('video.find')}" aria-label="${t('video.find')}"><label class="check"><input type="checkbox" data-follow checked><span>${t('video.follow')}</span></label></div><div class="vlines">${cues.map((c, i) => `<button type="button" data-c="${i}"><span>${fmt(c.a)}</span>${esc(c.t)}</button>`).join('')}<p class="muted small vnone" hidden>${t('video.noFind')}</p></div>`;
    const norm = (x) => x.toLowerCase().replace(/[ʼ’'`ʻ‘]/g, '').replace(/sh/g, 'ş').replace(/ch/g, 'ç').replace(/ö|oʻ/g, 'o').replace(/ğ/g, 'g');
    $('input[type=search]', inner).oninput = (e) => { const q = norm(e.target.value.trim()); let n = 0; $$('[data-c]', inner).forEach(b => { const ok = !q || norm(cues[b.dataset.c].t).includes(q); b.hidden = !ok; if (ok) n++; }); $('.vnone', inner).hidden = n > 0; };
    inner.onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; video.currentTime = cues[b.dataset.c].a; video.play().catch(() => { }); };
    paint();
  };
  box.addEventListener('toggle', () => { if (box.open) { load(); cur = -2; paint(); } });
  video.addEventListener('timeupdate', paint); return () => { dead = true; };
}
// qism tugagaç: keyingi qismga ötiş taklifi (10 soniya)
function upNext(player, v) {
  let s = 10; const el = document.createElement('div'); el.className = 'upnext';
  el.innerHTML = `<div><span class="small">${t('video.next')}</span><h3>${esc(v.title)}</h3><p data-s>${t('video.nextIn', { s })}</p><div class="un-row"><button class="btn btn-primary btn-sm" data-go>${icon('play', 'ico-sm')} ${t('video.play')}</button><button class="btn btn-ghost btn-sm" data-no>${t('video.stay')}</button></div></div><img src="${esc(v.poster)}" alt="">`;
  player.append(el); const stop = () => { clearInterval(iv); el.remove(); }; const go_ = () => { stop(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); autoplayNext = v.id; location.hash = '#/video/' + v.id; };
  const iv = setInterval(() => { if (!el.isConnected) return stop(); if (document.hidden) return; s--; if (s <= 0) return go_(); $('[data-s]', el).textContent = t('video.nextIn', { s }); }, 1000);
  $('[data-go]', el).onclick = go_; $('[data-no]', el).onclick = stop; const vd = $('video', player); vd && vd.addEventListener('play', stop, { once: true }); return stop;
}
let autoplayNext = null;
function videosPage(view) {
  setTitle(t('nav.videos'));
  const vids = state.catalog.videos, about = vids.filter(v => !v.lesson);
  const all = [...new Set(vids.filter(v => v.lesson > 0).map(v => v.book))].map(book).filter(Boolean), q = parseHash().query.get('k');
  const bks = all.length ? [all.find(b => b.id === q) || all[0]] : []; // har safar bitta kitob: videolar aralaşib ketmaydi
  const mins = (xs) => Math.round(xs.reduce((n, v) => n + (v.duration || 0), 0) / 60);
  const block = (head, cards) => `<section class="vles"><div class="vles-h">${head}</div><div class="vles-g">${cards}</div></section>`;
  view.innerHTML = `<div class="wrap page-enter section">
    <div class="section-h"><div><h2 style="font-size:clamp(28px,4vw,40px)">${t('home.videosT')}</h2><p>${t('home.videosSub')}</p></div></div>
    ${all.length > 1 ? `<nav class="vbooks" aria-label="${t('nav.library')}">${all.map(b => `<a href="#/video?k=${b.id}" ${b === bks[0] ? 'aria-current="page"' : ''}><span class="vb-c">${coverHtml(b)}</span><span><b>${esc(L(b.title))}</b><small>${t('video.totalS', { p: lessonVideos(b.id).length, m: mins(lessonVideos(b.id)) })}</small></span></a>`).join('')}</nav>` : ''}
    ${bks.map((b0) => { const mine = vids.filter(v => v.book === b0.id && v.lesson > 0), ready = lessonVideos(b0.id), solo = soloVids(b0.id), lessons = solo ? [] : [...new Set(mine.map(v => v.lesson))].sort((a, b) => a - b);
      return `<div class="vtop"><a class="vbook" href="#/k/${b0.id}" style="--bk:${esc(b0.accent || '#F59E1B')}">${coverHtml(b0)}<div><span class="bk-kind">${esc(L(b0.kindLabel))}</span><b>${esc(L(b0.title))}</b><span class="muted small">${esc((b0.authors || []).join(', '))}</span><span class="vbook-sum">${solo ? t('video.totalS', { p: ready.length, m: mins(ready) }) : t('video.total', { n: new Set(ready.map(v => v.lesson)).size, p: ready.length, m: mins(ready) })}</span></div></a>
      ${about.filter(v => (v.book || all[0].id) === b0.id).map(v => videoCard(v)).join('')}</div>
    ${solo ? `<section class="vsolo">${mine.map(v => videoCard(v)).join('')}</section>` : ''}
    ${lessons.map(n => { const u = unitOf(b0, n); const xs = mine.filter(v => v.lesson === n); const free = xs.every(v => v.free);
      return block(`<span class="vles-n">${n}</span><h3>${u ? esc(L(u.title)) : t('video.lesson', { n })}</h3><span class="muted small">${t('video.parts3', { p: xs.length, m: mins(xs) })}${free ? ` <span class="badge badge-free">${t('unit.free')}</span>` : ''}</span>${u ? `<a class="small vles-read" href="#/k/${b0.id}/${n}">${icon('book', 'ico-sm')} ${t('video.readTopic')}</a>` : ''}`, xs.map(v => videoCard(v, { showLesson: false })).join('')); }).join('')}`; }).join('')}
  </div>`;
}
function watchPage(view, id) {
  const v = videoById(id); if (!v) return notFound(view);
  const b = book(v.book); setTitle(v.title);
  const solo = v.lesson > 0 && !!b && soloVids(v.book); const list = v.lesson ? allVids().filter(x => x.book === v.book && x.lesson > 0 && (solo || x.lesson === v.lesson)) : state.catalog.videos.filter(x => !x.lesson);
  const u = b && v.unit ? unitOf(b, v.unit) : null;
  view.innerHTML = `<div class="wrap page-enter">
    <nav class="crumbs"><a href="#/video">${t('nav.videos')}</a>${icon('right')}<span>${solo ? unitLabel(b, v.unit) : v.lesson ? t('video.lesson', { n: v.lesson }) : t('video.about')}</span></nav>
    <div class="vlayout" style="padding-top:6px"><div data-player></div>
      <div class="plist"><h3 style="font-size:16px;margin-bottom:6px">${solo ? esc(L(b.title)) : v.lesson ? t('video.parts') : t('video.about')}</h3>
        ${list.map(x => `<a class="pitem" href="#/video/${x.id}" aria-current="${x.id === v.id}"><div class="vthumb"><img src="${esc(x.poster)}" alt="" loading="lazy"><span class="dur">${fmtDur(x.duration)}</span></div><div><b>${esc(x.title)}</b><span>${solo ? unitLabel(b, x.unit) : x.lesson ? t('video.part', { n: x.part }) : ''}${x.free ? (x.lesson ? ', ' : '') + t('unit.free') : ''}</span></div></a>`).join('')}
        ${u ? `<a class="card" style="display:flex;gap:12px;align-items:center;padding:14px;margin-top:10px;color:var(--text);text-decoration:none" href="#/k/${b.id}/${u.n}">${icon('book', 'ico-lg')}<div><b style="display:block;font-size:14px">${esc(L(u.title))}</b><span class="small muted">${unitLabel(b, u.n)}, ${t('unit.read')}</span></div></a>` : ''}
        <div data-after></div>
      </div></div></div>`;
  const seq = allVids().filter(x => x.book === v.book && x.lesson > 0).sort((p, q) => p.lesson - q.lesson || p.part - q.part), at = seq.findIndex(x => x.id === v.id);
  const nx = at >= 0 ? seq.slice(at + 1).find(x => !isSoon(x)) : null; const nextOk = nx && (nx.free || (b && state.api.access(b.id).video)) ? nx : null;
  if (b && b.id === COURSE_BOOK && v.unit > 0 && hasCourse()) courseMod().then(m => { const x = $('[data-after]', view); if (x) m.afterVideo(x, v.unit); });
  mountPlayer($('[data-player]', view), v, b, nextOk).then(() => { if (autoplayNext === v.id) { autoplayNext = null; const vd = $('[data-player] video', view); vd && vd.play().catch(() => { }); } });
}

// ================= narxlar
function pricing(view) {
  setTitle(t('price.title'));
  const books = state.catalog.books.filter(x => offerOf(x.id, 'ebook'));
  const q = parseHash().query.get('k');
  if (!books.length) return notFound(view);
  let b = books.find(x => x.id === q) || books[0];
  const li = (txt, ok = true) => `<li class="${ok ? '' : 'no'}">${icon(ok ? 'check' : 'minus')}<span>${txt}</span></li>`;
  const facts = (x) => {
    const units = nUnits(x), uw = t('book.units' + sfx(x));
    const labs = x.units.filter(u => u.lab && u.n > 0).length, audio = x.units.some(u => u.audio || u.audioPage);
    const vids = lessonVideos(x.id).filter(v => !v.isOff).length, figs = (x.stats && x.stats.figures) || 0, tests = (x.stats && x.stats.tests) || 0, freeV = lessonVideos(x.id).filter(v => v.free).length;
    return { units, uw, labs, audio, vids, figs, tests, freeV };
  };
  const minP = minPrice;
  const paint = () => {
    const F = facts(b), eb = offerOf(b.id, 'ebook'), full = offersOf(b).includes('full') && offerOf(b.id, 'full');
    const acc = state.api.access(b.id), firstFree = b.units.find(u => u.free) || b.units[0];
    const ownE = acc.text, ownF = acc.video && acc.offer === 'full';
    const txt = li(t('price.g.allText', { n: F.units, u: F.uw })), fig = F.figs ? li(t('price.g.figs', { n: F.figs })) : '';
    const labs = F.labs ? li(t('price.g.labs', { n: F.labs })) : '', aud = F.audio ? li(t('price.f.audio')) : '', tst = F.tests ? li(t('price.g.tests', { n: F.tests })) : '';
    const vid = F.vids ? li(t('price.g.videos', { n: F.vids })) : '';
    const buy = (o, own, primary) => own ? `<span class="badge badge-free plan-own">${icon('checkc')} ${t('book.owned')}</span>` : `<button class="btn ${primary ? 'btn-primary' : 'btn-ghost'} btn-block" data-plan="${o}">${t('book.buy')}</button>`;
    $('[data-plans]', view).className = 'plans plans-' + (full ? 4 : 3);
    $('[data-plans]', view).innerHTML = `
      <div class="card plan"><h3>${t('price.free')}</h3><span class="muted small">${t('price.freeS')}</span><div class="p">0 <small>${cur()}</small></div>
        <ul>${li(t('book.freeUnits', { n: freeCount(b) }))}${labs}${aud}${F.vids && F.freeV ? li(t('price.g.freeVids', { n: F.freeV })) : ''}${li(t('price.g.allText', { n: F.units, u: F.uw }), false)}</ul>
        <a class="btn btn-ghost btn-block" href="#/k/${esc(b.id)}/${firstFree.n}">${t('hero.start')}</a></div>
      <div class="card plan ${full ? '' : 'hot'}">${full ? '' : `<span class="badge ribbon">${icon('star')} ${t('price.best')}</span>`}<h3>${t('offer.ebook')}</h3><span class="muted small">${t('price.forever')}</span><div class="p">${fmtPrice(eb.price)} <small>${cur()}</small></div>
        <ul>${txt}${fig}${labs}${tst}${aud}${li(t('price.f.progress'))}${li(t('price.f.devices'))}${F.vids ? li(t('price.g.videos', { n: F.vids }), false) : ''}</ul>${buy('ebook', ownE, !full)}</div>
      ${full ? `<div class="card plan hot"><span class="badge ribbon">${icon('star')} ${t('price.best')}</span><h3>${t('offer.full')}</h3><span class="muted small">${t('price.forever')}</span><div class="p">${fmtPrice(ownE && !ownF ? full.price - eb.price : full.price)} <small>${cur()}</small></div>
        ${ownE && !ownF ? `<p class="small" style="color:var(--free);margin-top:-6px">${t('price.upgrade')}</p>` : ''}
        <ul>${txt}${vid}${fig}${labs}${tst}${aud}${li(t('price.f.progress'))}${li(t('price.f.devices'))}</ul>${buy('full', ownF, true)}</div>` : ''}
      <div class="card plan"><h3>${t('price.inst')}</h3><span class="muted small">${t('price.instS')}</span><div class="p plan-deal">${t('price.deal')}</div>
        <ul>${li(t('price.g.allBooks', { n: books.length }))}${li(t('price.f.group'))}${li(t('price.f.stats'))}${li(t('price.f.online'))}</ul>
        <a class="btn btn-ghost btn-block" href="${esc(CFG.contact && CFG.contact.telegram ? CFG.contact.telegram : '#/narxlar')}" target="_blank" rel="noopener">${icon('send', 'ico-sm')} ${t('price.contact')}</a></div>`;
    $$('[data-pick]', view).forEach(x => x.setAttribute('aria-pressed', x.dataset.pick === b.id));
    $('[data-cur]', view).innerHTML = `<a href="#/k/${esc(b.id)}">${esc(L(b.title))}</a><span>${esc(L(b.kindLabel))}, ${F.units} ${F.uw}</span>`;
    const us = $('[data-us]', view); if (us) { const v = Math.round((full ? full.price : eb.price) / 1000); us.querySelector('.l').textContent = full ? t('offer.full') : t('offer.ebook'); us.querySelector('.v').textContent = fmtNum(v); us.querySelector('.bar').style.width = Math.max(2, v / 2000 * 100) + '%'; }
    $$('[data-plan]', view).forEach(x => x.onclick = () => checkoutFlow(b, x.dataset.plan));
  };
  const rows = [['cmp1', 1924], ['cmp2', 601], ['cmp3', 500], ['cmp4', 0, true], ['cmp5', 156]];
  view.innerHTML = `<div class="wrap page-enter section">
    <div class="section-h"><div><h2 style="font-size:clamp(28px,4vw,40px)">${t('price.title')}</h2><p>${t('price.sub2')}</p></div></div>
    <div class="pick-books" role="group" aria-label="${t('price.pick')}">${books.map(x => `<button class="pb" data-pick="${esc(x.id)}" aria-pressed="${x.id === b.id}" style="--bk:${esc(x.accent || '#5CC8FF')}">${coverHtml(x)}<span class="pb-t">${esc(L(x.title))}</span><span class="pb-p">${state.api.access(x.id).text ? `${icon('checkc', 'ico-sm')} ${t('book.owned')}` : isFinite(minP(x)) ? t('price.from', { p: fmtPrice(minP(x)) }) : t('book.noPrice')}</span></button>`).join('')}</div>
    <div class="pick-cur" data-cur></div>
    <div data-plans></div>
    <section class="section" style="padding-bottom:0"><div class="card card-pad"><h2 style="font-size:24px">${t('price.cmpT')}</h2><p class="muted small" style="margin:6px 0 20px">${t('price.cmpS')}</p>
      <div class="cmp">${rows.map(([k, v, us]) => `<div class="cmp-row ${us ? 'us' : ''}" ${us ? 'data-us' : ''}><span class="l">${t('price.' + k)}</span><span><span class="bar" style="display:block;width:${Math.max(2, v / 2000 * 100)}%"></span></span><span class="v">${fmtNum(v)}</span></div>`).join('')}</div>
      <p class="small muted" style="margin-top:16px">ThriftBooks, Packt, Udemy, prom.uz</p></div></section>
    <section class="section faq" style="max-width:820px"><h2 style="font-size:24px;margin-bottom:10px">${t('price.faqT')}</h2>${[1, 2, 3, 4].map(i => `<details><summary>${t('price.q' + i)}${icon('down', 'ico-sm')}</summary><p>${t('price.a' + i)}</p></details>`).join('')}</section>
  </div>`;
  $$('[data-pick]', view).forEach(x => x.onclick = () => { b = book(x.dataset.pick); history.replaceState(null, '', '#/narxlar?k=' + b.id); paint(); });
  paint();
}

// ================= kiriş
const GOOGLE_G = `<svg class="g-mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z"/></svg>`;
export function authFlow() {
  return new Promise((resolve) => {
    if (state.user) return resolve(state.user);
    let done = false;
    const m = modal('<div data-step></div>', { label: t('auth.title'), onClose: () => { if (!done) resolve(null); } });
    const step = $('[data-step]', m.el);
    const consent = () => ls.get('consent', false);
    const finish = async (user) => {
      if (!user) return;
      if (!user.name) return askName(user);
      done = true; m.close(); toast(t('auth.welcome', { n: esc(user.name) })); resolve(user);
    };
    const askName = (user) => {
      step.innerHTML = `<h2>${t('auth.nameT')}</h2><p class="lead">${t('auth.nameS')}</p><div class="stack"><input class="input" data-name autocomplete="name" maxlength="80" placeholder="${t('acc.name')}"><button class="btn btn-primary" data-ok>${t('save')}</button></div>`;
      const inp = $('[data-name]', step); inp.focus();
      const ok = async () => { const n = inp.value.trim().replace(/\s+/g, ' '); if (n.length < 2) return inp.focus(); const u2 = await state.api.updateProfile({ name: n }); finish(u2 || { ...user, name: n }); };
      $('[data-ok]', step).onclick = ok; inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
    };
    const needConsent = () => { if (consent()) return false; const c = $('[data-consent]', step); toast(t('auth.needConsent'), 'err'); c && c.closest('label').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return true; };
    const choose = () => {
      step.innerHTML = `<h2>${t('auth.title')}</h2><p class="lead">${t('auth.lead')}</p>
        <div class="stack">
          <button class="prov" data-p="google">${GOOGLE_G}<span>${t('auth.google')}</span>${icon('right', 'ico-sm')}</button>
          <button class="prov" data-p="phone">${icon('phone')}<span>${t('auth.phone')}<br><small>Telegram, SMS</small></span>${icon('right', 'ico-sm')}</button>
          <button class="prov" data-p="email">${icon('mail')}<span>${t('auth.email')}</span>${icon('right', 'ico-sm')}</button>
          ${matchMedia('(min-width: 861px)').matches ? `<button class="prov" data-p="qr">${icon('qr')}<span>${t('auth.qr')}<br><small>${t('auth.qrS')}</small></span>${icon('right', 'ico-sm')}</button>` : ''}
          <label class="check"><input type="checkbox" data-consent ${consent() ? 'checked' : ''}><span>${t('auth.consent')}</span></label>
          <div class="note">${icon('shield')}<span>${t('auth.secure')}</span></div>
        </div>`;
      $('[data-consent]', step).onchange = (e) => ls.set('consent', e.target.checked);
      if (state.api.methods) { $$('[data-p]', step).forEach(b => { if (!state.api.methods.includes(b.dataset.p)) b.remove(); }); if (!$('[data-p]', step)) $('.note', step).insertAdjacentHTML('beforebegin', `<div class="note warn">${icon('info')}<span>${t('auth.none')}</span></div>`); }
      $$('[data-p]', step).forEach(b => b.onclick = () => { if (needConsent()) return; ({ google, phone, email, qr: qrLogin })[b.dataset.p](); });
    };
    const backBtn = `<button class="btn btn-sm btn-ghost" data-back style="margin-bottom:14px">${icon('left', 'ico-sm')} ${t('auth.back')}</button>`;
    const wireBack = () => { const b = $('[data-back]', step); if (b) b.onclick = choose; };
    const google = async () => {
      if (state.api.mode !== 'demo') { try { finish(await state.api.signInGoogle()); } catch (e) { if (!e || e.message !== 'cancel') toast(t('err.generic'), 'err'); } return; }
      step.innerHTML = `${backBtn}<h2>${t('auth.google')}</h2><div class="note warn" style="margin:10px 0 14px">${icon('info')}<span>${t('demoBand')}</span></div>
        <div class="stack"><input class="input" data-n autocomplete="name" placeholder="${t('acc.name')}"><input class="input" data-e type="email" autocomplete="email" placeholder="name@gmail.com"><button class="btn btn-primary" data-ok>${GOOGLE_G} ${t('login')}</button></div>`;
      wireBack();
      $('[data-ok]', step).onclick = async () => { const e = $('[data-e]', step).value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return toast(t('auth.badEmail'), 'err'); finish(await state.api.signInGoogle({ name: $('[data-n]', step).value.trim(), email: e })); };
    };
    const phone = () => {
      let channel = 'telegram';
      step.innerHTML = `${backBtn}<h2>${t('auth.phone')}</h2><p class="lead">${t('auth.via')}</p>
        <div class="stack"><div class="seg" style="width:fit-content"><button data-ch="telegram" aria-pressed="true">${icon('send', 'ico-sm')} ${t('auth.viaTg')}</button><button data-ch="sms" aria-pressed="false">${icon('phone', 'ico-sm')} ${t('auth.viaSms')}</button></div>
          <div class="field"><label for="ph">${t('auth.phoneLbl')}</label><div class="input-group"><span class="pre">+998</span><input id="ph" data-ph inputmode="tel" autocomplete="tel-national" placeholder="90 123 45 67" maxlength="12"></div></div>
          <button class="btn btn-primary" data-send>${t('auth.sendCode')}</button></div>`;
      wireBack();
      $$('[data-ch]', step).forEach(b => b.onclick = () => { channel = b.dataset.ch; $$('[data-ch]', step).forEach(x => x.setAttribute('aria-pressed', x === b)); });
      const ph = $('[data-ph]', step);
      ph.oninput = () => { const d = ph.value.replace(/\D/g, '').slice(0, 9); ph.value = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' '); };
      const send = async () => {
        const d = ph.value.replace(/\D/g, ''); if (d.length !== 9) return toast(t('auth.badPhone'), 'err');
        const full = '+998' + d; const btn = $('[data-send]', step); btn.disabled = true;
        try { const r = await state.api.sendCode(full, channel); btn.disabled = false; if (r.error === 'locked') return toast(t('auth.locked', { m: r.minutes }), 'err'); if (r.error === 'wait') return toast(t('auth.resendIn', { s: r.seconds }), 'err'); code(full, channel, r); }
        catch (e) { btn.disabled = false; toast(t('err.generic'), 'err'); }
      };
      $('[data-send]', step).onclick = send; ph.onkeydown = (e) => { if (e.key === 'Enter') send(); };
    };
    const code = (full, channel, r) => {
      step.innerHTML = `${backBtn}<h2>${t('auth.enterCode')}</h2><p class="lead">${t(channel === 'sms' ? 'auth.codeSentSms' : 'auth.codeSentTg')}<br><b>${esc(full.replace(/(\+998)(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5'))}</b></p>
        ${r.demoCode ? `<div class="note warn" style="margin-bottom:14px">${icon('info')}<span>${t('auth.demoCode', { c: `<b>${r.demoCode}</b>` })}</span></div>` : ''}
        <div class="stack"><div class="otp">${Array.from({ length: 6 }, (_, i) => `<input class="input" inputmode="numeric" autocomplete="${i === 0 ? 'one-time-code' : 'off'}" maxlength="${i === 0 ? 6 : 1}" aria-label="${i + 1}">`).join('')}</div>
          <button class="btn btn-primary" data-ok>${t('auth.verify')}</button><button class="btn btn-ghost btn-sm" data-resend disabled></button></div>`;
      wireBack();
      const boxes = $$('.otp input', step); boxes[0].focus();
      const val = () => boxes.map(x => x.value).join('');
      boxes.forEach((b, i) => {
        b.oninput = () => { const d = b.value.replace(/\D/g, ''); if (d.length > 1) { d.split('').slice(0, 6).forEach((c, k) => { if (boxes[k]) boxes[k].value = c; }); boxes[Math.min(5, d.length - 1)].focus(); } else { b.value = d; if (d && boxes[i + 1]) boxes[i + 1].focus(); } if (val().length === 6) verify(); };
        b.onkeydown = (e) => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); };
      });
      let busy = false;
      const verify = async () => {
        if (busy || val().length !== 6) return; busy = true;
        const res = await state.api.verifyCode(full, val()); busy = false;
        if (res.user) return finish(res.user);
        boxes.forEach(x => x.value = ''); boxes[0].focus();
        if (res.error === 'wrong') toast(t('auth.wrong', { n: res.left }), 'err'); else if (res.error === 'locked') { toast(t('auth.locked', { m: res.minutes }), 'err'); choose(); } else { toast(t('err.generic'), 'err'); }
      };
      $('[data-ok]', step).onclick = verify;
      const rs = $('[data-resend]', step); let left = 30;
      const tick = () => { if (!rs.isConnected) return; if (left <= 0) { rs.disabled = false; rs.textContent = t('auth.resend'); return; } rs.textContent = t('auth.resendIn', { s: left-- }); setTimeout(tick, 1000); }; tick();
      rs.onclick = async () => { const r2 = await state.api.sendCode(full, channel); if (r2.error) return toast(r2.error === 'locked' ? t('auth.locked', { m: r2.minutes }) : t('auth.resendIn', { s: r2.seconds }), 'err'); code(full, channel, r2); };
    };
    const email = () => {
      step.innerHTML = `${backBtn}<h2>${t('auth.email')}</h2><div class="stack" style="margin-top:12px"><div class="field"><label for="em">${t('auth.emailLbl')}</label><input class="input" id="em" data-em type="email" autocomplete="email" placeholder="name@example.com"></div><button class="btn btn-primary" data-send>${t('auth.sendLink')}</button></div>`;
      wireBack();
      const send = async () => {
        const e = $('[data-em]', step).value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return toast(t('auth.badEmail'), 'err');
        const r = await state.api.sendEmailLink(e);
        step.innerHTML = `${backBtn}<div class="empty" style="padding:10px 0">${icon('mail')}<h3>${t('auth.email')}</h3><p>${t('auth.linkSent', { e: esc(e) })}</p></div>${r.demo ? `<div class="note warn" style="margin:10px 0">${icon('info')}<span>${t('demoBand')}</span></div><button class="btn btn-primary btn-block" data-demo>${t('login')}</button>` : ''}`;
        wireBack();
        const d = $('[data-demo]', step); if (d) d.onclick = async () => finish(await state.api.completeEmail(e));
      };
      $('[data-send]', step).onclick = send;
    };
    const qrLogin = async () => {
      const r = await state.api.qrLoginStart();
      step.innerHTML = `${backBtn}<h2>${t('auth.qr')}</h2><p class="lead">${t('auth.qrHint')}</p><div class="qr-box">${qr(absUrl('#/qr/' + r.token), 210)}</div>${r.demo ? `<div class="note warn" style="margin-top:14px">${icon('info')}<span>${t('auth.qrDemo')}</span></div>` : ''}`;
      wireBack();
      if (!r.demo && state.api.qrLoginWait) state.api.qrLoginWait(r.token).then(finish).catch(() => { });
    };
    choose();
  });
}
async function qrApprove(view, token) {
  view.innerHTML = `<div class="wrap section" style="max-width:520px"><div class="card card-pad" style="text-align:center">${icon('qr', 'ico-lg')}<h2 style="margin:10px 0">${t('auth.qr')}</h2><p class="muted">${t('auth.qrHint')}</p><div style="margin-top:18px" data-act></div></div></div>`;
  const act = $('[data-act]', view);
  if (state.api.mode === 'demo') { act.innerHTML = `<div class="note warn">${icon('info')}<span>${t('auth.qrDemo')}</span></div>`; return; }
  if (!state.user) { act.innerHTML = `<button class="btn btn-primary">${t('login')}</button>`; $('button', act).onclick = () => authFlow().then(() => route(true)); return; }
  act.innerHTML = `<button class="btn btn-primary">${t('auth.verify')}</button>`;
  $('button', act).onclick = async () => { try { await state.api.qrApprove(token); toast(t('acc.saved')); go('/'); } catch { toast(t('err.generic'), 'err'); } };
}

// ================= tölov
export async function checkoutFlow(b, offerId) {
  const user = state.user || await authFlow(); if (!user) return;
  const acc = state.api.access(b.id);
  const offers = offersOf(b).map(o => ({ id: o, ...offerOf(b.id, o) })).filter(o => o.price && !(acc.text && o.id === 'ebook'));
  if (!offers.length) return toast(t('book.owned'));
  const ebook = offerOf(b.id, 'ebook');
  const priceOf = (o) => (acc.text && o.id === 'full' && ebook ? o.price - ebook.price : o.price);
  const P = CFG.payments || {}; const card = P.card && P.card.number ? P.card : null;
  const methods = [...(card ? ['card'] : []), ...((P.payme && P.payme.merchantId) || !card ? ['payme'] : []), ...((P.click && P.click.serviceId) || !card ? ['click'] : [])];
  let sel = offers.find(o => o.id === offerId) || offers[offers.length - 1], promo = null, method = methods[0];
  const m = modal('<div data-co></div>', { label: t('buy.title') });
  const box = $('[data-co]', m.el);
  const total = () => Math.round(priceOf(sel) * (1 - (promo ? promo.pct / 100 : 0)) / 100) * 100;
  const paint = () => {
    box.innerHTML = `<h2>${t('buy.title')}</h2><p class="lead">${esc(L(b.title))}</p>
      <div class="stack">
        ${offers.map(o => `<label class="offer"><input type="radio" name="co-offer" value="${o.id}" ${o.id === sel.id ? 'checked' : ''}><div><b>${t('offer.' + o.id)}</b><span>${offerSub(b, o.id)}</span></div><span class="price" style="font-size:16px">${fmtPrice(priceOf(o))}</span></label>`).join('')}
        <div class="lbl">${t('buy.method')}</div>
        <div class="stack" style="grid-template-columns:repeat(${Math.min(methods.length, 2)},minmax(0,1fr))">${methods.map(k => `<label class="offer" style="grid-template-columns:auto 1fr;margin:0"><input type="radio" name="co-m" value="${k}" ${k === method ? 'checked' : ''}><div><b>${methodName(k)}</b><span>${t(k === 'card' ? 'buy.cardS' : 'buy.uzcard')}</span></div></label>`).join('')}</div>
        <div class="input-group"><input data-promo placeholder="${t('buy.promo')}" value="${promo ? esc(promo.code) : ''}" autocapitalize="characters"><button class="btn btn-sm btn-ghost" style="margin:5px;border:0" data-ap>${t('buy.apply')}</button></div>
        ${promo ? `<div class="small" style="color:var(--free)">${t('buy.discount')}: −${promo.pct}%</div>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:14px"><span class="muted">${t('buy.total')}</span><span class="price" style="font-size:26px">${fmtPrice(total())} <small>${cur()}</small></span></div>
        ${state.api.mode === 'demo' ? `<div class="note warn">${icon('info')}<span>${t(method === 'card' ? 'buy.testCard' : 'buy.test')}</span></div>` : ''}
        <button class="btn btn-primary btn-lg" data-pay>${icon('card', 'ico-sm')} ${method === 'card' ? t('buy.next') : t('buy.pay', { p: fmtPrice(total()) })}</button>
        <p class="small muted" style="text-align:center">${t('buy.terms')}</p>
      </div>`;
    $$('input[name=co-offer]', box).forEach(x => x.onchange = () => { sel = offers.find(o => o.id === x.value); paint(); });
    $$('input[name=co-m]', box).forEach(x => x.onchange = () => { method = x.value; paint(); });
    $('[data-ap]', box).onclick = async () => { const c = $('[data-promo]', box).value.trim(); if (!c) { promo = null; return paint(); } const p = await state.api.promo(c, b.id, sel.id); if (!p) { toast(t('buy.badPromo'), 'err'); promo = null; } else promo = p; paint(); };
    $('[data-pay]', box).onclick = async (e) => {
      if (method === 'card') return state.api.contract ? askAgree() : paintCard();
      const btn = e.currentTarget; btn.disabled = true; btn.textContent = t('buy.paying');
      try {
        const r = await state.api.checkout({ bookId: b.id, offer: sel.id, method, promo: promo && promo.code, amount: total() });
        if (r.redirect) { toast(t('buy.redirect'), 'info'); location.href = r.redirect; return; }
        if (r.ok) { m.close(); toast(t('buy.success')); emit('access'); route(true); }
      } catch (err) { btn.disabled = false; toast(t('err.generic'), 'err'); paint(); }
    };
  };
  // kartaga ötkazma: karta raqami, QR (skaner qilinsa raqam matn bölib çiqadi), «Ötkazdim» → admin tasdiqlaydi
  // avval şartnoma: belgilar qöyilmasdan tölov oynasi oçilmaydi, serverda ham rad etiladi
  let agree = null;
  const askAgree = async (note = '') => {
    const { agreeStep } = await contrMod(); agree = await agreeStep(box, { book: b.id, offer: sel.id, promo: promo && promo.code, name: user.name || '', total: total(), note });
    if (agree) paintCard(); else paint();
  };
  const paintCard = () => {
    const digits = card.number.replace(/\D/g, '');
    box.innerHTML = `<button class="btn btn-ghost btn-sm" data-back>${icon('left', 'ico-sm')} ${t('auth.back')}</button>
      <h2 style="margin-top:12px">${t('buy.cardT')}</h2><p class="lead">${t('buy.cardLead', { p: fmtPrice(total()), c: cur() })}</p>
      <div class="stack">
        <div class="paycard allow-copy"><div class="pc-num">${esc(card.number)}</div><div class="pc-row"><span>${esc(card.holder || '')}</span><b>${fmtPrice(total())} ${cur()}</b></div></div>
        <div class="btn2"><button class="btn btn-cyan" data-cp="${digits}">${icon('copy', 'ico-sm')} ${t('buy.copyNum')}</button><button class="btn btn-ghost" data-cp="${total()}">${icon('copy', 'ico-sm')} ${t('buy.copySum')}</button></div>
        <div class="qr-box" style="margin:0 auto">${qr(digits, 168)}</div>
        <p class="small muted" style="text-align:center">${t('buy.qrHint')}</p>
        <ol class="small muted" style="margin:0;padding-left:18px;line-height:1.6"><li>${t('buy.s1')}</li><li>${t('buy.s2')}</li><li>${t('buy.s3')}</li></ol>
        ${total() > 0 ? `<div class="payinfo"><p><b>${t('buy.who')}</b><span class="small muted">${t('buy.whoS')}</span></p>
          <div class="field"><label for="pi-n">${t('buy.name')}</label><input class="input" id="pi-n" data-pname autocomplete="name" maxlength="80" value="${esc(agree ? agree.name : /\S+\s+\S+/.test((state.user && state.user.name) || '') ? state.user.name : '')}" placeholder="${t('buy.nameP')}"></div>
          <div class="pi-2"><div class="field"><label for="pi-c">${t('buy.payer')}</label><input class="input" id="pi-c" data-payer inputmode="numeric" maxlength="4" placeholder="0000"></div>
            <div class="field"><label for="pi-t">${t('buy.when')}</label><input class="input" id="pi-t" data-pat type="datetime-local"></div></div>
          <p class="small" data-perr role="alert" hidden></p></div>` : ''}
        <button class="btn btn-primary btn-lg" data-sent>${icon('checkc', 'ico-sm')} ${t('buy.sent')}</button>
      </div>`;
    $('[data-back]', box).onclick = () => (state.api.contract ? askAgree() : paint());
    const pat = $('[data-pat]', box), loc = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 16); let patEdited = false;
    if (pat) { const tick = () => { if (!patEdited && document.activeElement !== pat) { pat.value = pat.max = loc(Date.now()); } }; tick(); const iv = setInterval(() => (pat.isConnected ? tick() : clearInterval(iv)), 15000); pat.oninput = () => { patEdited = true; }; }
    $$('.payinfo input', box).forEach(x => x.addEventListener('input', () => { x.removeAttribute('aria-invalid'); $('[data-perr]', box).hidden = true; }));
    $$('[data-cp]', box).forEach(x => x.onclick = async () => { try { await navigator.clipboard.writeText(x.dataset.cp); toast(t('buy.copied')); } catch { toast(x.dataset.cp, 'info'); } });
    $('[data-sent]', box).onclick = async (e) => {
      const btn = e.currentTarget, info = {};
      if (pat) {
        const nm = $('[data-pname]', box), cd = $('[data-payer]', box), bad = (x, k) => { const er = $('[data-perr]', box); er.textContent = t(k); er.hidden = false; x.setAttribute('aria-invalid', 'true'); x.focus(); };
        info.payname = nm.value.replace(/\s+/g, ' ').trim(); info.payer = cd.value.replace(/\D/g, ''); info.payat = patEdited ? new Date(pat.value).getTime() : Date.now();
        if (!/\p{L}{2,}\S*\s+\S*\p{L}/u.test(info.payname)) return bad(nm, 'buy.eName'); if (!/^\d{4}$/.test(info.payer)) return bad(cd, 'buy.eCard');
        if (!info.payat || info.payat > Date.now() + 6e5 || info.payat < Date.now() - 30 * 864e5) return bad(pat, 'buy.eWhen');
      }
      btn.disabled = true;
      try {
        await state.api.checkout({ bookId: b.id, offer: sel.id, method: 'card', promo: promo && promo.code, amount: total(), ...info, agree });
        m.close(); toast(t('buy.wait'), 'info'); location.hash = '#/kabinet/xaridlar'; route(true);
      } catch (err) { if (err && err.message === 'contract') return askAgree((await contrMod()).C('changed')); btn.disabled = false; toast(t(err && err.message === 'dup' ? 'buy.dup' : 'err.generic'), 'err'); }
    };
  };
  paint();
}
export const methodName = (k) => (k === 'card' ? t('buy.card') : k === 'click' ? 'Click' : 'Payme');

// ================= qidiruv
function searchModal() {
  const m = modal(`<h2>${t('search')}</h2><div class="stack" style="margin-top:12px"><input class="input" data-q type="search" placeholder="${t('search')}…" autocomplete="off"><div data-res class="list"></div></div>`, { wide: true, label: t('search') });
  const q = $('[data-q]', m.el), res = $('[data-res]', m.el);
  const norm = (s) => String(s || '').toLowerCase().replace(/[ʻʼ'`’]/g, '').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/sh/g, 's').replace(/ch/g, 'c');
  const items = [];
  state.catalog.books.forEach(b => { items.push({ h: '#/k/' + b.id, title: L(b.title), sub: L(b.kindLabel), hay: norm(Object.values(b.title).join(' ')) });
    b.units.forEach(u => items.push({ h: `#/k/${b.id}/${u.n}`, title: `${u.n}. ${L(u.title)}`, sub: L(b.title), hay: norm(Object.values(u.title).join(' ') + ' ' + (u.keywords || []).join(' ') + ' ' + (u.sections || []).join(' ')) })); });
  state.catalog.videos.forEach(v => items.push({ h: '#/video/' + v.id, title: v.title, sub: !v.lesson ? t('video.about') : soloVids(v.book) ? unitLabel(book(v.book), v.unit) : t('video.lesson', { n: v.lesson }) + ', ' + t('video.part', { n: v.part }), hay: norm(v.title) }));
  const run = () => { const s = norm(q.value.trim()); if (s.length < 2) { res.innerHTML = ''; return; } const words = s.split(/\s+/); const hits = items.filter(x => words.every(w => x.hay.includes(w))).slice(0, 12);
    res.innerHTML = hits.length ? hits.map(x => `<a class="row" href="${x.h}" data-close style="color:var(--text);text-decoration:none">${icon(x.h.includes('/video/') ? 'playc' : 'text')}<div class="t"><b>${esc(x.title)}</b><span>${esc(x.sub)}</span></div>${icon('right', 'ico-sm')}</a>`).join('') : `<div class="empty">${icon('search')}<p>—</p></div>`; };
  q.oninput = run;
}

// ================= kabinet
async function account(view, sub) {
  const u = state.user || await authFlow();
  if (!u) { go('/'); return; }
  setTitle(t('nav.account'));
  const nav = [['', 'chart', 'acc.overview'], ['kitoblar', 'library', 'acc.books'], ...(hasCourse() ? [['sertifikatlar', 'award', 'acc.certs']] : []), ['yoqqanlar', 'heart', 'acc.liked'], ['xaridlar', 'receipt', 'acc.purchases'], ...(state.api.contract ? [['shartnomalar', 'text', 'acc.contracts']] : []), ['xavfsizlik', 'shield', 'acc.security'], ['profil', 'user', 'acc.profile']];
  view.innerHTML = `<div class="wrap page-enter"><div class="acc-grid">
    <nav class="acc-nav"><div class="acc-user"><span class="avatar">${esc(initials(u.name || u.email || u.phone))}</span><div><b>${esc(u.name || '—')}</b><span>${esc(u.email || u.phone || '')}</span></div></div>
      ${nav.map(([k, ic, lab]) => `<a href="#/kabinet${k ? '/' + k : ''}" aria-current="${k === sub ? 'page' : 'false'}">${icon(ic)} ${t(lab)}</a>`).join('')}
      ${state.api.isAdmin() ? `<a href="#/admin">${icon('settings')} ${t('acc.admin')}</a>` : ''}
      <a href="#/" data-logout>${icon('logout')} ${t('logout')}</a></nav>
    <div data-acc></div></div></div>`;
  $('[data-logout]', view).onclick = async (e) => { e.preventDefault(); await state.api.signOut(); go('/'); };
  const box = $('[data-acc]', view);
  if (sub === '') return accOverview(box, u);
  if (sub === 'kitoblar') return accBooks(box);
  if (sub === 'yoqqanlar') return accLiked(box);
  if (sub === 'sertifikatlar' && hasCourse()) return (await courseMod()).accCerts(box);
  if (sub === 'xaridlar') return accOrders(box);
  if (sub === 'shartnomalar' && state.api.contract) return (await contrMod()).accContracts(box);
  if (sub === 'xavfsizlik') return accSecurity(box, u);
  if (sub === 'profil') return accProfile(box, u);
  notFound(box);
}
function accOverview(box, u) {
  const all = state.api.allProgress ? state.api.allProgress() : {};
  const read = Object.values(all).reduce((s, p) => s + Object.values(p.units || {}).filter(x => x.done || x.read >= 60).length, 0);
  const totalUnits = state.catalog.books.reduce((s, b) => s + b.units.length, 0);
  const done = Object.values(all).reduce((s, p) => s + Object.values(p.units || {}).filter(x => x.done).length, 0);
  const cont = continueItems();
  box.innerHTML = `<h1 style="font-size:30px;margin-bottom:20px">${t('acc.hello', { n: esc((u.name || '').split(' ')[0] || '') })}</h1>
    <div class="kpis">
      <div class="card kpi">${icon('book')}<b>${read}</b><span>${t('acc.k.read')}</span></div>
      <div class="card kpi">${icon('screen')}<b>${state.api.watchedMinutes ? state.api.watchedMinutes() : 0}</b><span>${t('acc.k.watched')}</span></div>
      <div class="card kpi">${icon('award')}<b>${Math.round(done / (totalUnits || 1) * 100)}%</b><span>${t('acc.k.done')}</span></div>
      <div class="card kpi">${icon('heart')}<b>${state.api.likedList().length}</b><span>${t('acc.k.liked')}</span></div>
    </div>
    <h2 style="font-size:20px;margin:30px 0 14px">${t('home.continue')}</h2>
    ${cont.length ? `<div class="continue">${cont.join('')}</div>` : `<div class="card empty">${icon('book')}<h3>${t('acc.noBooks')}</h3><p>${t('acc.noBooksS')}</p><a class="btn btn-primary" style="margin-top:14px" href="#/kutubxona">${t('nav.library')}</a></div>`}`;
}
function accBooks(box) {
  const rows = state.catalog.books.map(b => { const acc = state.api.access(b.id); const p = progressPct(b);
    return `<a class="row" href="#/k/${b.id}" style="color:var(--text);text-decoration:none"><span class="ring" style="--p:${p}"><span>${p}%</span></span><div class="t"><b>${esc(L(b.title))}</b><span>${esc(L(b.kindLabel))}</span></div>${acc.text ? `<span class="badge badge-free">${t(acc.video ? 'offer.full' : 'offer.ebook')}</span>` : `<span class="badge badge-lock">${t('book.freeUnits', { n: freeCount(b) })}</span>`}</a>`; });
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${t('acc.books')}</h1><div class="card list">${rows.join('')}</div>`;
}
function accLiked(box) {
  const items = state.api.likedList().map(x => {
    if (x.kind === 'unit') { const [bid, n] = x.id.split('/'); const b = book(bid), u = unitOf(b, n); return u ? { h: `#/k/${bid}/${n}`, ic: 'text', title: L(u.title), sub: L(b.title) } : null; }
    if (x.kind === 'video') { const v = videoById(x.id); return v ? { h: '#/video/' + v.id, ic: 'playc', title: v.title, sub: v.lesson ? t('video.lesson', { n: v.lesson }) : t('video.about') } : null; }
    if (x.kind === 'book') { const b = book(x.id); return b ? { h: '#/k/' + b.id, ic: 'book', title: L(b.title), sub: L(b.kindLabel) } : null; }
    return null; }).filter(Boolean);
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${t('acc.liked')}</h1>${items.length ? `<div class="card list">${items.map(x => `<a class="row" href="${x.h}" style="color:var(--text);text-decoration:none">${icon(x.ic)}<div class="t"><b>${esc(x.title)}</b><span>${esc(x.sub)}</span></div>${icon('right', 'ico-sm')}</a>`).join('')}</div>` : `<div class="card empty">${icon('heart')}<h3>${t('acc.noLiked')}</h3></div>`}`;
}
function accOrders(box) {
  const os = state.api.orders();
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${t('acc.purchases')}</h1>${os.length ? `<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>${t('acc.receipt')}</th><th></th><th></th><th class="num">${t('buy.total')}</th><th></th></tr></thead><tbody>${os.map(o => { const b = book(o.bookId); return `<tr><td class="mono">${esc(o.id)}</td><td>${fmtDT(o.ts)}</td><td>${esc(b ? L(b.title) : o.bookId)}<div class="small muted">${t('offer.' + o.offer)}, ${methodName(o.method)}</div></td><td class="num">${fmtPrice(o.amount)} ${cur()}</td><td>${o.status === 'paid' ? `<span class="badge badge-free">${t('acc.paid')}</span>` : o.status === 'rejected' ? `<span class="badge badge-lock">${t('acc.rejected')}</span>` : `<span class="badge badge-acc">${t(o.method === 'card' ? 'acc.review' : 'acc.pending')}</span>`}${o.test ? ' <span class="badge badge-acc">test</span>' : ''}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="card empty">${icon('receipt')}<h3>${t('acc.noPurchases')}</h3></div>`}`;
}
async function accSecurity(box, u) {
  const ses = await state.api.sessions();
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${t('acc.security')}</h1>
    <div class="card"><div class="toolbar" style="padding:16px 18px 0"><h3 style="font-size:17px">${t('acc.sessions')}</h3><button class="btn btn-sm btn-danger" data-out>${icon('logout', 'ico-sm')} ${t('acc.signOutOthers')}</button></div>
      <div class="list">${ses.map(s => `<div class="row">${icon(/iPhone|Android|iPad/.test(s.device) ? 'phone' : 'devices')}<div class="t"><b>${esc(s.device)}</b><span>${fmtDate(s.createdAt)}, ${t('acc.lastSeen', { t: fmtAgo(s.lastSeen) })}</span></div>${s.current ? `<span class="badge badge-free">${t('acc.thisDevice')}</span>` : ''}</div>`).join('')}</div>
      <div style="padding:0 18px 18px"><div class="note">${icon('shield')}<span>${t('acc.secTips')}</span></div></div></div>
    <div class="card card-pad" style="margin-top:16px"><h3 style="font-size:17px;margin-bottom:12px">${t('acc.providers')}</h3><div class="facts" style="margin:0">${(u.providers || []).map(p => `<span class="chip">${icon(p === 'google' ? 'globe' : p === 'email' ? 'mail' : p === 'telegram' ? 'send' : 'phone', 'ico-sm')} ${p === 'google' ? 'Google' : p === 'email' ? esc(u.email) : esc(u.phone)}</span>`).join('')}</div></div>
    <div class="card card-pad" style="margin-top:16px"><h3 style="font-size:17px;margin-bottom:12px">${t('acc.data')}</h3><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost" data-exp>${icon('download', 'ico-sm')} ${t('acc.export')}</button><button class="btn btn-danger" data-del>${icon('trash', 'ico-sm')} ${t('acc.delete')}</button></div></div>`;
  $('[data-out]', box).onclick = async () => { await state.api.signOutOthers(); toast(t('acc.saved')); accSecurity(box, u); };
  $('[data-exp]', box).onclick = async () => { const d = await state.api.exportData(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'expert-maʼlumotlarim.json'; a.click(); };
  $('[data-del]', box).onclick = async () => { if (await confirmBox(t('acc.deleteQ'))) { await state.api.deleteAccount(); toast(t('acc.deleted')); go('/'); } };
}
function accProfile(box, u) {
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${t('acc.profile')}</h1><div class="card card-pad" style="max-width:560px"><div class="stack" style="display:grid;gap:14px">
    <div class="field"><label for="pn">${t('acc.name')}</label><input class="input" id="pn" value="${esc(u.name || '')}" maxlength="80" autocomplete="name"></div>
    ${u.email ? `<div class="field"><label>${t('auth.emailLbl')}</label><input class="input" value="${esc(u.email)}" disabled></div>` : ''}
    ${u.phone ? `<div class="field"><label>${t('auth.phoneLbl')}</label><input class="input" value="${esc(u.phone)}" disabled></div>` : ''}
    <div class="field"><span class="lbl">${t('language')}</span><div class="lang-sw" style="width:fit-content">${LANGS.map(l => `<button data-lang="${l}" aria-pressed="${l === state.lang}">${l.toUpperCase()}</button>`).join('')}</div></div>
    <button class="btn btn-primary" style="justify-self:start" data-sv>${t('save')}</button></div></div>`;
  $$('[data-lang]', box).forEach(b => b.onclick = () => setLang(b.dataset.lang));
  $('[data-sv]', box).onclick = async () => { const n = $('#pn', box).value.trim(); if (n.length < 2) return; await state.api.updateProfile({ name: n }); toast(t('acc.saved')); };
}

// ================= boşqaruv paneli (alohida modul)
async function adminPage(view, sub) {
  const u = state.user || await authFlow(); if (!u) { go('/'); return; }
  if (!state.api.isAdmin()) return notFound(view);
  const { renderAdmin } = await import('./admin.js');
  renderAdmin(view, sub, { courseCtx, book, unitOf, reloadCatalog, route, coverHtml, disposers, renderFoot: () => { const f = $('.foot-books'); if (f) f.innerHTML = `<h6>${t('foot.books')}</h6>` + footBooks(); } });
}

// ================= hujjatlar
async function legal(view, which) {
  setTitle(t(which === 'maxfiylik' ? 'legal.privacy' : 'legal.terms'));
  const { LEGAL } = await import('./legal.js');
  let doc = LEGAL[which][state.lang] || LEGAL[which].uz;
  if (which === 'shartlar' && state.api.contract) { try { doc = `<div class="ct-doc ct-big">${(await state.api.contract.terms(state.lang)).html}</div>`; } catch { /* eski matn */ } }
  view.innerHTML = `<div class="wrap page-enter"><article class="legal">${doc}</article></div>`; bookify($('.legal', view), state.lang);
}
function notFound(view, bid) {
  if (bid && (state.allBooks || []).some(b => b.id === bid && b.hidden)) { setTitle(t('closed.t')); view.innerHTML = `<div class="wrap section"><div class="empty">${icon('lock')}<h3>${t('closed.t')}</h3><p>${t('closed.s')}</p><a class="btn btn-primary" style="margin-top:16px" href="#/kutubxona">${t('nav.library')}</a></div></div>`; return; }
  setTitle(t('notFound')); view.innerHTML = `<div class="wrap section"><div class="empty">${icon('search')}<h3>${t('notFound')}</h3><p>${t('notFoundS')}</p><a class="btn btn-primary" style="margin-top:16px" href="#/">${t('toHome')}</a></div></div>`; }

// ================= işga tuşiriş
(async function boot() {
  const qs = new URLSearchParams(location.search);
  const ql = qs.get('lang');
  const navL = (navigator.language || 'uz').slice(0, 2);
  state.lang = LANGS.includes(ql) ? ql : (ls.get('lang') || (LANGS.includes(navL) ? navL : 'uz'));
  if (ql) ls.set('lang', state.lang);
  state.theme = ls.get('theme', 'dark');
  document.documentElement.dataset.theme = state.theme;
  try {
    if (CFG.backend === 'firebase' && CFG.firebase && CFG.firebase.apiKey) { const { createFirebaseApi } = await import('./api-firebase.js'); state.api = createFirebaseApi(CFG); }
    else {
      // sayt öz serverida turgan bölsa (api/boot javob beradi) — haqiqiy rejim; aks holda sinov rejimi
      const { detectServer, createServerApi } = await import('./api-server.js');
      const boot = CFG.backend === 'demo-only' ? null : await detectServer();
      state.api = boot ? createServerApi(boot) : createDemoApi();
    }
    await state.api.init(); initProtect();
    await reloadCatalog();
  } catch (e) {
    console.error(e); root.innerHTML = `<div class="wrap section"><div class="empty">${icon('alert')}<h3>${t('err.network')}</h3><button class="btn btn-primary" onclick="location.reload()">↻</button></div></div>`; return;
  }
  let first = true;
  state.api.onAuth((u) => { const changed = (state.user && state.user.uid) !== (u && u.uid) || (u && state.user && u.name !== state.user.name); state.user = u; applyVisibility(); if (!first && changed) { renderShell(); paintWait(); route(true); } });
  renderShell(); paintWait(); first = false;
  addEventListener('hashchange', () => route());
  on('access', async () => { await reloadCatalog(); if (state.api.mode !== 'demo') route(true); });
  // admin tölovni tasdiqlagan bölsa, sahifaga qaytilganda kitob özi oçiladi
  if (state.api.refresh) { let last = 0; const chk = async () => { if (document.hidden || !state.user || Date.now() - last < 20000) return; last = Date.now(); const opened = await state.api.refresh(); paintWait(); if (opened) { toast(t('buy.opened')); emit('access'); } }; document.addEventListener('visibilitychange', chk); addEventListener('focus', chk); setInterval(chk, 60000); }
  route();
})();

// Interaktiv video: dars davomida savollar va laboratoriya topşiriqlari.
// Maʼlumot subtitr faylining özida turadi — `NOTE interaktiv` blokida bitta qator JSON:
//   [{ t: soniya, k: 'q', q: savol, o: [töğri, notöğri…], e: izoh, b: qaytiş soniyasi }, { t, k: 'lab', q: topşiriq }]
//   g — savol videoning özida ham aytilgan bölsa, javobdan keyin şu soniyadan davom etadi (öylaş uçun qoldirilgan pauza ötkaziladi)
// Şu tufayli u subtitr bilan birga, kiriş huquqi tekşirilib beriladi.
import { ls, t, esc, icon, $, $$, modal } from './core.js';

export function parseNotes(txt) {
  const m = /(?:^|\n)NOTE interaktiv[ \t]*\n([^\n]+)/.exec(String(txt).replace(/\r/g, ''));
  if (!m) return [];
  try { return JSON.parse(m[1]).filter(x => x && x.t > 0 && (x.k === 'lab' || (x.k === 'q' && Array.isArray(x.o) && x.o.length > 1))).sort((a, b) => a.t - b.t); } catch { return []; }
}
const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
// javoblar har safar bir xil, lekin töğrisi doim birinçi turmaydigan tartibda çiqadi
const order = (n, seed) => { const a = [...Array(n).keys()]; let s = seed >>> 0; for (let i = n - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = Math.floor(s / 4294967296 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };

// guard (watch.js): birinçi körişda savolga töğri javob bermaguniça video davom etmaydi; xato bölsa öşa joy qayta köriladi.
// store — javoblar foydalanuvçi hisobida saqlanadi: { q: { soniya: 1 | 0 } }
export function interactive({ el, player, video, url, id, lab, guard, store }) {
  const strip = $('[data-iq]', el); let items = [], open = null, last = 0, dead = false; const offs = [];
  const add = (o, ev, f, opt) => { o.addEventListener(ev, f, opt); offs.push(() => o.removeEventListener(ev, f, opt)); };
  const res = { ...(store.get().q || {}) }; const save = () => store.set({ q: { ...res } }); const strict = () => guard.locked(), tries = {};
  const enabled = () => strict() || ls.get('iq.on', true) !== false;
  // birinçi javobsiz savol: undan nariga ötib bölmaydi
  const barrier = () => items.find(y => y.k === 'q' && res[y.i] !== 1);
  guard.setGate(() => { const x = barrier(); return x ? x.t : Infinity; });
  const qs = () => items.filter(x => x.k === 'q');

  const paint = () => {
    if (!items.length) { strip.hidden = true; return; }
    const q = qs(), done = q.filter(x => res[x.i] != null).length, ok = q.filter(x => res[x.i] === 1).length;
    strip.hidden = false;
    strip.innerHTML = `<div class="iq-h"><b>${t('iq.title')}</b><span class="small muted">${done === q.length && q.length ? t('iq.score', { a: ok, b: q.length }) : t(strict() ? 'iq.must' : 'iq.hint')}</span>
      ${strict() ? '' : `<label class="check iq-sw"><input type="checkbox" ${enabled() ? 'checked' : ''}><span>${t('iq.on')}</span></label>`}</div>
      <div class="iq-chips">${items.map((x, n) => { const shut = strict() && x.t > guard.max() + .5 && res[x.i] == null; return `<button type="button" ${shut ? 'disabled' : ''} class="iq-chip ${x.k === 'lab' ? 'lab' : res[x.i] === 1 ? 'ok' : res[x.i] === 0 ? 'no' : ''}" data-n="${n}" aria-label="${esc(x.k === 'lab' ? t('iq.lab') : t('iq.n', { a: q.indexOf(x) + 1, b: q.length }))}, ${fmt(x.t)}">${icon(shut ? 'lock' : x.k === 'lab' ? 'lab' : res[x.i] === 1 ? 'checkc' : res[x.i] === 0 ? 'refresh' : 'test', 'ico-sm')}<span>${x.k === 'lab' ? t('iq.lab') : t('iq.n', { a: q.indexOf(x) + 1, b: q.length })}</span><small>${fmt(x.t)}</small></button>`; }).join('')}</div>`;
    const sw = $('.iq-sw input', strip); if (sw) sw.onchange = (e) => ls.set('iq.on', e.target.checked);
    $$('[data-n]', strip).forEach(b => b.onclick = () => { const x = items[b.dataset.n]; close(); video.pause(); video.currentTime = x.t; last = x.t; show(x); });
  };

  const close = () => { if (!open) return; const o = open; open = null; o.el.remove(); player.classList.remove('iq-open'); };
  const resume = (at) => { close(); if (at != null) { if (at > video.currentTime) guard.allow(at); video.currentTime = at; } last = video.currentTime; video.play().catch(() => { }); };
  const small = () => !document.fullscreenElement && player.clientWidth < 620;
  function show(x) {
    if (document.pictureInPictureElement) document.exitPictureInPicture().catch(() => { });
    if (video.webkitDisplayingFullscreen && video.webkitExitFullscreen) video.webkitExitFullscreen(); // iPhone: video öz oynasida oçilgan bölsa
    const q = qs(), box = document.createElement('div'), below = small();
    box.className = 'iq' + (below ? ' iq-below' : ''); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', x.k === 'lab' ? t('iq.lab') : t('iq.title'));
    if (x.k === 'lab') {
      box.innerHTML = `<div class="iq-card"><span class="iq-k">${icon('lab', 'ico-sm')} ${t('iq.labT')}</span><h3>${esc(x.q)}</h3><div class="iq-row"><button class="btn btn-primary" data-lab>${icon('lab', 'ico-sm')} ${t('iq.labOpen')}</button><button class="btn btn-ghost" data-go>${t('iq.go')}</button></div></div>`;
      $('[data-lab]', box).onclick = async () => {
        if (document.fullscreenElement) await document.exitFullscreen().catch(() => { });
        const m = modal(`<h2>${esc(lab.title)}</h2><p class="lead">${esc(x.q)}</p><div class="frame iq-lab"><iframe src="${esc(lab.url)}" title="${esc(lab.title)}" allow="fullscreen" referrerpolicy="no-referrer"></iframe></div>`, { wide: true, label: lab.title, onClose: () => { if (!dead) { res[x.i] = 1; save(); paint(); const g = open && $('[data-go]', open.el); if (g) { g.className = 'btn btn-primary'; const l = $('[data-lab]', open.el); l.className = 'btn btn-ghost'; g.focus(); } } } });
        m.scrim.firstElementChild.classList.add('modal-lab');
      };
    } else {
      const was = res[x.i] === 1, ord = order(x.o.length, hash(id + ':' + x.t + (tries[x.i] ? ':' + tries[x.i] : '')));
      box.innerHTML = `<div class="iq-card"><span class="iq-k">${t('iq.n', { a: q.indexOf(x) + 1, b: q.length })}</span><h3>${esc(x.q)}</h3>
        <div class="iq-opts">${ord.map((o, n) => `<button type="button" class="iq-o" data-o="${o}"><i>${n + 1}</i><span>${esc(x.o[o])}</span></button>`).join('')}</div>
        <div class="iq-res" aria-live="polite"></div>
        <div class="iq-row" data-skip>${strict() && !was ? `<p class="iq-note">${t('iq.need')}</p>` : `<button class="btn btn-ghost btn-sm" data-back>${icon('refresh', 'ico-sm')} ${t('iq.back')}</button>`}</div></div>`;
      $$('[data-o]', box).forEach(b => b.onclick = () => {
        if (box.dataset.done) return; box.dataset.done = 1; const good = b.dataset.o === '0'; if (good || !was) res[x.i] = good ? 1 : 0; if (!good) { tries[x.i] = (tries[x.i] || 0) + 1; if (!was) guard.back(x.b ?? Math.max(0, x.t - 40)); } box.dataset.good = good ? 1 : 0; save(); paint();
        $$('[data-o]', box).forEach(y => { y.disabled = true; if (good && y.dataset.o === '0') { y.classList.add('ok'); y.insertAdjacentHTML('beforeend', icon('checkc', 'ico-sm')); } else if (y === b) { y.classList.add('no'); y.insertAdjacentHTML('beforeend', icon('x', 'ico-sm')); } });
        $('.iq-res', box).innerHTML = `<b class="${good ? 'ok' : 'no'}">${t(good ? 'iq.ok' : 'iq.no')}</b> ${good ? esc(x.e || '') : t('iq.again')}`;
        const row = $('[data-skip]', box); row.innerHTML = good ? `<button class="btn btn-primary" data-go>${icon('play', 'ico-sm')} ${t('iq.go')}</button>` : `<button class="btn btn-primary" data-back>${icon('refresh', 'ico-sm')} ${t('iq.back')}</button>`;
        wire(); const f = $(good ? '[data-go]' : '[data-back]', row) || $('[data-go]', row); f.focus({ preventScroll: true }); row.scrollIntoView({ block: 'nearest' });
      });
    }
    const wire = () => { const g = $('[data-go]', box), k = $('[data-back]', box); if (g) g.onclick = () => resume(box.dataset.done && x.g > x.t ? x.g : null); if (k) k.onclick = () => resume(x.b ?? Math.max(0, x.t - 40)); }; wire();
    box.addEventListener('keydown', (e) => {
      const n = Number(e.key); if (n >= 1 && n <= 9) { const b = $$('[data-o]', box)[n - 1]; if (b && !b.disabled) { b.click(); e.preventDefault(); } }
      if (e.key === 'Escape' && !document.fullscreenElement && passable()) { e.stopPropagation(); resume(); }
    });
    box.tabIndex = -1; player.classList.add('iq-open'); open = { el: box, x };
    if (below) { player.after(box); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else player.append(box);
    box.focus({ preventScroll: true });
  }

  // oçiq savolni yopib ketsa böladimi: laboratoriya, töğri javob berilgan savol yoki çeklovsiz rejim
  const passable = () => !open || open.x.k !== 'q' || !strict() || res[open.x.i] === 1;

  // vaqtni 80 ms da tekşiramiz: savol gap tugaşi bilan, keyingi gap boşlanmasdan çiqadi
  const tick = () => {
    if (dead || open || video.paused || video.seeking) return; const now = video.currentTime, d = now - last;
    if (d > 0 && d < 1.5 && enabled()) { const x = items.find(y => y.t > last && y.t <= now && res[y.i] !== 1); if (x) { last = now; video.pause(); show(x); return; } }
    // orqa fonda yoki boşqa yöl bilan savoldan ötib ketgan bölsa, öşa savolga qaytariladi
    if (strict()) { const x = barrier(); if (x && now > x.t + .35) { video.pause(); video.currentTime = x.t; last = x.t; show(x); return; } }
    last = now;
  };
  const iv = setInterval(tick, 80); offs.push(() => clearInterval(iv));
  add(video, 'seeked', () => { last = video.currentTime; if (open && !passable() && !open.el.dataset.done && last < open.x.t - 1.5) close(); }); // öquvçi özi orqaga qaytdi: savol öz vaqtida yana çiqadi
  add(video, 'play', () => { if (!open) return; if (passable()) return close(); video.pause(); guard.tell(t('iq.need')); });
  let shown = 0; add(video, 'timeupdate', () => { const n = items.filter(x => x.t <= guard.max() + .5).length; if (n !== shown) { shown = n; paint(); } }); guard.onDone(paint);
  add(document, 'fullscreenchange', () => { if (open) { const x = open.x, done = open.el.dataset.done; if (!done) { close(); show(x); } else if (document.fullscreenElement) player.append(open.el); } });
  fetch(url, { credentials: 'same-origin' }).then(r => (r.ok ? r.text() : '')).then(x => {
    if (dead) return; items = parseNotes(x).filter(y => y.k !== 'lab' || lab); items.forEach(y => { y.i = String(Math.round(y.t)); }); paint();
  }).catch(() => { });
  return () => { dead = true; offs.forEach(f => f()); if (open) { open.el.remove(); open = null; } };
}

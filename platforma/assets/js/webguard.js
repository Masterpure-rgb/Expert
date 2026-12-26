// Kitobning interaktiv ilovasi (/web/) uçun himoya: matn belgilanmaydi, nusxa olinmaydi, orqa fonda yengil belgi turadi.
(() => {
  const d = document, st = d.createElement('style'), day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); let bg = ''; try { bg = localStorage.getItem('xp.wm2') || ''; } catch { }
  // platformada ötgan foydalanuvçining belgisi (protect.js yozadi); sahifa töğridan-töğri oçilgan bölsa — sayt nomi
  if (!/^url\("data:image\/svg\+xml,[^"]+"\), url\("data:image\/svg\+xml,[^"]+"\)$/.test(bg)) { const m = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="210" height="104"><g transform="translate(8 74) rotate(-14)" font-family="Arial, sans-serif" font-weight="700" fill="rgba(122,136,156,.18)"><text font-size="23">expert.3davr.uz</text><text y="18" font-size="12.5">${day}</text></g></svg>`)}")`; bg = `${m}, ${m}`; }
  st.textContent = `html:root body,html:root body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none}html:root body :is(input,textarea,[contenteditable="true"]){-webkit-user-select:text!important;user-select:text!important}body::after{content:"";position:fixed;inset:0;z-index:2147483000;pointer-events:none;background-image:${bg};background-repeat:no-repeat;background-position:7% 16%,93% 84%;mix-blend-mode:lighten}html.xp-lt body::after{mix-blend-mode:darken}@media print{body{display:none!important}}`; d.head.append(st);
  // belgi harflarni qoplamasin: yoruğ sahifada «darken», qoronğisida «lighten»
  const lum = () => { for (const e of [d.body, d.documentElement]) { const m = e && getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > .5)) return .3 * m[0] + .59 * m[1] + .11 * m[2]; } return 255; }, tone = () => d.documentElement.classList.toggle('xp-lt', lum() > 128);
  tone(); addEventListener('load', tone); { const mo = new MutationObserver(tone); for (const e of [d.body, d.documentElement]) mo.observe(e, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] }); } matchMedia('(prefers-color-scheme: dark)').addEventListener('change', tone);
  const free = (n) => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest('input,textarea,[contenteditable="true"]')); };
  // kengaytma majburan belgilasa ham (Test Solver, Allow Copy), belgi şu zahoti olinadi
  const drop = () => { const q = d.getSelection(); const f = d.activeElement; if (q && q.type === 'Range' && !(f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && q.anchorNode === q.focusNode && q.anchorNode.contains(f)) && !(free(q.anchorNode) && free(q.focusNode))) q.removeAllRanges(); };
  d.addEventListener('selectionchange', drop, true); setInterval(() => { if (!d.hidden) drop(); }, 150);
  for (const ev of ['copy', 'cut']) d.addEventListener(ev, (e) => { if (!free(e.target)) e.preventDefault(); }, true);
  d.addEventListener('selectstart', (e) => { if (!free(e.target)) e.preventDefault(); }, true);
  d.addEventListener('contextmenu', (e) => { if (!free(e.target) && !e.target.closest('a[href]')) e.preventDefault(); }, true);
  d.addEventListener('keydown', (e) => { const k = (e.key || '').toLowerCase(); if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (['p', 's', 'u'].includes(k) || (k === 'a' && !free(e.target)))) e.preventDefault(); }, true);
})();

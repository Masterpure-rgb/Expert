// Kitobning interaktiv ilovasi (/web/) uçun himoya: matn belgilanmaydi, nusxa olinmaydi, orqa fonda yengil belgi turadi.
(() => {
  const d = document, st = d.createElement('style'), day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); let bg = ''; try { bg = localStorage.getItem('xp.wm') || ''; } catch { }
  // platformada ötgan foydalanuvçining belgisi (protect.js yozadi); sahifa töğridan-töğri oçilgan bölsa — sayt nomi
  if (!/^url\("data:image\/svg\+xml,[^"]+"\)$/.test(bg)) { const m = (x, y) => `<g transform="translate(${x} ${y}) rotate(-22)"><text font-size="24">expert.3davr.uz</text><text y="20" font-size="14">${day}</text></g>`; bg = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="450" height="250"><g font-family="Arial, sans-serif" font-weight="700" fill="rgba(122,136,156,.18)">${m(14, 98)}${m(239, 223)}</g></svg>`)}")`; }
  st.textContent = `html:root body,html:root body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none}html:root body :is(input,textarea,[contenteditable="true"]){-webkit-user-select:text!important;user-select:text!important}body::after{content:"";position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:${bg} 0 0/450px 250px}@media print{body{display:none!important}}`; d.head.append(st);
  const free = (n) => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest('input,textarea,[contenteditable="true"]')); };
  // kengaytma majburan belgilasa ham (Test Solver, Allow Copy), belgi şu zahoti olinadi
  const drop = () => { const q = d.getSelection(); const f = d.activeElement; if (q && q.type === 'Range' && !(f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && q.anchorNode === q.focusNode && q.anchorNode.contains(f)) && !(free(q.anchorNode) && free(q.focusNode))) q.removeAllRanges(); };
  d.addEventListener('selectionchange', drop, true); setInterval(() => { if (!d.hidden) drop(); }, 150);
  for (const ev of ['copy', 'cut']) d.addEventListener(ev, (e) => { if (!free(e.target)) e.preventDefault(); }, true);
  d.addEventListener('selectstart', (e) => { if (!free(e.target)) e.preventDefault(); }, true);
  d.addEventListener('contextmenu', (e) => { if (!free(e.target) && !e.target.closest('a[href]')) e.preventDefault(); }, true);
  d.addEventListener('keydown', (e) => { const k = (e.key || '').toLowerCase(); if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (['p', 's', 'u'].includes(k) || (k === 'a' && !free(e.target)))) e.preventDefault(); }, true);
})();

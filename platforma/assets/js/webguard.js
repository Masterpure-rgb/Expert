// Kitobning interaktiv ilovasi (/web/) uçun himoya: matn belgilanmaydi, nusxa olinmaydi, orqa fonda yengil belgi turadi.
(() => {
  const d = document, st = d.createElement('style'), day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); let bg = ''; try { bg = localStorage.getItem('xp.wm') || ''; } catch { }
  // platformada ötgan foydalanuvçining belgisi (protect.js yozadi); sahifa töğridan-töğri oçilgan bölsa — sayt nomi
  if (!/^url\("data:image\/svg\+xml,[^"]+"\)$/.test(bg)) { const m = (x, y) => `<g transform="translate(${x} ${y}) rotate(-22)"><text font-size="17">expert.3davr.uz</text><text y="18" font-size="12.5">${day}</text></g>`; bg = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="450" height="250"><g font-family="Arial, sans-serif" font-weight="700" fill="rgba(122,136,156,.16)">${m(14, 98)}${m(239, 223)}</g></svg>`)}")`; }
  st.textContent = `body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,[contenteditable="true"]{-webkit-user-select:text;user-select:text}body::after{content:"";position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:${bg} 0 0/450px 250px}@media print{body{display:none!important}}`; d.head.append(st);
  const free = (n) => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest('input,textarea,[contenteditable="true"]')); };
  for (const ev of ['copy', 'cut']) d.addEventListener(ev, (e) => { if (!free(e.target)) e.preventDefault(); }, true);
  d.addEventListener('selectstart', (e) => { if (!free(e.target)) e.preventDefault(); }, true);
  d.addEventListener('contextmenu', (e) => { if (!free(e.target) && !e.target.closest('a[href]')) e.preventDefault(); }, true);
  d.addEventListener('keydown', (e) => { const k = (e.key || '').toLowerCase(); if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (['p', 's', 'u'].includes(k) || (k === 'a' && !free(e.target)))) e.preventDefault(); }, true);
})();

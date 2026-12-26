// Matnni kitobdagidek ikki çetidan tekislaş. Brauzerlarda özbekça bögin köçiriş luğati yöq, şuning uçun söz böginlarga
// şu yerda ajratiladi va orasiga körinmas «yumşoq defis» (U+00AD) qöyiladi: u faqat qator oxirida defis bölib körinadi.
// Busiz tekislangan qatorda sözlar orasi keng oçilib ketadi.
const SHY = '\u00AD', VOW = /[aeiouöüıаеёиоуыэюяўAEIOUÖÜАЕЁИОУЫЭЮЯ]/, GLUE = /[ʼʻ’‘'`ьъйЬЪ]/;
const PAIR = /^(?:[bpgkfv][rl]|[dt]r|sh|ch|бл|бр|вл|вр|гл|гр|др|кл|кр|пл|пр|тр|фл|фр)$/i;
export function hyphenate(w) {
  if (w.length < 5 || /\p{Lu}.*\p{Lu}|\p{Ll}\p{Lu}/u.test(w)) return w; // qisqartma va kod nomlari (GL_LIGHT, glVertex) bölinmaydi
  const v = []; for (let i = 0; i < w.length; i++) if (VOW.test(w[i])) v.push(i);
  const cut = [];
  for (let k = 0; k + 1 < v.length; k++) {
    const a = v[k], b = v[k + 1], n = b - a - 1; let at;
    if (n === 0) at = b; // ma-iş
    else if (GLUE.test(w[b - 1])) at = b; // sanʼ-at, подъ-езд
    else if (n >= 3 && w.slice(b - 3, b - 1).toLowerCase() === 'ng') at = b - 1; // ang-latadi
    else if (n >= 2 && PAIR.test(w.slice(b - 2, b)) && (n > 2 || /^(?:sh|ch)$/i.test(w.slice(b - 2, b)))) at = b - 2; // elek-tron
    else if (n === 2 && w.slice(a + 1, b).toLowerCase() === 'ng') continue; // «ng» bitta tovuş: singil, yangi
    else at = b - 1; // ki-tob, kadr-lar
    if (at >= 2 && w.length - at >= 2) cut.push(at);
  }
  let out = '', p = 0; for (const c of cut) { out += w.slice(p, c) + SHY; p = c; } return out + w.slice(p);
}
export const soften = (s) => s.replace(/(\s)—(?=[\p{L}«])/gu, '$1— ').replace(/[\p{L}][\p{L}ʼʻ’‘'`]*[\p{L}]/gu, hyphenate);
// tor ekranda uzun nom, funksiya yoki manzil qatorga siğmay, oldingi qatorni çözib yuboradi: ularga «şu yerda uzsa böladi» belgisi (wbr) qöyiladi
const LONG = /[^\s\u00AD\u200B-\u200D\u2060]{13,}/, BR = /([_/.,;:=()\[\]+&?-])(?=[^\s_/.,;:=()\[\]+&?-])|(\p{Ll})(?=\p{Lu})/gu;
function wbr(node) {
  const s = node.nodeValue; if (!LONG.test(s)) return; const f = document.createDocumentFragment(); let any = false;
  for (const tok of s.split(/(\s+)/)) { if (tok.length < 13 || !tok.trim()) { f.append(tok); continue; } let p = 0; BR.lastIndex = 0; let m; while ((m = BR.exec(tok))) { const at = m.index + m[0].length; if (at >= 3 && tok.length - at >= 3) { f.append(tok.slice(p, at), document.createElement('wbr')); p = at; any = true; } } f.append(tok.slice(p)); }
  if (any) node.replaceWith(f);
}
const SKIP = 'pre, kbd, samp, h1, h2, h3, h4, h5, table, figure, figcaption, svg, math, button, .m, .md, .eq, .katex, .tcap, .qrl';
// Uzun formula yoki kod tufayli bitta qatorda sözlar orasi haddan taşqari oçilsa, faqat öşa qator çözilmaydi:
// oxiriga körinmas uziliş (br.jb) qöyiladi, qator öz joyida uziladi, qolgan qatorlar tekisligiça turadi.
const MAXGAP = 1.9; // harf ölçamiga nisbatan
function fit(e) {
  const cs = getComputedStyle(e); if (cs.textAlign !== 'justify') return; const lim = parseFloat(cs.fontSize) * MAXGAP, r = document.createRange(), A = [];
  // xatboşi bölaklari: sözlar va yaxlit elementlar (formula, rasm)
  (function walk(p) {
    for (const n of p.childNodes) {
      if (n.nodeType === 3) { const re = /\s+|[^\s]+/g; let m; while ((m = re.exec(n.nodeValue))) A.push({ n, a: m.index, b: m.index + m[0].length, sp: /^\s/.test(m[0]) }); }
      else if (n.nodeType === 1) { if (n.matches('br')) A.push({ el: n, br: 1 }); else if (n.matches('.m, .katex, img, svg, button')) A.push({ el: n }); else if (!n.matches('p, li, ul, ol, dd, pre, table, figure, div, blockquote')) walk(n); }
    }
  })(e);
  const box = (x) => { if (x.el) return x.el.getClientRects(); r.setStart(x.n, x.a); r.setEnd(x.n, x.b); return r.getClientRects(); }, put = [];
  for (let k = 0; k < A.length; k++) {
    if (!A[k].sp) continue; const q = box(A[k])[0]; if (!q || q.width <= lim) continue; const mid = (q.top + q.bottom) / 2;
    for (let z = k + 1; z < A.length; z++) { const x = A[z]; if (x.br) break; if (x.sp) continue; const R = box(x); if (!R.length) continue; if (R[0].top > mid) { if (A[z - 1].sp) put.push(x); k = z - 1; break; } if (R[R.length - 1].top > mid) { k = z; break; } }
  }
  for (const x of put.reverse()) { const b = document.createElement('br'); b.className = 'jb'; if (x.el) x.el.before(b); else if (x.a > 0) x.n.splitText(x.a).before(b); else x.n.before(b); }
}
const CAP = /^\s*(?:Рис|Табл|Rasm\b|Jadval\b|\d[\d.]*-(?:rasm|jadval))/i;
// en: brauzerning öz luğati bor, u işlatiladi. Qaytadi: sahifadan çiqqanda kuzatuvni töxtatadigan funksiya
export function bookify(root, lang = 'uz') {
  if (!root || root.dataset.just) return () => { }; root.dataset.just = '1'; root.classList.add('just');
  if (lang === 'en') root.lang = 'en';
  else {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeType === 1 ? (n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT) });
    const T = []; let n; while ((n = w.nextNode())) T.push(n);
    for (const x of T) { const v = x.nodeValue; if (v.length < 6) continue; if (!v.includes(SHY) && !x.parentElement.closest('code')) { const r = soften(v); if (r !== v) x.nodeValue = r; } wbr(x); }
  }
  // faqat ekranga yaqinlaşgan xatboşilar ölçanadi; kenglik yoki harf ölçami özgarsa, qaytadan
  const E = [...(root.matches('p') ? [root] : []), ...root.querySelectorAll('p, li, dd')], io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); fit(x.target); } }), { rootMargin: '900px 0px' });
  E.forEach((e) => { if (e.matches('p') && e.textContent.length < 170 && CAP.test(e.textContent)) e.classList.add('cap'); }); // rasm va jadval nomi tekislanmaydi
  let key = ''; const again = () => { const cs = getComputedStyle(root), k = `${root.clientWidth}|${cs.fontSize}|${cs.fontFamily}`; if (k === key) return; key = k; root.querySelectorAll('br.jb').forEach((b) => { const p = b.parentNode; b.remove(); p.normalize(); }); E.forEach((e) => { io.unobserve(e); io.observe(e); }); };
  const ro = new ResizeObserver(again); ro.observe(root); again(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { key = ''; if (root.isConnected) again(); });
  return () => { ro.disconnect(); io.disconnect(); };
}

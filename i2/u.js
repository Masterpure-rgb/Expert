// «Veb tizimlari» simulyatsiyalari: umumiy yordamçilar (asosi ../i/sim.js)
import { el, $, $$, esc, btn, grid } from '../i/sim.js';
export * from '../i/sim.js';
document.head.append(el(`<style>
.code { margin: 0; background: #081427; border: 1px solid var(--ln); border-radius: 10px; padding: 12px 14px; font: 500 14.5px/1.6 var(--m); white-space: pre-wrap; overflow-wrap: anywhere; color: var(--t); }
.code .k { color: var(--cy); } .code .s { color: var(--gr); } .code .n { color: var(--acc2); } .code .c { color: var(--t3); } .code .x { color: var(--rd); }
.duo { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 12px; } .stack { display: grid; gap: 12px; align-content: start; }
.ln { display: block; width: 100%; text-align: left; font: 500 14.5px/1.5 var(--m); padding: 8px 12px; min-height: 38px; border-radius: 7px; background: #081427; white-space: pre-wrap; overflow-wrap: anywhere; } .ln.ok { border-color: var(--gr); background: rgba(76,208,125,.14); } .ln.no { border-color: var(--rd); background: rgba(255,117,104,.13); }
.stp { display: grid; gap: 6px; list-style: none; margin: 0; padding: 0; } .stp li { display: grid; grid-template-columns: 1fr auto; gap: 10px; padding: 8px 12px; border: 1px solid var(--ln); border-radius: 9px; background: #0B1D37; font-size: 15px; color: var(--t2); } .stp li.now { border-color: var(--acc); color: var(--t); } .stp li.ok { border-color: rgba(76,208,125,.55); color: var(--t); } .stp li.no { border-color: var(--rd); color: var(--rd); } .stp li b { font-variant-numeric: tabular-nums; }
.q { display: grid; gap: 6px; min-height: 52px; align-content: start; } .chip { padding: 7px 11px; border-radius: 8px; background: var(--p3); font: 500 14px/1.35 var(--m); overflow-wrap: anywhere; } .chip.now { outline: 2px solid var(--acc); }
.code:empty { display: none; }
</style>`));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const pad = (h, wide) => { const g = grid(h, wide); g[0].classList.add('pad'); return g; };
export const note = (h, t = '') => { const e = el(`<p class="note" aria-live="polite">${t}</p>`); h.append(e); return e; };
export const code = (h, t = '') => { const e = el('<pre class="code"></pre>'); e.innerHTML = t; h.append(e); return e; };
export const add = (h, t) => { const e = el(t); h.append(e); return e; };
let uid = 0;
export function input(h, label, val = '', on, attr = '') { const id = 'v' + (++uid), e = add(h, `<div class="fl"><label for="${id}">${label}</label><input id="${id}" type="text" autocomplete="off" spellcheck="false" ${attr}></div>`), i = $('input', e); i.value = val; i.oninput = () => on && on(i.value); return i; }
export function select(h, label, opts, val, on) { const id = 'v' + (++uid), e = add(h, `<div class="fl"><label for="${id}">${label}</label><select id="${id}">${opts.map((o) => { const [k, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(k)}">${esc(t)}</option>`; }).join('')}</select></div>`), s = $('select', e); s.value = val; s.onchange = () => on && on(s.value); return s; }
export function steps(h, L) { const e = add(h, '<ol class="stp"></ol>'); const draw = (l) => { e.innerHTML = l.map((t) => `<li><span>${t}</span><b></b></li>`).join(''); }; draw(L); return { el: e, draw, set: (i, c, t) => { const li = e.children[i]; if (!li) return; li.className = c; if (t !== undefined) $('b', li).textContent = t; }, clear: () => $$('li', e).forEach((li) => { li.className = ''; $('b', li).textContent = ''; }) }; }
// xato qatorni topiş: IT = [{ s: savol, L: [qatorlar], a: xato qator indeksi, e: izoh }]
export function bug(st, IT, win, lead = 'Xato qatorni bosing.') {
  let i = 0, ok = 0; const h = add(st, '<h3 style="font-size:17px"></h3>'), b = add(st, '<div class="stack" style="gap:6px"></div>'), f = note(st), r = add(st, '<div class="row" style="margin-top:10px"></div>'); f.style.marginTop = '12px'; f.style.minHeight = '3em';
  const go = () => { const q = IT[i]; h.textContent = `${i + 1} / ${IT.length}. ${q.s}`; b.innerHTML = r.innerHTML = ''; f.textContent = lead; let done = false; q.L.forEach((t, j) => { const l = btn(b, esc(t), () => { if (done) return; done = true; const y = j === q.a; ok += y; l.classList.add(y ? 'ok' : 'no'); b.children[q.a].classList.add('ok'); f.innerHTML = `<b class="${y ? 'good' : 'bad'}">${y ? 'Töğri' : 'Notöğri'}.</b> ${q.e}`; i++; if (i < IT.length) btn(r, 'Keyingisi', go, 'pri'); else { if (ok >= IT.length - 1) win(); add(r, `<b>${ok} / ${IT.length} töğri</b>`); btn(r, 'Qaytadan', () => { i = ok = 0; go(); }); } }, 'ln'); l.dataset.a = j === q.a ? 1 : 0; }); }; go();
}

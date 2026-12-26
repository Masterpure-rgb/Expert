// Mavzu testi: bitta savol — darhol izoh — yakunda faqat xato qilinganlarini qayta işlaş
import { el, $, $$, esc } from '../i/sim.js';
import { N, Q } from './q.js';
const k = +document.body.dataset.k, L = Q[k], KEY = 'nec.test.' + k;
const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch { return 0; } }, save = (v) => { try { if (v > best()) localStorage.setItem(KEY, v); } catch { /* xotira yopiq */ } };
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const h = (s) => esc(s).replace(/&amp;#36;/g, '$');
document.head.append(el(`<style>
.qz { max-width: 820px; margin: 0 auto; } .qz .dots { display: flex; gap: 6px; margin: 0 0 16px; } .qz .dots i { flex: 1; height: 6px; border-radius: 3px; background: var(--p3); } .qz .dots i.now { background: var(--acc); } .qz .dots i.ok { background: var(--gr); } .qz .dots i.no { background: var(--rd); }
.qz .q { font: 600 clamp(18px, 2.4vw, 23px)/1.4 var(--f); margin: 0 0 16px; text-wrap: pretty; } .qz .o { display: grid; gap: 10px; } .qz .o button { display: grid; grid-template-columns: 30px 1fr; gap: 12px; align-items: center; text-align: left; font-weight: 500; font-size: 16px; line-height: 1.4; padding: 12px 14px; background: #0B1D37; }
.qz .o button:hover:not(:disabled) { background: var(--p2); border-color: var(--acc); } .qz .o button b { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: var(--p3); font-size: 14px; } .qz .o button:disabled { opacity: 1; color: var(--t2); }
.qz .o button.ok { border-color: var(--gr); background: rgba(76, 208, 125, .14); color: var(--t); } .qz .o button.ok b { background: var(--gr); color: #06220F; } .qz .o button.no { border-color: var(--rd); background: rgba(255, 117, 104, .13); color: var(--t); } .qz .o button.no b { background: var(--rd); color: #2B0704; }
.qz .ex { margin: 16px 0 0; padding: 14px 16px; border-radius: 11px; background: var(--p2); border: 1px solid var(--ln); } .qz .ex b { display: block; margin-bottom: 4px; } .qz .nx { margin-top: 16px; display: flex; justify-content: flex-end; } .qz .end { text-align: center; padding: 18px 0; } .qz .end .big { font-size: clamp(40px, 8vw, 64px); }
.qz .end .row { justify-content: center; margin-top: 18px; } .qz .rev { text-align: left; margin-top: 24px; display: grid; gap: 10px; } .qz .rev div { padding: 12px 14px; border-radius: 11px; background: #0B1D37; border: 1px solid var(--ln); } .qz .rev small { display: block; color: var(--t2); font-size: 15px; margin-top: 4px; }
</style>`));
const w = el(`<div class="wrap"><h1>${k}-mavzu testi</h1><p class="lead">${esc(N[k])}. ${L.length} ta savol, vaqt çeklanmagan. Har bir javobdan keyin izoh çiqadi.</p><section class="tk qz" aria-live="polite"></section></div>`); document.body.append(w); const box = $('.qz', w);
function run(ids, first) {
  let at = 0; const res = [];
  const ask = () => {
    const q = L[ids[at]], ops = mix(q.o.map((t, i) => [t, i])); box.innerHTML = `<div class="dots" aria-hidden="true">${ids.map((_, i) => `<i class="${i === at ? 'now' : res[i] === true ? 'ok' : res[i] === false ? 'no' : ''}"></i>`).join('')}</div><p class="note">${at + 1} / ${ids.length}</p><div class="q">${h(q.q)}</div><div class="o">${ops.map(([t], i) => `<button type="button"><b>${'ABCD'[i]}</b><span>${h(t)}</span></button>`).join('')}</div>`;
    const B = $$('.o button', box); B.forEach((b, i) => b.onclick = () => {
      const ok = ops[i][1] === 0; res[at] = ok; B.forEach((x, j) => { x.disabled = true; if (ops[j][1] === 0) x.classList.add('ok'); else if (j === i) x.classList.add('no'); }); $$('.dots i', box)[at].className = ok ? 'ok' : 'no';
      box.append(el(`<div class="ex"><b class="${ok ? 'good' : 'bad'}">${ok ? 'Töğri' : 'Notöğri'}</b>${h(q.e)}</div>`)); const n = el(`<div class="nx"><button type="button" class="pri">${at + 1 < ids.length ? 'Keyingi savol' : 'Natijani köriş'}</button></div>`); box.append(n); const nb = $('button', n); nb.onclick = () => { at++; at < ids.length ? ask() : end(); }; nb.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    });
  };
  const end = () => {
    const good = res.filter(Boolean).length, bad = ids.filter((_, i) => !res[i]), p = Math.round(good / ids.length * 100); if (first) save(p);
    box.innerHTML = `<div class="end"><div class="big ${p >= 70 ? 'good' : 'hl'}">${good} / ${ids.length}</div><p class="lead" style="margin:8px auto 0">${bad.length ? (p >= 70 ? 'Yaxşi natija. Xato qilgan savollaringizni qayta işlab köring.' : 'Mavzuni yana bir bor öqib çiqing, keyin xatolarni qayta işlang.') : 'Hamma javob töğri.'}</p>${first ? `<p class="note">Eng yaxşi natijangiz: ${Math.max(p, best())}%</p>` : ''}<div class="row">${bad.length ? '<button type="button" class="pri" data-b>Xatolarni qayta işlaş</button>' : ''}<button type="button" data-a>Boşidan boşlaş</button></div></div>${bad.length ? `<div class="rev">${bad.map((i) => `<div>${h(L[i].q)}<small>${h(L[i].o[0])}. ${h(L[i].e)}</small></div>`).join('')}</div>` : ''}`;
    const b = $('[data-b]', box); if (b) b.onclick = () => run(mix(bad), false); $('[data-a]', box).onclick = () => run(mix(L.map((_, i) => i)), true);
  };
  ask();
}
run(mix(L.map((_, i) => i)), true);

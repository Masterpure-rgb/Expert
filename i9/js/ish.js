/* Amaliy iş sahifasi: 1) 3D model — ustidagi savollar, qismlar haqida izoh, qisqa test; 2) 3ds Max simulyatori — maşqlarni dastur tekşiradi.
   Manzil: ?n=1…15, &t=sim — simulyator oçiq holda. Platforma içida natija (bajarilgan / jami) va balandlik xabar qilinadi. */
import D from './data.js';
import { createViewer } from './viewer.js';
const q = new URLSearchParams(location.search), n = Math.min(15, Math.max(1, +q.get('n') || 1)), k = String(n).padStart(2, '0'), L = D.labs[k], emb = self !== top;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
if (emb) document.documentElement.classList.add('emb');
document.title = `${n}-amaliy iş. ${L.title}`;
const KEY = 'i9_' + k; let st = { h: {}, q: 0 }; try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { } const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
const simN = D.max.labs[k].tasks.length; let simD = 0; try { simD = JSON.parse(localStorage.getItem('mx_done_' + k) || '[]').length; } catch { }

const main = el(`<main><h1>${esc(L.title)}</h1>
  <nav class="tabs" role="tablist"><button type="button" role="tab" data-t="m">3D model va savollar <em></em></button><button type="button" role="tab" data-t="sim">3ds Max simulyatori <em></em></button></nav>
  <div data-p="m"></div><div data-p="sim" hidden></div></main>`); document.body.append(main);
const M = $('[data-p=m]', main), P = $('[data-p=sim]', main);

// ---------- natija
const quizOk = () => st.q >= 4, mDone = () => L.hotspots.filter((_, i) => st.h[i]).length + (quizOk() ? 1 : 0), mAll = L.hotspots.length + 1;
function count() {
  $('[data-t=m] em', main).textContent = `${mDone()}/${mAll}`; $('[data-t=sim] em', main).textContent = `${simD}/${simN}`; $('[data-t=m]', main).classList.toggle('ok', mDone() === mAll); $('[data-t=sim]', main).classList.toggle('ok', simD === simN);
  if (emb) parent.postMessage({ expertLab: 1, done: mDone() + simD, total: mAll + simN, h: Math.ceil(main.getBoundingClientRect().height) }, '*');
}
if (emb) new ResizeObserver(count).observe(main);

// ---------- 1. model
M.append(el(`<div class="g"><section class="vw"><div class="mv"><img class="poster" src="../rasm/ish${k}.jpg" alt=""><div class="ld"></div></div>
  <div class="tools"><button type="button" data-rot>Aylantiriş</button><button type="button" data-home>Boşlanğiç köriniş</button><button type="button" class="on" data-pt>Savol nuqtalari</button></div></section>
  <aside class="cd"><h2>Model ustidagi savollar</h2><div class="pts"></div><div class="box" aria-live="polite"></div></aside></div>`));
if (L.widget) M.append(el(`<section class="cd wd"><h2>${esc(D.widgets[L.widget].title)}</h2><p>${esc(D.widgets[L.widget].text)}</p><div></div></section>`));
M.append(el('<section class="cd qz"><h2>Nazorat testi <em></em></h2><div></div></section>'));
const host = $('.mv', M), box = $('.box', M), pts = $('.pts', M); let V = null;
const fail = () => { $('.ld', host)?.remove(); host.append(el('<p class="err">Model yuklanmadi. Internetni tekşirib, sahifani yangilang.</p>')); };
try { V = createViewer(host, { onHotspot: ask, onPart: part }); } catch { fail(); }
if (V) {
  V.setHotspots(L.hotspots); fetch(`../models/ish${k}.glb`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => V.load(b, L.orbit)).then(() => { $('.poster', host).remove(); $('.ld', host).remove(); host.classList.add('ready'); marks(); }).catch(fail);
  $('[data-rot]', M).onclick = (e) => V.setAutoRotate(e.currentTarget.classList.toggle('on')); $('[data-home]', M).onclick = () => V.reset(); $('[data-pt]', M).onclick = (e) => e.currentTarget.classList.toggle('on', V.toggleHotspots());
}
function marks() { $$('.hs', host).forEach((b, i) => b.classList.toggle('ok', !!st.h[i])); $$('button', pts).forEach((b, i) => { b.classList.toggle('ok', !!st.h[i]); $('i', b).textContent = st.h[i] ? '✓' : i + 1; }); }
L.hotspots.forEach((h, i) => { const b = el(`<button type="button"><i>${i + 1}</i>${esc(h.label)}</button>`); b.onclick = () => ask(i); pts.append(b); });
box.innerHTML = `<p class="mut">Modelni aylantiring va sariq nuqtani bosing — savol oçiladi. Modelning istalgan qismini bossangiz, u haqida izoh çiqadi.</p>`;
const seen = () => { if (innerWidth <= 900) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };   // telefonda savol model ostida — körinadigan joyga suriladi
function ask(i) {
  const h = L.hotspots[i]; V && V.clearHighlight(); $$('button', pts).forEach((b, j) => b.classList.toggle('cur', j === i));
  box.innerHTML = `<p class="q">${esc(h.q)}</p><div class="op">${h.opts.map((o) => `<button type="button">${esc(o)}</button>`).join('')}</div><p class="fb" hidden></p>`; const fb = $('.fb', box);
  const show = (ok) => { fb.hidden = false; fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.innerHTML = ok ? `<b>Töğri.</b> ${esc(h.why)}` : '<b>Notöğri.</b> Modelga qarab, boşqa javobni tanlang.'; };
  const B = $$('.op button', box), win = () => { B.forEach((b, j) => { b.disabled = true; b.classList.toggle('ok', j === h.ans); }); show(true); };
  B.forEach((b, j) => b.onclick = () => { if (j !== h.ans) { b.classList.add('bad'); b.disabled = true; return show(false); } st.h[i] = 1; save(); win(); marks(); count(); }); if (st.h[i]) win(); seen();
}
function part(name) {
  if (!name) return; const p = (L.parts || []).find((x) => name.startsWith(x.p)); $$('button', pts).forEach((b) => b.classList.remove('cur'));
  box.innerHTML = `<p class="q">${esc(p ? p.t : name.replace(/_/g, ' '))}</p><p>${esc(p ? p.x : D.t.noinfo)}</p>`; seen();
}
// ---------- test
{
  const Q = L.quiz, b = $('.qz > div', M), head = $('.qz h2 em', M); let i = 0, s = 0;
  const go = () => {
    head.textContent = i < Q.length ? `${i + 1} / ${Q.length}` : '';
    if (i >= Q.length) { if (s > st.q) { st.q = s; save(); } count(); b.innerHTML = `<p class="res ${s >= 4 ? 'ok' : ''}"><b>${s} / ${Q.length}</b> ${s === Q.length ? 'Hamma javob töğri.' : s >= 4 ? 'Yaxşi natija.' : 'Kamida 4 ta töğri javob kerak. Mavzuni qayta öqib, yana urinib köring.'}</p>`; const r = el('<button type="button" class="btn">Qayta işlaş</button>'); r.onclick = () => { i = s = 0; go(); }; b.append(r); return; }
    const z = Q[i]; b.innerHTML = `<p class="q">${esc(z.q)}</p><div class="op">${z.opts.map((o) => `<button type="button">${esc(o)}</button>`).join('')}</div><p class="fb" hidden></p>`;
    $$('.op button', b).forEach((x, j) => x.onclick = () => { const ok = j === z.ans; s += ok; $$('.op button', b).forEach((y, jj) => { y.disabled = true; if (jj === z.ans) y.classList.add('ok'); }); if (!ok) x.classList.add('bad'); const f = $('.fb', b); f.hidden = false; f.className = 'fb ' + (ok ? 'ok' : 'bad'); f.innerHTML = `<b>${ok ? 'Töğri.' : 'Notöğri.'}</b> ${esc(z.why)}`; const nx = el(`<button type="button" class="btn">${i + 1 < Q.length ? 'Keyingi savol' : 'Natija'}</button>`); nx.onclick = () => { i++; go(); }; b.append(nx); nx.focus({ preventScroll: true }); });
  };
  if (st.q >= 4) { i = Q.length; s = st.q; } go();
}
if (L.widget) import('./vidjet.js').then((W) => W[L.widget]($('.wd > div', M), D.t));

// ---------- 2. simulyator
let SIM = null;
async function sim() {
  if (SIM) return; SIM = 1; P.innerHTML = '<div class="simbox"><p class="mut">3ds Max simulyatori yuklanmoqda…</p></div>';
  try { const X = await import('./max.js'), T = {}; Object.keys(D.labs).forEach((x) => { T[x] = D.labs[x].title; }); SIM = X.createMax($('.simbox', P), D.max, { lab: k, labTitles: T, onDone: (d) => { simD = d; count(); } }); window.SIM = SIM; }
  catch (e) { console.error(e); SIM = null; P.innerHTML = '<p class="err">Simulyator yuklanmadi. Brauzerni yangilang yoki sahifani qayta oçing.</p>'; }
}
const tab = (t) => { $$('.tabs button', main).forEach((b) => b.setAttribute('aria-selected', b.dataset.t === t)); M.hidden = t !== 'm'; P.hidden = t === 'm'; document.documentElement.classList.toggle('insim', t === 'sim'); if (t === 'sim') sim(); };
$$('.tabs button', main).forEach((b) => { b.onclick = () => tab(b.dataset.t); }); tab(q.get('t') === 'sim' ? 'sim' : 'm'); count();

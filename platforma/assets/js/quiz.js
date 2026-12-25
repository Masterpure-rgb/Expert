// Mavzu testi: bitta savol — darhol izoh — yakunda faqat xato qilinganlarini qayta işlaş.
// Töğri javob brauzerda yöq: har bir javobni server tekşiradi (backend/quiz.mjs).
import { state, ls, esc, icon, $, $$, toast, t } from './core.js';
const D = {
  uz: { h: 'Mavzu testi', s: '{n} ta savol, vaqt çeklanmagan. Har bir javobdan keyin izoh çiqadi.', ok: 'Töğri', no: 'Notöğri', next: 'Keyingi savol', end: 'Natijani köriş', best: 'Eng yaxşi natijangiz: {p}%', all: 'Hamma javob töğri.', good: 'Yaxşi natija. Xato qilgan savollaringizni qayta işlab köring.', weak: 'Mavzuni yana bir bor öqib çiqing, keyin xatolarni qayta işlang.', redo: 'Xatolarni qayta işlaş', again: 'Boşidan boşlaş', paid: 'Test kitobni sotib olganlarga oçiq.', closed: 'Bu kitob hozirça yopiq.', err: 'Test yuklanmadi. Internetni tekşirib, qayta urinib köring.', retry: 'Qayta urinib köriş', rate: 'Juda köp sörov yuborildi. Birozdan keyin qayta urinib köring.' },
  ru: { h: 'Тест по теме', s: 'Вопросов: {n}, время не ограничено. После каждого ответа есть пояснение.', ok: 'Верно', no: 'Неверно', next: 'Следующий вопрос', end: 'Показать результат', best: 'Ваш лучший результат: {p}%', all: 'Все ответы верны.', good: 'Хороший результат. Пройдите ошибки ещё раз.', weak: 'Перечитайте тему, затем пройдите ошибки ещё раз.', redo: 'Повторить ошибки', again: 'Начать сначала', paid: 'Тест открыт для тех, кто купил книгу.', closed: 'Эта книга пока закрыта.', err: 'Тест не загрузился. Проверьте интернет и попробуйте снова.', retry: 'Попробовать снова', rate: 'Слишком много запросов. Попробуйте немного позже.' },
  en: { h: 'Topic test', s: '{n} questions, no time limit. Every answer comes with an explanation.', ok: 'Correct', no: 'Incorrect', next: 'Next question', end: 'See the result', best: 'Your best result: {p}%', all: 'Every answer is correct.', good: 'Good result. Try the ones you missed again.', weak: 'Read the topic once more, then redo the ones you missed.', redo: 'Redo mistakes', again: 'Start over', paid: 'The test is open to people who bought the book.', closed: 'This book is closed for now.', err: 'The test did not load. Check your connection and try again.', retry: 'Try again', rate: 'Too many requests. Please try again a little later.' },
};
const q = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, b), (D[state.lang] || D.uz)[k]);
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export async function quizTab(box, b, u) {
  const api = state.api.quiz, KEY = `quiz.${b.id}.${u.n}`; let L;
  box.innerHTML = '<div class="qz"><div class="skeleton" style="height:280px;border-radius:16px"></div></div>';
  try { L = await api.get(b.id, u.n); } catch (e) {
    const known = ['paid', 'closed', 'rate'].includes(e.code); if (!box.isConnected) return;
    box.innerHTML = `<div class="qz"><div class="card card-pad"><p>${q(known ? e.code : 'err')}</p>${e.code === 'paid' ? `<a class="btn btn-primary" href="#/k/${esc(b.id)}">${t('book.buy')}</a>` : known ? '' : `<button class="btn btn-ghost" data-r>${q('retry')}</button>`}</div></div>`;
    const r = $('[data-r]', box); if (r) r.onclick = () => quizTab(box, b, u); return;
  }
  box.innerHTML = `<div class="qz"><h3>${q('h')}</h3><p class="muted small">${q('s', { n: L.length })}</p><section class="card card-pad" aria-live="polite"></section></div>`;
  const el = $('section', box), all = L.map((_, i) => i), seen = {}; // seen: javob berilgan savollarning töğri varianti va izohi
  const run = (ids, first) => {
    let at = 0; const res = [];
    const ask = () => {
      const i = ids[at], x = L[i], ops = mix(x.o);
      el.innerHTML = `<div class="qz-d" aria-hidden="true">${ids.map((_, m) => `<i class="${m === at ? 'now' : res[m] === true ? 'ok' : res[m] === false ? 'no' : ''}"></i>`).join('')}</div><p class="muted small">${at + 1} / ${ids.length}</p><p class="qz-q">${esc(x.q)}</p><div class="qz-o">${ops.map((o, m) => `<button type="button"><b>${'ABCDEF'[m]}</b><span>${esc(o.t)}</span></button>`).join('')}</div><div data-x></div>`;
      const B = $$('.qz-o button', el);
      B.forEach((btn, m) => { btn.onclick = async () => {
        B.forEach(z => { z.disabled = true; }); btn.classList.add('wait'); let r;
        try { r = await api.answer(b.id, u.n, i, ops[m].k); } catch (e) { B.forEach(z => { z.disabled = false; }); btn.classList.remove('wait'); toast(e.code === 'rate' ? q('rate') : t('err.generic'), 'err'); return; }
        if (!btn.isConnected) return; btn.classList.remove('wait'); res[at] = r.ok; seen[i] = { t: (x.o.find(o => o.k === r.right) || {}).t || '', e: r.e };
        B.forEach((z, j) => { if (ops[j].k === r.right) z.classList.add('ok'); else if (j === m) z.classList.add('no'); }); $$('.qz-d i', el)[at].className = r.ok ? 'ok' : 'no';
        $('[data-x]', el).innerHTML = `<div class="qz-e ${r.ok ? 'ok' : 'no'}"><b>${icon(r.ok ? 'check' : 'x', 'ico-sm')} ${q(r.ok ? 'ok' : 'no')}</b><p>${esc(r.e)}</p></div><button type="button" class="btn btn-primary" data-n>${q(at + 1 < ids.length ? 'next' : 'end')}</button>`;
        const nx = $('[data-n]', el); nx.onclick = () => { at++; at < ids.length ? ask() : end(); }; nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' });
      }; });
    };
    const end = () => {
      const good = res.filter(Boolean).length, miss = ids.filter((_, m) => !res[m]), p = Math.round(good / ids.length * 100); if (first && p > ls.get(KEY, 0)) ls.set(KEY, p);
      el.innerHTML = `<div class="qz-r"><div class="qz-s">${good} / ${ids.length}</div><p>${q(!miss.length ? 'all' : p >= 70 ? 'good' : 'weak')}</p>${first ? `<p class="muted small">${q('best', { p: ls.get(KEY, 0) })}</p>` : ''}<div>${miss.length ? `<button type="button" class="btn btn-primary" data-b>${q('redo')}</button>` : ''}<button type="button" class="btn btn-ghost" data-a>${q('again')}</button></div></div>${miss.map(i => `<div class="qz-m"><b>${esc(L[i].q)}</b><p>${esc(seen[i].t)}. ${esc(seen[i].e)}</p></div>`).join('')}`;
      const x = $('[data-b]', el); if (x) x.onclick = () => run(mix(miss), false); $('[data-a]', el).onclick = () => run(mix(all), true);
    };
    ask();
  };
  run(mix(all), true);
}

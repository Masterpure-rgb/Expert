// Kitoblarning mavzu testlari (öz-özini tekşiriş uçun, baho va sertifikatga kirmaydi).
// Savollar ommaviy omborda YÖQ: admin panelidan yuklanadi (bazada `quiz.<kitob>`). Töğri javob va izoh brauzerga faqat javob berilgandan keyin boradi.
export default function quiz(X) {
  const { R, get, kvGet, kvSet, run, bad, json, needAdmin, isAdminUser, limited, unitMeta, shutFor, hmac, ipOf } = X;
  const ID = /^[a-z0-9-]{2,40}$/;
  const index = () => kvGet('quizidx', {}); // {kitob: {mavzu: savollar soni}}
  // variant belgisi: qaysi biri töğriligini bildirmaydi, server esa undan variantni topadi
  const mark = (book, n, i, j) => hmac(`quiz|${book}|${n}|${i}|${j}`).slice(0, 12);
  const topic = (req, u, book, n) => {
    if (!ID.test(book) || !Number.isInteger(n)) throw bad(400, 'arg');
    const meta = unitMeta(book, n); if (!meta) throw bad(404, 'unit');
    if (shutFor(u, book)) throw bad(403, 'closed');
    if (!meta.free && !isAdminUser(u) && !(u && get('SELECT 1 x FROM ent WHERE uid=? AND book=?', u.uid, book))) throw bad(403, 'paid');
    if (limited('quiz|' + (u ? u.uid : ipOf(req)), 600, 3600)) throw bad(429, 'rate');
    const L = ((kvGet('quiz.' + book) || {}).topics || {})[n]; if (!L) throw bad(404, 'none');
    return L;
  };
  R['GET /api/quiz'] = (req, res, u, b, sp) => {
    const book = sp.get('book') || '', n = Number(sp.get('n')), L = topic(req, u, book, n);
    json(res, { items: L.map((x, i) => ({ q: x.q, o: x.o.map((t, j) => ({ t, k: mark(book, n, i, j) })).sort((a, c) => (a.k < c.k ? -1 : 1)) })) });
  };
  R['POST /api/quiz'] = (req, res, u, b) => {
    const book = String(b.book || ''), n = Number(b.n), L = topic(req, u, book, n), x = Number.isInteger(b.i) && L[b.i]; if (!x) throw bad(400, 'arg');
    const j = x.o.findIndex((_, m) => mark(book, n, b.i, m) === b.k); if (j < 0) throw bad(400, 'arg');
    json(res, { ok: j === x.a, right: mark(book, n, b.i, x.a), e: x.e || '' });
  };
  const okQ = (x) => x && typeof x.q === 'string' && x.q.trim() && Array.isArray(x.o) && x.o.length > 1 && x.o.length <= 6 && x.o.every(t => typeof t === 'string' && t.trim()) && Number.isInteger(x.a) && x.a >= 0 && x.a < x.o.length && (x.e == null || typeof x.e === 'string');
  R['POST /api/admin/quiz'] = (req, res, u, b) => {
    needAdmin(u); const book = String(b.book || ''), q = b.quiz; if (!ID.test(book)) throw bad(400, 'arg');
    const idx = index();
    if (q === null) { run('DELETE FROM kv WHERE k=?', 'quiz.' + book); delete idx[book]; kvSet('quizidx', idx); return json(res, { ok: true, idx: {} }); }
    if (!q || q.kind !== 'expert-quiz' || !q.topics || typeof q.topics !== 'object') throw bad(400, 'file');
    if (q.book !== book) throw bad(400, 'book', { book: String(q.book || '').slice(0, 40) });
    const T = Object.entries(q.topics); if (!T.length) throw bad(400, 'file');
    for (const [n, L] of T) if (!/^\d{1,3}$/.test(n) || !unitMeta(book, Number(n)) || !Array.isArray(L) || !L.length || !L.every(okQ)) throw bad(400, 'topic', { n });
    kvSet('quiz.' + book, { topics: Object.fromEntries(T.map(([n, L]) => [Number(n), L.map(({ q, o, a, e }) => ({ q, o, a, e: e || '' }))])) });
    idx[book] = Object.fromEntries(T.map(([n, L]) => [Number(n), L.length])); kvSet('quizidx', idx); json(res, { ok: true, idx: idx[book] });
  };
  return { index };
}

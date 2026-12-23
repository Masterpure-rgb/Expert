// Professional sertifikat dasturi: mavzu testlari, kurs imtihonlari, 3D loyihalar va sertifikatlar.
// Savollar banki ommaviy omborda YÖQ: admin panelidan yuklanadi (DATA/kurs/bank.json). U yuklanmagunça bölim saytda körinmaydi.
// Baho faqat serverda hisoblanadi: töğri javoblar imtihon paytida brauzerga yuborilmaydi.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Worker } from 'node:worker_threads';

export default function course(X) {
  const { R, db, get, all, run, tx, kvGet, kvSet, bad, json, need, needAdmin, isAdminUser, limited, now, DATA, SITE, unitMeta, tgNotify, ipOf, SITE_URL, isShut } = X;
  db.exec(`CREATE TABLE IF NOT EXISTS k_try(id TEXT PRIMARY KEY, uid TEXT, k TEXT, ts INTEGER, done INTEGER, score INTEGER, total INTEGER, pass INTEGER DEFAULT 0, q TEXT, a TEXT);
CREATE INDEX IF NOT EXISTS k_try_u ON k_try(uid, k);
CREATE TABLE IF NOT EXISTS k_mark(uid TEXT, k TEXT, ts INTEGER, v INTEGER DEFAULT 0, PRIMARY KEY(uid, k));
CREATE TABLE IF NOT EXISTS k_proj(id TEXT PRIMARY KEY, uid TEXT, k INTEGER, ts INTEGER, status TEXT, sig TEXT, rep TEXT, title TEXT DEFAULT '', txt TEXT DEFAULT '', shots INTEGER DEFAULT 0, sent INTEGER, marks TEXT, note TEXT DEFAULT '', done INTEGER, by TEXT);
CREATE INDEX IF NOT EXISTS k_proj_u ON k_proj(uid, k);
CREATE TABLE IF NOT EXISTS k_cert(id TEXT PRIMARY KEY, uid TEXT, k TEXT, name TEXT, ts INTEGER, off INTEGER, why TEXT DEFAULT '', UNIQUE(uid, k));`);
  const FILES = path.join(DATA, 'kurs'), DIR = FILES; try { fs.mkdirSync(FILES, { recursive: true }); } catch (e) { console.error('kurs papkasi:', e.message); }
  const cached = (f) => { let v = null, m = -1; return () => { let st; try { st = fs.statSync(f).mtimeMs; } catch { v = null; m = -1; return null; } if (st !== m) { v = JSON.parse(fs.readFileSync(f, 'utf8')); m = st; } return v; }; };
  const plan = cached(path.join(SITE, 'data', 'course.json')), bank = cached(path.join(DIR, 'bank.json'));
  const ready = () => !!(plan() && bank()), on = () => ready() && kvGet('course.on', true) !== false && !isShut(plan().program.book);
  const level = () => (!ready() ? 0 : on() ? 2 : 1); // 0 — bank yöq, 1 — faqat admin, 2 — hammaga oçiq
  const visible = (u) => ready() && (on() || isAdminUser(u));
  const needOn = (u) => { if (!visible(u)) throw bad(404, 'off'); };
  const BOOK = () => plan().program.book, PASS = 0.8, H = 3600e3;
  const cOf = (n) => plan().courses.find(c => c.units.includes(n)), kOf = (k) => plan().courses.find(c => c.k === k);
  const ent = (u) => (u ? get('SELECT offer FROM ent WHERE uid=? AND book=?', u.uid, BOOK()) : null);
  const text = (u, n) => { const m = unitMeta(BOOK(), n); return !!m && (m.free || isAdminUser(u) || !!ent(u)); };
  const full = (u) => { const e = ent(u); return isAdminUser(u) || (!!e && (e.offer === 'full' || e.offer === 'inst')); };
  const rid = (n) => crypto.randomBytes(n).toString('hex');
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- testlar
  // kalit: 't5' — 5-mavzu testi, 'k2' — 2-kurs imtihoni
  const parse = (k) => { const m = /^([tk])(\d{1,2})$/.exec(String(k || '')); if (!m) throw bad(400, 'key'); const n = Number(m[2]); if (m[1] === 't' ? !bank().topics[n] : !kOf(n)) throw bad(404, 'key'); return { t: m[1], n, rule: plan().rules[m[1] === 't' ? 'topic' : 'exam'] }; };
  const findQ = (id) => { const n = /^(\d+)/.exec(id)[1], t = bank().topics[n]; return t && (t.A.find(x => x.id === id) || t.V.find(x => x.id === id)); };
  const tries = (uid, k, rule) => all('SELECT id, ts, done, score, total, pass FROM k_try WHERE uid=? AND k=? AND ts>? ORDER BY ts', uid, k, now() - rule.win * H);
  const live = (r, rule) => r && !r.done && now() < r.ts + rule.min * 60e3 + 60e3;
  const passed = (uid, k) => !!get('SELECT 1 x FROM k_try WHERE uid=? AND k=? AND pass=1', uid, k);
  const testState = (uid, k, rule) => { const best = get('SELECT MAX(score*1.0/total) b, MAX(pass) p, COUNT(*) n FROM k_try WHERE uid=? AND k=? AND total>0 AND done IS NOT NULL', uid, k); const w = tries(uid, k, rule), last = w[w.length - 1]; return { best: best.b == null ? null : Math.round(best.b * 100), pass: !!best.p, n: best.n, left: Math.max(0, rule.tries - w.length), next: w.length >= rule.tries ? w[w.length - rule.tries].ts + rule.win * H : null, open: live(last, rule) ? last.id : null }; };
  function view(row, rule) {
    const q = JSON.parse(row.q); return { id: row.id, k: row.k, ends: row.ts + rule.min * 60e3, now: now(), q: q.map(({ i, p }) => { const x = findQ(i); return x ? { q: x.q, o: p.map(j => x.o[j]) } : { q: '—', o: ['—'] }; }) };
  }
  R['POST /api/course/start'] = (req, res, u, b) => {
    need(u); needOn(u); const { t, n, rule } = parse(b.k), key = t + n;
    if (t === 't' ? !text(u, n) : !full(u)) throw bad(403, 'paid');
    const w = tries(u.uid, key, rule), last = w[w.length - 1];
    if (live(last, rule)) return json(res, view(get('SELECT * FROM k_try WHERE id=?', last.id), rule));
    if (w.length >= rule.tries) throw bad(429, 'tries', { next: w[w.length - rule.tries].ts + rule.win * H });
    const B = bank().topics; let pick;
    if (t === 't') { const nv = Math.min(3, B[n].V.length); pick = shuffle([...shuffle(B[n].A).slice(0, rule.n - nv), ...shuffle(B[n].V).slice(0, nv)]); }
    else { const us = kOf(n).units; pick = []; const per = us.map(m => shuffle([...B[m].A, ...B[m].V])); let i = 0; while (pick.length < rule.n) { const p = per[i++ % per.length]; if (p.length) pick.push(p.pop()); } pick = shuffle(pick); }
    const q = pick.map(x => ({ i: x.id, p: shuffle(x.o.map((_, j) => j)) })), id = rid(12);
    run('INSERT INTO k_try(id,uid,k,ts,total,q) VALUES(?,?,?,?,?,?)', id, u.uid, key, now(), q.length, JSON.stringify(q));
    json(res, view(get('SELECT * FROM k_try WHERE id=?', id), rule));
  };
  R['POST /api/course/submit'] = (req, res, u, b) => {
    need(u); needOn(u); const row = get('SELECT * FROM k_try WHERE id=? AND uid=?', String(b.id || ''), u.uid); if (!row) throw bad(404, 'try'); const { rule } = parse(row.k);
    if (row.done) throw bad(409, 'done');
    const q = JSON.parse(row.q), late = now() > row.ts + rule.min * 60e3 + 60e3, a = Array.isArray(b.a) ? q.map((_, i) => (Number.isInteger(b.a[i]) ? b.a[i] : -1)) : q.map(() => -1);
    const ok = q.map(({ i, p }, j) => { const x = findQ(i); return !late && !!x && a[j] >= 0 && p[a[j]] === x.a; }), score = ok.filter(Boolean).length, pass = score / q.length >= PASS - 1e-9;
    run('UPDATE k_try SET done=?, score=?, pass=?, a=? WHERE id=? AND done IS NULL', now(), score, pass ? 1 : 0, JSON.stringify(a), row.id);
    // ötganda izoh va töğri javob ham körsatiladi; ötmaganda faqat qaysi biri xato va qayerdan qayta köriş kerakligi
    json(res, { score, total: q.length, pct: Math.round(score / q.length * 100), pass, late, items: q.map(({ i, p }, j) => { const x = findQ(i) || {}, n = Number(/^(\d+)/.exec(i)[1]); return { ok: ok[j], n, ...(x.v ? { v: x.v, s: x.s } : {}), ...(pass || ok[j] ? { r: p.indexOf(x.a), e: x.e } : {}) }; }), st: testState(u.uid, row.k, rule) });
  };

  // ---------- maşqlar (baholanmaydi: javob va izoh darhol körinadi)
  R['GET /api/course/practice'] = (req, res, u, b, sp) => {
    needOn(u); const n = Number(sp.get('n')), t = bank().topics[n]; if (!t) throw bad(404, 'key'); if (!text(u, n)) return json(res, { locked: 'paid' });
    if (limited('kp|' + (u ? u.uid : ipOf(req)), 120, 3600)) throw bad(429, 'rate');
    json(res, { items: t.C });
  };
  R['POST /api/course/practice'] = (req, res, u, b) => { need(u); needOn(u); const n = Number(b.n), t = bank().topics[n]; if (!t || !text(u, n)) throw bad(403, 'paid'); const v = Math.max(0, Math.min(t.C.length, Number(b.ok) || 0)); run('INSERT INTO k_mark(uid,k,ts,v) VALUES(?,?,?,?) ON CONFLICT(uid,k) DO UPDATE SET ts=excluded.ts, v=MAX(v, excluded.v)', u.uid, 'p' + n, now(), v); json(res, { ok: true }); };
  R['POST /api/course/ex'] = (req, res, u, b) => {
    need(u); needOn(u); const n = Number(b.n), x = bank().ex[n]; if (!x) throw bad(404, 'key'); if (!text(u, n)) throw bad(403, 'paid');
    if (limited(`kx|${u.uid}|${n}`, 12, 3600)) throw bad(429, 'rate');
    const v = Number(String(b.v ?? '').replace(/\s/g, '').replace(',', '.').replace('−', '-')); if (!Number.isFinite(v) || String(b.v ?? '').trim() === '') throw bad(400, 'num');
    const ok = Math.abs(v - x.a) <= x.tol + 1e-9; if (ok) run('INSERT INTO k_mark(uid,k,ts,v) VALUES(?,?,?,1) ON CONFLICT(uid,k) DO NOTHING', u.uid, 'x' + n, now());
    json(res, ok ? { ok } : { ok, hint: x.h });
  };

  // ---------- loyihalar
  const MAX = 26e6, check = (k, buf) => new Promise((ok) => { let done = false; const w = new Worker(new URL('./glbworker.mjs', import.meta.url), { workerData: { k, buf }, resourceLimits: { maxOldGenerationSizeMb: 900 } }), end = (r) => { if (done) return; done = true; clearTimeout(t); w.terminate(); ok(r); }; const t = setTimeout(() => end({ ok: false, code: 'slow' }), 25000); w.on('message', end); w.on('error', () => end({ ok: false, code: 'big' })); w.on('exit', () => end({ ok: false, code: 'big' })); });
  const raw = (req, max) => new Promise((ok, no) => { const cl = Number(req.headers['content-length']) || 0; if (cl > max) { if (cl < max * 3) req.resume(); return no(bad(413, 'large')); } let n = 0; const ch = []; req.on('data', d => { n += d.length; if (n > max) { no(bad(413, 'large')); req.destroy(); } else ch.push(d); }); req.on('end', () => ok(Buffer.concat(ch))); req.on('error', () => no(bad(400, 'net'))); });
  const upGuard = (req) => { const o = req.headers.origin, h = req.headers['x-forwarded-host'] || req.headers.host; if (req.headers['x-xp'] !== '1' || req.headers['content-type'] !== 'application/octet-stream' || (o && new URL(o).host !== h)) { req.resume(); throw bad(403, 'csrf'); } };
  const fileOf = (id, f) => path.join(FILES, `${id}.${f}`), rmFiles = (id) => { for (const f of ['glb', '0', '1', '2']) fs.rmSync(fileOf(id, f), { force: true }); };
  const sample = new Set(); const samples = () => { if (!sample.size) for (const f of fs.readdirSync(path.join(SITE, 'media', 'm')).filter(f => f.endsWith('.glb'))) sample.add(crypto.createHash('sha256').update(fs.readFileSync(path.join(SITE, 'media', 'm', f))).digest('hex')); return sample; };
  // namuna taburet va vazaning qayta eksporti ham «öz işi» emas: şakl izi bilan soliştiriladi
  const demo = {}; const demoSig = async (k) => { const f = { 1: 'taburet_namuna.glb', 2: 'vaza_namuna.glb' }[k]; if (!f) return null; if (!demo[k]) { const r = await check(k, fs.readFileSync(path.join(SITE, 'media', 'm', f))); if (r.ok) demo[k] = r.m.sig; } return demo[k]; };
  const projState = (uid, k) => { const r = get('SELECT * FROM k_proj WHERE uid=? AND k=? ORDER BY (status=\'ok\') DESC, ts DESC LIMIT 1', uid, k); return r ? pOut(r) : null; };
  const pOut = (r) => ({ id: r.id, k: r.k, ts: r.ts, status: r.status, rep: JSON.parse(r.rep || 'null'), title: r.title, txt: r.txt, shots: r.shots, sent: r.sent, marks: r.marks ? JSON.parse(r.marks) : null, note: r.note, done: r.done });
  let busy = 0;
  // bu yöl server.mjs dan töğridan-töğri çaqiriladi (tanasi JSON emas, fayl)
  async function upload(req, res, u, sp) {
    upGuard(req); need(u); needOn(u); const k = Number(sp.get('k')), f = sp.get('f') || 'glb'; if (!plan().projects[k]) throw bad(400, 'key'); if (!full(u)) { req.resume(); throw bad(403, 'paid'); }
    if (limited(`kf|${u.uid}`, 30, 3600)) { req.resume(); throw bad(429, 'rate'); }
    if (f === 'glb') {
      if (busy > 3) { req.resume(); throw bad(429, 'busy'); } busy++;
      try {
        const buf = await raw(req, MAX), sha = crypto.createHash('sha256').update(buf).digest('hex'), r = await check(k, buf); if (!r.ok) return json(res, { error: r.code, extra: r.extra }, 422);
        // 1–4-loyihalarda boşlanğiç model yoki ölçamlar hammada bir xil böladi, şuning uçun fayl özi soliştiriladi; yakuniy işda — şakl
        const sig = k === 5 ? r.m.sig : sha, own = !samples().has(sha) && r.m.sig !== await demoSig(k) && !get('SELECT 1 x FROM k_proj WHERE sig=? AND uid<>? LIMIT 1', sig, u.uid); r.checks.push(['own', own, null]);
        const cur = get('SELECT * FROM k_proj WHERE uid=? AND k=? ORDER BY ts DESC LIMIT 1', u.uid, k), good = r.checks.every(c => c[1]);
        if (cur && cur.status === 'wait') throw bad(409, 'wait'); if (cur && cur.status === 'ok' && !good) return json(res, { checks: r.checks, m: r.m, saved: false, st: projState(u.uid, k) });
        const id = cur && cur.status !== 'ok' ? cur.id : rid(8), status = plan().projects[k].review ? (good ? 'draft' : 'fail') : good ? 'ok' : 'fail';
        run('INSERT INTO k_proj(id,uid,k,ts,status,sig,rep) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET ts=excluded.ts, status=excluded.status, sig=excluded.sig, rep=excluded.rep', id, u.uid, k, now(), status, sig, JSON.stringify({ checks: r.checks, m: { ...r.m, images: r.m.images.slice(0, 8), pbr: r.m.pbr.slice(0, 8) } }));
        if (good) fs.writeFileSync(fileOf(id, 'glb'), buf); return json(res, { checks: r.checks, m: r.m, saved: true, st: projState(u.uid, k) });
      } finally { busy--; }
    }
    const i = Number(f); if (![0, 1, 2].includes(i)) { req.resume(); throw bad(400, 'file'); }
    const cur = get('SELECT * FROM k_proj WHERE uid=? AND k=? ORDER BY ts DESC LIMIT 1', u.uid, k); if (!cur || !['draft', 'back'].includes(cur.status)) { req.resume(); throw bad(409, 'order'); }
    const buf = await raw(req, 7e6), hx = buf.subarray(0, 12).toString('hex'); if (!(hx.startsWith('89504e47') || hx.startsWith('ffd8ff') || (hx.startsWith('52494646') && hx.endsWith('57454250')))) throw bad(415, 'type');
    fs.writeFileSync(fileOf(cur.id, String(i)), buf); const n = cur.shots | (1 << i); run('UPDATE k_proj SET shots=? WHERE id=?', n, cur.id); json(res, { shots: n });
  }
  R['POST /api/course/send'] = (req, res, u, b) => {
    need(u); needOn(u); if (!full(u)) throw bad(403, 'paid'); const cur = get('SELECT * FROM k_proj WHERE uid=? AND k=5 ORDER BY ts DESC LIMIT 1', u.uid); if (!cur || !['draft', 'back'].includes(cur.status)) throw bad(409, 'order');
    const title = String(b.title || '').trim().slice(0, 80), txt = String(b.txt || '').trim().slice(0, 1500); if (title.length < 3 || txt.length < 80) throw bad(400, 'text'); if ((cur.shots & 3) !== 3) throw bad(400, 'shots');
    run('UPDATE k_proj SET status=\'wait\', title=?, txt=?, sent=? WHERE id=?', title, txt, now(), cur.id); tgNotify(`Yangi yakuniy iş tekşiruvga keldi: «${title}»\n${SITE_URL}/#/admin/kurs`); json(res, { st: projState(u.uid, 5) });
  };
  // fayllar faqat egasi va adminga
  function file(req, res, u, id, f) {
    const r = u && /^[0-9a-f]{16}$/.test(id) && /^(glb|0|1|2)$/.test(f) ? get('SELECT uid FROM k_proj WHERE id=?', id) : null; if (!r || !(r.uid === u.uid || isAdminUser(u))) { res.writeHead(404); return res.end(); }
    const p = fileOf(id, f); if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); } const hd = Buffer.alloc(4); const fd = fs.openSync(p, 'r'); fs.readSync(fd, hd, 0, 4, 0); fs.closeSync(fd);
    const type = f === 'glb' ? 'model/gltf-binary' : hd[0] === 0x89 ? 'image/png' : hd[0] === 0xFF ? 'image/jpeg' : 'image/webp'; res.writeHead(200, { 'Content-Type': type, 'Content-Length': fs.statSync(p).size, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" }); fs.createReadStream(p).pipe(res);
  }

  // ---------- holat va sertifikat
  const certOut = (c) => ({ id: c.id, k: c.k, name: c.name, ts: c.ts, off: !!c.off });
  function done(uid) { // har bir talab bajarilganmi
    const P = plan(), T = new Set(all('SELECT DISTINCT k FROM k_try WHERE uid=? AND pass=1', uid).map(x => x.k)), M = new Set(all('SELECT k FROM k_mark WHERE uid=?', uid).map(x => x.k)), J = new Set(all('SELECT DISTINCT k FROM k_proj WHERE uid=? AND status=\'ok\'', uid).map(x => x.k)); const c = {};
    for (const x of P.courses) c[x.k] = x.units.every(n => T.has('t' + n) && M.has('x' + n)) && T.has('k' + x.k) && J.has(x.k); return { c, pro: P.courses.every(x => c[x.k]) && J.has(5) };
  }
  function me(u) {
    const P = plan(), tests = {}, marks = {}, proj = {}; for (const c of P.courses) { for (const n of c.units) tests['t' + n] = testState(u.uid, 't' + n, P.rules.topic); tests['k' + c.k] = testState(u.uid, 'k' + c.k, P.rules.exam); }
    for (const m of all('SELECT k, v FROM k_mark WHERE uid=?', u.uid)) marks[m.k] = m.v; for (const k of Object.keys(P.projects)) proj[k] = projState(u.uid, Number(k));
    return { tests, marks, proj, certs: all('SELECT * FROM k_cert WHERE uid=? ORDER BY ts', u.uid).map(certOut), done: done(u.uid), full: full(u), text: !!ent(u) || isAdminUser(u) };
  }
  R['GET /api/course'] = (req, res, u) => { if (!visible(u)) return json(res, { on: false }); json(res, { on: true, hidden: !on(), me: u ? me(u) : null, nx: Object.fromEntries(Object.entries(bank().topics).map(([n, t]) => [n, t.C.length])) }); };
  const AL = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', newId = () => { for (;;) { let s = ''; for (let i = 0; i < 8; i++) s += AL[crypto.randomInt(AL.length)]; const id = `EX-${s.slice(0, 4)}-${s.slice(4)}`; if (!get('SELECT 1 x FROM k_cert WHERE id=?', id)) return id; } };
  R['POST /api/course/cert'] = (req, res, u, b) => {
    need(u); needOn(u); const k = String(b.k || ''); if (k !== 'pro' && !kOf(Number(k))) throw bad(400, 'key'); const d = done(u.uid); if (!(k === 'pro' ? d.pro : d.c[Number(k)])) throw bad(403, 'notyet');
    const have = get('SELECT * FROM k_cert WHERE uid=? AND k=?', u.uid, k); if (have) return json(res, { cert: certOut(have) });
    const first = get('SELECT name FROM k_cert WHERE uid=? ORDER BY ts LIMIT 1', u.uid), name = first ? first.name : String(b.name || '').replace(/\s+/g, ' ').trim(); if (!/^[\p{L}][\p{L}\p{M}ʻʼ'’‘`.\- ]{4,59}$/u.test(name) || !/\s/.test(name)) throw bad(400, 'name');
    const id = newId(); run('INSERT INTO k_cert(id,uid,k,name,ts) VALUES(?,?,?,?,?)', id, u.uid, k, name, now()); json(res, { cert: certOut(get('SELECT * FROM k_cert WHERE id=?', id)) });
  };
  // ommaviy tekşiruv: faqat raqamni bilgan odam köradi
  R['GET /api/course/cert'] = (req, res, u, b, sp) => {
    if (limited('kc|' + ipOf(req), 60, 60)) throw bad(429, 'rate'); const id = String(sp.get('id') || '').toUpperCase(); const c = /^EX-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(id) ? get('SELECT * FROM k_cert WHERE id=?', id) : null; if (!c) throw bad(404, 'cert');
    json(res, c.off ? { id: c.id, off: true } : { ...certOut(c), mine: !!u && u.uid === c.uid });
  };

  // ---------- boşqaruv
  const okBank = (b) => b && b.kind === 'expert-bank' && b.topics && b.ex && Object.entries(b.topics).every(([n, t]) => /^\d+$/.test(n) && [t.A, t.V].every(L => Array.isArray(L) && L.every(q => typeof q.id === 'string' && q.id.startsWith(n) && typeof q.q === 'string' && Array.isArray(q.o) && q.o.length > 1 && Number.isInteger(q.a) && q.a < q.o.length)) && t.A.length >= 7 && Array.isArray(t.C));
  R['POST /api/admin/course/bank'] = (req, res, u, b) => { needAdmin(u); if (!okBank(b.bank)) throw bad(400, 'bank'); const miss = plan() ? plan().courses.flatMap(c => c.units).filter(n => !b.bank.topics[n] || !b.bank.ex[n]) : []; if (miss.length) throw bad(400, 'miss', { miss }); fs.mkdirSync(DIR, { recursive: true }); const f = path.join(DIR, 'bank.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(b.bank)); fs.renameSync(f + '.tmp', f); json(res, { ok: true, info: info() }); };
  const info = () => { const b = bank(); if (!b) return null; const T = Object.values(b.topics); return { version: b.version || '', topics: T.length, a: T.reduce((s, t) => s + t.A.length + t.V.length, 0), c: T.reduce((s, t) => s + t.C.length, 0), ex: Object.keys(b.ex).length }; };
  R['POST /api/admin/course/on'] = (req, res, u, b) => { needAdmin(u); kvSet('course.on', !!b.on); json(res, { on: on() }); };
  R['GET /api/admin/course'] = (req, res, u) => {
    needAdmin(u); const who = (x) => { const w = get('SELECT name, email, phone FROM users WHERE uid=?', x); return w ? { name: w.name || '', c: w.email || w.phone || '' } : { name: '—', c: '' }; };
    json(res, { plan: !!plan(), info: info(), on: on(), wait: all('SELECT * FROM k_proj WHERE status=\'wait\' ORDER BY sent').map(r => ({ ...pOut(r), who: who(r.uid) })), past: all('SELECT * FROM k_proj WHERE k=5 AND done IS NOT NULL ORDER BY done DESC LIMIT 30').map(r => ({ ...pOut(r), rep: null, who: who(r.uid) })),
      certs: all('SELECT * FROM k_cert ORDER BY ts DESC LIMIT 300').map(c => ({ ...certOut(c), why: c.why, who: who(c.uid) })), tests: all('SELECT k, COUNT(DISTINCT uid) u, COUNT(*) n, SUM(pass) p, AVG(score*100.0/total) avg FROM k_try WHERE done IS NOT NULL GROUP BY k'), proj: all('SELECT k, status, COUNT(*) n FROM k_proj GROUP BY k, status'), ex: all('SELECT k, COUNT(*) n FROM k_mark GROUP BY k'), learners: get('SELECT COUNT(DISTINCT uid) n FROM k_try').n });
  };
  R['POST /api/admin/course/review'] = (req, res, u, b) => {
    needAdmin(u); const r = get('SELECT * FROM k_proj WHERE id=? AND status=\'wait\'', String(b.id || '')); if (!r) throw bad(404, 'proj'); const m = (Array.isArray(b.marks) ? b.marks : []).map(x => Math.max(0, Math.min(20, Math.round(Number(x) || 0)))); if (m.length !== 5) throw bad(400, 'marks'); const sum = m.reduce((a, x) => a + x, 0), note = String(b.note || '').trim().slice(0, 1500), ok = b.ok === true; if (ok && sum < 70) throw bad(400, 'low'); if (!ok && note.length < 10) throw bad(400, 'note');
    run('UPDATE k_proj SET status=?, marks=?, note=?, done=?, by=? WHERE id=?', ok ? 'ok' : 'back', JSON.stringify(m), note, now(), u.uid, r.id); json(res, { ok: true });
  };
  R['POST /api/admin/course/cert'] = (req, res, u, b) => { needAdmin(u); const c = get('SELECT * FROM k_cert WHERE id=?', String(b.id || '')); if (!c) throw bad(404, 'cert'); if (b.off) run('UPDATE k_cert SET off=?, why=? WHERE id=?', now(), String(b.why || '').slice(0, 200), c.id); else run('UPDATE k_cert SET off=NULL, why=\'\' WHERE id=?', c.id); json(res, { ok: true }); };
  // hisob öçirilganda: urinişlar, loyihalar va sertifikatlar ham öçadi
  const forget = (uid) => { for (const r of all('SELECT id FROM k_proj WHERE uid=?', uid)) rmFiles(r.id); for (const t of ['k_try', 'k_mark', 'k_proj', 'k_cert']) run(`DELETE FROM ${t} WHERE uid=?`, uid); };
  const waiting = () => get('SELECT COUNT(*) n FROM k_proj WHERE status=\'wait\'').n;
  const certMeta = (id) => { const c = get('SELECT * FROM k_cert WHERE id=? AND off IS NULL', String(id).toUpperCase()); if (!c || !plan()) return null; const t = c.k === 'pro' ? plan().program : kOf(Number(c.k)); return { title: `${c.name}: ${c.k === 'pro' ? 'professional sertifikat' : 'kurs sertifikati'}`, desc: `${t.title.uz}. Sertifikat raqami ${c.id}, haqiqiyligi tasdiqlangan.`, img: 'assets/img/og.jpg', path: `/sertifikat/${c.id}`, noindex: true }; };
  return { upload, file, forget, waiting, certMeta, level };
}

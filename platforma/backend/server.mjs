// Expert platformasi — öz serveri (Contabo). Taşqi kutubxonalarsiz: Node 22+ (node:http, node:sqlite).
// Vazifasi: sayt fayllarini beriş, kiriş (Google, telefon kodi), kartaga ötkazma sörovlari va admin tasdiği,
// pullik matnni kiriş huquqi tekşirilgandan keyin beriş (şaxsiy iz bilan), statistika, xavfsizlik jurnali.
//
// Muhit özgaruvçilari (.env): PORT, DATA_DIR, SITE_DIR, SITE_URL, ADMIN_EMAILS, ADMIN_PHONES, GOOGLE_CLIENT_ID,
// TELEGRAM_GATEWAY_TOKEN, ESKIZ_EMAIL, ESKIZ_PASSWORD, ESKIZ_FROM, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, PEPPER, MAX_DEVICES
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import courseInit from './course.mjs';
import quizInit from './quiz.mjs';
import contractInit from './contract.mjs';

const E = process.env;
const PORT = Number(E.PORT || 8080);
const SITE = path.resolve(E.SITE_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const WEB = E.WEB_DIR ? path.resolve(E.WEB_DIR) : path.resolve(SITE, '..'); // kitobning interaktiv ilovasi (laboratoriya, test, audio) — /web/ ostida
const DATA = path.resolve(E.DATA_DIR || path.join(SITE, '..', '..', 'expert-data'));
const SITE_URL = (E.SITE_URL || '').replace(/\/$/, '');
const list = (v) => String(v || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const ADMIN_EMAILS = list(E.ADMIN_EMAILS), ADMIN_PHONES = list(E.ADMIN_PHONES).map(p => p.replace(/[^\d+]/g, ''));
const MAX_DEVICES = Number(E.MAX_DEVICES || 2);
const DEV = E.DEV === '1'; // faqat mahalliy sinov uçun: kodlar javobda qaytadi, test kiriş yoqiladi
fs.mkdirSync(path.join(DATA, 'content'), { recursive: true });
const pepperFile = path.join(DATA, '.pepper');
const PEPPER = E.PEPPER || (fs.existsSync(pepperFile) ? fs.readFileSync(pepperFile, 'utf8') : (() => { const p = crypto.randomBytes(32).toString('hex'); fs.writeFileSync(pepperFile, p, { mode: 0o600 }); return p; })());

const now = () => Date.now();
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const hmac = (s) => crypto.createHmac('sha256', PEPPER).update(String(s)).digest('hex');
const rid = (n = 16) => crypto.randomBytes(n).toString('base64url').slice(0, n);
const today = (t = now()) => new Date(t).toISOString().slice(0, 10);
const PHONE_RE = /^\+998\d{9}$/;
const ID_RE = /^[a-z0-9-]{2,40}$/;

// ---------------------------------------------------------------- baza
const db = new DatabaseSync(path.join(DATA, 'expert.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;
CREATE TABLE IF NOT EXISTS users(uid TEXT PRIMARY KEY, name TEXT DEFAULT '', email TEXT UNIQUE, phone TEXT UNIQUE, photo TEXT DEFAULT '', providers TEXT DEFAULT '[]', created INTEGER, blobs TEXT DEFAULT '{}');
CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY, pub TEXT, uid TEXT, device TEXT, created INTEGER, last INTEGER);
CREATE INDEX IF NOT EXISTS ses_uid ON sessions(uid);
CREATE TABLE IF NOT EXISTS ent(uid TEXT, book TEXT, offer TEXT, ts INTEGER, ord TEXT, by TEXT, PRIMARY KEY(uid, book));
CREATE TABLE IF NOT EXISTS likes(uid TEXT, k TEXT, ts INTEGER, PRIMARY KEY(uid, k));
CREATE INDEX IF NOT EXISTS likes_k ON likes(k);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, uid TEXT, who TEXT, book TEXT, offer TEXT, method TEXT, amount INTEGER, promo TEXT, payer TEXT, status TEXT, ts INTEGER, done INTEGER, by TEXT);
CREATE INDEX IF NOT EXISTS ord_uid ON orders(uid);
CREATE TABLE IF NOT EXISTS events(ts INTEGER, type TEXT, kind TEXT, id TEXT, uid TEXT, amount INTEGER DEFAULT 0, ua TEXT DEFAULT '');
CREATE INDEX IF NOT EXISTS ev_ts ON events(ts);
CREATE INDEX IF NOT EXISTS ev_item ON events(kind, id, type);
CREATE TABLE IF NOT EXISTS promos(code TEXT PRIMARY KEY, pct INTEGER, book TEXT, lim INTEGER DEFAULT 0, used INTEGER DEFAULT 0, until INTEGER);
CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS otp(phone TEXT PRIMARY KEY, hash TEXT, exp INTEGER, tries INTEGER DEFAULT 0, locked INTEGER DEFAULT 0, last INTEGER, channel TEXT);
CREATE TABLE IF NOT EXISTS rate(k TEXT PRIMARY KEY, n INTEGER, exp INTEGER);`);
// 2026-12-25: tölovçi (karta egasi) ismi va ötkazma vaqti
for (const c of ['payname TEXT', 'payat INTEGER']) { try { db.exec(`ALTER TABLE orders ADD COLUMN ${c}`); } catch { /* ustun bor */ } }
const q = (sql) => db.prepare(sql);
const get = (sql, ...a) => q(sql).get(...a);
const all = (sql, ...a) => q(sql).all(...a);
const run = (sql, ...a) => q(sql).run(...a);
const tx = (fn) => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };
const kvGet = (k, d = null) => { const r = get('SELECT v FROM kv WHERE k=?', k); return r ? JSON.parse(r.v) : d; };
const kvSet = (k, v) => run('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, JSON.stringify(v));
// hisoblagiç: `n` martadan oşsa true qaytaradi (oyna — `sec` soniya)
function limited(key, n, sec) {
  const t = now(); const r = get('SELECT n, exp FROM rate WHERE k=?', key);
  if (!r || r.exp < t) { run('INSERT INTO rate(k,n,exp) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1, exp=excluded.exp', key, t + sec * 1000); return false; }
  if (r.n >= n) return true;
  run('UPDATE rate SET n=n+1 WHERE k=?', key); return false;
}
setInterval(() => { try { run('DELETE FROM rate WHERE exp<?', now()); run('DELETE FROM otp WHERE exp<?', now() - 3600e3); run('DELETE FROM events WHERE ts<? AND type NOT IN (\'purchase\')', now() - 400 * 86400e3); } catch { } }, 3600e3).unref();

// ---------------------------------------------------------------- katalog va narx
let catCache = null, catM = 0;
function catalog() {
  const f = path.join(SITE, 'data', 'catalog.json'); const m = fs.statSync(f).mtimeMs;
  if (!catCache || m !== catM) { catCache = JSON.parse(fs.readFileSync(f, 'utf8')); catM = m; }
  return catCache;
}
const overrides = () => kvGet('overrides', { books: {}, videos: {}, offers: {} });
// admin yopgan kitob: faqat admin va uni avval sotib olgan öquvçi köradi
// katalogda `hidden: true` turgan yangi kitob admin oçmaguniça yopiq
const isShut = (bookId) => { const o = (overrides().books || {})[bookId] || {}; return o.hidden != null ? !!o.hidden : !!(catalog().books.find(x => x.id === bookId) || {}).hidden; };
const shutFor = (u, bookId) => isShut(bookId) && !isAdminUser(u) && !(u && get('SELECT 1 x FROM ent WHERE uid=? AND book=?', u.uid, bookId));
// admin öçirgan video (bitta video `off` yoki kitobning hamma videosi `videosOff`): faqat admin va töliq paket egasi köradi
const vidOff = (v) => { if (!v) return false; const o = (overrides().books || {})[v.book] || {}, b = catalog().books.find(x => x.id === v.book) || {}; return !!(v.off || (o.videosOff ?? b.videosOff)); };
const offers = () => ({ ...catalog().offers, ...(overrides().offers || {}) });
function unitMeta(bookId, n) {
  const ov = overrides(); const b = catalog().books.find(x => x.id === bookId) || (ov.books || {})[bookId];
  if (!b) return null; const u = (b.units || []).find(x => x.n === n); if (!u) return null;
  const o = (((ov.books || {})[bookId] || {}).units || {})[n] || {};
  return { free: o.free != null ? !!o.free : !!u.free };
}
function promoOf(code, bookId) {
  const p = get('SELECT * FROM promos WHERE code=?', String(code || '').trim().toUpperCase());
  if (!p || (p.until && p.until < now()) || (p.lim && p.used >= p.lim) || (p.book && p.book !== bookId)) return null;
  return p;
}
function priceFor(uid, bookId, offer, promoCode) {
  const o = offers()[`${bookId}:${offer}`]; if (!o || !o.price || isShut(bookId)) throw bad(400, 'offer');
  let price = o.price; const have = get('SELECT offer FROM ent WHERE uid=? AND book=?', uid, bookId);
  if (have && (have.offer === 'full' || have.offer === offer)) throw bad(409, 'owned');
  const eb = offers()[`${bookId}:ebook`];
  if (have && offer === 'full' && eb) price -= eb.price;
  const p = promoCode ? promoOf(promoCode, bookId) : null;
  if (p) price = Math.round(price * (1 - p.pct / 100) / 100) * 100;
  return { price, promo: p ? p.code : null };
}
function grant(uid, book, offer, ord, by) {
  const prev = get('SELECT offer FROM ent WHERE uid=? AND book=?', uid, book);
  const of = prev && prev.offer === 'full' ? 'full' : offer;
  run('INSERT INTO ent(uid,book,offer,ts,ord,by) VALUES(?,?,?,?,?,?) ON CONFLICT(uid,book) DO UPDATE SET offer=excluded.offer, ts=excluded.ts, ord=excluded.ord, by=excluded.by', uid, book, of, now(), ord || null, by || null);
}

// ---------------------------------------------------------------- foydalanuvçi va seans
const fpOf = (uid) => sha('fp|' + PEPPER + '|' + uid).slice(0, 8);
const isAdminUser = (u) => !!u && ((u.email && ADMIN_EMAILS.includes(u.email)) || (u.phone && ADMIN_PHONES.includes(u.phone)));
const pubUser = (u) => ({ uid: u.uid, name: u.name || '', email: u.email || '', phone: u.phone || '', photo: u.photo || '', providers: JSON.parse(u.providers || '[]'), createdAt: u.created, fp: fpOf(u.uid) });
function findOrCreate(field, value, fields, provider) {
  let u = get(`SELECT * FROM users WHERE ${field}=?`, value);
  if (!u) {
    const uid = rid(20);
    run('INSERT INTO users(uid,name,email,phone,photo,providers,created) VALUES(?,?,?,?,?,?,?)', uid, fields.name || '', fields.email || null, fields.phone || null, fields.photo || '', JSON.stringify([provider]), now());
    u = get('SELECT * FROM users WHERE uid=?', uid);
  } else {
    const pr = JSON.parse(u.providers || '[]'); if (!pr.includes(provider)) pr.push(provider);
    run('UPDATE users SET providers=?, name=CASE WHEN name=\'\' THEN ? ELSE name END, photo=CASE WHEN ?<>\'\' THEN ? ELSE photo END WHERE uid=?', JSON.stringify(pr), fields.name || '', fields.photo || '', fields.photo || '', u.uid);
    u = get('SELECT * FROM users WHERE uid=?', u.uid);
  }
  return u;
}
function deviceLabel(ua = '') {
  const os = /iPhone|iPad/.test(ua) ? (/iPad/.test(ua) ? 'iPad' : 'iPhone') : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '—';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /YaBrowser/.test(ua) ? 'Yandex' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return `${br}, ${os}`;
}
function startSession(req, res, u) {
  const token = crypto.randomBytes(32).toString('base64url'); const t = now();
  run('INSERT INTO sessions(sid,pub,uid,device,created,last) VALUES(?,?,?,?,?,?)', sha(token), rid(10), u.uid, deviceLabel(req.headers['user-agent']), t, t);
  // bir vaqtda MAX_DEVICES ta qurilma: eng eski seanslar yopiladi
  const ss = all('SELECT sid FROM sessions WHERE uid=? ORDER BY last DESC', u.uid);
  ss.slice(MAX_DEVICES).forEach(s => run('DELETE FROM sessions WHERE sid=?', s.sid));
  const secure = (req.headers['x-forwarded-proto'] || '') === 'https' || SITE_URL.startsWith('https');
  res.setHeader('Set-Cookie', `xs=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${90 * 86400}${secure ? '; Secure' : ''}`);
  run('INSERT INTO events(ts,type,kind,id,uid) VALUES(?,?,?,?,?)', t, 'login', 'user', u.uid, u.uid);
}
function auth(req) {
  const m = /(?:^|;\s*)xs=([A-Za-z0-9_-]{20,})/.exec(req.headers.cookie || ''); if (!m) return null;
  const s = get('SELECT * FROM sessions WHERE sid=?', sha(m[1])); if (!s) return null;
  if (now() - s.last > 300e3) run('UPDATE sessions SET last=? WHERE sid=?', now(), s.sid);
  const u = get('SELECT * FROM users WHERE uid=?', s.uid); if (!u) return null;
  u._sid = s.sid; return u;
}
function mePayload(u) {
  if (!u) return null;
  const ent = {}; all('SELECT * FROM ent WHERE uid=?', u.uid).forEach(e => { ent[e.book] = { offer: e.offer, ts: e.ts, order: e.ord }; });
  const likes = {}; all('SELECT k, ts FROM likes WHERE uid=?', u.uid).forEach(l => { likes[l.k] = l.ts; });
  const blobs = JSON.parse(u.blobs || '{}');
  return {
    user: pubUser(u), admin: isAdminUser(u), ...(isAdminUser(u) ? { wait: get('SELECT COUNT(*) n FROM orders WHERE status=\'pending\'').n, kwait: KURS.waiting() } : {}), contracts: CONTR.pendingFor(u), ent, likes, progress: blobs.progress || {}, saves: blobs.saves || {}, vpos: blobs.vpos || {},
    orders: all('SELECT * FROM orders WHERE uid=? ORDER BY ts DESC LIMIT 100', u.uid).map(orderOut),
    sessions: all('SELECT * FROM sessions WHERE uid=? ORDER BY last DESC', u.uid).map(s => ({ sid: s.pub, device: s.device, createdAt: s.created, lastSeen: s.last, current: s.sid === u._sid })),
  };
}
const orderOut = (o) => ({ agr: CONTR.ofOrder(o.id), id: o.id, uid: o.uid, who: o.who, bookId: o.book, offer: o.offer, method: o.method, amount: o.amount, promo: o.promo, payer: o.payer, payname: o.payname || '', payat: o.payat || 0, done: o.done || 0, status: o.status, ts: o.ts });
const methods = () => [...(E.GOOGLE_CLIENT_ID ? ['google'] : []), ...((E.TELEGRAM_GATEWAY_TOKEN || E.ESKIZ_EMAIL || DEV) ? ['phone'] : []), ...(DEV ? ['dev'] : [])];

// ---------------------------------------------------------------- telefon kodi
async function sendTelegram(phone, code) {
  const r = await fetch('https://gatewayapi.telegram.org/sendVerificationMessage', { method: 'POST', headers: { Authorization: `Bearer ${E.TELEGRAM_GATEWAY_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ phone_number: phone, code, ttl: 300 }) });
  const j = await r.json().catch(() => ({})); if (!j.ok) throw bad(503, 'channel');
}
let eskizToken = null;
async function sendEskiz(phone, code) {
  const login = async () => { const r = await fetch('https://notify.eskiz.uz/api/auth/login', { method: 'POST', body: new URLSearchParams({ email: E.ESKIZ_EMAIL, password: E.ESKIZ_PASSWORD }) }); const j = await r.json(); eskizToken = j.data && j.data.token; };
  if (!eskizToken) await login();
  const send = () => fetch('https://notify.eskiz.uz/api/message/sms/send', { method: 'POST', headers: { Authorization: `Bearer ${eskizToken}` }, body: new URLSearchParams({ mobile_phone: phone.replace('+', ''), message: `Expert platformasi: tasdiqlaş kodi ${code}`, from: E.ESKIZ_FROM || '4546' }) });
  let r = await send(); if (r.status === 401) { await login(); r = await send(); }
  if (!r.ok) throw bad(503, 'channel');
}

// ---- adminga xabar (ixtiyoriy): .env da TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID bölsa, yangi tölov sörovi Telegramga yoziladi.
// Xabarda şaxsiy maʼlumot yöq: faqat buyurtma raqami, kitob, summa va karta oxirgi 4 raqami.
const TG = E.TELEGRAM_BOT_TOKEN && E.TELEGRAM_CHAT_ID ? { url: `https://api.telegram.org/bot${E.TELEGRAM_BOT_TOKEN}/sendMessage`, chat: E.TELEGRAM_CHAT_ID } : null;
let tgLast = null;
async function tgNotify(text) {
  if (!TG) return false;
  try { const r = await fetch(TG.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: TG.chat, text, disable_web_page_preview: true }), signal: AbortSignal.timeout(8000) }); tgLast = r.ok ? 'ok' : 'http ' + r.status; } catch { tgLast = 'aloqa'; }
  if (tgLast !== 'ok') console.error(new Date().toISOString(), 'telegram xabarnomasi:', tgLast); return tgLast === 'ok';
}

// ---------------------------------------------------------------- pullik matn: körinmas iz
const Z0 = '\u200B', Z1 = '\u200C', ZM = '\u2060';
const fpMark = (hex) => ZM + [...hex].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join('').replace(/0/g, Z0).replace(/1/g, Z1) + ZM;
const fpEmbed = (html, hex) => { const m = fpMark(hex); return html.replace(/(<(?:p|li)(?:\s[^>]*)?>)([^<]{14,}?)(\s)/g, (x, tag, head, sp) => tag + head + m + sp); };
function unitFile(bookId, n) {
  const nn = String(n).padStart(2, '0');
  const custom = kvGet(`content.${bookId}.${n}`); if (custom != null) return custom;
  for (const f of [path.join(DATA, 'content', bookId, nn + '.html'), path.join(SITE, 'content', bookId, nn + '.html')]) if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  return null;
}

// ---------------------------------------------------------------- HTTP yordamçilari
const bad = (status, code, extra) => Object.assign(new Error(code), { status, code, extra });
const json = (res, obj, status = 200) => { const b = JSON.stringify(obj); res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' }); res.end(b); };
function body(req, max = 3e6) {
  return new Promise((ok, no) => {
    let n = 0; const ch = [];
    let over = false;
    req.on('data', d => { n += d.length; if (n > max) { if (!over) { over = true; no(bad(413, 'large')); } } else if (!over) ch.push(d); });
    req.on('end', () => { if (over) return; try { ok(ch.length ? JSON.parse(Buffer.concat(ch).toString('utf8')) : {}); } catch { no(bad(400, 'json')); } });
    req.on('error', no);
  });
}
const ipOf = (req) => String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const need = (u) => { if (!u) throw bad(401, 'auth'); return u; };
const needAdmin = (u) => { if (!isAdminUser(u)) throw bad(403, 'admin'); return u; };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.pdf': 'application/pdf', '.wasm': 'application/wasm', '.vtt': 'text/vtt; charset=utf-8', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.gif': 'image/gif' };
const HIDDEN = /^\/(backend|server|android|deploy)(\/|$)|\/\.|\.(md|py|mjs|sh|env|db)$/i;
function sendFile(req, res, file, cache) {
  let st; try { st = fs.statSync(file); } catch { return false; }
  if (!st.isFile()) return false;
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const etag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`;
  const h = { 'Content-Type': type, 'Cache-Control': cache, ETag: etag, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Accept-Ranges': 'bytes' };
  if (type.startsWith('text/html')) { h['X-Frame-Options'] = 'SAMEORIGIN'; h['Strict-Transport-Security'] = 'max-age=31536000'; }
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); res.end(); return true; }
  const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (rg && (rg[1] || rg[2])) {
    let s = rg[1] ? Number(rg[1]) : st.size - Number(rg[2]), e = rg[1] && rg[2] ? Number(rg[2]) : st.size - 1;
    if (s < 0) s = 0; if (e >= st.size) e = st.size - 1;
    if (s > e) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); res.end(); return true; }
    res.writeHead(206, { ...h, 'Content-Range': `bytes ${s}-${e}/${st.size}`, 'Content-Length': e - s + 1 });
    if (req.method === 'HEAD') res.end(); else fs.createReadStream(file, { start: s, end: e }).pipe(res);
    return true;
  }
  res.writeHead(200, { ...h, 'Content-Length': st.size });
  if (req.method === 'HEAD') res.end(); else fs.createReadStream(file).pipe(res);
  return true;
}
// interaktiv ilova sahifalariga himoya skripti qöşiladi (GitHub'dagi nusxasi özgarmaydi)
const GUARD = '<script src="/assets/js/webguard.js" defer></script>';
function sendWeb(req, res, file) {
  let html, st; try { st = fs.statSync(file); if (!st.isFile()) return false; html = fs.readFileSync(file, 'utf8'); } catch { return false; }
  const etag = `"g1-${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, h = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ETag: etag, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Strict-Transport-Security': 'max-age=31536000' };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); res.end(); return true; }
  const i = html.lastIndexOf('</body>'), b = Buffer.from(i < 0 ? html + GUARD : html.slice(0, i) + GUARD + html.slice(i)); res.writeHead(200, { ...h, 'Content-Length': b.length }); res.end(req.method === 'HEAD' ? undefined : b); return true;
}
function serveStatic(req, res, pathname) {
  let p; try { p = decodeURIComponent(pathname); } catch { p = '/'; }
  let root = SITE;
  if (p === '/web') { res.writeHead(301, { Location: '/web/' }); return res.end(); }
  if (p.startsWith('/web/')) { root = WEB; p = p.slice(4); if (/^\/(platforma|\.git)(\/|$)/.test(p)) { res.writeHead(404); return res.end('Not found'); } }
  { const cm = root === SITE && /^\/content\/([\w-]+)\//.exec(p); if (cm && isShut(cm[1])) { res.writeHead(404); return res.end('Not found'); } }
  if (p.includes('\0') || HIDDEN.test(p)) { res.writeHead(404); return res.end('Not found'); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root + path.sep)) { res.writeHead(404); return res.end('Not found'); }
  if (root === WEB && !path.extname(p) && fs.existsSync(path.join(file, 'index.html'))) { res.writeHead(301, { Location: '/web' + p + '/' }); return res.end(); }
  if (root === WEB && path.extname(file) === '.html' && sendWeb(req, res, file)) return;
  const longCache = /^\/assets\/(fonts|vendor|img)\//.test(p) || /^\/media\//.test(p) || /^\/content\/[^/]+\/img\//.test(p);
  if (sendFile(req, res, file, longCache ? 'public, max-age=604800' : 'no-cache')) return;
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found');
}

// ---------------------------------------------------------------- API
const R = {};
R['GET /api/boot'] = (req, res, u) => json(res, { ok: true, methods: methods(), googleClientId: E.GOOGLE_CLIENT_ID || '', overrides: overrides(), pending: pendingVideos(), course: KURS.level(), quiz: QUIZ.index(), me: mePayload(u) });

R['POST /api/auth/google'] = async (req, res, u, b) => {
  if (!E.GOOGLE_CLIENT_ID) throw bad(400, 'off');
  if (limited('g|' + ipOf(req), 20, 600)) throw bad(429, 'rate');
  const tok = String(b.access_token || ''); if (!/^[\w.-]{20,4096}$/.test(tok)) throw bad(400, 'token');
  // token aynan bizning Client ID uçun berilganini Google'dan tekşiramiz
  const info = await (await fetch('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(tok))).json().catch(() => ({}));
  if (info.aud !== E.GOOGLE_CLIENT_ID || !info.email || String(info.email_verified) !== 'true') throw bad(401, 'google');
  const prof = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + tok } })).json().catch(() => ({}));
  const email = String(info.email).toLowerCase();
  const user = findOrCreate('email', email, { email, name: String(prof.name || email.split('@')[0]).slice(0, 80), photo: /^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(prof.picture || '') ? prof.picture : '' }, 'google');
  startSession(req, res, user); user._sid = null; json(res, { me: mePayload(auth({ headers: { cookie: res.getHeader('Set-Cookie').split(';')[0] } })) });
};
R['POST /api/auth/code/send'] = async (req, res, u, b) => {
  const phone = String(b.phone || ''), channel = b.channel === 'sms' ? 'sms' : 'telegram';
  if (!PHONE_RE.test(phone)) throw bad(400, 'phone');
  if (!methods().includes('phone')) throw bad(400, 'off');
  const t = now(); const o = get('SELECT * FROM otp WHERE phone=?', phone);
  if (o && o.locked > t) return json(res, { error: 'locked', minutes: Math.ceil((o.locked - t) / 60000) });
  if (o && o.last && t - o.last < 30000) return json(res, { error: 'wait', seconds: Math.ceil((30000 - (t - o.last)) / 1000) });
  if (limited('otp-ip|' + ipOf(req), 8, 3600) || limited('otp-ph|' + phone, 5, 3600)) return json(res, { error: 'locked', minutes: 60 });
  const code = String(crypto.randomInt(100000, 1000000));
  run('INSERT INTO otp(phone,hash,exp,tries,locked,last,channel) VALUES(?,?,?,0,0,?,?) ON CONFLICT(phone) DO UPDATE SET hash=excluded.hash, exp=excluded.exp, tries=0, last=excluded.last, channel=excluded.channel', phone, hmac(phone + '|' + code), t + 300e3, t, channel);
  if (DEV && !E.TELEGRAM_GATEWAY_TOKEN && !E.ESKIZ_EMAIL) return json(res, { sent: true, channel, demoCode: code });
  if (channel === 'telegram' && E.TELEGRAM_GATEWAY_TOKEN) await sendTelegram(phone, code);
  else if (E.ESKIZ_EMAIL) await sendEskiz(phone, code);
  else if (E.TELEGRAM_GATEWAY_TOKEN) await sendTelegram(phone, code);
  json(res, { sent: true, channel });
};
R['POST /api/auth/code/verify'] = (req, res, u, b) => {
  const phone = String(b.phone || ''), code = String(b.code || '');
  if (!PHONE_RE.test(phone) || !/^\d{6}$/.test(code)) return json(res, { error: 'wrong', left: 0 });
  const t = now(); const o = get('SELECT * FROM otp WHERE phone=?', phone);
  if (!o || o.exp < t) return json(res, { error: 'expired' });
  if (o.locked > t) return json(res, { error: 'locked', minutes: Math.ceil((o.locked - t) / 60000) });
  if (!crypto.timingSafeEqual(Buffer.from(o.hash), Buffer.from(hmac(phone + '|' + code)))) {
    const tries = o.tries + 1;
    if (tries >= 5) { run('UPDATE otp SET tries=?, locked=? WHERE phone=?', tries, t + 900e3, phone); return json(res, { error: 'locked', minutes: 15 }); }
    run('UPDATE otp SET tries=? WHERE phone=?', tries, phone); return json(res, { error: 'wrong', left: 5 - tries });
  }
  run('DELETE FROM otp WHERE phone=?', phone);
  const user = findOrCreate('phone', phone, { phone }, o.channel === 'sms' ? 'sms' : 'telegram');
  startSession(req, res, user); json(res, { me: mePayload(auth({ headers: { cookie: res.getHeader('Set-Cookie').split(';')[0] } })) });
};
if (DEV) R['POST /api/auth/dev'] = (req, res, u, b) => { const email = String(b.email || '').toLowerCase(); const user = findOrCreate('email', email, { email, name: b.name || email.split('@')[0] }, 'google'); startSession(req, res, user); json(res, { me: mePayload(auth({ headers: { cookie: res.getHeader('Set-Cookie').split(';')[0] } })) }); };
R['POST /api/auth/logout'] = (req, res, u) => { if (u) run('DELETE FROM sessions WHERE sid=?', u._sid); res.setHeader('Set-Cookie', 'xs=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'); json(res, { ok: true }); };
R['POST /api/auth/logout-others'] = (req, res, u) => { need(u); run('DELETE FROM sessions WHERE uid=? AND sid<>?', u.uid, u._sid); json(res, { me: mePayload(u) }); };
R['POST /api/profile'] = (req, res, u, b) => { need(u); if (typeof b.name === 'string') run('UPDATE users SET name=? WHERE uid=?', b.name.trim().slice(0, 80), u.uid); const nu = get('SELECT * FROM users WHERE uid=?', u.uid); nu._sid = u._sid; json(res, { me: mePayload(nu) }); };
R['POST /api/account/delete'] = (req, res, u) => {
  need(u); KURS.forget(u.uid); tx(() => { for (const tname of ['sessions', 'ent', 'likes']) run(`DELETE FROM ${tname} WHERE uid=?`, u.uid); run('UPDATE orders SET who=\'\', payer=\'\', payname=\'\' WHERE uid=?', u.uid); run('UPDATE events SET uid=\'deleted\' WHERE uid=?', u.uid); run('DELETE FROM users WHERE uid=?', u.uid); });
  res.setHeader('Set-Cookie', 'xs=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'); json(res, { ok: true });
};
// progress, saqlanganlar, video joyi — foydalanuvçining öz maʼlumoti (kiçik JSON)
R['POST /api/blob'] = (req, res, u, b) => {
  need(u); if (!['progress', 'saves', 'vpos'].includes(b.k) || typeof b.v !== 'object' || !b.v) throw bad(400, 'blob');
  const s = JSON.stringify(b.v); if (s.length > 400000) throw bad(413, 'large');
  const blobs = JSON.parse(u.blobs || '{}'); blobs[b.k] = b.v; run('UPDATE users SET blobs=? WHERE uid=?', JSON.stringify(blobs), u.uid); json(res, { ok: true });
};
R['POST /api/like'] = (req, res, u, b) => {
  need(u); const k = `${b.kind}:${b.id}`; if (!/^[a-z]{2,10}:[\w/.:-]{1,80}$/.test(k)) throw bad(400, 'key');
  const had = get('SELECT 1 x FROM likes WHERE uid=? AND k=?', u.uid, k);
  if (had) run('DELETE FROM likes WHERE uid=? AND k=?', u.uid, k); else { run('INSERT INTO likes(uid,k,ts) VALUES(?,?,?)', u.uid, k, now()); run('INSERT INTO events(ts,type,kind,id,uid) VALUES(?,?,?,?,?)', now(), 'like', String(b.kind), String(b.id), u.uid); }
  json(res, { liked: !had });
};
R['GET /api/counts'] = (req, res, u, b, sp) => {
  const kind = sp.get('kind') || '', id = sp.get('id') || '';
  const c = (type) => get('SELECT COUNT(*) n FROM events WHERE kind=? AND id=? AND type=?', kind, id, type).n;
  json(res, { views: c('view'), shares: c('share'), likes: get('SELECT COUNT(*) n FROM likes WHERE k=?', `${kind}:${id}`).n });
};
R['POST /api/track'] = (req, res, u, b) => {
  if (!['view', 'share', 'complete'].includes(b.type) || !/^[a-z]{2,10}$/.test(b.kind || '') || !/^[\w/.:-]{1,80}$/.test(String(b.id || ''))) throw bad(400, 'ev');
  if (isAdminUser(u)) return json(res, { ok: true }); // adminning öz faolligi statistikaga kirmaydi
  const who = u ? u.uid : visitorOf(req);
  // bir kişi bir narsani soatiga bir marta «körgan» hisoblanadi — hisoblagiçni sunʼiy oşirib bölmaydi
  if (!limited(`tr|${who}|${b.type}|${b.kind}|${b.id}`, 1, 3600) && !limited('tr-ip|' + ipOf(req), 600, 3600)) run('INSERT INTO events(ts,type,kind,id,uid) VALUES(?,?,?,?,?)', now(), b.type, b.kind, String(b.id), who);
  json(res, { ok: true });
};
const SEC = new Set(['copy', 'menu', 'print', 'save', 'devtools', 'screenshot', 'pip', 'ext']);
R['POST /api/sec'] = (req, res, u, b) => {
  if (u && SEC.has(b.type) && !limited(`sec|${u.uid}|${b.type}`, 1, 60)) run('INSERT INTO events(ts,type,kind,id,uid,ua) VALUES(?,?,?,?,?,?)', now(), 'sec', b.type, String(b.where || '').slice(0, 80), u.uid, String(req.headers['user-agent'] || '').slice(0, 160));
  json(res, { ok: true });
};
R['GET /api/unit'] = (req, res, u, b, sp) => {
  const bookId = sp.get('book') || '', n = Number(sp.get('n'));
  if (!ID_RE.test(bookId) || !Number.isInteger(n) || n < 0 || n > 300) throw bad(400, 'unit');
  const meta = unitMeta(bookId, n); if (!meta) throw bad(404, 'unit'); if (shutFor(u, bookId)) return json(res, { locked: 'closed' });
  const admin = isAdminUser(u);
  if (!meta.free && !admin) {
    if (!u) return json(res, { locked: 'paid' });
    if (!get('SELECT 1 x FROM ent WHERE uid=? AND book=?', u.uid, bookId)) return json(res, { locked: 'paid' });
    // ommaviy köçirib olişga qarşi: soatiga 40, kuniga 120 mavzu
    if (limited(`unit-h|${u.uid}`, 40, 3600) || limited(`unit-d|${u.uid}`, 120, 86400)) { run('INSERT INTO events(ts,type,kind,id,uid) VALUES(?,?,?,?,?)', now(), 'sec', 'ratelimit', `${bookId}/${n}`, u.uid); return json(res, { locked: 'rate' }); }
  }
  let html = unitFile(bookId, n); if (html == null) return json(res, { locked: 'server' });
  html = html.replace(/(src=")img\//g, `$1api/cimg/${bookId}/`);
  json(res, { html: u ? fpEmbed(html, fpOf(u.uid)) : html });
};
R['GET /api/promo'] = (req, res, u, b, sp) => { need(u); if (limited('promo|' + u.uid, 20, 600)) throw bad(429, 'rate'); const p = promoOf(sp.get('code'), sp.get('book')); json(res, p ? { code: p.code, pct: p.pct } : { none: true }); };
R['POST /api/checkout'] = (req, res, u, b) => {
  need(u); if (b.method !== 'card') throw bad(400, 'method');
  if (!ID_RE.test(b.bookId || '') || !/^[a-z]{2,10}$/.test(b.offer || '')) throw bad(400, 'offer');
  const { price, promo } = priceFor(u.uid, b.bookId, b.offer, b.promo);
  const saveAgr = CONTR.checkBuyer(u, b); // şartnoma tasdiqlanmagan yoki matn özgargan bölsa — 409
  const pend = all('SELECT book, offer FROM orders WHERE uid=? AND status=\'pending\'', u.uid);
  if (pend.some(o => o.book === b.bookId && o.offer === b.offer)) throw bad(409, 'dup');
  if (pend.length >= 5) throw bad(429, 'orders');
  const payname = String(b.payname || '').replace(/[^\p{L}\p{M}\s.'’ʼʻ‘`-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80), payer = /^\d{4}$/.test(String(b.payer || '')) ? String(b.payer) : '';
  const pa = Math.round(Number(b.payat)); const payat = pa > now() - 30 * 864e5 && pa < now() + 6e5 ? Math.min(pa, now()) : null;
  const id = 'K' + crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8);
  tx(() => { run('INSERT INTO orders(id,uid,who,book,offer,method,amount,promo,payer,status,ts,payname,payat) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)', id, u.uid, (u.name || u.phone || u.email || '').slice(0, 80) + (u.name && (u.phone || u.email) ? ` (${u.phone || u.email})` : ''), b.bookId, b.offer, 'card', price, promo, payer, 'pending', now(), payname, payat); saveAgr(id, req); });
  const bk = catalog().books.find(x => x.id === b.bookId); tgNotify(`Yangi tölov sörovi ${id}\n${bk ? uz(bk.title) : b.bookId}${b.offer === 'full' ? ' (töliq paket)' : ''}\n${String(price).replace(/\B(?=(\d{3})+$)/g, ' ')} söm${payer ? `, karta *${payer}` : ''}${payat ? `, ${new Date(payat + 5 * 36e5).toISOString().slice(11, 16)} da ötkazilgan` : ''}\n${SITE_URL}/#/admin/tolovlar`);
  json(res, { manual: true, order: id, me: mePayload(u) });
};

// ---- boşqaruv
R['GET /api/admin/users'] = (req, res, u) => {
  needAdmin(u); const ent = {}; all('SELECT uid, book FROM ent').forEach(e => { (ent[e.uid] = ent[e.uid] || []).push(e.book); });
  const last = {}; all('SELECT uid, MAX(last) l FROM sessions GROUP BY uid').forEach(s => { last[s.uid] = s.l; });
  json(res, { users: all('SELECT * FROM users ORDER BY created DESC LIMIT 2000').map(x => ({ ...pubUser(x), books: ent[x.uid] || [], lastSeen: last[x.uid] || 0 })) });
};
R['POST /api/admin/grant'] = (req, res, u, b) => { needAdmin(u); if (!get('SELECT 1 x FROM users WHERE uid=?', b.uid) || !ID_RE.test(b.bookId || '')) throw bad(400, 'arg'); run('DELETE FROM ent WHERE uid=? AND book=?', b.uid, b.bookId); grant(b.uid, b.bookId, b.offer === 'ebook' ? 'ebook' : 'full', null, u.uid); json(res, { ok: true }); };
R['POST /api/admin/revoke'] = (req, res, u, b) => { needAdmin(u); run('DELETE FROM ent WHERE uid=? AND book=?', String(b.uid), String(b.bookId)); json(res, { ok: true }); };
R['GET /api/admin/orders'] = (req, res, u) => { needAdmin(u); json(res, { orders: all('SELECT * FROM orders ORDER BY ts DESC LIMIT 1000').map(orderOut) }); };
R['POST /api/admin/order/confirm'] = (req, res, u, b) => {
  needAdmin(u);
  tx(() => {
    const o = get('SELECT * FROM orders WHERE id=?', String(b.id)); if (!o || o.status !== 'pending') throw bad(409, 'order');
    run('UPDATE orders SET status=\'paid\', done=?, by=? WHERE id=?', now(), u.uid, o.id);
    grant(o.uid, o.book, o.offer, o.id, u.uid);
    if (o.promo) run('UPDATE promos SET used=used+1 WHERE code=?', o.promo);
    run('INSERT INTO events(ts,type,kind,id,uid,amount) VALUES(?,?,?,?,?,?)', now(), 'purchase', 'book', o.book, o.uid, o.amount);
  });
  json(res, { ok: true });
};
R['POST /api/admin/order/reject'] = (req, res, u, b) => { needAdmin(u); const r = run('UPDATE orders SET status=\'rejected\', done=?, by=? WHERE id=? AND status=\'pending\'', now(), u.uid, String(b.id)); if (!r.changes) throw bad(409, 'order'); json(res, { ok: true }); };
// röyxatdan öçiriş: faqat rad etilgan sörov. Tasdiqlangan tölov (tuşum, kiriş huquqi) va kutayotgan sörov öçmaydi; xaridor tasdiqlagan şartnoma nusxasi bazada qoladi
R['POST /api/admin/order/delete'] = (req, res, u, b) => { needAdmin(u); const r = run('DELETE FROM orders WHERE id=? AND status=\'rejected\'', String(b.id)); if (!r.changes) throw bad(409, 'order'); json(res, { ok: true }); };
R['POST /api/admin/overrides'] = (req, res, u, b) => { needAdmin(u); if (typeof b.overrides !== 'object' || !b.overrides) throw bad(400, 'arg'); kvSet('overrides', b.overrides); json(res, { ok: true }); };
R['GET /api/admin/content'] = (req, res, u, b, sp) => { needAdmin(u); json(res, { html: kvGet(`content.${sp.get('book')}.${Number(sp.get('n'))}`) }); };
R['POST /api/admin/content'] = (req, res, u, b) => { needAdmin(u); if (!ID_RE.test(b.bookId || '') || !Number.isInteger(b.n)) throw bad(400, 'arg'); kvSet(`content.${b.bookId}.${b.n}`, String(b.html || '')); json(res, { ok: true }); };
// muallif surati: ommaviy omborga emas, faqat server bazasiga yoziladi (admin istalgan payt olib taşlay oladi); yopiq kitobda mehmonga berilmaydi
R['GET /api/author'] = (req, res, u, b, sp) => {
  const id = sp.get('book') || ''; const a = ID_RE.test(id) && !shutFor(u, id) ? kvGet(`author.${id}`) : null; if (!a) throw bad(404, 'author');
  const buf = Buffer.from(a.data, 'base64'); res.writeHead(200, { 'Content-Type': a.type, 'Content-Length': buf.length, 'Cache-Control': 'private, max-age=600', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' }); res.end(buf);
};
R['POST /api/admin/author'] = (req, res, u, b) => {
  needAdmin(u); const id = String(b.book || ''); if (!ID_RE.test(id)) throw bad(400, 'arg');
  if (!b.data) { run('DELETE FROM kv WHERE k=?', `author.${id}`); return json(res, { ok: true, v: 0 }); }
  const m = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data)); if (!m || m[2].length > 8e5) throw bad(400, 'image');
  const h = Buffer.from(m[2].slice(0, 24), 'base64'), ok = m[1] === 'image/webp' ? h.toString('latin1', 0, 4) === 'RIFF' && h.toString('latin1', 8, 12) === 'WEBP' : m[1] === 'image/png' ? h.readUInt32BE(0) === 0x89504e47 : h[0] === 0xff && h[1] === 0xd8; if (!ok) throw bad(400, 'image');
  kvSet(`author.${id}`, { type: m[1], data: m[2] }); json(res, { ok: true, v: now() });
};
R['GET /api/admin/promos'] = (req, res, u) => { needAdmin(u); json(res, { promos: all('SELECT * FROM promos ORDER BY code').map(p => ({ code: p.code, pct: p.pct, book: p.book, limit: p.lim, used: p.used, until: p.until })) }); };
R['POST /api/admin/promo/save'] = (req, res, u, b) => { needAdmin(u); const p = b.promo || {}; const code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9_-]/g, ''); if (code.length < 3) throw bad(400, 'code'); run('INSERT INTO promos(code,pct,book,lim,used,until) VALUES(?,?,?,?,0,?) ON CONFLICT(code) DO UPDATE SET pct=excluded.pct, book=excluded.book, lim=excluded.lim, until=excluded.until', code, Math.min(100, Math.max(1, Number(p.pct) || 0)), p.book || null, Number(p.limit) || 0, p.until || null); json(res, { ok: true }); };
R['POST /api/admin/promo/delete'] = (req, res, u, b) => { needAdmin(u); run('DELETE FROM promos WHERE code=?', String(b.code)); json(res, { ok: true }); };
R['GET /api/admin/sec'] = (req, res, u) => {
  needAdmin(u);
  json(res, { events: all('SELECT e.ts, e.kind type, e.id "where", e.uid, u.name, u.phone, u.email FROM events e LEFT JOIN users u ON u.uid=e.uid WHERE e.type=\'sec\' ORDER BY e.ts DESC LIMIT 400').map(e => ({ ts: e.ts, type: e.type, where: e.where, uid: e.uid, user: e.name || e.phone || e.email || '' })) });
};
R['POST /api/admin/trace'] = (req, res, u, b) => {
  needAdmin(u); const codes = (b.codes || []).filter(c => /^[0-9a-f]{8}$/.test(c)).slice(0, 10);
  json(res, { users: codes.length ? all('SELECT * FROM users').filter(x => codes.includes(fpOf(x.uid))).map(x => ({ uid: x.uid, name: x.name, phone: x.phone || '', email: x.email || '', fp: fpOf(x.uid) })) : [] });
};
R['GET /api/admin/stats'] = (req, res, u, b, sp) => {
  needAdmin(u); const days = Math.min(365, Math.max(1, Number(sp.get('days')) || 30)); const since = now() - days * 86400e3;
  const daily = {}; for (let i = days - 1; i >= 0; i--) daily[today(now() - i * 86400e3)] = { views: 0, likes: 0, purchases: 0, revenue: 0 };
  all('SELECT date(ts/1000, \'unixepoch\') d, type, COUNT(*) n, SUM(amount) s FROM events WHERE ts>=? AND type IN (\'view\',\'like\',\'purchase\') GROUP BY d, type', since).forEach(r => { const x = daily[r.d]; if (!x) return; if (r.type === 'view') x.views = r.n; if (r.type === 'like') x.likes = r.n; if (r.type === 'purchase') { x.purchases = r.n; x.revenue = r.s || 0; } });
  const top = all('SELECT kind || \':\' || id k, COUNT(*) n FROM events WHERE ts>=? AND type=\'view\' GROUP BY k ORDER BY n DESC LIMIT 10', since).map(r => [r.k, r.n]);
  const one = (sql) => get(sql).n || 0;
  json(res, { daily, top, totals: { users: one('SELECT COUNT(*) n FROM users'), views: one('SELECT COUNT(*) n FROM events WHERE type=\'view\''), likes: one('SELECT COUNT(*) n FROM likes'), shares: one('SELECT COUNT(*) n FROM events WHERE type=\'share\''), revenue: one('SELECT COALESCE(SUM(amount),0) n FROM orders WHERE status=\'paid\''), orders: one('SELECT COUNT(*) n FROM orders') } });
};

// ---------------------------------------------------------------- statistika: onlayn, tashrif, kitoblar va sotuvlar
// Kunlar Toşkent vaqti böyiça. Kirmagan mehmon IP + brauzer + kun xeşi bilan ajratiladi (IP özi saqlanmaydi, ertasi kuni xeş boşqa).
const TZ = (Number(E.TZ_OFFSET_MIN) || 300) * 60e3;
const dayOf = (t = now()) => new Date(t + TZ).toISOString().slice(0, 10);
const dayStart = (d) => Date.parse(d + 'T00:00:00Z') - TZ;
const visitorOf = (req) => 'v:' + sha('v|' + PEPPER + '|' + ipOf(req) + '|' + String(req.headers['user-agent'] || '').slice(0, 200) + '|' + dayOf()).slice(0, 16);
const ONLINE = new Map(), SEEN = new Map(), PINGS = new Map();
const ONLINE_MS = 130e3;
R['POST /api/ping'] = (req, res, u, b) => {
  const t = now(), ip = ipOf(req); let r = PINGS.get(ip);
  if (!r || r.exp < t) { r = { n: 0, exp: t + 60e3 }; PINGS.set(ip, r); }
  if (++r.n > 30 || isAdminUser(u)) return json(res, { ok: true });
  const who = u ? u.uid : visitorOf(req);
  const book = typeof b.book === 'string' && catalog().books.some(x => x.id === b.book) ? b.book : '';
  if (ONLINE.size < 20000 || ONLINE.has(who)) ONLINE.set(who, { t, book, user: !!u });
  const k = who + '|' + dayOf(t);
  if (!SEEN.has(k) && SEEN.size < 200000) {
    SEEN.set(k, 1);
    if (!get('SELECT 1 x FROM events WHERE ts>=? AND type=\'visit\' AND uid=?', dayStart(dayOf(t)), who)) run('INSERT INTO events(ts,type,kind,id,uid) VALUES(?,?,?,?,?)', t, 'visit', u ? 'user' : 'guest', book, who);
  }
  json(res, { ok: true });
};
setInterval(() => { const t = now(), d = '|' + dayOf(t); for (const [k, v] of ONLINE) if (t - v.t > ONLINE_MS) ONLINE.delete(k); for (const [k, v] of PINGS) if (v.exp < t) PINGS.delete(k); for (const k of SEEN.keys()) if (!k.endsWith(d)) SEEN.delete(k); }, 60e3).unref();
function onlineNow() {
  const t = now(), o = { total: 0, users: 0, guests: 0, books: {} };
  for (const v of ONLINE.values()) { if (t - v.t > ONLINE_MS) continue; o.total++; v.user ? o.users++ : o.guests++; if (v.book) o.books[v.book] = (o.books[v.book] || 0) + 1; }
  return o;
}
R['GET /api/admin/online'] = (req, res, u) => { needAdmin(u); json(res, onlineNow()); };
R['POST /api/admin/shares'] = (req, res, u, b) => {
  needAdmin(u); const ids = new Set(catalog().books.map(x => x.id)); const out = {};
  for (const [k, v] of Object.entries(b.shares || {})) { const n = Math.round(Number(v) * 10) / 10; if (ids.has(k) && n >= 0 && n <= 100) out[k] = n; }
  kvSet('shares', out); json(res, { ok: true, shares: out });
};
R['GET /api/admin/report'] = (req, res, u, b, sp) => {
  needAdmin(u);
  const D = /^\d{4}-\d{2}-\d{2}$/, f = sp.get('from') || '', g = sp.get('to') || '';
  const to = D.test(g) ? g : dayOf(), from = D.test(f) ? f : dayOf(now() - 29 * 86400e3);
  let t0 = dayStart(from); const t1 = dayStart(to) + 86400e3;
  if (!(t1 > t0)) throw bad(400, 'range');
  if (t1 - t0 > 400 * 86400e3) t0 = t1 - 400 * 86400e3;
  const cat = catalog(), ids = cat.books.map(x => x.id), vbook = Object.fromEntries((cat.videos || []).map(v => [v.id, v.book]));
  const bookOf = (kind, id) => kind === 'book' ? id : kind === 'video' ? vbook[id] : String(id).split('/')[0];
  const days = {}; for (let t = t0; t < t1; t += 86400e3) days[dayOf(t)] = { v: new Set(), u: new Set(), visitors: 0, users: 0, newUsers: 0, sales: 0, revenue: 0 };
  const per = {}; for (const id of ids) per[id] = { readers: new Set(), readerUsers: new Set(), book: 0, units: 0, completes: 0, videos: 0, labs: 0, tests: 0, audio: 0, sales: 0, revenue: 0, free: 0, grants: 0, offers: {}, owners: 0, ownersFull: 0 };
  const active = new Set(), unitTop = {};
  for (const e of all('SELECT ts, type, kind, id, uid FROM events WHERE ts>=? AND ts<? AND type IN (\'visit\',\'view\',\'complete\')', t0, t1)) {
    const d = days[dayOf(e.ts)]; const user = e.uid && !e.uid.startsWith('v:') && !e.uid.startsWith('ip:') && e.uid !== 'anon';
    if (d && e.uid && e.uid !== 'anon') { d.v.add(e.uid); if (user) d.u.add(e.uid); }
    if (user) active.add(e.uid);
    if (e.type === 'visit') continue;
    const p = per[bookOf(e.kind, e.id)]; if (!p) continue;
    if (e.uid && e.uid !== 'anon') { p.readers.add(e.uid); if (user) p.readerUsers.add(e.uid); }
    if (e.type === 'complete') { if (e.kind === 'unit') p.completes++; continue; }
    if (e.kind === 'book') p.book++; else if (e.kind === 'unit') { p.units++; unitTop[e.id] = (unitTop[e.id] || 0) + 1; } else if (e.kind === 'video') p.videos++; else if (e.kind === 'lab') p.labs++; else if (e.kind === 'test') p.tests++; else if (e.kind === 'audio') p.audio++;
  }
  const sales = all('SELECT * FROM orders WHERE status=\'paid\' AND COALESCE(done, ts)>=? AND COALESCE(done, ts)<? ORDER BY COALESCE(done, ts) DESC LIMIT 5000', t0, t1).map(o => ({ ...orderOut(o), done: o.done || o.ts }));
  for (const o of sales) {
    const p = per[o.bookId], d = days[dayOf(o.done)]; if (!p) continue;
    if (o.amount > 0) { p.sales++; p.revenue += o.amount; const x = (p.offers[o.offer] = p.offers[o.offer] || { n: 0, sum: 0 }); x.n++; x.sum += o.amount; if (d) { d.sales++; d.revenue += o.amount; } } else p.free++;
  }
  for (const e of all('SELECT book, COUNT(*) n FROM ent WHERE ord IS NULL AND ts>=? AND ts<? GROUP BY book', t0, t1)) if (per[e.book]) per[e.book].grants = e.n;
  for (const e of all('SELECT book, offer, COUNT(*) n FROM ent GROUP BY book, offer')) if (per[e.book]) { per[e.book].owners += e.n; if (e.offer === 'full' || e.offer === 'inst') per[e.book].ownersFull += e.n; }
  for (const x of all('SELECT created FROM users WHERE created>=? AND created<?', t0, t1)) { const d = days[dayOf(x.created)]; if (d) d.newUsers++; }
  const months = {};
  for (const o of all('SELECT book, amount, COALESCE(done, ts) t FROM orders WHERE status=\'paid\' AND amount>0')) { const m = dayOf(o.t).slice(0, 7), mm = (months[m] = months[m] || {}), x = (mm[o.book] = mm[o.book] || { n: 0, sum: 0 }); x.n++; x.sum += o.amount; }
  let visits = 0, newUsers = 0;
  const daily = Object.fromEntries(Object.entries(days).map(([k, d]) => { visits += d.v.size; newUsers += d.newUsers; return [k, { visitors: d.v.size, users: d.u.size, newUsers: d.newUsers, sales: d.sales, revenue: d.revenue }]; }));
  const books = Object.fromEntries(Object.entries(per).map(([k, p]) => [k, { ...p, readers: p.readers.size, readerUsers: p.readerUsers.size }]));
  json(res, {
    from: dayOf(t0), to, online: onlineNow(), daily, books, months, sales, shares: kvGet('shares', {}),
    units: Object.entries(unitTop).sort((a, b) => b[1] - a[1]).slice(0, 40),
    totals: { visits, active: active.size, newUsers, users: get('SELECT COUNT(*) n FROM users').n, pending: get('SELECT COUNT(*) n FROM orders WHERE status=\'pending\'').n, sales: Object.values(per).reduce((s, p) => s + p.sales, 0), revenue: Object.values(per).reduce((s, p) => s + p.revenue, 0) },
  });
};

// pullik boblarning rasmlari: ommaviy papkada bölsa — hammaga, yopiq papkadagisi — faqat kitobi borlarga
function contentImage(req, res, u, bookId, file) {
  if (!ID_RE.test(bookId) || !/^[\w.-]{1,80}\.(webp|png|jpg|jpeg|gif|svg)$/i.test(file) || shutFor(u, bookId)) { res.writeHead(404); return res.end(); }
  if (sendFile(req, res, path.join(SITE, 'content', bookId, 'img', file), 'public, max-age=604800')) return;
  if (!u || !(isAdminUser(u) || get('SELECT 1 x FROM ent WHERE uid=? AND book=?', u.uid, bookId))) { res.writeHead(403); return res.end(); }
  if (sendFile(req, res, path.join(DATA, 'content', bookId, 'img', file), 'private, max-age=86400')) return;
  res.writeHead(404); res.end();
}

// pullik video darslar: faqat «töliq paket» egalari va adminlarga; fayllar DATA/video içida (ommaviy omborda emas)
function videoFile(req, res, u, rel) {
  if (!VID_RE.test(rel)) { res.writeHead(404); return res.end(); }
  const v = allVideos().find(x => x && (x.file === rel || x.vttFile === rel));
  if (!v || shutFor(u, v.book)) { res.writeHead(404); return res.end(); }
  if (!v.free || vidOff(v)) {
    const e = u && get('SELECT offer FROM ent WHERE uid=? AND book=?', u.uid, v.book);
    if (!u || !(isAdminUser(u) || (e && (e.offer === 'full' || e.offer === 'inst')))) { res.writeHead(403); return res.end(); }
  }
  if (!sendFile(req, res, path.join(DATA, 'video', rel), 'private, no-store')) { res.writeHead(404); res.end(); }
}

// ---- video yuklaş (faqat admin): fayl qismlarga bölib keladi, uzilsa — qolgan joyidan davom etadi
const VID_RE = /^[\w-]{1,40}\/[\w.-]{1,120}\.(mp4|vtt)$/, VID_MAX = 3e9, CHUNK_MAX = 9e6;
const vdir = (rel = '') => path.join(DATA, 'video', rel);
const partOf = (rel) => vdir(path.join('.yuklanmoqda', sha(rel).slice(0, 24) + '.part'));
const allVideos = () => { const ov = overrides().videos || {}; const base = catalog().videos.map(v => ({ ...v, ...(ov[v.id] || {}) })); return [...base, ...Object.values(ov).filter(v => v && v._new && !base.some(x => x.id === v.id))]; };
const sizeOf = (f) => { try { const st = fs.statSync(f); return st.isFile() ? { size: st.size, mtime: Math.round(st.mtimeMs) } : null; } catch { return null; } };
let pendCache = null;
// serverga hali yuklanmagan video qismlar: saytda «tez orada» deb körsatiladi
function pendingVideos() {
  if (!pendCache || pendCache.t < now() - 20e3) pendCache = { t: now(), ids: allVideos().filter(v => v && v.file && !(v.free && v.src) && !sizeOf(vdir(v.file))).map(v => v.id) };
  return pendCache.ids;
}
try { const d = vdir('.yuklanmoqda'); for (const f of fs.readdirSync(d)) if ((sizeOf(path.join(d, f)) || { mtime: 0 }).mtime < now() - 2 * 86400e3) fs.unlinkSync(path.join(d, f)); } catch { }
R['GET /api/admin/video/list'] = (req, res, u) => {
  needAdmin(u); let writable = true, free = 0;
  try { fs.mkdirSync(vdir('.yuklanmoqda'), { recursive: true }); fs.accessSync(vdir(), fs.constants.W_OK); } catch { writable = false; }
  try { const st = fs.statfsSync(DATA); free = Number(st.bavail) * Number(st.bsize); } catch { }
  pendCache = null; json(res, { writable, free, chunk: 6e6, pending: pendingVideos(), files: allVideos().filter(v => v.file).map(v => ({ id: v.id, file: v.file, vttFile: v.vttFile || null, mp4: sizeOf(vdir(v.file)), vtt: v.vttFile ? sizeOf(vdir(v.vttFile)) : null, part: (sizeOf(partOf(v.file)) || { size: 0 }).size })) });
};
R['GET /api/admin/health'] = (req, res, u) => {
  needAdmin(u); let free = 0, backup = null; try { const st = fs.statfsSync(DATA); free = Number(st.bavail) * Number(st.bsize); } catch { }
  try { const bs = fs.readdirSync(path.join(DATA, 'backup')).filter(f => /^expert-\d{4}-\d\d-\d\d\.db$/.test(f)).sort(); if (bs.length) backup = bs.at(-1).slice(7, 17); } catch { }
  const vids = allVideos().filter(v => v.file && !(v.free && v.src));
  json(res, { google: !!E.GOOGLE_CLIENT_ID, phone: !!(E.TELEGRAM_GATEWAY_TOKEN || E.ESKIZ_EMAIL), telegram: !!TG, tgLast, free, db: (sizeOf(path.join(DATA, 'expert.db')) || { size: 0 }).size, backup, videos: vids.length, videosMissing: pendingVideos().length, admins: ADMIN_EMAILS.length + ADMIN_PHONES.length, node: process.version, up: Math.round(process.uptime()) });
};
R['POST /api/admin/notify-test'] = async (req, res, u) => { needAdmin(u); if (limited('tg-test', 5, 600)) throw bad(429, 'rate'); json(res, { ok: await tgNotify('Expert: xabarnoma işlayapti.'), telegram: !!TG, why: tgLast }); };
const uploading = new Set();
async function videoUpload(req, res, u, sp) {
  needAdmin(u);
  const rel = String(sp.get('file') || ''), offset = Number(sp.get('offset')), total = Number(sp.get('total')), len = Number(req.headers['content-length']);
  if (!VID_RE.test(rel) || !allVideos().some(v => v.file === rel || v.vttFile === rel)) throw bad(400, 'file');
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(total) || offset < 0 || total < 16 || total > VID_MAX) throw bad(400, 'size');
  if (!(len > 0) || len > CHUNK_MAX || offset + len > total) throw bad(413, 'large');
  if (uploading.has(rel)) throw bad(409, 'busy');
  uploading.add(rel);
  try {
    const part = partOf(rel);
    try { fs.mkdirSync(path.dirname(part), { recursive: true }); fs.mkdirSync(path.dirname(vdir(rel)), { recursive: true }); } catch { throw bad(500, 'readonly'); }
    const have = (sizeOf(part) || { size: 0 }).size;
    if (offset === 0) { try { const st = fs.statfsSync(DATA); if (Number(st.bavail) * Number(st.bsize) < total + 300e6) throw bad(507, 'disk'); } catch (e) { if (e.status) throw e; } } else if (have !== offset) throw bad(409, 'offset', { have });
    const buf = await new Promise((ok, no) => { const ch = []; let n = 0; req.on('data', d => { n += d.length; if (n > len) { req.destroy(); no(bad(413, 'large')); } else ch.push(d); }); req.on('end', () => (n === len ? ok(Buffer.concat(ch)) : no(bad(400, 'cut')))); req.on('error', () => no(bad(400, 'cut'))); req.on('aborted', () => no(bad(400, 'cut'))); });
    if (offset === 0) {
      const okSig = rel.endsWith('.vtt') ? /^\uFEFF?WEBVTT/.test(buf.subarray(0, 12).toString('utf8')) : buf.subarray(4, 8).toString('latin1') === 'ftyp';
      if (!okSig) throw bad(415, 'type');
    }
    try { await fs.promises.writeFile(part, buf, { flag: offset === 0 ? 'w' : 'a' }); } catch (e) { throw bad(e.code === 'ENOSPC' ? 507 : 500, e.code === 'ENOSPC' ? 'disk' : 'readonly'); }
    const size = offset + len; if (size < total) return json(res, { have: size });
    fs.renameSync(part, vdir(rel)); pendCache = null; json(res, { done: true, size });
  } finally { uploading.delete(rel); }
}

// ---------------------------------------------------------------- ulaşiladigan toza havolalar: /k/<kitob>, /k/<kitob>/<mavzu>, /video/<id>
// Şu manzillar ijtimoiy tarmoqda muqova, sarlavha va tavsif bilan körinadi; brauzerda esa odatdagi ilova oçiladi.
const escH = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const uz = (x) => (x && typeof x === 'object' ? x.uz || Object.values(x)[0] || '' : x || '');
const siteUrl = (req) => SITE_URL || `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers['x-forwarded-host'] || req.headers.host || 'localhost'}`;
function pageMeta(p) {
  { const x = /^\/sertifikat\/(EX-[0-9A-Z]{4}-[0-9A-Z]{4})\/?$/i.exec(p); if (x) return KURS.certMeta(x[1]); }
  const c = catalog(); let m = /^\/k\/([a-z0-9-]{2,40})(?:\/(\d{1,3}))?\/?$/.exec(p);
  if (m) {
    const ob = (overrides().books || {})[m[1]] || {}; if (isShut(m[1])) return null; const b = c.books.find(x => x.id === m[1]) || (ob._new ? ob : null); if (!b) return null; const bt = uz(ob.title || b.title), img = ob.cover || b.cover;
    if (!m[2]) return { title: bt, desc: plain(uz(ob.about || b.about)), img, path: `/k/${b.id}` };
    const n = Number(m[2]), un = (b.units || []).find(x => x.n === n); if (!un) return null;
    return { title: `${uz(un.title)} — ${bt}`, desc: plain(un.idea || un.preview || uz(b.about)), img, path: `/k/${b.id}/${n}` };
  }
  m = /^\/video\/([\w-]{1,40})\/?$/.exec(p);
  if (m) { const v = allVideos().find(x => x.id === m[1]); if (!v || vidOff(v) || isShut(v.book)) return null; const b = c.books.find(x => x.id === v.book); return { title: `${v.title} — video dars`, desc: `${v.lesson ? `${v.lesson}-dars, ${v.part}-qism. ` : ''}${b ? uz(b.title) : ''}`, img: v.poster, path: `/video/${v.id}`, video: true }; }
  return null;
}
function sharePage(req, res, meta) {
  const base = siteUrl(req), img = /^https?:/.test(meta.img || '') ? meta.img : `${base}/${meta.img || 'assets/img/og.jpg'}`; const d = escH(meta.desc.length > 200 ? meta.desc.slice(0, 197).replace(/\s+\S*$/, '') + '…' : meta.desc), t = escH(meta.title);
  let h = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  h = h.replace(/<title>[^<]*<\/title>/, `<title>${t} | Expert</title>`).replace(/<meta (?:name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\s*/g, '').replace(/<link rel="canonical"[^>]*>\s*/, '')
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="/">\n<meta name="description" content="${d}">\n<link rel="canonical" href="${base}${meta.path}">\n<meta property="og:type" content="${meta.video ? 'video.other' : 'book'}">\n<meta property="og:site_name" content="Expert">\n<meta property="og:url" content="${base}${meta.path}">\n<meta property="og:title" content="${t}">\n<meta property="og:description" content="${d}">\n<meta property="og:image" content="${escH(img)}">\n<meta name="twitter:card" content="${meta.video ? 'summary_large_image' : 'summary'}">`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript><h1>${t}</h1><p>${escH(meta.desc)}</p></noscript>`);
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ...(meta.noindex ? { 'X-Robots-Tag': 'noindex' } : {}), 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Strict-Transport-Security': 'max-age=31536000' }); res.end(req.method === 'HEAD' ? '' : h);
}
function siteText(req, res, p) {
  const base = siteUrl(req); const send = (type, b) => { res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' }); res.end(req.method === 'HEAD' ? '' : b); };
  if (p === '/robots.txt') return send('text/plain; charset=utf-8', `User-agent: *\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`);
  const c = catalog(), ov = overrides().books || {}, urls = ['/']; for (const b of c.books) { if (isShut(b.id)) continue; urls.push(`/k/${b.id}`); for (const x of b.units || []) urls.push(`/k/${b.id}/${x.n}`); } for (const v of allVideos()) if (!isShut(v.book) && !vidOff(v)) urls.push(`/video/${v.id}`);
  send('application/xml; charset=utf-8', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(x => `<url><loc>${escH(base + x)}</loc></url>`).join('\n')}\n</urlset>\n`);
}

const KURS = courseInit({ R, db, get, all, run, tx, kvGet, kvSet, bad, json, need, needAdmin, isAdminUser, limited, now, DATA, SITE, unitMeta, tgNotify, ipOf, SITE_URL, sendFile, catalog, isShut });

const QUIZ = quizInit({ R, get, run, kvGet, kvSet, bad, json, needAdmin, isAdminUser, limited, unitMeta, shutFor, hmac, ipOf });

const CONTR = contractInit({ R, db, get, all, run, tx, kvGet, kvSet, bad, json, need, needAdmin, isAdminUser, limited, now, SITE, sha, rid, catalog, overrides, tgNotify, deviceLabel, priceFor, SITE_URL, crypto });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); const p = url.pathname;
  try {
    if (!p.startsWith('/api/')) { if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); } if (p === '/robots.txt' || p === '/sitemap.xml') return siteText(req, res, p); const pm = /^\/(k|video|sertifikat)\//.test(p) && pageMeta(p); if (pm) return sharePage(req, res, pm); const sm = /^\/k\/([a-z0-9-]{2,40})(?:\/\d{1,3})?\/?$/.exec(p); if (sm && isShut(sm[1])) { res.writeHead(302, { Location: '/#/k/' + sm[1], 'Cache-Control': 'no-store' }); return res.end(); } return serveStatic(req, res, p); }
    // umumiy çeklov (ommaviy skanerlaş va brut-forceʼga qarşi). Bir auditoriya bitta IP orqali kirişi mumkin,
    // şuning uçun kirgan foydalanuvçi özining, mehmonlar esa IP ning hisobida sanaladi
    if (limited('api|' + ipOf(req), 4000, 60)) throw bad(429, 'rate');
    const u = auth(req);
    if (u ? limited('api-u|' + u.uid, 400, 60) : limited('api-g|' + ipOf(req), 900, 60)) throw bad(429, 'rate');
    const im = /^\/api\/cimg\/([^/]+)\/([^/]+)$/.exec(p);
    if (im && req.method === 'GET') return contentImage(req, res, u, im[1], im[2]);
    if (p.startsWith('/api/video/') && (req.method === 'GET' || req.method === 'HEAD')) return videoFile(req, res, u, decodeURIComponent(p.slice(11)));
    if (p === '/api/course/upload' && req.method === 'POST') return await KURS.upload(req, res, u, url.searchParams);
    { const kf = /^\/api\/course\/file\/([0-9a-f]{16})\/(glb|0|1|2)$/.exec(p); if (kf && req.method === 'GET') return KURS.file(req, res, u, kf[1], kf[2]); }
    if (p === '/api/admin/video/upload' && req.method === 'POST') {
      const origin = req.headers.origin, host = req.headers['x-forwarded-host'] || req.headers.host;
      if (req.headers['x-xp'] !== '1' || req.headers['content-type'] !== 'application/octet-stream' || (origin && new URL(origin).host !== host)) { req.resume(); throw bad(403, 'csrf'); }
      // rad etilganda ham kelayotgan bölak oxirigaça öqib yuboriladi: aks holda brauzer javob örniga «aloqa uzildi» deb köradi
      try { return await videoUpload(req, res, u, url.searchParams); } catch (e) { if (!req.complete && Number(req.headers['content-length'] || 0) <= 2 * CHUNK_MAX) await new Promise(r => { req.on('end', r); req.on('close', r); req.resume(); }); throw e; }
    }
    const h = R[`${req.method} ${p}`]; if (!h) throw bad(404, 'route');
    let b = {};
    if (req.method === 'POST') {
      // CSRF: faqat öz sahifamizdan kelgan JSON sörovlar
      const origin = req.headers.origin; const host = req.headers['x-forwarded-host'] || req.headers.host;
      if (req.headers['x-xp'] !== '1' || !/^application\/json/.test(req.headers['content-type'] || '') || (origin && new URL(origin).host !== host)) throw bad(403, 'csrf');
      b = await body(req);
    }
    await h(req, res, u, b, url.searchParams);
  } catch (e) {
    if (!e.status) console.error(new Date().toISOString(), p, e);
    if (!res.headersSent) json(res, { error: e.code || 'server', ...(e.extra || {}) }, e.status || 500); else res.end();
  }
});
server.listen(PORT, () => console.log(`Expert server :${PORT}  site=${SITE}  data=${DATA}  kiriş: ${methods().join(', ') || 'sozlanmagan'}  adminlar: ${ADMIN_EMAILS.length + ADMIN_PHONES.length}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 3000).unref(); });

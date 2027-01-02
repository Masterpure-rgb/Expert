// ÖZ SERVER REJIMI (Contabo): hisoblar, tölov sörovlari, pullik matn va statistika serverda (backend/server.mjs).
// Interfeys api-demo.js bilan bir xil. Seans — HttpOnly cookie; brauzerda hech qanday kalit saqlanmaydi.
import { ls, state } from './core.js';

const now = () => Date.now();
async function req(method, url, data) {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: method === 'POST' ? { 'Content-Type': 'application/json', 'X-XP': '1' } : {}, body: method === 'POST' ? JSON.stringify(data || {}) : undefined, cache: 'no-store' });
  let j = {}; try { j = await r.json(); } catch { }
  if (!r.ok) { const e = new Error(j.error || 'net'); e.code = j.error; e.status = r.status; e.data = j; throw e; }
  return j;
}
const GET = (u) => req('GET', u), POST = (u, d) => req('POST', u, d);
const qs = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

export function createServerApi(boot) {
  let me = boot.me, overrides = boot.overrides || { books: {}, videos: {}, offers: {} }, pending = new Set(boot.pending || []);
  const cbs = []; const fire = () => cbs.forEach(cb => cb(api.currentUser()));
  const setMe = (m) => { me = m || null; fire(); return api.currentUser(); };
  // kirmagan foydalanuvçining progressi şu qurilmada saqlanadi
  const blob = (k) => (me ? me[k] : ls.get('anon.' + k, {}));
  const timers = {};
  const saveBlob = (k) => { if (!me) return ls.set('anon.' + k, blob(k)); clearTimeout(timers[k]); timers[k] = setTimeout(() => POST('api/blob', { k, v: me[k] }).catch(() => { }), 1200); };
  addEventListener('pagehide', () => { if (!me) return; for (const k of Object.keys(timers)) { try { navigator.sendBeacon && fetch('api/blob', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-XP': '1' }, body: JSON.stringify({ k, v: me[k] }) }); } catch { } } });
  let gsi = null;
  const loadGsi = () => gsi || (gsi = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gsi = null; no(new Error('gsi')); }; document.head.append(s); }));
  if (boot.methods.includes('google')) loadGsi().catch(() => { }); // oldindan yuklanadi: tugma bosilganda oyna darhol oçiladi

  const api = {
    mode: 'server',
    publicStats: true,
    methods: boot.methods,
    async init() { },
    currentUser: () => (me ? me.user : null),
    onAuth(cb) { cbs.push(cb); cb(api.currentUser()); },
    isAdmin: () => !!(me && me.admin),

    // ---------- kiriş
    async signInGoogle() {
      await loadGsi();
      const token = await new Promise((ok, no) => {
        const c = google.accounts.oauth2.initTokenClient({ client_id: boot.googleClientId, scope: 'openid email profile', prompt: 'select_account', callback: (r) => (r && r.access_token ? ok(r.access_token) : no(new Error('cancel'))), error_callback: () => no(new Error('cancel')) });
        c.requestAccessToken();
      });
      const r = await POST('api/auth/google', { access_token: token }); return setMe(r.me);
    },
    async sendCode(phone, channel = 'telegram') { try { return await POST('api/auth/code/send', { phone, channel }); } catch (e) { if (e.code === 'channel') throw e; throw e; } },
    async verifyCode(phone, code) { const r = await POST('api/auth/code/verify', { phone, code }); if (r.me) return { user: setMe(r.me) }; return r; },
    async devLogin(email, name) { const r = await POST('api/auth/dev', { email, name }); return setMe(r.me); },
    async signOut() { await POST('api/auth/logout').catch(() => { }); setMe(null); },
    sessions: () => (me ? me.sessions : []),
    async signOutOthers() { const r = await POST('api/auth/logout-others'); me.sessions = r.me.sessions; },
    async updateProfile(patch) { const r = await POST('api/profile', patch); return setMe(r.me); },
    async deleteAccount() { await POST('api/account/delete'); setMe(null); },
    async exportData() { let kurs; try { const r = await GET('api/course'); kurs = r.me; } catch { } return me ? { course: kurs || undefined, exportedAt: new Date().toISOString(), profile: me.user, sessions: me.sessions, entitlements: me.ent, progress: me.progress, likes: me.likes, saves: me.saves, videoPositions: me.vpos, orders: me.orders } : null; },

    // ---------- kiriş huquqi
    access(bookId) { const e = me && me.ent[bookId]; if (me && me.admin) return { text: true, video: true, offer: 'full' }; return e ? { text: true, video: e.offer === 'full' || e.offer === 'inst', offer: e.offer } : { text: false, video: false }; },
    entitlements: () => (me ? me.ent : {}),

    // ---------- kontent
    async unitHtml(book, unit) {
      try { const r = await GET('api/unit?' + qs({ book: book.id, n: unit.n })); return r.html != null ? { html: r.html } : { locked: r.locked || 'server' }; }
      catch (e) { if (e.status === 404) return { locked: 'server' }; throw e; }
    },
    // mavzu testlari: savollar serverda, töğri javob faqat javob berilgandan keyin keladi
    quiz: {
      count: (bookId, n) => (((boot.quiz || {})[bookId] || {})[n]) || 0,
      async get(book, n) { return (await GET('api/quiz?' + qs({ book, n }))).items; },
      answer: (book, n, i, k) => POST('api/quiz', { book, n, i, k }),
    },
    // pullik videolar serverdan, kiriş huquqi tekşirilib beriladi
    waiting: () => (me && me.admin && me.wait + (me.kwait || 0)) || 0,
    waitCourse: () => (me && me.admin && me.kwait) || 0,
    // sertifikat dasturi: 0 — yöq, 1 — faqat admin köradi, 2 — hammaga oçiq
    course: () => (boot.course === 2 ? 2 : boot.course && me && me.admin ? 1 : 0),
    setCourse(v) { boot.course = v; },
    videoPending(v) { return pending.has(v.id); },
    videoSrc(v, bookId) { if (pending.has(v.id)) return null; if (v.free && v.src) return v.src; return v.file && (v.free || api.access(bookId || v.book).video) ? 'api/video/' + v.file : null; },
    videoVtt(v, bookId) { if (v.free && v.vtt) return v.vtt; return v.vttFile && (v.free || api.access(bookId || v.book).video) ? 'api/video/' + v.vttFile : null; },

    // ---------- statistika
    track(type, kind, id) { if (['view', 'share', 'complete'].includes(type)) POST('api/track', { type, kind, id: String(id) }).catch(() => { }); },
    secLog(type, where) { if (me) POST('api/sec', { type, where }).catch(() => { }); },
    async counts(kind, id) { try { return await GET('api/counts?' + qs({ kind, id })); } catch { return { views: 0, shares: 0, likes: 0 }; } },
    isLiked: (kind, id) => !!(me && me.likes[kind + ':' + id]),
    async toggleLike(kind, id) { if (!me) return false; const r = await POST('api/like', { kind, id: String(id) }); const k = kind + ':' + id; if (r.liked) me.likes[k] = now(); else delete me.likes[k]; return r.liked; },
    isSaved: (kind, id) => !!blob('saves')[kind + ':' + id],
    async toggleSave(kind, id) { const m = blob('saves'); const k = kind + ':' + id; if (m[k]) delete m[k]; else m[k] = now(); if (!me) ls.set('anon.saves', m); saveBlob('saves'); return !!m[k]; },
    likedList() { return Object.entries(me ? me.likes : {}).sort((a, b) => b[1] - a[1]).map(([k, ts]) => { const [kind, ...rest] = k.split(':'); return { kind, id: rest.join(':'), ts }; }); },

    // ---------- progress
    progress(bookId) { return blob('progress')[bookId] || { units: {}, last: null }; },
    allProgress: () => blob('progress'),
    setProgress(bookId, n, patch) {
      const mine = blob('progress'); const p = mine[bookId] || { units: {}, last: null }; const u = p.units[n] || { read: 0, done: false };
      if (patch.read != null) u.read = Math.max(u.read || 0, Math.round(patch.read));
      if (patch.lab) u.lab = patch.lab;   // [bajarilgan vazifalar, jami]
      if (patch.done != null) { u.done = patch.done; if (patch.done) api.track('complete', 'unit', bookId + '/' + n); }
      u.ts = now(); p.units[n] = u; p.last = n; mine[bookId] = p; if (!me) ls.set('anon.progress', mine); saveBlob('progress');
    },
    videoPos: (id) => blob('vpos')[id] || null,
    setVideoPos(id, sec, dur) { const m = blob('vpos'); m[id] = { ...m[id], sec: Math.round(sec), dur: Math.round(dur || 0), ts: now() }; if (!me) ls.set('anon.vpos', m); saveBlob('vpos'); },
    // köriş çegarasi (max), töliq körilgani (done) va savol javoblari (q)
    patchVideo(id, x) { const m = blob('vpos'); m[id] = { sec: 0, dur: 0, ts: now(), ...m[id], ...x }; if (!me) ls.set('anon.vpos', m); saveBlob('vpos'); },
    watchedMinutes() { return Math.round(Object.values(blob('vpos')).reduce((s, x) => s + (x.sec || 0), 0) / 60); },

    // ---------- tölov (kartaga ötkazma; admin tasdiqlaydi)
    async promo(code, bookId, offer) { try { const r = await GET('api/promo?' + qs({ code, book: bookId, offer })); return r.code ? r : null; } catch { return null; } },
    async checkout({ bookId, offer, method, promo, payer, payname, payat, agree }) {
      try { const r = await POST('api/checkout', { bookId, offer, method, promo, payer, payname, payat, agree }); if (r.me) { me.orders = r.me.orders; } return { manual: true, order: r.order }; }
      catch (e) { throw new Error(e.code === 'dup' || e.code === 'contract' ? e.code : 'err'); }
    },
    // ---------- şartnomalar
    contract: {
      pending: () => (me && me.contracts) || [],
      terms: (lang) => GET('api/terms?' + qs({ lang })),
      buyer: (book, offer, promo, lang) => GET('api/contract/buyer?' + qs({ book, offer, promo: promo || '', lang })),
      author: (tk) => GET('api/contract/author?' + qs({ t: tk })),
      async sign(d) { const r = await POST('api/contract/author/sign', d); if (me) me.contracts = (me.contracts || []).filter(x => x.token !== d.t); return r; },
      async decline(tk, reason) { const r = await POST('api/contract/author/decline', { t: tk, reason }); if (me) me.contracts = (me.contracts || []).filter(x => x.token !== tk); return r; },
      mine: () => GET('api/contract/mine'),
      adminList: () => GET('api/admin/contracts'),
      saveSeller: (seller) => POST('api/admin/seller', { seller }),
      create: (d) => POST('api/admin/contract/new', d),
      void: (id) => POST('api/admin/contract/void', { id }),
    },
    orders: () => (me ? me.orders : []),
    // kabinet oçilganda holatni yangilaydi (admin tasdiqlagan bölsa, kitob şu zahoti körinadi)
    async refresh() { try { const b = await GET('api/boot'); overrides = b.overrides || overrides; pending = new Set(b.pending || []); const was = JSON.stringify(me && me.ent); me = b.me; return was !== JSON.stringify(me && me.ent); } catch { return false; } },

    // ---------- boşqaruv
    admin: {
      overrides: () => overrides,
      async saveOverrides(o) { overrides = o; await POST('api/admin/overrides', { overrides: o }); },
      async saveAuthor(book, data) { return POST('api/admin/author', { book, data }); },
      async saveContent(bookId, n, html) { await POST('api/admin/content', { bookId, n: Number(n), html }); },
      async saveQuiz(book, quiz) { const r = await POST('api/admin/quiz', { book, quiz }); boot.quiz = { ...(boot.quiz || {}), [book]: r.idx }; return r.idx; },
      async getContent(bookId, n) { return (await GET('api/admin/content?' + qs({ book: bookId, n }))).html; },
      async users() { return (await GET('api/admin/users')).users; },
      async grant(uid, bookId, offer) { await POST('api/admin/grant', { uid, bookId, offer }); },
      async revoke(uid, bookId) { await POST('api/admin/revoke', { uid, bookId }); },
      async orders() { const os = (await GET('api/admin/orders')).orders; if (me) me.wait = os.filter(o => o.status === 'pending').length; return os; },
      async confirmOrder(id) { await POST('api/admin/order/confirm', { id }); if (me && me.wait) me.wait--; },
      async rejectOrder(id) { await POST('api/admin/order/reject', { id }); if (me && me.wait) me.wait--; },
      async deleteOrder(id) { await POST('api/admin/order/delete', { id }); },
      async secEvents() { return (await GET('api/admin/sec')).events; },
      async traceLeak(codes) { return (await POST('api/admin/trace', { codes })).users; },
      async promos() { return (await GET('api/admin/promos')).promos; },
      async savePromo(p) { await POST('api/admin/promo/save', { promo: p }); },
      async deletePromo(code) { await POST('api/admin/promo/delete', { code }); },
      async stats(days = 30) { return GET('api/admin/stats?days=' + days); },
      async report(from, to) { return GET('api/admin/report?' + qs({ from, to })); },
      async online() { return GET('api/admin/online'); },
      async health() { return GET('api/admin/health'); },
      async notifyTest() { return POST('api/admin/notify-test', {}); },
      async videoFiles() { const r = await GET('api/admin/video/list'); pending = new Set(r.pending || []); return r; },
      // faylni qismlarga bölib yuklaydi; aloqa uzilsa, öşa qismni qayta yuboradi yoki serverda qolgan joyidan davom etadi
      async uploadVideo(rel, file, { chunk = 6e6, onProgress = () => { }, signal, from = 0 } = {}) {
        let off = from > 0 && from < file.size ? from : 0, fails = 0;
        for (;;) {
          const part = file.slice(off, Math.min(file.size, off + chunk));
          try {
            const r = await new Promise((ok, no) => {
              const x = new XMLHttpRequest(); x.open('POST', 'api/admin/video/upload?' + qs({ file: rel, offset: off, total: file.size })); x.setRequestHeader('Content-Type', 'application/octet-stream'); x.setRequestHeader('X-XP', '1'); x.responseType = 'json'; x.timeout = 180000;
              x.upload.onprogress = (e) => onProgress(off + e.loaded, file.size);
              x.onload = () => { const j = x.response || {}; if (x.status >= 200 && x.status < 300) return ok(j); no(Object.assign(new Error(j.error || 'net'), { code: j.error, status: x.status, have: j.have })); };
              x.onerror = x.ontimeout = () => no(Object.assign(new Error('net'), { code: 'net', status: 0 })); x.onabort = () => no(Object.assign(new Error('abort'), { code: 'abort' }));
              if (signal) { if (signal.aborted) return x.abort(), no(Object.assign(new Error('abort'), { code: 'abort' })); signal.addEventListener('abort', () => x.abort(), { once: true }); }
              x.send(part);
            });
            fails = 0; if (r.done) { onProgress(file.size, file.size); return r; } off = r.have;
          } catch (e) {
            if (e.code === 'offset') { off = e.have || 0; continue; }
            if (e.code === 'abort' || (e.status >= 400 && e.status < 500 && e.status !== 429 && e.code !== 'cut' && e.code !== 'busy') || ['disk', 'readonly'].includes(e.code) || ++fails > 8) throw e;
            await new Promise(r => setTimeout(r, Math.min(15000, 800 * 2 ** fails)));
          }
        }
      },
      async saveShares(shares) { return (await POST('api/admin/shares', { shares })).shares; },
    },
  };
  // «hozir saytda» hisobi: sahifa oçiq va körinib turganda daqiqasiga bir marta belgi yuboriladi (qaysi kitob oçiqligi bilan)
  const bookNow = () => {
    const h = location.hash; let m = h.match(/^#\/k\/([\w-]+)/); if (m) return m[1];
    m = h.match(/^#\/video\/([\w-]+)/); const v = m && ((state.catalog && state.catalog.videos) || []).find(x => x.id === m[1]); return v ? v.book : '';
  };
  let lastPing = 0, pingT = 0;
  const ping = () => { if (document.visibilityState !== 'visible') return; lastPing = now(); POST('api/ping', { book: bookNow() }).catch(() => { }); };
  setInterval(() => { if (now() - lastPing > 55e3) ping(); }, 15e3);
  addEventListener('hashchange', () => { clearTimeout(pingT); pingT = setTimeout(ping, 1500); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && now() - lastPing > 30e3) ping(); });
  setTimeout(ping, 800);
  return api;
}
// Sayt öz serverida turibdimi? (GitHub Pages'da bu manzil yöq — unda sinov rejimi işlaydi.)
export async function detectServer() {
  try { const c = new AbortController(); const tm = setTimeout(() => c.abort(), 4000); const r = await fetch('api/boot', { credentials: 'same-origin', cache: 'no-store', signal: c.signal }); clearTimeout(tm); if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return null; const j = await r.json(); return j && j.ok ? j : null; } catch { return null; }
}

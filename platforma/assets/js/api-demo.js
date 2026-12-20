// SINOV REJIMI: barça maʼlumot şu brauzerda (localStorage). Haqiqiy server (Firebase) bilan bir xil interfeys.
// Maqsad — interfeys va jarayonlarni körsatiş. Bu rejimda pul yeçilmaydi, kodlar ekranda körsatiladi.
import { ls, CFG } from './core.js';

const now = () => Date.now();
const rid = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const deviceLabel = () => {
  const u = navigator.userAgent;
  const os = /iPhone|iPad/.test(u) ? (/iPad/.test(u) ? 'iPad' : 'iPhone') : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : '—';
  const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /YaBrowser/.test(u) ? 'Yandex' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Browser';
  return `${br}, ${os}`;
};

const fnv = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return (x >>> 0).toString(16).padStart(8, '0'); };
export function createDemoApi() {
  let authCb = [];
  const users = () => ls.get('users', {});
  const session = () => ls.get('session', null);
  const me = () => { const s = session(); if (!s) return null; const u = users()[s.uid]; if (!u) return null; const ses = ls.get('sessions', []).find(x => x.sid === s.sid); if (!ses || ses.revoked) { ls.del('session'); return null; } return u; };
  const who = () => (me() ? me().uid : 'anon');
  const fire = () => authCb.forEach(cb => cb(me()));
  const setUser = (u) => { const all = users(); all[u.uid] = u; ls.set('users', all); };

  function startSession(uid) {
    const sid = rid(10);
    const list = ls.get('sessions', []);
    list.push({ sid, uid, device: deviceLabel(), createdAt: now(), lastSeen: now() });
    ls.set('sessions', list); ls.set('session', { uid, sid });
    log('login', 'user', uid);
    fire();
  }
  function findOrCreate(match, fields) {
    const all = users();
    let u = Object.values(all).find(match);
    if (!u) { u = { uid: rid(16), name: '', email: '', phone: '', photo: '', providers: [], createdAt: now(), ...fields }; }
    else { u = { ...u, ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v)) }; }
    for (const p of fields.providers || []) if (!u.providers.includes(p)) u.providers.push(p);
    setUser(u); return u;
  }
  // voqealar jurnali — statistika şundan hisoblanadi
  function log(type, kind, id, extra = {}) {
    const ev = ls.get('events', []);
    ev.push({ ts: now(), type, kind, id: String(id), uid: who(), ...extra });
    if (ev.length > 6000) ev.splice(0, ev.length - 6000);
    ls.set('events', ev);
  }

  const api = {
    mode: 'demo',
    publicStats: false,
    async init() {
      const s = session(); if (s) { const list = ls.get('sessions', []); const x = list.find(y => y.sid === s.sid); if (x) { x.lastSeen = now(); ls.set('sessions', list); } }
    },
    currentUser: me,
    onAuth(cb) { authCb.push(cb); cb(me()); },
    isAdmin() { return !!me(); }, // sinovda boşqaruv paneli har bir kirgan foydalanuvçiga oçiq; serverda — faqat adminlar röyxati

    // ---------- kiriş
    async signInGoogle({ name, email } = {}) {
      if (!email || !/@/.test(email)) throw new Error('email');
      const u = findOrCreate(x => x.email === email.toLowerCase(), { email: email.toLowerCase(), name: name || email.split('@')[0], providers: ['google'] });
      startSession(u.uid); return u;
    },
    async sendCode(phone, channel = 'telegram') {
      const otp = ls.get('otp', {}); const o = otp[phone] || { tries: 0 };
      if (o.lockedUntil && o.lockedUntil > now()) return { error: 'locked', minutes: Math.ceil((o.lockedUntil - now()) / 60000) };
      if (o.lastSent && now() - o.lastSent < 30000) return { error: 'wait', seconds: Math.ceil((30000 - (now() - o.lastSent)) / 1000) };
      const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
      otp[phone] = { code, exp: now() + 5 * 60000, tries: 0, lastSent: now(), channel };
      ls.set('otp', otp);
      return { sent: true, channel, demoCode: code };
    },
    async verifyCode(phone, code) {
      const otp = ls.get('otp', {}); const o = otp[phone];
      if (!o) return { error: 'expired' };
      if (o.lockedUntil && o.lockedUntil > now()) return { error: 'locked', minutes: Math.ceil((o.lockedUntil - now()) / 60000) };
      if (o.exp < now()) return { error: 'expired' };
      if (o.code !== code) {
        o.tries = (o.tries || 0) + 1;
        if (o.tries >= 5) { o.lockedUntil = now() + 15 * 60000; ls.set('otp', otp); return { error: 'locked', minutes: 15 }; }
        ls.set('otp', otp); return { error: 'wrong', left: 5 - o.tries };
      }
      delete otp[phone]; ls.set('otp', otp);
      const u = findOrCreate(x => x.phone === phone, { phone, providers: [o.channel === 'sms' ? 'sms' : 'telegram'] });
      startSession(u.uid); return { user: u };
    },
    async sendEmailLink(email) { return { sent: true, demo: true, email }; },
    async completeEmail(email) { const u = findOrCreate(x => x.email === email.toLowerCase(), { email: email.toLowerCase(), name: email.split('@')[0], providers: ['email'] }); startSession(u.uid); return u; },
    async qrLoginStart() { return { demo: true, token: rid(20) }; },
    async signOut() { const s = session(); if (s) { const list = ls.get('sessions', []).filter(x => x.sid !== s.sid); ls.set('sessions', list); } ls.del('session'); fire(); },
    sessions() { const u = me(); if (!u) return []; const s = session(); return ls.get('sessions', []).filter(x => x.uid === u.uid && !x.revoked).map(x => ({ ...x, current: x.sid === s.sid })).sort((a, b) => b.lastSeen - a.lastSeen); },
    async signOutOthers() { const s = session(); ls.set('sessions', ls.get('sessions', []).filter(x => x.uid !== s.uid || x.sid === s.sid)); },
    async updateProfile(patch) { const u = me(); if (!u) return; Object.assign(u, patch); setUser(u); fire(); return u; },
    async deleteAccount() {
      const u = me(); if (!u) return; const all = users(); delete all[u.uid]; ls.set('users', all);
      ls.set('sessions', ls.get('sessions', []).filter(x => x.uid !== u.uid));
      for (const k of ['ent', 'progress', 'likes', 'saves', 'vpos']) { const o = ls.get(k, {}); delete o[u.uid]; ls.set(k, o); }
      ls.set('events', ls.get('events', []).filter(e => e.uid !== u.uid));
      ls.del('session'); fire();
    },
    exportData() {
      const u = me(); if (!u) return null; const pick = (k) => (ls.get(k, {})[u.uid] || {});
      return { exportedAt: new Date().toISOString(), profile: u, sessions: api.sessions(), entitlements: pick('ent'), progress: pick('progress'), likes: pick('likes'), saves: pick('saves'), videoPositions: pick('vpos'), orders: ls.get('orders', []).filter(o => o.uid === u.uid) };
    },

    // ---------- kiriş huquqi
    access(bookId) {
      const u = me(); if (!u) return { text: false, video: false };
      const e = (ls.get('ent', {})[u.uid] || {})[bookId];
      if (!e) return { text: false, video: false };
      return { text: true, video: e.offer === 'full' || e.offer === 'inst', offer: e.offer };
    },
    entitlements() { const u = me(); return u ? (ls.get('ent', {})[u.uid] || {}) : {}; },

    // ---------- kontent
    async unitHtml(book, unit) {
      const custom = ls.get(`content.${book.id}.${unit.n}`, null);
      const acc = api.access(book.id);
      if (custom != null && (unit.free || acc.text)) return { html: custom };
      if (unit.free) {
        const r = await fetch(`content/${book.id}/${String(unit.n).padStart(2, '0')}.html`, { cache: 'force-cache' });
        if (!r.ok) throw new Error('net'); return { html: (await r.text()).replace(/(src=")img\//g, `$1content/${book.id}/img/`) };
      }
      if (!acc.text) return { locked: 'paid' };
      return { locked: 'server' };
    },
    videoSrc(v, bookId) {
      if (v.free && v.src) return v.src;
      const acc = api.access(bookId || v.book);
      if (!acc.video) return null;
      const base = (CFG.video && CFG.video.demoPaidBase) || '';
      return base && v.file ? base + v.file : null;
    },
    videoVtt(v, bookId) { if (v.free && v.vtt) return v.vtt; const acc = api.access(bookId || v.book); const base = (CFG.video && CFG.video.demoPaidBase) || ''; return acc.video && base && v.vttFile ? base + v.vttFile : null; },

    // ---------- statistika
    track(type, kind, id, extra) { log(type, kind, id, extra); },
    secLog(type, where, extra) { log('sec', type, where, extra || {}); },
    async counts(kind, id) {
      const ev = ls.get('events', []).filter(e => e.kind === kind && e.id === String(id));
      const likes = Object.values(ls.get('likes', {})).filter(m => m[kind + ':' + id]).length;
      return { views: ev.filter(e => e.type === 'view').length, shares: ev.filter(e => e.type === 'share').length, likes };
    },
    isLiked(kind, id) { return !!((ls.get('likes', {})[who()] || {})[kind + ':' + id]); },
    async toggleLike(kind, id) { const all = ls.get('likes', {}); const m = all[who()] || {}; const k = kind + ':' + id; if (m[k]) delete m[k]; else { m[k] = now(); log('like', kind, id); } all[who()] = m; ls.set('likes', all); return !!m[k]; },
    isSaved(kind, id) { return !!((ls.get('saves', {})[who()] || {})[kind + ':' + id]); },
    async toggleSave(kind, id) { const all = ls.get('saves', {}); const m = all[who()] || {}; const k = kind + ':' + id; if (m[k]) delete m[k]; else m[k] = now(); all[who()] = m; ls.set('saves', all); return !!m[k]; },
    likedList() { return Object.entries(ls.get('likes', {})[who()] || {}).sort((a, b) => b[1] - a[1]).map(([k, ts]) => { const [kind, ...rest] = k.split(':'); return { kind, id: rest.join(':'), ts }; }); },

    // ---------- progress
    progress(bookId) { return ((ls.get('progress', {})[who()] || {})[bookId]) || { units: {}, last: null }; },
    allProgress() { return ls.get('progress', {})[who()] || {}; },
    setProgress(bookId, n, patch) {
      const all = ls.get('progress', {}); const mine = all[who()] || {}; const p = mine[bookId] || { units: {}, last: null };
      const u = p.units[n] || { read: 0, done: false };
      if (patch.read != null) u.read = Math.max(u.read || 0, Math.round(patch.read));
      if (patch.done != null) { u.done = patch.done; if (patch.done) log('complete', 'unit', bookId + '/' + n); }
      u.ts = now(); p.units[n] = u; p.last = n; mine[bookId] = p; all[who()] = mine; ls.set('progress', all);
    },
    videoPos(id) { return ((ls.get('vpos', {})[who()] || {})[id]) || null; },
    setVideoPos(id, sec, dur) { const all = ls.get('vpos', {}); const m = all[who()] || {}; m[id] = { sec: Math.round(sec), dur: Math.round(dur || 0), ts: now() }; all[who()] = m; ls.set('vpos', all); },
    watchedMinutes() { const m = ls.get('vpos', {})[who()] || {}; return Math.round(Object.values(m).reduce((s, x) => s + (x.sec || 0), 0) / 60); },

    // ---------- tölov
    async promo(code, bookId, offer) {
      const p = ls.get('promos', []).find(x => x.code.toUpperCase() === String(code).trim().toUpperCase());
      if (!p || (p.until && p.until < now()) || (p.limit && (p.used || 0) >= p.limit) || (p.book && p.book !== bookId)) return null;
      return { code: p.code, pct: p.pct };
    },
    async checkout({ bookId, offer, method, promo, amount, payer }) {
      const u = me(); if (!u) throw new Error('auth');
      if (method === 'card') { // kartaga ötkazma: admin tasdiqlamaguniça kiriş oçilmaydi
        const os = ls.get('orders', []);
        if (os.some(o => o.uid === u.uid && o.bookId === bookId && o.offer === offer && o.status === 'pending')) throw new Error('dup');
        const order = { id: 'K' + rid(8).toUpperCase(), uid: u.uid, who: u.name || u.phone || u.email || '', bookId, offer, method, amount, promo: promo || null, payer: payer || '', status: 'pending', ts: now() };
        os.push(order); ls.set('orders', os); return { manual: true, order };
      }
      await new Promise(r => setTimeout(r, 900));
      const order = { id: 'T' + rid(8).toUpperCase(), uid: u.uid, bookId, offer, method, amount, promo: promo || null, status: 'paid', test: true, ts: now() };
      const orders = ls.get('orders', []); orders.push(order); ls.set('orders', orders);
      if (promo) { const ps = ls.get('promos', []); const p = ps.find(x => x.code === promo); if (p) { p.used = (p.used || 0) + 1; ls.set('promos', ps); } }
      const ent = ls.get('ent', {}); const m = ent[u.uid] || {}; const prev = m[bookId];
      m[bookId] = { offer: prev && prev.offer === 'full' ? 'full' : offer, ts: now(), order: order.id }; ent[u.uid] = m; ls.set('ent', ent);
      log('purchase', 'book', bookId, { amount, offer });
      return { ok: true, order };
    },
    orders() { const u = me(); return u ? ls.get('orders', []).filter(o => o.uid === u.uid).sort((a, b) => b.ts - a.ts) : []; },

    // ---------- boşqaruv
    admin: {
      overrides() { return ls.get('overrides', { books: {}, videos: {} }); },
      saveOverrides(o) { ls.set('overrides', o); },
      async saveContent(bookId, n, html) { ls.set(`content.${bookId}.${n}`, html); },
      getContent(bookId, n) { return ls.get(`content.${bookId}.${n}`, null); },
      users() {
        const ent = ls.get('ent', {}); const ses = ls.get('sessions', []);
        return Object.values(users()).map(u => ({ ...u, books: Object.keys(ent[u.uid] || {}), lastSeen: Math.max(0, ...ses.filter(s => s.uid === u.uid).map(s => s.lastSeen)) }));
      },
      async grant(uid, bookId, offer) { const ent = ls.get('ent', {}); const m = ent[uid] || {}; m[bookId] = { offer, ts: now(), by: 'admin' }; ent[uid] = m; ls.set('ent', ent); },
      async revoke(uid, bookId) { const ent = ls.get('ent', {}); if (ent[uid]) delete ent[uid][bookId]; ls.set('ent', ent); },
      orders() { return ls.get('orders', []).sort((a, b) => b.ts - a.ts); },
      async confirmOrder(id) {
        const os = ls.get('orders', []); const o = os.find(x => x.id === id); if (!o || o.status !== 'pending') return;
        o.status = 'paid'; o.confirmedAt = now(); ls.set('orders', os);
        if (o.promo) { const ps = ls.get('promos', []); const p = ps.find(x => x.code === o.promo); if (p) { p.used = (p.used || 0) + 1; ls.set('promos', ps); } }
        const ent = ls.get('ent', {}); const m = ent[o.uid] || {}; const prev = m[o.bookId];
        m[o.bookId] = { offer: prev && prev.offer === 'full' ? 'full' : o.offer, ts: now(), order: o.id }; ent[o.uid] = m; ls.set('ent', ent);
      },
      async rejectOrder(id) { const os = ls.get('orders', []); const o = os.find(x => x.id === id); if (o && o.status === 'pending') { o.status = 'rejected'; ls.set('orders', os); } },
      secEvents() { const us = users(); return ls.get('events', []).filter(e => e.type === 'sec').sort((a, b) => b.ts - a.ts).slice(0, 400).map(e => ({ ts: e.ts, type: e.kind, where: e.id, uid: e.uid, user: us[e.uid] ? (us[e.uid].name || us[e.uid].phone || us[e.uid].email) : '' })); },
      traceLeak(codes) { return Object.values(users()).filter(u => codes.includes(fnv(String(u.uid)))).map(u => ({ uid: u.uid, name: u.name, phone: u.phone, email: u.email, fp: fnv(String(u.uid)) })); },
      promos() { return ls.get('promos', []); },
      async savePromo(p) { const ps = ls.get('promos', []).filter(x => x.code !== p.code); ps.push(p); ls.set('promos', ps); },
      async deletePromo(code) { ls.set('promos', ls.get('promos', []).filter(x => x.code !== code)); },
      stats(days = 30) {
        const ev = ls.get('events', []); const since = now() - days * 86400000;
        const daily = {}; for (let i = days - 1; i >= 0; i--) { const d = new Date(now() - i * 86400000).toISOString().slice(0, 10); daily[d] = { views: 0, likes: 0, purchases: 0, revenue: 0 }; }
        const top = {};
        for (const e of ev) {
          if (e.ts < since) continue; const d = new Date(e.ts).toISOString().slice(0, 10); if (!daily[d]) continue;
          if (e.type === 'view') { daily[d].views++; const k = e.kind + ':' + e.id; top[k] = (top[k] || 0) + 1; }
          if (e.type === 'like') daily[d].likes++;
          if (e.type === 'purchase') { daily[d].purchases++; daily[d].revenue += e.amount || 0; }
        }
        const orders = ls.get('orders', []);
        return {
          daily, top: Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 10),
          totals: { users: Object.keys(users()).length, views: ev.filter(e => e.type === 'view').length, likes: Object.values(ls.get('likes', {})).reduce((s, m) => s + Object.keys(m).length, 0), shares: ev.filter(e => e.type === 'share').length, revenue: orders.filter(o => o.status === 'paid').reduce((s, o) => s + (o.amount || 0), 0), orders: orders.length },
        };
      },
      async reset() { for (const k of Object.keys(localStorage)) if (k.startsWith('xp.')) localStorage.removeItem(k); },
    },
  };
  return api;
}

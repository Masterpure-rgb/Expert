// HAQIQIY REJIM: Firebase (Auth + Firestore + Functions). Sinov rejimi (api-demo.js) bilan bir xil interfeys.
// Maxfiy kalitlar (Payme, Click, Telegram Gateway, Eskiz) faqat serverda — bu fayl ularni bilmaydi.
import { ls, emit } from './core.js';

const V = '10.14.1';
const CDN = (m) => `https://www.gstatic.com/firebasejs/${V}/firebase-${m}.js`;
const now = () => Date.now();
const enc = (id) => String(id).replace(/\//g, '~');
const rid = (n = 16) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const deviceLabel = () => {
  const u = navigator.userAgent;
  const os = /iPhone|iPad/.test(u) ? (/iPad/.test(u) ? 'iPad' : 'iPhone') : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : '—';
  const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /YaBrowser/.test(u) ? 'Yandex' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Browser';
  return `${br}, ${os}`;
};

export function createFirebaseApi(CFG) {
  let A, F, FN, app, auth, db, fns;
  let user = null, profile = null, claims = {}, ent = {}, prog = { books: {}, vpos: {}, saves: {} }, likes = new Set(), sessions = [], orders = [], overrides = { books: {}, videos: {}, offers: {} };
  const unsubs = [];
  const authCbs = [];
  const sid = ls.get('sid') || (() => { const s = rid(12); ls.set('sid', s); return s; })();
  const call = async (name, data) => (await FN.httpsCallable(fns, name)(data || {})).data;
  const fire = () => authCbs.forEach(cb => cb(api.currentUser()));
  let saveTimer = 0;
  const saveProg = () => { if (!user) { ls.set('anonProgress', prog); return; } clearTimeout(saveTimer); saveTimer = setTimeout(() => F.setDoc(F.doc(db, 'users', user.uid, 'private', 'progress'), prog, { merge: true }).catch(() => { }), 1500); };

  function stopUserListeners() { while (unsubs.length) { try { unsubs.pop()(); } catch { } } }
  async function startUser(u) {
    stopUserListeners();
    user = u; profile = null; ent = {}; likes = new Set(); sessions = []; orders = [];
    if (!u) { claims = {}; prog = ls.get('anonProgress', { books: {}, vpos: {}, saves: {} }); fire(); return; }
    claims = (await u.getIdTokenResult(true).catch(() => ({ claims: {} }))).claims || {};
    const uref = F.doc(db, 'users', u.uid);
    const snap = await F.getDoc(uref);
    if (!snap.exists()) {
      await F.setDoc(uref, { name: u.displayName || '', email: u.email || '', phone: u.phoneNumber || '', photo: u.photoURL || '', providers: u.providerData.map(p => p.providerId.replace('.com', '')), createdAt: F.serverTimestamp() });
    }
    // seans: qurilmalar sonini server nazorat qiladi (pullik hisobda 2 tagaça)
    await call('registerSession', { sid, device: deviceLabel() }).catch(() => { });
    unsubs.push(F.onSnapshot(uref, (d) => { profile = d.data() || {}; fire(); }));
    unsubs.push(F.onSnapshot(F.doc(db, 'entitlements', u.uid), (d) => { const prev = JSON.stringify(ent); ent = (d.data() || {}).books || {}; if (prev !== JSON.stringify(ent)) emit('access'); }));
    unsubs.push(F.onSnapshot(F.doc(db, 'users', u.uid, 'private', 'progress'), (d) => { const x = d.data(); if (x) prog = { books: x.books || {}, vpos: x.vpos || {}, saves: x.saves || {} }; }));
    unsubs.push(F.onSnapshot(F.query(F.collection(db, 'likes'), F.where('uid', '==', u.uid)), (q) => { likes = new Set(q.docs.map(d => d.data().kind + ':' + d.data().id)); }));
    unsubs.push(F.onSnapshot(F.collection(db, 'users', u.uid, 'sessions'), (q) => {
      sessions = q.docs.map(d => ({ sid: d.id, ...d.data() })).map(s => ({ ...s, createdAt: s.createdAt && s.createdAt.toMillis ? s.createdAt.toMillis() : s.createdAt, lastSeen: s.lastSeen && s.lastSeen.toMillis ? s.lastSeen.toMillis() : s.lastSeen }));
      const me = sessions.find(s => s.sid === sid); if (me && me.revoked) { A.signOut(auth); }
    }));
    unsubs.push(F.onSnapshot(F.query(F.collection(db, 'orders'), F.where('uid', '==', u.uid), F.orderBy('createdAt', 'desc'), F.limit(50)), (q) => { orders = q.docs.map(d => ({ id: d.id, ...d.data(), ts: d.data().createdAt && d.data().createdAt.toMillis ? d.data().createdAt.toMillis() : 0 })); }));
    fire();
  }

  const api = {
    mode: 'firebase',
    publicStats: true,
    async init() {
      [A, F, FN] = await Promise.all([import(CDN('auth')), import(CDN('firestore')), import(CDN('functions'))]);
      const { initializeApp } = await import(CDN('app'));
      app = initializeApp(CFG.firebase); auth = A.getAuth(app); db = F.getFirestore(app); fns = FN.getFunctions(app, CFG.firebase.functionsRegion || 'europe-west1');
      auth.languageCode = ls.get('lang', 'uz');
      try { const o = await F.getDoc(F.doc(db, 'catalog', 'overrides')); if (o.exists()) overrides = { books: {}, videos: {}, offers: {}, ...o.data() }; } catch { }
      if (A.isSignInWithEmailLink(auth, location.href)) {
        const email = ls.get('emailForSignIn') || window.prompt('E-mail');
        if (email) { try { await A.signInWithEmailLink(auth, email, location.href); ls.del('emailForSignIn'); history.replaceState(null, '', location.pathname + location.hash); } catch (e) { console.warn(e); } }
      }
      try { await A.getRedirectResult(auth); } catch { }
      await new Promise((res) => { let first = true; A.onAuthStateChanged(auth, async (u) => { await startUser(u); if (first) { first = false; res(); } }); });
      if (user) setInterval(() => F.updateDoc(F.doc(db, 'users', user.uid, 'sessions', sid), { lastSeen: F.serverTimestamp() }).catch(() => { }), 5 * 60000);
    },
    currentUser() { return user ? { uid: user.uid, name: (profile && profile.name) || user.displayName || '', email: user.email || (profile && profile.email) || '', phone: user.phoneNumber || (profile && profile.phone) || '', photo: user.photoURL || '', fp: (profile && profile.fp) || '', providers: user.providerData.map(p => p.providerId.replace('.com', '')).concat(profile && profile.providers ? profile.providers : []).filter((v, i, a) => a.indexOf(v) === i) } : null; },
    onAuth(cb) { authCbs.push(cb); cb(api.currentUser()); },
    isAdmin() { return !!claims.admin; },

    // ---------- kiriş
    async signInGoogle() {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await A.signInWithPopup(auth, p); } catch (e) { if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') { await A.signInWithRedirect(auth, p); return null; } throw e; }
      return waitUser();
    },
    async sendCode(phone, channel) {
      try { return await call('otpSend', { phone, channel }); }
      catch (e) { const d = e.details || {}; if (d.error) return d; throw e; }
    },
    async verifyCode(phone, code) {
      try { const r = await call('otpVerify', { phone, code }); await A.signInWithCustomToken(auth, r.token); return { user: await waitUser() }; }
      catch (e) { const d = e.details || {}; if (d.error) return d; return { error: 'wrong', left: 0 }; }
    },
    async sendEmailLink(email) {
      await A.sendSignInLinkToEmail(auth, email, { url: location.origin + location.pathname + '#/', handleCodeInApp: true });
      ls.set('emailForSignIn', email); return { sent: true };
    },
    async qrLoginStart() { return call('qrLoginStart'); },
    qrLoginWait(token) {
      return new Promise((res, rej) => {
        const stop = F.onSnapshot(F.doc(db, 'qrLogins', token), async (d) => { const x = d.data(); if (x && x.status === 'approved' && x.customToken) { stop(); try { await A.signInWithCustomToken(auth, x.customToken); res(await waitUser()); } catch (e) { rej(e); } } }, rej);
        setTimeout(() => { stop(); rej(new Error('timeout')); }, 3 * 60000);
      });
    },
    async qrApprove(token) { return call('qrLoginApprove', { token }); },
    async signOut() { try { await F.deleteDoc(F.doc(db, 'users', user.uid, 'sessions', sid)); } catch { } await A.signOut(auth); },
    sessions() { return sessions.filter(s => !s.revoked).map(s => ({ ...s, current: s.sid === sid })).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)); },
    async signOutOthers() { await call('revokeOtherSessions', { sid }); },
    async updateProfile(patch) { if (!user) return; const p = {}; if (patch.name) p.name = String(patch.name).slice(0, 80); await F.updateDoc(F.doc(db, 'users', user.uid), p); profile = { ...profile, ...p }; fire(); return api.currentUser(); },
    async deleteAccount() { await call('deleteAccount'); await A.signOut(auth); },
    exportData() { return { exportedAt: new Date().toISOString(), profile: api.currentUser(), sessions: api.sessions(), entitlements: ent, progress: prog, likes: [...likes], orders }; },

    // ---------- kiriş huquqi
    access(bookId) { const e = ent[bookId]; if (!e) return { text: false, video: false }; return { text: true, video: e.offer === 'full' || e.offer === 'inst', offer: e.offer }; },
    entitlements() { return ent; },

    // ---------- kontent: pullik matn faqat Firestore qoidalari ruxsat bersa öqiladi
    async unitHtml(book, unit) {
      const id = `${book.id}__${String(unit.n).padStart(2, '0')}`;
      const acc = api.access(book.id);
      if (unit.free) {
        try { const d = await F.getDoc(F.doc(db, 'content', id)); if (d.exists()) return { html: d.data().html }; } catch { }
        const r = await fetch(`content/${book.id}/${String(unit.n).padStart(2, '0')}.html`, { cache: 'force-cache' });
        if (!r.ok) throw new Error('net'); return { html: (await r.text()).replace(/(src=")img\//g, `$1content/${book.id}/img/`) };
      }
      if (!acc.text) return { locked: 'paid' };
      // pullik matn: server kiriş huquqini tekşiradi, şaxsiy izni qöşadi va sörovlar sonini çeklaydi
      try { const r = await call('unitContent', { bookId: book.id, n: Number(unit.n) }); return r.html ? { html: r.html } : { locked: r.locked || 'server' }; }
      catch (e) { return { locked: /resource-exhausted/.test(String(e && e.code)) ? 'rate' : 'server' }; }
    },
    videoSrc(v, bookId) {
      if (v.free && v.src) return v.src;
      if (!api.access(bookId || v.book).video) return null;
      return call('videoUrl', { id: v.id }).then(r => r.url).catch(() => null);
    },
    videoVtt(v) { return v.free && v.vtt ? v.vtt : null; },

    // ---------- statistika
    track(type, kind, id, extra) { call('track', { type, kind, id: String(id), ...(extra || {}) }).catch(() => { }); },
    async counts(kind, id) { try { const d = await F.getDoc(F.doc(db, 'stats', `${kind}__${enc(id)}`)); return { views: 0, likes: 0, shares: 0, ...(d.data() || {}) }; } catch { return { views: 0, likes: 0, shares: 0 }; } },
    isLiked(kind, id) { return likes.has(kind + ':' + id); },
    async toggleLike(kind, id) {
      if (!user) throw Object.assign(new Error('auth'), { code: 'auth' });
      const ref = F.doc(db, 'likes', `${user.uid}__${kind}__${enc(id)}`); const k = kind + ':' + id;
      if (likes.has(k)) { likes.delete(k); await F.deleteDoc(ref); return false; }
      likes.add(k); await F.setDoc(ref, { uid: user.uid, kind, id: String(id), ts: F.serverTimestamp() }); return true;
    },
    isSaved(kind, id) { return !!prog.saves[kind + ':' + id]; },
    async toggleSave(kind, id) { const k = kind + ':' + id; if (prog.saves[k]) delete prog.saves[k]; else prog.saves[k] = now(); saveProg(); return !!prog.saves[k]; },
    likedList() { return [...likes].map(k => { const [kind, ...r] = k.split(':'); return { kind, id: r.join(':'), ts: 0 }; }); },

    // ---------- progress
    progress(bookId) { return prog.books[bookId] || { units: {}, last: null }; },
    allProgress() { return prog.books; },
    setProgress(bookId, n, patch) {
      const p = prog.books[bookId] || { units: {}, last: null }; const u = p.units[n] || { read: 0, done: false };
      if (patch.read != null) u.read = Math.max(u.read || 0, Math.round(patch.read));
      if (patch.lab) u.lab = patch.lab;   // [bajarilgan vazifalar, jami]
      if (patch.done != null) { u.done = patch.done; if (patch.done) api.track('complete', 'unit', bookId + '/' + n); }
      u.ts = now(); p.units[n] = u; p.last = n; prog.books[bookId] = p; saveProg();
    },
    videoPos(id) { return prog.vpos[id] || null; },
    setVideoPos(id, sec, dur) { prog.vpos[id] = { ...prog.vpos[id], sec: Math.round(sec), dur: Math.round(dur || 0), ts: now() }; saveProg(); },
    patchVideo(id, x) { prog.vpos[id] = { sec: 0, dur: 0, ts: now(), ...prog.vpos[id], ...x }; saveProg(); },
    watchedMinutes() { return Math.round(Object.values(prog.vpos).reduce((s, x) => s + (x.sec || 0), 0) / 60); },

    // ---------- tölov: narx serverda hisoblanadi, mijoz yuborgan summaga işonilmaydi
    async promo(code, bookId, offer) { try { return await call('promoCheck', { code, bookId, offer }); } catch { return null; } },
    async checkout({ bookId, offer, method, promo, payer }) { if (method === 'card') { try { const r = await call('createOrder', { bookId, offer, method, promo, payer }); return { manual: true, order: r.order }; } catch (e) { throw new Error(/already-exists/.test(String(e && e.code)) ? 'dup' : 'err'); } } const r = await call('createOrder', { bookId, offer, method, promo, returnUrl: location.origin + location.pathname + '#/kabinet/xaridlar' }); return { redirect: r.redirect, order: r.order }; },
    orders() { return orders; },

    secLog(type, where) { if (user) call('secEvent', { type, where }).catch(() => { }); },
    // ---------- boşqaruv (Firestore qoidalari faqat admin: true claim egasiga yoziş huquqini beradi)
    admin: {
      overrides() { return overrides; },
      async saveOverrides(o) { overrides = o; await F.setDoc(F.doc(db, 'catalog', 'overrides'), o); },
      async saveContent(bookId, n, html, free = false) { await F.setDoc(F.doc(db, 'content', `${bookId}__${String(n).padStart(2, '0')}`), { html, book: bookId, n: Number(n), free: !!free, updatedAt: F.serverTimestamp() }); },
      async getContent(bookId, n) { const d = await F.getDoc(F.doc(db, 'content', `${bookId}__${String(n).padStart(2, '0')}`)); return d.exists() ? d.data().html : null; },
      async users() { return (await call('adminUsers')).users; },
      async grant(uid, bookId, offer) { await call('adminGrant', { uid, bookId, offer }); },
      async revoke(uid, bookId) { await call('adminRevoke', { uid, bookId }); },
      async orders() { const q = await F.getDocs(F.query(F.collection(db, 'orders'), F.orderBy('createdAt', 'desc'), F.limit(300))); return q.docs.map(d => ({ id: d.id, ...d.data(), ts: d.data().createdAt && d.data().createdAt.toMillis ? d.data().createdAt.toMillis() : 0 })); },
      async promos() { const q = await F.getDocs(F.collection(db, 'promos')); return q.docs.map(d => ({ code: d.id, ...d.data() })); },
      async savePromo(p) { await F.setDoc(F.doc(db, 'promos', p.code), { pct: p.pct, limit: p.limit || 0, until: p.until || null, book: p.book || null, used: p.used || 0 }); },
      async deletePromo(code) { await F.deleteDoc(F.doc(db, 'promos', code)); },
      async stats(days = 30) { return call('adminStats', { days }); },
      async confirmOrder(id) { await call('adminConfirmOrder', { id }); },
      async rejectOrder(id) { await call('adminRejectOrder', { id }); },
      async secEvents() { return (await call('adminSecEvents')).events; },
      async traceLeak(codes) { return (await call('adminTraceLeak', { codes })).users; },
      async reset() { },
    },
  };
  function waitUser() { return new Promise((res) => { const t0 = now(); const tick = () => { const u = api.currentUser(); if (u && profile) return res(u); if (now() - t0 > 8000) return res(u); setTimeout(tick, 120); }; tick(); }); }
  return api;
}

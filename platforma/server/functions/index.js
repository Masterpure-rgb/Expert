/**
 * Expert platformasi — server funksiyalari (Firebase Cloud Functions, 2-avlod, Node 20).
 *
 *  Kiriş:    otpSend / otpVerify (Telegram Gateway yoki Eskiz SMS), qrLoginStart / qrLoginApprove,
 *            registerSession / revokeOtherSessions, deleteAccount
 *  Tölov:    createOrder, promoCheck, payme (Merchant API, JSON-RPC), clickPrepare / clickComplete (SHOP-API)
 *  Kontent:  videoUrl (Bunny CDN token yoki Cloud Storage imzolangan havola)
 *  Statistika: track, onLikeWrite, adminStats; boşqaruv: adminUsers, adminGrant, adminRevoke
 *
 * Maxfiy qiymatlar (firebase functions:secrets:set ... buyruği bilan):
 *   PAYME_KEY, CLICK_SECRET, TG_GATEWAY_TOKEN, ESKIZ_EMAIL, ESKIZ_PASSWORD, BUNNY_TOKEN_KEY, OTP_PEPPER
 * Oddiy sozlamalar (.env faylida): PAYME_MERCHANT_ID, PAYME_TEST, CLICK_SERVICE_ID, CLICK_MERCHANT_ID,
 *   ADMIN_EMAILS, ADMIN_PHONES, VIDEO_PROVIDER (bunny|storage), BUNNY_CDN_HOST, ESKIZ_FROM, SITE_URL
 */
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { setGlobalOptions } = require('firebase-functions/v2');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;
setGlobalOptions({ region: 'europe-west1', maxInstances: 10 });

const S = {
  PAYME_KEY: defineSecret('PAYME_KEY'), CLICK_SECRET: defineSecret('CLICK_SECRET'), TG: defineSecret('TG_GATEWAY_TOKEN'),
  ESKIZ_EMAIL: defineSecret('ESKIZ_EMAIL'), ESKIZ_PASSWORD: defineSecret('ESKIZ_PASSWORD'), BUNNY: defineSecret('BUNNY_TOKEN_KEY'), PEPPER: defineSecret('OTP_PEPPER'),
};
const env = (k, d = '') => process.env[k] || d;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
const today = () => new Date().toISOString().slice(0, 10);
const enc = (id) => String(id).replace(/\//g, '~');

// ---------------- narxlar: standart qiymatlar + boşqaruv panelidagi özgarişlar (catalog/overrides.offers)
const DEFAULT_OFFERS = {
  'uch-olchovli:ebook': { price: 149000, includes: ['text'] },
  'uch-olchovli:full': { price: 449000, includes: ['text', 'video'] },
  'uslubiy-3d:ebook': { price: 99000, includes: ['text'] },
  'kg-uslubiy:ebook': { price: 99000, includes: ['text'] },
  'opengl:ebook': { price: 99000, includes: ['text'] },
  'htvt:ebook': { price: 189000, includes: ['text'] },
  'golografiya:ebook': { price: 149000, includes: ['text'] },
};
async function offers() { const d = await db.doc('catalog/overrides').get(); return { ...DEFAULT_OFFERS, ...((d.exists && d.data().offers) || {}) }; }
async function priceFor(uid, bookId, offer, promoCode) {
  const all = await offers(); const o = all[`${bookId}:${offer}`]; if (!o) throw new HttpsError('invalid-argument', 'offer');
  let price = o.price;
  const e = (await db.doc(`entitlements/${uid}`).get()).data() || {}; const has = (e.books || {})[bookId];
  if (has && offer === 'full' && has.offer === 'ebook') price -= (all[`${bookId}:ebook`] || { price: 0 }).price; // yangilaş farqi
  if (has && (has.offer === offer || has.offer === 'full')) throw new HttpsError('already-exists', 'owned');
  let promo = null;
  if (promoCode) { promo = await checkPromo(promoCode, bookId); if (promo) price = Math.round(price * (1 - promo.pct / 100) / 100) * 100; }
  return { price: Math.max(1000, price), promo };
}
async function checkPromo(code, bookId) {
  const id = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ''); if (!id) return null;
  const d = await db.doc(`promos/${id}`).get(); if (!d.exists) return null; const p = d.data();
  if ((p.until && p.until < Date.now()) || (p.limit && (p.used || 0) >= p.limit) || (p.book && p.book !== bookId)) return null;
  return { code: id, pct: p.pct };
}
function requireAuth(req) { if (!req.auth) throw new HttpsError('unauthenticated', 'auth'); return req.auth.uid; }
function requireAdmin(req) { requireAuth(req); if (!req.auth.token.admin) throw new HttpsError('permission-denied', 'admin'); }

// ---------------- kiriş huquqini beriş (tölov tasdiqlanganda)
async function grantOrder(orderRef, extra = {}) {
  await db.runTransaction(async (tx) => {
    const o = (await tx.get(orderRef)).data(); if (!o || o.status === 'paid') return;
    const eref = db.doc(`entitlements/${o.uid}`); const e = (await tx.get(eref)).data() || { books: {} };
    const prev = (e.books || {})[o.bookId];
    const offer = prev && prev.offer === 'full' ? 'full' : o.offer;
    tx.set(eref, { books: { [o.bookId]: { offer, ts: Date.now(), order: orderRef.id } } }, { merge: true });
    tx.update(orderRef, { status: 'paid', paidAt: FieldValue.serverTimestamp(), ...extra });
    if (o.promo) tx.set(db.doc(`promos/${o.promo}`), { used: FieldValue.increment(1) }, { merge: true });
    tx.set(db.doc(`statsDaily/${today()}`), { purchases: FieldValue.increment(1), revenue: FieldValue.increment(o.amount) }, { merge: true });
  });
}
async function revokeOrder(orderRef, extra = {}) {
  const o = (await orderRef.get()).data(); if (!o) return;
  await orderRef.update({ status: 'cancelled', cancelledAt: FieldValue.serverTimestamp(), ...extra });
  const e = (await db.doc(`entitlements/${o.uid}`).get()).data() || {};
  const cur = (e.books || {})[o.bookId]; if (cur && cur.order === orderRef.id) await db.doc(`entitlements/${o.uid}`).update({ [`books.${o.bookId}`]: FieldValue.delete() });
}

// ================= KIRIŞ =================
const PHONE_RE = /^\+998\d{9}$/;
exports.otpSend = onCall({ secrets: [S.TG, S.ESKIZ_EMAIL, S.ESKIZ_PASSWORD, S.PEPPER], enforceAppCheck: false }, async (req) => {
  const { phone, channel } = req.data || {};
  if (!PHONE_RE.test(phone || '')) throw new HttpsError('invalid-argument', 'phone');
  const ip = (req.rawRequest && (req.rawRequest.headers['x-forwarded-for'] || req.rawRequest.ip) || '').split(',')[0].trim();
  const ref = db.doc(`otp/${sha(phone)}`); const ipRef = db.doc(`otpIp/${sha(ip || 'none')}`);
  const [d, ipd] = await Promise.all([ref.get(), ipRef.get()]); const o = d.data() || {}; const ipo = ipd.data() || {};
  const t = Date.now();
  if (o.lockedUntil && o.lockedUntil > t) throw new HttpsError('resource-exhausted', 'locked', { error: 'locked', minutes: Math.ceil((o.lockedUntil - t) / 60000) });
  if (o.lastSent && t - o.lastSent < 30000) throw new HttpsError('resource-exhausted', 'wait', { error: 'wait', seconds: Math.ceil((30000 - (t - o.lastSent)) / 1000) });
  const hourSends = (o.sends || []).filter(x => t - x < 3600000);
  const ipSends = (ipo.sends || []).filter(x => t - x < 3600000);
  if (hourSends.length >= 5 || ipSends.length >= 20) throw new HttpsError('resource-exhausted', 'locked', { error: 'locked', minutes: 60 });
  const code = String(crypto.randomInt(100000, 1000000));
  if (channel === 'sms') await sendEskiz(phone, code); else await sendTelegram(phone, code);
  await ref.set({ hash: sha(code + S.PEPPER.value() + phone), exp: t + 5 * 60000, tries: 0, lastSent: t, sends: [...hourSends, t], channel: channel === 'sms' ? 'sms' : 'telegram' });
  await ipRef.set({ sends: [...ipSends, t] });
  return { sent: true, channel };
});
async function sendTelegram(phone, code) {
  const r = await fetch('https://gatewayapi.telegram.org/sendVerificationMessage', { method: 'POST', headers: { Authorization: `Bearer ${S.TG.value()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ phone_number: phone, code, ttl: 300 }) });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new HttpsError('unavailable', 'telegram', { error: 'channel' });
}
let eskizToken = null;
async function sendEskiz(phone, code) {
  const login = async () => { const f = new URLSearchParams({ email: S.ESKIZ_EMAIL.value(), password: S.ESKIZ_PASSWORD.value() }); const r = await fetch('https://notify.eskiz.uz/api/auth/login', { method: 'POST', body: f }); const j = await r.json(); eskizToken = j.data && j.data.token; };
  if (!eskizToken) await login();
  const send = () => fetch('https://notify.eskiz.uz/api/message/sms/send', { method: 'POST', headers: { Authorization: `Bearer ${eskizToken}` }, body: new URLSearchParams({ mobile_phone: phone.replace('+', ''), message: `Expert platformasi: tasdiqlaş kodi ${code}`, from: env('ESKIZ_FROM', '4546') }) });
  let r = await send(); if (r.status === 401) { await login(); r = await send(); }
  if (!r.ok) throw new HttpsError('unavailable', 'sms', { error: 'channel' });
}
exports.otpVerify = onCall({ secrets: [S.PEPPER] }, async (req) => {
  const { phone, code } = req.data || {};
  if (!PHONE_RE.test(phone || '') || !/^\d{6}$/.test(code || '')) throw new HttpsError('invalid-argument', 'code', { error: 'wrong', left: 0 });
  const ref = db.doc(`otp/${sha(phone)}`); const d = await ref.get(); const o = d.data(); const t = Date.now();
  if (!o || o.exp < t) throw new HttpsError('deadline-exceeded', 'expired', { error: 'expired' });
  if (o.lockedUntil && o.lockedUntil > t) throw new HttpsError('resource-exhausted', 'locked', { error: 'locked', minutes: Math.ceil((o.lockedUntil - t) / 60000) });
  const ok = crypto.timingSafeEqual(Buffer.from(o.hash), Buffer.from(sha(code + S.PEPPER.value() + phone)));
  if (!ok) {
    const tries = (o.tries || 0) + 1;
    if (tries >= 5) { await ref.update({ tries, lockedUntil: t + 15 * 60000 }); throw new HttpsError('resource-exhausted', 'locked', { error: 'locked', minutes: 15 }); }
    await ref.update({ tries }); throw new HttpsError('permission-denied', 'wrong', { error: 'wrong', left: 5 - tries });
  }
  await ref.delete();
  let u; try { u = await admin.auth().getUserByPhoneNumber(phone); } catch { u = await admin.auth().createUser({ phoneNumber: phone }); }
  await maybeAdmin(u);
  return { token: await admin.auth().createCustomToken(u.uid) };
});
async function maybeAdmin(u) {
  const emails = env('ADMIN_EMAILS').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const phones = env('ADMIN_PHONES').split(',').map(s => s.trim()).filter(Boolean);
  const isAdm = (u.email && emails.includes(u.email.toLowerCase())) || (u.phoneNumber && phones.includes(u.phoneNumber));
  if (isAdm && !(u.customClaims || {}).admin) await admin.auth().setCustomUserClaims(u.uid, { ...(u.customClaims || {}), admin: true });
}
exports.qrLoginStart = onCall(async () => { const token = crypto.randomBytes(24).toString('base64url'); await db.doc(`qrLogins/${token}`).set({ status: 'pending', createdAt: Date.now() }); return { token }; });
exports.qrLoginApprove = onCall(async (req) => {
  const uid = requireAuth(req); const token = String((req.data || {}).token || ''); if (!/^[\w-]{20,64}$/.test(token)) throw new HttpsError('invalid-argument', 'token');
  const ref = db.doc(`qrLogins/${token}`); const d = await ref.get();
  if (!d.exists || d.data().status !== 'pending' || Date.now() - d.data().createdAt > 3 * 60000) throw new HttpsError('failed-precondition', 'expired');
  await ref.update({ status: 'approved', uid, customToken: await admin.auth().createCustomToken(uid), approvedAt: Date.now() });
  setTimeout(() => ref.delete().catch(() => { }), 60000);
  return { ok: true };
});
const MAX_DEVICES = 2;
exports.registerSession = onCall(async (req) => {
  const uid = requireAuth(req); const { sid, device } = req.data || {}; if (!/^[a-z0-9]{8,32}$/.test(sid || '')) throw new HttpsError('invalid-argument', 'sid');
  const col = db.collection(`users/${uid}/sessions`);
  await col.doc(sid).set({ device: String(device || '').slice(0, 60), createdAt: FieldValue.serverTimestamp(), lastSeen: FieldValue.serverTimestamp(), revoked: false }, { merge: true });
  const u = await admin.auth().getUser(uid); await maybeAdmin(u);
  const hasPaid = Object.keys(((await db.doc(`entitlements/${uid}`).get()).data() || {}).books || {}).length > 0;
  if (hasPaid) { // pullik hisobni boşqalarga berişning oldini oliş: eng eski seanslar yopiladi
    const act = (await col.where('revoked', '==', false).get()).docs.sort((a, b) => (b.data().lastSeen?.toMillis?.() || 0) - (a.data().lastSeen?.toMillis?.() || 0));
    for (const d of act.slice(MAX_DEVICES)) if (d.id !== sid) await d.ref.update({ revoked: true });
  }
  return { ok: true };
});
exports.revokeOtherSessions = onCall(async (req) => {
  const uid = requireAuth(req); const sid = (req.data || {}).sid;
  const q = await db.collection(`users/${uid}/sessions`).get();
  await Promise.all(q.docs.filter(d => d.id !== sid).map(d => d.ref.update({ revoked: true })));
  return { ok: true };
});
exports.deleteAccount = onCall(async (req) => {
  const uid = requireAuth(req);
  await db.recursiveDelete(db.doc(`users/${uid}`));
  const likes = await db.collection('likes').where('uid', '==', uid).get(); await Promise.all(likes.docs.map(d => d.ref.delete()));
  await db.doc(`entitlements/${uid}`).delete().catch(() => { });
  // tölov yozuvlari qonunçilik böyiça saqlanadi, lekin şaxsga boğlanmaydi
  const os = await db.collection('orders').where('uid', '==', uid).get(); await Promise.all(os.docs.map(d => d.ref.update({ uid: 'deleted:' + sha(uid).slice(0, 12) })));
  await admin.auth().deleteUser(uid);
  return { ok: true };
});

// ================= TÖLOV =================
exports.promoCheck = onCall(async (req) => { const { code, bookId } = req.data || {}; return await checkPromo(code, bookId); });
exports.createOrder = onCall(async (req) => {
  const uid = requireAuth(req); const { bookId, offer, method, promo, returnUrl } = req.data || {};
  if (!['payme', 'click', 'card'].includes(method)) throw new HttpsError('invalid-argument', 'method');
  const { price, promo: p } = await priceFor(uid, bookId, offer, promo);
  const ref = db.collection('orders').doc();
  if (method === 'card') { // kartaga ötkazma: admin tasdiqlaguniça «pending» turadi
    const dup = await db.collection('orders').where('uid', '==', uid).where('status', '==', 'pending').get();
    if (dup.docs.some(d => d.data().method === 'card' && d.data().bookId === bookId && d.data().offer === offer)) throw new HttpsError('already-exists', 'dup');
    if (dup.docs.filter(d => d.data().method === 'card').length >= 5) throw new HttpsError('resource-exhausted', 'orders');
    const tk = req.auth.token || {};
    await ref.set({ uid, who: String(tk.name || tk.phone_number || tk.email || '').slice(0, 80), bookId, offer, method, amount: price, promo: p ? p.code : null, payer: String((req.data || {}).payer || '').replace(/\D/g, '').slice(0, 4), status: 'pending', createdAt: FieldValue.serverTimestamp() });
    return { order: ref.id, manual: true };
  }
  const ret = String(returnUrl || env('SITE_URL')).slice(0, 300);
  await ref.set({ uid, bookId, offer, method, amount: price, promo: p ? p.code : null, status: 'pending', createdAt: FieldValue.serverTimestamp() });
  let redirect;
  if (method === 'payme') {
    const params = `m=${env('PAYME_MERCHANT_ID')};ac.order_id=${ref.id};a=${price * 100};c=${ret}`;
    redirect = (env('PAYME_TEST') === '1' ? 'https://checkout.test.paycom.uz/' : 'https://checkout.paycom.uz/') + Buffer.from(params).toString('base64');
  } else {
    redirect = `https://my.click.uz/services/pay?service_id=${env('CLICK_SERVICE_ID')}&merchant_id=${env('CLICK_MERCHANT_ID')}&amount=${price}&transaction_param=${ref.id}&return_url=${encodeURIComponent(ret)}`;
  }
  return { order: ref.id, redirect };
});

// ---- Payme Merchant API (JSON-RPC 2.0). Kassa sozlamasida endpoint: https://<region>-<loyiha>.cloudfunctions.net/payme
const TIMEOUT = 12 * 3600 * 1000;
const PE = (code, uz, ru, en, data) => ({ error: { code, message: { uz, ru, en }, data } });
exports.payme = onRequest({ secrets: [S.PAYME_KEY], cors: false }, async (req, res) => {
  const id = req.body && req.body.id;
  const send = (o) => res.status(200).json({ jsonrpc: '2.0', id, ...o });
  if (req.method !== 'POST') return send(PE(-32300, 'Faqat POST', 'Только POST', 'POST only'));
  const auth = req.get('authorization') || '';
  const expected = 'Basic ' + Buffer.from('Paycom:' + S.PAYME_KEY.value()).toString('base64');
  if (auth.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(auth), Buffer.from(expected))) return send(PE(-32504, 'Ruxsat yöq', 'Недостаточно привилегий', 'Insufficient privilege'));
  const { method, params = {} } = req.body || {};
  try {
    const now = Date.now();
    const checkOrder = async (amount, account) => {
      const oid = account && account.order_id; if (!oid) return PE(-31050, 'Buyurtma topilmadi', 'Заказ не найден', 'Order not found', 'order_id');
      const o = await db.doc(`orders/${oid}`).get(); if (!o.exists) return PE(-31050, 'Buyurtma topilmadi', 'Заказ не найден', 'Order not found', 'order_id');
      if (o.data().status === 'paid') return PE(-31051, 'Buyurtma allaqaçon tölangan', 'Заказ уже оплачен', 'Order already paid', 'order_id');
      if (o.data().status === 'cancelled') return PE(-31052, 'Buyurtma bekor qilingan', 'Заказ отменён', 'Order cancelled', 'order_id');
      if (Number(amount) !== o.data().amount * 100) return PE(-31001, 'Notöğri summa', 'Неверная сумма', 'Incorrect amount');
      return null;
    };
    const txRef = (tid) => db.doc(`paymeTx/${tid}`);
    const out = (t, extra = {}) => ({ result: { transaction: t.id, state: t.state, create_time: t.create_time, perform_time: t.perform_time || 0, cancel_time: t.cancel_time || 0, reason: t.reason ?? null, ...extra } });
    if (method === 'CheckPerformTransaction') { const e = await checkOrder(params.amount, params.account); return send(e || { result: { allow: true } }); }
    if (method === 'CreateTransaction') {
      const ref = txRef(params.id); const d = await ref.get();
      if (d.exists) {
        const t = d.data(); if (t.state !== 1) return send(PE(-31008, 'Amalni bajarib bölmaydi', 'Невозможно выполнить операцию', 'Unable to perform'));
        if (now - t.create_time > TIMEOUT) { await ref.update({ state: -1, reason: 4, cancel_time: now }); return send(PE(-31008, 'Muddati ötgan', 'Истёк срок', 'Timed out')); }
        return send({ result: { create_time: t.create_time, transaction: t.id, state: t.state } });
      }
      const e = await checkOrder(params.amount, params.account); if (e) return send(e);
      const busy = await db.collection('paymeTx').where('order', '==', params.account.order_id).where('state', '==', 1).limit(1).get();
      if (!busy.empty) return send(PE(-31050, 'Buyurtma band', 'Заказ ожидает оплаты', 'Order is awaiting payment', 'order_id'));
      const t = { id: params.id, order: params.account.order_id, amount: params.amount, time: params.time, create_time: now, state: 1 };
      await ref.set(t); return send({ result: { create_time: now, transaction: t.id, state: 1 } });
    }
    if (method === 'PerformTransaction') {
      const ref = txRef(params.id); const d = await ref.get(); if (!d.exists) return send(PE(-31003, 'Tranzaksiya topilmadi', 'Транзакция не найдена', 'Transaction not found'));
      const t = d.data();
      if (t.state === 2) return send({ result: { transaction: t.id, perform_time: t.perform_time, state: 2 } });
      if (t.state !== 1) return send(PE(-31008, 'Amalni bajarib bölmaydi', 'Невозможно выполнить операцию', 'Unable to perform'));
      if (now - t.create_time > TIMEOUT) { await ref.update({ state: -1, reason: 4, cancel_time: now }); return send(PE(-31008, 'Muddati ötgan', 'Истёк срок', 'Timed out')); }
      await grantOrder(db.doc(`orders/${t.order}`), { payme: t.id });
      await ref.update({ state: 2, perform_time: now });
      return send({ result: { transaction: t.id, perform_time: now, state: 2 } });
    }
    if (method === 'CancelTransaction') {
      const ref = txRef(params.id); const d = await ref.get(); if (!d.exists) return send(PE(-31003, 'Tranzaksiya topilmadi', 'Транзакция не найдена', 'Transaction not found'));
      const t = d.data();
      if (t.state === 1) { await ref.update({ state: -1, reason: params.reason, cancel_time: now }); await db.doc(`orders/${t.order}`).update({ status: 'cancelled' }); return send({ result: { transaction: t.id, cancel_time: now, state: -1 } }); }
      if (t.state === 2) { await ref.update({ state: -2, reason: params.reason, cancel_time: now }); await revokeOrder(db.doc(`orders/${t.order}`), { refund: true }); return send({ result: { transaction: t.id, cancel_time: now, state: -2 } }); }
      return send({ result: { transaction: t.id, cancel_time: t.cancel_time, state: t.state } });
    }
    if (method === 'CheckTransaction') { const d = await txRef(params.id).get(); if (!d.exists) return send(PE(-31003, 'Tranzaksiya topilmadi', 'Транзакция не найдена', 'Transaction not found')); return send(out(d.data())); }
    if (method === 'GetStatement') {
      const q = await db.collection('paymeTx').where('time', '>=', params.from).where('time', '<=', params.to).get();
      return send({ result: { transactions: q.docs.map(d => { const t = d.data(); return { id: t.id, time: t.time, amount: t.amount, account: { order_id: t.order }, create_time: t.create_time, perform_time: t.perform_time || 0, cancel_time: t.cancel_time || 0, transaction: t.id, state: t.state, reason: t.reason ?? null }; }) } });
    }
    return send(PE(-32601, 'Metod topilmadi', 'Метод не найден', 'Method not found', method));
  } catch (e) { console.error(e); return send(PE(-32400, 'Ichki xato', 'Внутренняя ошибка', 'Internal error')); }
});

// ---- Click SHOP-API: Prepare (action=0) va Complete (action=1), application/x-www-form-urlencoded
function clickSign(p, withPrepare) {
  const s = `${p.click_trans_id}${p.service_id}${S.CLICK_SECRET.value()}${p.merchant_trans_id}${withPrepare ? p.merchant_prepare_id : ''}${p.amount}${p.action}${p.sign_time}`;
  return md5(s) === String(p.sign_string || '').toLowerCase();
}
exports.clickPrepare = onRequest({ secrets: [S.CLICK_SECRET] }, async (req, res) => {
  const p = req.body || {}; const r = (error, error_note, extra = {}) => res.json({ click_trans_id: p.click_trans_id, merchant_trans_id: p.merchant_trans_id, error, error_note, ...extra });
  if (!clickSign(p, false)) return r(-1, 'SIGN CHECK FAILED');
  if (String(p.action) !== '0') return r(-3, 'Action not found');
  const o = await db.doc(`orders/${p.merchant_trans_id}`).get(); if (!o.exists) return r(-5, 'Order not found');
  if (o.data().status === 'paid') return r(-4, 'Already paid');
  if (o.data().status === 'cancelled') return r(-9, 'Transaction cancelled');
  if (Math.round(Number(p.amount)) !== o.data().amount) return r(-2, 'Incorrect parameter amount');
  const prep = Date.now() % 2147483647;
  await o.ref.update({ click: { trans: p.click_trans_id, prepare: prep } });
  return r(0, 'Success', { merchant_prepare_id: prep });
});
exports.clickComplete = onRequest({ secrets: [S.CLICK_SECRET] }, async (req, res) => {
  const p = req.body || {}; const r = (error, error_note, extra = {}) => res.json({ click_trans_id: p.click_trans_id, merchant_trans_id: p.merchant_trans_id, error, error_note, ...extra });
  if (!clickSign(p, true)) return r(-1, 'SIGN CHECK FAILED');
  if (String(p.action) !== '1') return r(-3, 'Action not found');
  const ref = db.doc(`orders/${p.merchant_trans_id}`); const o = await ref.get(); if (!o.exists) return r(-5, 'Order not found');
  const od = o.data();
  if (!od.click || String(od.click.prepare) !== String(p.merchant_prepare_id)) return r(-6, 'Transaction not found');
  if (od.status === 'paid') return r(-4, 'Already paid', { merchant_confirm_id: od.click.prepare });
  if (Number(p.error) < 0) { await ref.update({ status: 'cancelled' }); return r(-9, 'Transaction cancelled'); }
  if (Math.round(Number(p.amount)) !== od.amount) return r(-2, 'Incorrect parameter amount');
  await grantOrder(ref, { click: { ...od.click, paydoc: p.click_paydoc_id || null } });
  return r(0, 'Success', { merchant_confirm_id: od.click.prepare });
});

// ================= VIDEO =================
const VIDEO_FILES = { // video id -> fayl yöli (himoyalangan omborda)
  '1-1': '1-dars/1-qism.mp4', '1-2': '1-dars/2-qism.mp4', '1-3': '1-dars/3-qism.mp4', '2-1': '2-dars/1-qism.mp4', '2-2': '2-dars/2-qism.mp4', '2-3': '2-dars/3-qism.mp4',
  '3-1': '3-dars/1-qism.mp4', '3-2': '3-dars/2-qism.mp4', '3-3': '3-dars/3-qism.mp4', '4-1': '4-dars/1-qism.mp4', '4-2': '4-dars/2-qism.mp4', '4-3': '4-dars/3-qism.mp4',
  '5-1': '5-dars/1-qism.mp4', '5-2': '5-dars/2-qism.mp4', '5-3': '5-dars/3-qism.mp4',
};
exports.videoUrl = onCall({ secrets: [S.BUNNY] }, async (req) => {
  const uid = requireAuth(req); const id = String((req.data || {}).id || '');
  const ov = (await db.doc('catalog/overrides').get()).data() || {}; const vo = (ov.videos || {})[id] || {};
  const path = '/' + (vo.file || VIDEO_FILES[id] || ''); if (path === '/') throw new HttpsError('not-found', 'video');
  const book = vo.book || 'uch-olchovli';
  const e = ((await db.doc(`entitlements/${uid}`).get()).data() || {}).books || {}; const has = e[book];
  if (!vo.free && !(has && (has.offer === 'full' || has.offer === 'inst'))) throw new HttpsError('permission-denied', 'access');
  const expires = Math.floor(Date.now() / 1000) + 4 * 3600;
  if (env('VIDEO_PROVIDER', 'bunny') === 'bunny') {
    // Bunny CDN token: Base64Url(SHA256_RAW(key + path + expires))
    const token = crypto.createHash('sha256').update(S.BUNNY.value() + path + expires).digest('base64').replace(/\n/g, '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    return { url: `https://${env('BUNNY_CDN_HOST')}${path}?token=${token}&expires=${expires}` };
  }
  const [url] = await admin.storage().bucket().file('videos' + path).getSignedUrl({ action: 'read', expires: expires * 1000 });
  return { url };
});

// ================= STATISTIKA =================
const TRACK_TYPES = new Set(['view', 'share', 'complete']);
exports.track = onCall(async (req) => {
  const { type, kind, id } = req.data || {}; if (!TRACK_TYPES.has(type) || !/^[a-z]{3,8}$/.test(kind || '') || !/^[\w\/.-]{1,60}$/.test(id || '')) return { ok: false };
  const who = req.auth ? req.auth.uid : sha(String((req.rawRequest && req.rawRequest.ip) || 'anon')).slice(0, 16);
  const dedupe = db.doc(`trackSeen/${sha(`${who}|${type}|${kind}|${id}|${today()}`)}`);
  try { await dedupe.create({ t: Date.now() }); } catch { return { ok: true, dup: true }; } // bir kunda bir marta
  const field = type === 'view' ? 'views' : type === 'share' ? 'shares' : 'completes';
  await Promise.all([
    db.doc(`stats/${kind}__${enc(id)}`).set({ [field]: FieldValue.increment(1), kind, id }, { merge: true }),
    db.doc(`statsDaily/${today()}`).set({ [field]: FieldValue.increment(1) }, { merge: true }),
  ]);
  return { ok: true };
});
exports.onLikeWrite = onDocumentWritten('likes/{likeId}', async (ev) => {
  const before = ev.data.before.exists, after = ev.data.after.exists; if (before === after) return;
  const d = (after ? ev.data.after : ev.data.before).data(); const delta = after ? 1 : -1;
  await db.doc(`stats/${d.kind}__${enc(d.id)}`).set({ likes: FieldValue.increment(delta), kind: d.kind, id: d.id }, { merge: true });
  if (after) await db.doc(`statsDaily/${today()}`).set({ likes: FieldValue.increment(1) }, { merge: true });
});
// ---------- kontent himoyasi
// Pullik matn Firestore'dan töğridan-töğri öqilmaydi: faqat şu funksiya orqali beriladi.
// Har bir javobga foydalanuvçining körinmas raqamli izi qöşiladi va sörovlar soni çeklanadi (ommaviy köçirib olişga qarşi).
const Z0 = '​', Z1 = '‌', ZM = '⁠';
const fpOf = (uid) => sha('fp|' + uid).slice(0, 8);
const fpMark = (hex) => ZM + [...hex].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join('').replace(/0/g, Z0).replace(/1/g, Z1) + ZM;
function fpEmbed(html, hex) {
  const mark = fpMark(hex);
  return html.replace(/(<(?:p|li)(?:\s[^>]*)?>)([^<]{14,}?)(\s)/g, (m, tag, head, sp) => tag + head + mark + sp);
}
const UNIT_LIMIT_HOUR = 40, UNIT_LIMIT_DAY = 120;
exports.unitContent = onCall(async (req) => {
  const uid = requireAuth(req); const { bookId, n } = req.data || {};
  if (!/^[a-z0-9-]{2,40}$/.test(bookId || '') || !Number.isInteger(n) || n < 0 || n > 200) throw new HttpsError('invalid-argument', 'unit');
  const doc = await db.doc(`content/${bookId}__${String(n).padStart(2, '0')}`).get();
  if (!doc.exists) return { locked: 'server' };
  const d = doc.data();
  if (!d.free && !req.auth.token.admin) {
    const ent = (await db.doc(`entitlements/${uid}`).get()).data();
    if (!ent || !ent.books || !ent.books[bookId]) return { locked: 'paid' };
  }
  // tezlik çeklovi: soatiga va kuniga
  const hour = new Date().toISOString().slice(0, 13), day = today();
  const rl = db.doc(`rate/${uid}`);
  const over = await db.runTransaction(async (tx) => {
    const r = (await tx.get(rl)).data() || {};
    const h = r.hour === hour ? (r.hc || 0) : 0, dd = r.day === day ? (r.dc || 0) : 0;
    if (h >= UNIT_LIMIT_HOUR || dd >= UNIT_LIMIT_DAY) return true;
    tx.set(rl, { hour, hc: h + 1, day, dc: dd + 1 }); return false;
  });
  if (over) { await db.collection('secEvents').add({ uid, type: 'ratelimit', where: `${bookId}/${n}`, ts: Date.now() }); throw new HttpsError('resource-exhausted', 'rate'); }
  const fp = fpOf(uid);
  await db.doc(`users/${uid}`).set({ fp }, { merge: true });
  return { html: fpEmbed(d.html, fp), fp };
});
const SEC_TYPES = new Set(['copy', 'menu', 'print', 'save', 'devtools', 'screenshot', 'pip']);
exports.secEvent = onCall(async (req) => {
  const uid = req.auth ? req.auth.uid : null; const { type, where } = req.data || {};
  if (!uid || !SEC_TYPES.has(type)) return { ok: false };
  const key = db.doc(`secSeen/${sha(`${uid}|${type}|${Math.floor(Date.now() / 60000)}`)}`);
  try { await key.create({ t: Date.now() }); } catch { return { ok: true, dup: true }; } // daqiqasiga bir marta
  await db.collection('secEvents').add({ uid, type, where: String(where || '').slice(0, 80), ts: Date.now(), ua: String((req.rawRequest && req.rawRequest.headers['user-agent']) || '').slice(0, 160) });
  return { ok: true };
});
exports.adminSecEvents = onCall(async (req) => {
  requireAdmin(req);
  const q = await db.collection('secEvents').orderBy('ts', 'desc').limit(400).get();
  const uids = [...new Set(q.docs.map(d => d.data().uid))].slice(0, 100); const names = {};
  if (uids.length) (await admin.auth().getUsers(uids.map(uid => ({ uid })))).users.forEach(u => { names[u.uid] = u.displayName || u.phoneNumber || u.email || ''; });
  return { events: q.docs.map(d => ({ ...d.data(), user: names[d.data().uid] || '' })) };
});
exports.adminTraceLeak = onCall(async (req) => {
  requireAdmin(req); const codes = ((req.data || {}).codes || []).filter(c => /^[0-9a-f]{8}$/.test(c)).slice(0, 10);
  if (!codes.length) return { users: [] };
  const q = await db.collection('users').where('fp', 'in', codes).get();
  const out = [];
  for (const d of q.docs) { let a = {}; try { a = await admin.auth().getUser(d.id); } catch { } out.push({ uid: d.id, fp: d.data().fp, name: a.displayName || d.data().name || '', phone: a.phoneNumber || '', email: a.email || '' }); }
  return { users: out };
});
exports.adminStats = onCall(async (req) => {
  requireAdmin(req); const days = Math.min(90, Number((req.data || {}).days) || 30);
  const daily = {}; for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10); daily[d] = { views: 0, likes: 0, purchases: 0, revenue: 0 }; }
  const ds = await db.collection('statsDaily').where(admin.firestore.FieldPath.documentId(), '>=', Object.keys(daily)[0]).get();
  ds.docs.forEach(d => { if (daily[d.id]) Object.assign(daily[d.id], d.data()); });
  const top = (await db.collection('stats').orderBy('views', 'desc').limit(10).get()).docs.map(d => [`${d.data().kind}:${d.data().id}`, d.data().views || 0]);
  const users = (await db.collection('users').count().get()).data().count;
  const paid = await db.collection('orders').where('status', '==', 'paid').get();
  const totalViews = Object.values(daily).reduce((s, x) => s + (x.views || 0), 0), totalLikes = Object.values(daily).reduce((s, x) => s + (x.likes || 0), 0);
  return { daily, top, totals: { users, views: totalViews, likes: totalLikes, shares: Object.values(daily).reduce((s, x) => s + (x.shares || 0), 0), revenue: paid.docs.reduce((s, d) => s + (d.data().amount || 0), 0), orders: paid.size } };
});
exports.adminUsers = onCall(async (req) => {
  requireAdmin(req); const list = await admin.auth().listUsers(500);
  const ents = await db.collection('entitlements').get(); const em = Object.fromEntries(ents.docs.map(d => [d.id, Object.keys(d.data().books || {})]));
  return { users: list.users.map(u => ({ uid: u.uid, name: u.displayName || '', email: u.email || '', phone: u.phoneNumber || '', providers: u.providerData.map(p => p.providerId.replace('.com', '')), books: em[u.uid] || [], lastSeen: Date.parse(u.metadata.lastSignInTime || 0) || 0 })) };
});
exports.adminConfirmOrder = onCall(async (req) => {
  requireAdmin(req); const ref = db.doc(`orders/${String((req.data || {}).id || '')}`); const d = await ref.get();
  if (!d.exists || d.data().method !== 'card' || d.data().status !== 'pending') throw new HttpsError('failed-precondition', 'order');
  await grantOrder(ref, { confirmedBy: req.auth.uid }); return { ok: true };
});
exports.adminRejectOrder = onCall(async (req) => {
  requireAdmin(req); const ref = db.doc(`orders/${String((req.data || {}).id || '')}`); const d = await ref.get();
  if (!d.exists || d.data().method !== 'card' || d.data().status !== 'pending') throw new HttpsError('failed-precondition', 'order');
  await ref.update({ status: 'rejected', rejectedBy: req.auth.uid, rejectedAt: FieldValue.serverTimestamp() }); return { ok: true };
});
exports.adminGrant = onCall(async (req) => { requireAdmin(req); const { uid, bookId, offer } = req.data || {}; await db.doc(`entitlements/${uid}`).set({ books: { [bookId]: { offer: offer === 'ebook' ? 'ebook' : 'full', ts: Date.now(), by: req.auth.uid } } }, { merge: true }); return { ok: true }; });
exports.adminRevoke = onCall(async (req) => { requireAdmin(req); const { uid, bookId } = req.data || {}; await db.doc(`entitlements/${uid}`).update({ [`books.${bookId}`]: FieldValue.delete() }).catch(() => { }); return { ok: true }; });

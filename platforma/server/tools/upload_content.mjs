// Pullik (va bepul) mavzular matnini Firestore'ga, rasmlarini Cloud Storage'ga yuklaydi.
// Işlatiş (kompyuteringizda):
//   cd platforma/server/functions && npm install
//   export GOOGLE_APPLICATION_CREDENTIALS=/yöl/service-account.json
//   node ../tools/upload_content.mjs /yöl/platforma_private ../../data/catalog.json <bucket-nomi>
// platforma_private papkasi ommaviy omborga QÖYILMAYDI: u kitob docx faylidan build_content.py bilan yasaladi.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
const require = createRequire(path.resolve('functions/index.js'));
const admin = require('firebase-admin');

const [, , privDir, catalogPath, bucketName] = process.argv;
if (!privDir || !catalogPath || !bucketName) { console.error('node upload_content.mjs <platforma_private> <catalog.json> <bucket>'); process.exit(1); }
admin.initializeApp({ storageBucket: bucketName });
const db = admin.firestore(); const bucket = admin.storage().bucket();
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

for (const book of catalog.books) {
  const dir = path.join(privDir, book.id); if (!fs.existsSync(dir)) continue;
  const urlCache = {};
  for (const u of book.units) {
    const f = path.join(dir, String(u.n).padStart(2, '0') + '.html'); if (!fs.existsSync(f)) continue;
    let html = fs.readFileSync(f, 'utf8');
    const imgs = [...new Set([...html.matchAll(/src="img\/([^"]+)"/g)].map(m => m[1]))];
    for (const name of imgs) {
      if (!urlCache[name]) {
        const token = crypto.randomUUID(); const dest = `content/${book.id}/img/${name}`;
        await bucket.upload(path.join(dir, 'img', name), { destination: dest, metadata: { contentType: 'image/webp', cacheControl: 'public, max-age=31536000', metadata: { firebaseStorageDownloadTokens: token } } });
        urlCache[name] = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(dest)}?alt=media&token=${token}`;
      }
      html = html.split(`src="img/${name}"`).join(`src="${urlCache[name]}"`);
    }
    await db.doc(`content/${book.id}__${String(u.n).padStart(2, '0')}`).set({ html, book: book.id, n: u.n, free: !!u.free, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    console.log(`${book.id} ${u.n}: ${imgs.length} rasm, ${Math.round(html.length / 1024)} KB`);
  }
}
console.log('Tayyor.');

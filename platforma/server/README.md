# Expert platformasini haqiqiy serverga ulaş

Platforma ikki rejimda işlaydi:

| Rejim | Nima işlaydi | Qayerda saqlanadi |
|---|---|---|
| **Sinov** (`config.js` → `backend: "demo"`) | Barça sahifalar, bepul mavzular va 1-video dars, laboratoriyalar, röyxatdan ötiş va tölovning *namunaviy* jarayoni | Faqat foydalanuvçi brauzerida |
| **Haqiqiy** (`backend: "firebase"`) | Google/Gmail, Telegram yoki SMS kodi, poçta havolasi va QR orqali kiriş; Payme va Click tölovlari; pullik matn va videolarni himoyalab beriş; umumiy statistika; boşqaruv paneli | Firebase (Firestore, Storage, Functions) |

Pullik mavzular matni va pullik videolar **ommaviy GitHub omboriga qöyilmaydi**: ular faqat serverdan, kiriş huquqi bor foydalanuvçiga beriladi.

## 1. Firebase loyihasi

1. <https://console.firebase.google.com> → **Add project** (masalan, `expert-platforma`). Tarif: **Blaze** (Functions uçun şart, kiçik hajmda bepul kvota yetadi).
2. **Authentication → Sign-in method**: *Google* va *Email link (passwordless)* ni yoqing. **Settings → Authorized domains** ga `masterpure-rgb.github.io` ni qöşing.
3. **Firestore Database** va **Storage** ni yarating (hudud: `europe-west1` yoki sizga yaqin hudud).
4. **Project settings → General → Your apps → Web app** qöşing va çiqqan `firebaseConfig` qiymatlarini `platforma/config.js` dagi `firebase` bölimiga yozing, `backend: "firebase"` qiling. (`apiKey` maxfiy emas — kirişni qoidalar himoya qiladi.)
5. Google Cloud konsolida **IAM** böyiça Functions xizmat hisobiga *Service Account Token Creator* rolini bering — u kiriş tokeni va imzolangan video havolalari uçun kerak.

## 2. Qoidalar va funksiyalarni joylaş

```bash
npm install -g firebase-tools
cd platforma/server
firebase login
firebase use --add            # loyihani tanlang
cp functions/.env.example functions/.env   # va qiymatlarni töldiring
cd functions && npm install && cd ..
firebase functions:secrets:set PAYME_KEY
firebase functions:secrets:set CLICK_SECRET
firebase functions:secrets:set TG_GATEWAY_TOKEN
firebase functions:secrets:set ESKIZ_EMAIL
firebase functions:secrets:set ESKIZ_PASSWORD
firebase functions:secrets:set BUNNY_TOKEN_KEY
firebase functions:secrets:set OTP_PEPPER          # istalgan uzun tasodifiy satr
firebase deploy --only firestore,storage,functions
```

`ADMIN_EMAILS` / `ADMIN_PHONES` (.env) dagi foydalanuvçilar kirganda avtomatik **admin** huquqini oladi va «Boşqaruv paneli» oçiladi.

## 3. Telefon orqali kiriş

* **Telegram Gateway** (asosiy usul): <https://gateway.telegram.org> da hisob oçib tokenni `TG_GATEWAY_TOKEN` ga yozing. Kod foydalanuvçining Telegramʼidagi «Verification Codes» çatiga keladi; narxi bitta kod uçun 0,01 $.
* **SMS** (zaxira usul): Eskiz.uz hisobi (`ESKIZ_EMAIL`, `ESKIZ_PASSWORD`, `ESKIZ_FROM`). Eskiz SMS matni şablonini oldindan tasdiqlaydi — «Expert platformasi: tasdiqlaş kodi XXXXXX» matnini ariza qiling.
* Firebaseʼning öz SMS xizmati Özbekiston uçun bitta SMS ≈ 0,41 $ turadi, şuning uçun işlatilmaydi.
* Himoya: 30 soniyada bir kod, soatiga 5 tadan köp emas, 5 ta notöğri urinişdan söng 15 daqiqa blok, kod serverda xeş körinişida saqlanadi.

## 4. Tölovlar

**Payme Business** (<https://business.payme.uz>): «billing» turidagi kassa oçing. Kassa sozlamasida endpoint:
`https://europe-west1-<LOYIHA>.cloudfunctions.net/payme`. Hisob maydoni: `order_id`. Kalitni `PAYME_KEY` ga, kassa IDsini `.env` dagi `PAYME_MERCHANT_ID` ga yozing. Avval `PAYME_TEST=1` bilan test kassada (test.paycom.uz) sinang.

**Click** (<https://merchant.click.uz>): SHOP-API xizmati uçun
Prepare URL: `https://europe-west1-<LOYIHA>.cloudfunctions.net/clickPrepare`,
Complete URL: `https://europe-west1-<LOYIHA>.cloudfunctions.net/clickComplete`.
`CLICK_SECRET`, `CLICK_SERVICE_ID`, `CLICK_MERCHANT_ID` ni kiriting.

Narx har doim serverda hisoblanadi (mijoz yuborgan summaga işonilmaydi); tölov tasdiqlangaç kiriş huquqi avtomatik beriladi, Payme tölovni bekor qilsa — olib qöyiladi.

## 5. Videolar

Hozir dars videolari GitHubʼdagi `video-darslar` branchida **ommaviy** turibdi — pullik bölişi uçun ularni yopiq omborga köçiring:

* **Bunny Stream / Bunny CDN** (tavsiya): Storage zonaga `1-dars/1-qism.mp4` … körinişida yuklang, Pull Zoneʼda *Token Authentication* ni yoqing, kalitni `BUNNY_TOKEN_KEY` ga, domenni `BUNNY_CDN_HOST` ga yozing.
* yoki **Cloud Storage**: `videos/1-dars/1-qism.mp4` … (`VIDEO_PROVIDER=storage`).

Server faqat töliq paketi bor foydalanuvçiga 4 soatlik imzolangan havola beradi. Pleyerda foydalanuvçining qisman yaşirilgan raqami yoki poçtasi (suv belgisi) suzib yuradi; pullik hisobda bir vaqtda 2 tagaça qurilma.
Köçirilgaç `video-darslar` branchidagi pullik fayllarni öçiring (bepul 1-dars platformaning özida turibdi).

## 6. Kitob matnini yuklaş

Pullik mavzular matni ombordan taşqarida yasaladi:

```bash
python3 tools/build_content.py     # docx → mavzular (HTML, formulalar, rasmlar)
cd functions && npm install && cd ..
export GOOGLE_APPLICATION_CREDENTIALS=/yöl/service-account.json
node tools/upload_content.mjs /yöl/platforma_private ../data/catalog.json <bucket-nomi>
```

Keyinçalik yangi kitob, mavzu yoki video **Boşqaruv paneli** orqali qöşiladi: matnni HTML yoki Markdown sifatida yuklaş, bepul/pullik qiliş, narxni özgartiriş mumkin.

## 7. Hujjatlar va qonunçilik

* `config.js` dagi `legal.operator` va `legal.contact` ni tölov qabul qiluvçi tashkilot maʼlumotlari bilan töldiring; maxfiylik siyosati va oferta matnini yuridik bölim körib çiqsin.
* «Şaxsiy maʼlumotlar töğrisida»gi Qonunning 27¹-moddasi 2026-yil 26-martdagi 1125-son Qonun bilan özgartirilgan: majburiy mahalliy saqlaş endi faqat ayrim toifalarga (biometrik, genetik va boşqalar) taalluqli. Platforma bunday maʼlumot yiğmaydi, lekin ilova işga tuşişidan oldin yurist bilan tasdiqlab oling.

## 8. Kontent himoyasi (nusxalaş, skrinşot, ommaviy yuklab oliş)

Brauzer operatsion tizimning ekran suratini töliq taqiqlay olmaydi, şuning uçun himoya uç qatlamdan iborat.

**Töxtatiş (saytda, `assets/js/protect.js`).** Himoyalangan matnda belgilaş, nusxalaş, kesib oliş, kontekst menyu, rasmni sudrab oliş, çop etiş (Ctrl+P), sahifani saqlaş (Ctrl+S), manba kodini köriş (Ctrl+U, F12) yopilgan. Uslubiy körsatmalardagi dastur kodi bloklaridan nusxa oliş mumkin (talaba kodni kompilyatorga köçiradi); buni öçiriş uçun `protect.js` dagi `allow-copy` qatorini olib taşlang.

**Payqaş.** PrintScreen bosilganda, oyna fokusdan çiqqanda yoki boşqa ilovaga ötilganda matn va video xiralaşadi, video töxtaydi. Har bir uriniş `secEvent` funksiyasi orqali `secEvents` kolleksiyasiga yoziladi (foydalanuvçi uçun daqiqasiga bitta yozuv). Boşqaruv panelida: **Xavfsizlik** bölimi.

**Izlaş.** Kirgan foydalanuvçi uçun matn va video ustida takrorlanuvçi şaxsiy suv belgisi (yaşirilgan telefon yoki poçta va ID) turadi; skrinşot yoki telefonga olingan suratda u körinadi. Pullik matn faqat `unitContent` funksiyasi orqali beriladi: u kiriş huquqini tekşiradi, har bir xatboşiga körinmas raqamli iz qöşadi va sörovlar sonini çeklaydi (soatiga 40, kuniga 120 mavzu). Internetda tarqalgan matn parçasini «Xavfsizlik → Sizgan matn kimniki?» maydoniga qöysangiz, hisob egasi çiqadi.

**Video uçun DRM.** Imzolangan havola faylni yuklab olişdan saqlaydi, lekin ekran yozuvidan emas. Ekran yozuvida qora kadr çiqişi uçun DRM (Widevine, FairPlay, PlayReady) kerak: Bunny Stream «MediaCage Enterprise» yoki VdoCipher. Bu ham har bir qurilmada işlamaydi (masalan, apparat tezlatiş öçirilgan kompyuter brauzerlarida), şuning uçun suv belgisi baribir qoladi.

**Android ilova.** Telefonlarda skrinşot va ekran yozuvini tizim darajasida faqat ilova yopa oladi. `platforma/android/` papkasida saytni `FLAG_SECURE` bayroği bilan oçadigan WebView ilovaning asosi bor (yiğilmagan va sinovdan ötmagan). iPhone’da bunday taqiq yöq, u yerda faqat DRM va suv belgisi işlaydi.

**Himoya qila olmaydigan narsa.** Ekranni boşqa telefon bilan suratga oliş va qölda qayta teriş. Bunga qarşi yagona vosita suratda körinib turadigan şaxsiy belgi va foydalaniş şartlaridagi javobgarlik.

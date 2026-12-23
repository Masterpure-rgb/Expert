/*
 * Expert platformasi sozlamalari.
 *
 * backend: "demo"     — sinov rejimi: hisoblar, tölovlar va statistika faqat şu brauzerda saqlanadi.
 * backend: "firebase" — haqiqiy rejim: quyidagi firebase bölimini töldiring (server/README.md dagi qadamlar).
 *
 * MUHIM: bu faylga hech qaçon maxfiy kalitlarni (Payme/Click kalitlari, Telegram tokeni, service account)
 * yozmang — ular faqat serverda (Firebase Functions muhit özgaruvçilarida) saqlanadi. Firebase "apiKey"
 * maxfiy emas: u loyihani tanitadi, kirişni esa Firestore qoidalari himoya qiladi.
 */
window.EXPERT_PLATFORM = {
  name: "Expert",
  backend: "demo",
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    appId: "",
    functionsRegion: "europe-west1"
  },
  payments: {
    payme: { merchantId: "", test: true },
    click: { serviceId: "", merchantId: "" },
    // kartaga ötkazma: foydalanuvçi şu kartaga pul ötkazadi, admin tölovni tekşirib tasdiqlaydi
    card: { number: "5614 6887 0732 8638", holder: "Ibodullayev Sardor" }
  },
  contact: {
    telegram: "https://t.me/uznumberone"          // masalan: "https://t.me/kafedra_bot" — «Muassasalar uçun» tugmasi şu yerga olib boradi
  },
  legal: {
    operator: "Ibodullayev Sardor",         // tölov qabul qiluvçi tashkilot nomi va STIR (Payme/Click şartnomasidagi kabi)
    contact: "+998 97 383 77 17, Telegram: @uznumberone",          // murojaat uçun telefon yoki elektron poçta
    updated: "23.12.2026"
  }
};

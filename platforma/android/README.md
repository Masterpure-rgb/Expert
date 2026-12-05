# Expert — Android ilova asosi (skrinşotdan himoya)

Bu papka saytni Android ilovada oçadigan eng kiçik asos. Maqsadi bitta: `FLAG_SECURE` bayroği orqali
skrinşot va ekran yozuvini tizim darajasida yopiş (suratda qora ekran çiqadi; boşqa telefon kamerasidan himoya qilmaydi).

Holati: kod yozilgan, lekin **yiğilmagan va qurilmada sinalmagan**. Yiğiş uçun Android Studio’da yangi
«Empty Views Activity» loyihasi oçib (package: `uz.expert.platforma`, minSdk 24), şu papkadagi
`MainActivity.kt` va `AndroidManifest.xml` ni almaştiring.

Google orqali kiriş WebView içida işlamaydi (Google buni taqiqlaydi), şuning uçun ilovada telefon raqami
yoki sayt QR kodi orqali kiriladi.

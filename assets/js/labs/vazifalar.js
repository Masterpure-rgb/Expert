/* 21 laboratoriyaning vazifalari. Bajarilganini lab.js dagi State tekşiradi.
   q — vazifa; t — şartlar (s — paneldagi holat, n(a, b, xato) — «taxminan teng»); ketma — şartlar tartib bilan;
   savol + v — tajribadan keyingi savol (v[0] — töğri javob, ekranda aralaştiriladi); a — izoh, bajarilgaç körinadi. */
LAB.V = {
  "1.1": [
    { q: "Proyeksiyani <b>«Ortografik»</b> qiling va uyga «Yuqoridan» hamda «Ön yon» körinişlarida qarang.",
      t: [function (s) { return s.c("Proyeksiya") === "Ortografik" && s.c("Köriniş") === "Yuqoridan"; }, function (s) { return s.c("Proyeksiya") === "Ortografik" && s.c("Köriniş") === "Ön yon"; }],
      savol: "Qaysi körinişda tom uçburçak bölib körinadi?", v: ["Ön yon", "Yuqoridan", "Ikkalasida ham"],
      a: "Yuqoridan tom ikki törtburçak, ön yondan esa uçburçak. Ortografik proyeksiyada uzoqlik ölçamni özgartirmaydi." },
    { q: "Öqlar kelişuvini <b>«glTF / Maya»</b> ga özgartirib, P nuqta koordinatalarini Blenderdagi bilan soliştiring.",
      t: [function (s) { return s.c("Öqlar kelişuvi") === "glTF / Maya"; }],
      savol: "Blenderdagi (2; 3; 1,5) glTF da qanday yoziladi?", v: ["(2; 1,5; −3)", "(2; 3; −1,5)", "(3; 2; 1,5)"],
      a: "Balandlik Y öqiga ötadi, Blenderning +Y yönalişi esa −Z böladi." },
    { q: "<b>Unity</b> va <b>Unreal</b> kelişuvlarini birma-bir tanlang.",
      t: [function (s) { return s.c("Öqlar kelişuvi") === "Unity"; }, function (s) { return s.c("Öqlar kelişuvi") === "Unreal"; }],
      savol: "Ikkalasi ham çap qöl tizimi. Ular nimasi bilan farq qiladi?", v: ["Yuqoriga qaragan öq: Unity — Y, Unreal — Z", "Yuqoriga qaragan öq: Unity — Z, Unreal — Y", "Farqi yöq"],
      a: "Unreal Engine da birlik ham boşqa — santimetr." }
  ],
  "1.2": [
    { q: "<b>Sx = 2</b> qiling, <b>Rz</b> 0 dan farqli bölsin, söng tartibni «M = S·R·T» ga almaştiring.",
      t: [function (s, n) { return n(s.v("Sx"), 2) && s.v("Rz") !== 0 && /S·R·T/.test(s.c("Köpaytiriş")); }],
      savol: "Obyekt şakliga nima böldi?", v: ["Qiyşaydi: masştab burilgan obyektga global öq böylab qöllandi", "Faqat kattalaşdi, burçaklari töğri qoldi", "Heç narsa özgarmadi"],
      a: "Şuning uçun amalda T·R·S tartibi işlatiladi: avval masştab, keyin buriş, oxirida köçiriş." },
    { q: "Barça burçaklarni <b>0</b> ga, masştablarni <b>1</b> ga qaytaring.",
      t: [function (s, n) { return !s.v("Rx") && !s.v("Ry") && !s.v("Rz") && n(s.v("Sx"), 1) && n(s.v("Sy"), 1) && n(s.v("Sz"), 1); }],
      savol: "Matritsaning çap yuqori 3×3 qismi endi qanday?", v: ["Birlik matritsa", "Nol matritsa", "Köçiriş vektori"],
      a: "Oxirgi ustunda faqat köçiriş (Tx, Ty, Tz) qoldi." },
    { q: "Şu holatda <b>Tx = 2</b>, Ty = Tz = 0 qöying va A nuqtaning lokal va global koordinatalarini soliştiring.",
      t: [function (s, n) { return !s.v("Rx") && !s.v("Ry") && !s.v("Rz") && n(s.v("Sx"), 1) && n(s.v("Tx"), 2) && !s.v("Ty") && !s.v("Tz"); }],
      savol: "Global x lokal x dan qançaga farq qiladi?", v: ["2 m ga", "1 m ga", "Farq qilmaydi"], a: "Köçirişda p′ = p + T, boşqa koordinatalar özgarmaydi." }
  ],
  "2.1": [
    { q: "Kartoçkalardan <b>«Gouraud»</b> (1971) va <b>«Phong»</b> (1975) ni oçib oqing.",
      t: [function (s) { return s.not(/^1971/); }, function (s) { return s.not(/^1975Phong/); }],
      savol: "Phong usuli Gouraud usulidan nimasi bilan farq qiladi?", v: ["Normal har bir pikselda hisoblanadi", "Yoruğlik faqat çöqqilarda hisoblanadi", "Soya umuman hisoblanmaydi"],
      a: "Farqni keyingi «Flat · Gouraud · Phong» tajribasida köz bilan körasiz." },
    { q: "<b>«Renderlaş algoritmlari»</b> filtrini yoqing va nur kuzatişga oid kartoçkalarni toping.",
      t: [function (s) { return s.c("Tur böyiça") === "Renderlaş algoritmlari"; }],
      savol: "Nur kuzatiş usullari qaysi yillarda paydo bölgan?", v: ["1980, 1984, 1986", "1963, 1971, 1975", "1995, 1998, 2002"] },
    { q: "<b>«Real vaqt va neyron sahna»</b> filtrini yoqing.",
      t: [function (s) { return /^Real vaqt/.test(s.c("Tur böyiça")); }],
      savol: "2018–2023 oraliğida neçta voqea bor?", v: ["4 ta", "2 ta", "7 ta"] }
  ],
  "2.2": [
    { q: "Tör ziçligini eng qöpol holatga — <b>6</b> ga tuşiring.", t: [function (s) { return s.v("Tör ziçligi") === 6; }],
      savol: "Yaltiroq dog qaysi usulda silliq saqlanib qoldi?", v: ["Phong", "Gouraud", "Flat"], a: "Siluet esa hamma usulda bir xil köpburçak: soyalaş geometriyani özgartirmaydi." },
    { q: "Tör qöpol (≤ 12) bölganda yaltiroqlik <b>n</b> ni 10 dan 150 gaça oşiring.", ketma: 1,
      t: [function (s) { return s.v("Tör ziçligi") <= 12 && s.v("Yaltiroqlik darajasi") <= 12; }, function (s) { return s.v("Tör ziçligi") <= 12 && s.v("Yaltiroqlik darajasi") >= 148; }],
      savol: "Yaltiroq dog bilan nima böldi?", v: ["Kiçrayib, ötkirlaşdi", "Kengayib, xiralaşdi", "Özgarmadi"], a: "n qança katta bölsa, yaltiroq nuqta şunça tor — qöpol törda u çöqqilar orasida «yöqoladi»." },
    { q: "Yoruğlik burçaklarini özgartirib, <b>Gouraud yöqotişini 25 % dan pastga</b> tuşiring (tör ≤ 12).",
      t: [function (s) { return s.v("Tör ziçligi") <= 12 && s.r("Gouraud yöqotişi") < 25; }],
      savol: "Gouraud yaltiroqni qaysi holda saqlab qoldi?", v: ["Yaltiroq nuqta çöqqi yaqiniga tuşganda", "Yaltiroq nuqta yoq markaziga tuşganda", "Yoruğlik orqadan tuşganda"] }
  ],
  "3.1": [
    { q: "Polygonal rejimda avval <b>M = 4, m = 3</b>, keyin <b>M = 48, m = 16</b> qiling.",
      t: [function (s) { return s.c("Tasvir usuli") === "Polygonal" && s.v("Halqa böyiça") === 4 && s.v("Quvur kesimi") === 3; }, function (s) { return s.c("Tasvir usuli") === "Polygonal" && s.v("Halqa böyiça") === 48 && s.v("Quvur kesimi") === 16; }],
      savol: "Hajm xatosi qanday özgardi?", v: ["Kamaydi, 0 ga yaqinlaşdi", "Oşdi", "Özgarmadi"] },
    { q: "«Subdivision» da darajani <b>0 dan 3 gaça</b> bosqiçma-bosqiç oşiring.",
      t: [0, 1, 2, 3].map(function (k) { return function (s) { return s.c("Tasvir usuli") === "Subdivision" && s.v("Subdivision daraja") === k; }; }),
      savol: "Har darajada yoqlar soni neça marta oşadi?", v: ["4 marta", "2 marta", "8 marta"], a: "40 → 160 → 640 → 2560." },
    { q: "«Voksellar» da <b>N = 12</b> va <b>N = 24</b> ni soliştiring.",
      t: [12, 24].map(function (k) { return function (s) { return s.c("Tasvir usuli") === "Voksellar" && s.v("Panjara ölçami") === k; }; }),
      savol: "Oçiq yoqlar soni taxminan neça marta köpaydi?", v: ["≈ 4 marta", "≈ 2 marta", "≈ 8 marta"], a: "Voksellar soni hajm kabi (8 marta), oçiq yoqlar esa yuza kabi (4 marta) ösadi." }
  ],
  "3.2": [
    { q: "<b>k = 0</b> va <b>r = 1</b> qiling, söng d ni şarlar <b>aynan tegadigan</b> qiymatga keltiring.",
      t: [function (s, n) { return s.v("Silliqlik k") === 0 && n(s.v("Radius r"), 1) && n(s.v("Markazlar"), 2, 0.026); }], a: "d = 2r = 2." },
    { q: "<b>k = 0,8</b> va <b>r = 1</b> da şarlar «bir butun» bölib qöşiladigan <b>eng katta d</b> ni toping.",
      t: [function (s, n) { return n(s.v("Silliqlik k"), 0.8) && n(s.v("Radius r"), 1) && s.v("Markazlar") >= 2.3 && /bir butun/.test(s.rt("Holat")); }],
      a: "Çegara d* = 2r + k/2 = 2,4. Undan kiçikda örta nuqtadagi f manfiy böladi." },
    { q: "<b>d = 2,6</b> da k ni <b>0 dan 2 gaça</b> oşiring.", ketma: 1,
      t: [function (s, n) { return n(s.v("Markazlar"), 2.6) && s.v("Silliqlik k") === 0; }, function (s, n) { return n(s.v("Markazlar"), 2.6) && s.v("Silliqlik k") === 2; }],
      savol: "Nima kuzatildi?", v: ["Ajralgan şarlar «böyin» bilan qöşildi", "Şarlar bir-biridan uzoqlaşdi", "Radiuslar kiçraydi"] }
  ],
  "4.1": [
    { q: "Halqadagi kameralar sonini <b>12</b> ga tuşiring.", t: [function (s) { return s.v("Halqadagi kameralar") === 12; }],
      savol: "Qöşni suratlar qoplanişi yetarlimi (kamida 60–80 % kerak)?", v: ["Yöq — 60 % dan past", "Ha — 77 %", "Ha — 80 % dan yuqori"], a: "Burçak qadami Δ = 30° ga çiqdi, qoplaniş taxminan 55 %." },
    { q: "Halqalar sonini <b>2</b> ga tuşirib, balandlik böyiça qoplanişni köring.", t: [function (s) { return s.v("Halqalar soni") === 2; }],
      savol: "Halqalar orasidagi qoplaniş qança?", v: ["≈ 2 %", "≈ 35 %", "≈ 67 %"], a: "4 ta halqada bu körsatkiç ≈ 67 % edi: balandlik böyiça halqalarni tejaş mumkin emas." },
    { q: "Köriş burçagini <b>40°</b> va <b>80°</b> qilib soliştiring, söng masofa D ni ham özgartiring.",
      t: [function (s) { return s.v("Köriş burçagi") === 40; }, function (s) { return s.v("Köriş burçagi") === 80; }, function (s) { return s.ch("Obyektgaça masofa"); }],
      savol: "Burçak qadami özgarmasa, qoplanişni nima oşiradi?", v: ["Kengroq köriş burçagi", "Torroq köriş burçagi", "Kameralar sonini kamaytiriş"] }
  ],
  "4.2": [
    { q: "σ = 1° da A va B kameralarni bir-biriga yaqinlaştirib, <b>γ ni 15° dan kiçik</b> qiling.",
      t: [function (s, n) { return n(s.v("Burçak şovqini"), 1) && s.r("Kesişiş burçagi") <= 15; }],
      savol: "RMS xato qanday özgardi?", v: ["Keskin oşdi", "Kamaydi", "Özgarmadi"], a: "Nurlar deyarli parallel bölsa, kiçik burçak xatosi ham kesişiş nuqtasini uzoqqa siljitadi." },
    { q: "Kameralarni suring: <b>γ 80–100°</b> oraliğida bölsin.", t: [function (s) { var g = s.r("Kesişiş burçagi"); return g >= 80 && g <= 100; }],
      savol: "Grafikka köra xato qaysi burçak yaqinida eng kiçik?", v: ["90° yaqinida", "10° yaqinida", "170° yaqinida"] },
    { q: "Şovqinni yöqoting: <b>σ = 0°</b>.", t: [function (s) { return s.v("Burçak şovqini") === 0; }],
      savol: "Xato nolga tuşdimi?", v: ["Ha — ikkala nur aynan X dan ötadi", "Yöq — γ baribir xato beradi", "Yöq — baza uzunligi xato beradi"] }
  ],
  "4.3": [
    { q: "Obyektgaça masofani 50 m dan <b>100 m</b> ga çiqaring.", t: [function (s) { return s.v("Obyektgaça masofa H") === 100; }],
      savol: "GSD qanday özgardi?", v: ["Ikki marta oşdi — 27,4 mm/px", "Ikki marta kamaydi — 6,9 mm/px", "Özgarmadi"] },
    { q: "p = 0,99 va s = 8 da notöğri juftliklar uluşi <b>ε ni 0,3</b> ga tuşiring.",
      t: [function (s, n) { return n(s.v("Notöğri"), 0.3) && n(s.v("Işonçlilik"), 0.99) && s.v("Minimal tanlanma") === 8; }],
      savol: "N nega 1177 dan 78 ga tuşdi?", v: ["Toza tanlanma ehtimoli (1 − ε)⁸ keskin oşdi", "Minimal tanlanma hajmi kamaydi", "Işonçlilik p pasaydi"] },
    { q: "Masofani tanlang: GSD <b>5 mm/px</b> (± 0,1) bölsin.", t: [function (s, n) { return n(s.r("GSD"), 5, 0.1); }], a: "Bu kamera uçun H ≈ 18,2 m." }
  ],
  "5.1": [
    { q: "Kubda <b>«Vertex»</b> rejimini tanlab, bitta çöqqini belgilang.", t: [function (s) { return s.c("Model") === "Kub" && s.not(/Valentlik: \d/); }],
      savol: "Kub çöqqisining valentligi qança?", v: ["3", "4", "6"] },
    { q: "<b>«Çöqqi normallari»</b>ni yoqing va soyalaşni <b>«Smooth»</b> qiling.", t: [function (s) { return s.t("Çöqqi normallari") && /^Smooth/.test(s.c("Soyalaş")); }],
      savol: "Kub nega dumaloq körinyapti?", v: ["Rang çöqqi normallari orasida silliq hisoblanadi", "Yoqlar soni köpaydi", "Çöqqilar joyidan siljidi"], a: "Siluet özgarmadi — geometriya eskiça." },
    { q: "<b>«Uy»</b> modelida «Face» rejimida tom yoğini, keyin gabldagi <b>uçburçakni</b> belgilang.",
      t: [function (s) { return s.c("Model") === "Uy" && s.not(/Yoq #.*normali \(.*; 0,[1-9]\d?\)/); }, function (s) { return s.c("Model") === "Uy" && s.not(/Yoq #\d+: 3 burçakli/); }],
      savol: "Tom yoği normalining z qismi nega musbat?", v: ["Yoq yuqoriga qaragan", "Yoq vertikal", "Yoq pastga qaragan"] }
  ],
  "5.2": [
    { q: "Kubning yuqori yoğini tanlab, <b>Extrude = 1</b> qiling va «Qöllaş»ni bosing.", t: [function (s) { return s.c("Model") === "Kub" && /^Qöllaş/.test(s.btn) && s.r("V — çöqqilar") >= 12; }],
      savol: "V − E + F qança böldi?", v: ["2 — özgarmadi", "4", "0"], a: "V: 8 → 12, E: 12 → 20, F: 6 → 10." },
    { q: "Endi <b>Inset ≈ 0,4</b> ni qöllang, söng içki yoqni <b>manfiy Extrude</b> bilan içkariga kiriting va qöllang.", ketma: 1,
      t: [function (s) { return s.v("Inset") >= 0.3; }, function (s) { return /^Qöllaş/.test(s.btn) && s.r("V — çöqqilar") >= 12; }, function (s) { return s.v("Extrude") < -0.05; }, function (s) { return /^Qöllaş/.test(s.btn) && s.r("V — çöqqilar") >= 16; }],
      a: "Çuqurli quti tayyor: deraza, eşik va tugma öyiqlari aynan şunday yasaladi." },
    { q: "<b>«Uy»</b> modelida gabldagi uçburçakni Extrude qilib, «Qöllaş»ni bosing.",
      t: [function (s) { return s.c("Model") === "Uy" && /^Qöllaş/.test(s.btn) && (s.r("V — çöqqilar") - 10) % 4 === 3 && s.r("V — çöqqilar") > 10; }],
      savol: "V, E, F qançaga oşdi?", v: ["3, 6, 3", "4, 8, 4", "3, 3, 1"], a: "n burçakli yoq uçun: ΔV = n, ΔE = 2n, ΔF = n." }
  ],
  "6.1": [
    { q: "Kubni <b>0 dan 3-darajagaça</b> subdivide qiling.", t: [0, 1, 2, 3].map(function (k) { return function (s) { return s.c("Cage modeli") === "Kub" && s.v("Subdivision daraja") === k; }; }),
      savol: "Valentligi 3 bölgan çöqqilar soni özgaradimi?", v: ["Yöq — doim 8 ta", "Ha — har darajada 4 marta oşadi", "Ha — yöqolib ketadi"], a: "Yoqlar soni: 6 → 24 → 96 → 384." },
    { q: "<b>«Tayanç qirrali kub»</b>da halqa masofasini <b>0,05</b> va <b>0,6</b> qilib soliştiring.",
      t: [0.05, 0.6].map(function (k) { return function (s, n) { return /^Tayanç/.test(s.c("Cage modeli")) && n(s.v("Tayanç halqa"), k); }; }),
      savol: "Qaysi masofada burçaklar keskin qoladi?", v: ["0,05 da — halqa qirraga yaqin", "0,6 da — halqa qirradan uzoq", "Ikkalasida bir xil"] },
    { q: "<b>Silindr</b>ni 1-darajaga ötkazib, qopqoq markaziga qarang.", t: [function (s) { return s.c("Cage modeli") === "Silindr" && s.v("Subdivision daraja") === 1; }],
      savol: "Markazda qanday çöqqi paydo böldi?", v: ["Valentligi n bölgan qutb", "Valentligi 4 bölgan oddiy çöqqi", "Çöqqi paydo bölmadi"] }
  ],
  "6.2": [
    { q: "Jadval uçun <b>«Tayanç qirrali kub»</b>ni tanlang va F ustuniga qarang.", t: [function (s) { return /^Tayanç/.test(s.c("Jadval")); }],
      savol: "Hamma yoq törtburçak bölsa, har darajada F neça marta oşadi?", v: ["4 marta", "2 marta", "6 marta"], a: "F<sub>k</sub> = F<sub>0</sub>·4<sup>k</sup>." },
    { q: "<b>Silindr</b>ni tanlang: F<sub>0</sub> = 10, F<sub>1</sub> = 48.", t: [function (s) { return s.c("Jadval") === "Silindr"; }],
      savol: "F<sub>1</sub> nega 4·10 = 40 emas?", v: ["Ikki qopqoq 8 burçakli — har biri 8 ta törtburçak beradi", "Yon yoqlar 5 tadan bölinadi", "Silindrda qopqoq yöq"] },
    { q: "<b>Krujka</b>ni tanlang: V − E + F = 0.", t: [function (s) { return /^Krujka/.test(s.c("Jadval")); }],
      savol: "Nega 2 emas?", v: ["Dasta bitta teşik hosil qiladi (genus = 1)", "Yuza yopiq emas", "Subdivision xato işlagan"], a: "Subdivision topologiyani özgartirmaydi: 0 hamma darajada 0 bölib qoladi." }
  ],
  "7.1": [
    { q: "n = 3 da <b>t = 0</b> va <b>t = 1</b> ni tekşiring.", t: [0, 1].map(function (k) { return function (s) { return s.v("Daraja n") === 3 && s.v("Parametr t") === k; }; }),
      savol: "t = 0 da urinma qaysi kesma böylab yönalgan?", v: ["P0P1", "P0P3", "P1P2"], a: "Egri P0 dan boşlanib, P3 da tugaydi; oxirida urinma P2P3 böylab." },
    { q: "<b>«Qavariq qobiq»</b>ni yoqing va nuqtalardan birini uzoqqa sudrang.", t: [function (s) { return s.t("Qavariq qobiq") && s.drag; }],
      savol: "Egri qobiqdan taşqariga çiqa oladimi?", v: ["Yöq, heç qaçon", "Ha, nuqta uzoq bölsa", "Faqat t > 0,5 da"], a: "B(t) — nuqtalarning musbat vaznli örtaçasi, vaznlar yiğindisi 1." },
    { q: "<b>«t nuqtada ikkiga böliş»</b>ni yoqing.", t: [function (s) { return s.t("t nuqtada"); }],
      savol: "Ikki yangi egrining boşqaruv nuqtalari qayerdan olinadi?", v: ["De Casteljau uçburçagining ikki yon tomonidan", "Egri ustidan teng oraliqda", "Qavariq qobiq uçlaridan"] }
  ],
  "7.2": [
    { q: "<b>n = 3, t = 0,5</b> qiling.", t: [function (s, n) { return s.v("Daraja n") === 3 && n(s.v("Parametr t"), 0.5); }],
      savol: "P1 ning vazni qança?", v: ["0,375", "0,125", "0,5"], a: "Vaznlar: 0,125; 0,375; 0,375; 0,125. Yiğindisi doim 1." },
    { q: "n = 3 da t ni P1 ning vazni <b>eng katta</b> böladigan qiymatga qöying.", t: [function (s, n) { return s.v("Daraja n") === 3 && n(s.v("Parametr t"), 0.333, 0.008); }], a: "t = 1/3 da B<sub>1,3</sub> = 0,444." },
    { q: "t = 0,5 da darajani <b>1</b> dan <b>5</b> gaça oşiring.", t: [1, 5].map(function (k) { return function (s, n) { return s.v("Daraja n") === k && n(s.v("Parametr t"), 0.5); }; }),
      savol: "Eng katta vazn qanday özgardi?", v: ["Kamaydi", "Oşdi", "Özgarmadi"], a: "Daraja oşsa, vazn köproq nuqtaga bölinadi va egri boşqaruv nuqtalaridan uzoqlaşadi." }
  ],
  "8.1": [
    { q: "<b>«Catmull–Rom»</b>ga ötib, |ΔP″| ni tabiiy kubikdagi bilan soliştiring.", t: [function (s) { return s.c("Spline turi") === "Catmull–Rom"; }],
      savol: "Catmull–Rom qaysi silliqlik sinfiga kiradi?", v: ["C¹", "C²", "C⁰"], a: "Urinma uzluksiz, lekin ikkinçi hosila tugunda sakraydi." },
    { q: "<b>«Cardinal»</b>da taranglik c ni <b>1</b> ga, söng <b>−1</b> ga qöying.", t: [1, -1].map(function (k) { return function (s, n) { return s.c("Spline turi") === "Cardinal" && n(s.v("Taranglik c"), k); }; }),
      savol: "c = 1 da egri qanday körinadi?", v: ["Nuqtalarni töğri kesmalar bilan ulaydi", "Katta tölqinlar hosil qiladi", "Nuqtalardan ötmaydi"] },
    { q: "<b>«Kochanek–Bartels»</b>da C ni 0 dan farqli qiling va <b>tugundagi urinmalarni</b> yoqing.", t: [function (s) { return s.c("Spline turi") === "Kochanek–Bartels" && s.v("Uzluksizlik C") !== 0 && s.t("Tugundagi urinmalar"); }],
      savol: "Silliqlik sinfi qanday böldi?", v: ["C⁰ — urinma tugunda sakraydi", "C¹ — urinma uzluksiz", "C² — egrilik uzluksiz"] }
  ],
  "8.2": [
    { q: "<b>P2</b> nuqtani sudrab, uzoq bölaklarga qarang.", t: [function (s) { return s.drag; }],
      savol: "Qaysi splaynda butun egri özgaradi?", v: ["Tabiiy kubik", "Catmull–Rom", "Cardinal"], a: "Tabiiy kubikda hamma tugun bitta tenglamalar sistemasida boğlangan." },
    { q: "Cardinal tarangligini <b>c = 0</b> qöying.", t: [function (s) { return s.v("Cardinal taranglik") === 0; }],
      savol: "Cardinal endi qaysi egri bilan ustma-ust tuşdi?", v: ["Catmull–Rom", "Tabiiy kubik", "Heç biri bilan"] },
    { q: "<b>Egrilik taroqlarini</b> yoqing.", t: [function (s) { return s.t("Egrilik taroqlari"); }],
      savol: "Qaysi egrida taroq tugunlarda sakramaydi?", v: ["Tabiiy kubikda", "Catmull–Rom da", "Cardinal da"], a: "Sakraş — egrilik uzilişi. C² splaynda u yöq." }
  ],
  "9.1": [
    { q: "Oçiq-tekis tugunlarda <b>p = 3</b>, i = 3 qiling.", t: [function (s) { return s.c("Tugunlar vektori") === "Oçiq-tekis" && s.v("Daraja p") === 3 && s.v("Tanlangan nuqta") === 3; }],
      savol: "Bitta nuqta neçta tugun oraliğiga taʼsir qiladi?", v: ["p + 1 = 4 ta", "p − 1 = 2 ta", "Hammasiga, p dan qatʼi nazar"] },
    { q: "<b>«Tekis (oçiq emas)»</b> vektorga öting va «Egri uçlari» körsatkiçiga qarang.", t: [function (s) { return /^Tekis/.test(s.c("Tugunlar vektori")); }],
      savol: "Egri birinçi va oxirgi nuqtaga yetadimi?", v: ["Yöq — uç tugunlar takrorlanmagan", "Ha, doim yetadi", "Faqat birinçisiga yetadi"] },
    { q: "Oçiq-tekis vektorda <b>p = 1</b>, söng <b>p = n</b> (7 nuqtada 6) qiling.",
      t: [function (s) { return s.c("Tugunlar vektori") === "Oçiq-tekis" && s.v("Daraja p") === 1; }, function (s) { return s.c("Tugunlar vektori") === "Oçiq-tekis" && s.v("Daraja p") === s.v("Nuqtalar soni") - 1; }],
      savol: "p = n da B-spline qaysi egri bilan bir xil?", v: ["Bezier egri çiziği", "Siniq çiziq", "Aylana yoyi"], a: "p = 1 da esa egri — boşqaruv nuqtalarini ulovçi siniq çiziq." }
  ],
  "9.2": [
    { q: "p = 3 da <b>U5</b> tugunni tanlab, <b>«Oldingi tugunga tenglaştir»</b>ni bosing.", t: [function (s) { return s.v("Daraja p") === 3 && s.not(/0,\d+ \(×2\)/); }],
      savol: "Egri şu tugunda qaysi silliqlikka tuşdi?", v: ["C² dan C¹ ga", "C² dan C⁰ ga", "Özgarmadi"], a: "Silliqlik C<sup>p − k</sup>: k — tugun karraliligi." },
    { q: "<b>Tugun qiymati</b> slayderini suring va pastdagi bazis funksiyalarga qarang.", t: [function (s) { return s.ch("Tugun qiymati"); }],
      savol: "Nima özgaradi?", v: ["Şu tugunga tayangan funksiyalarning kengligi", "Faqat boşqaruv nuqtalari", "Funksiyalar yiğindisi 1 dan kattalaşadi"] },
    { q: "<b>p = 2</b> qiling va içki tugunni oldingisiga tenglaştiring (karralilik 2).", t: [function (s) { return s.v("Daraja p") === 2 && s.not(/0,\d+ \(×2\)/); }],
      savol: "Karralilik p ga teng bölsa, egri öşa joyda…", v: ["boşqaruv nuqtasidan ötib, burçak hosil qiladi", "yanada silliqlaşadi", "uzilib qoladi"] }
  ],
  "10.1": [
    { q: "P2 uçun <b>w = 0</b> va <b>w = 10</b> ni tekşirib, «Egri çiziqdan masofa»ni soliştiring.", t: [0, 10].map(function (k) { return function (s) { return s.v("Tanlangan nuqta") === 2 && s.v("Vazn w") === k; }; }),
      savol: "w = 10 da masofa qanday?", v: ["Deyarli 0 — egri nuqtaga tortildi", "Eng katta", "0,625 da qoldi"] },
    { q: "<b>w = 0</b> qöyib, şu nuqtani sudrang.", t: [function (s) { return s.v("Vazn w") === 0 && s.drag; }],
      savol: "Egri çiziq özgardimi?", v: ["Yöq — w = 0 nuqta egriga taʼsir qilmaydi", "Ha — nuqta ketidan ergaşdi", "Ha — qarama-qarşi tomonga siljidi"] },
    { q: "Qöşni <b>P2 va P3</b> ga <b>w = 5</b> bering.", t: [2, 3].map(function (k) { return function (s) { return s.v("Tanlangan nuqta") === k && s.v("Vazn w") === 5; }; }), a: "Egri ikkala nuqtaga yaqinlaşib, ular orasidagi kesmaga yopişadi." }
  ],
  "10.2": [
    { q: "Tanlangan nuqtani <b>i = 1</b> ga almaştirib, tört masofani soliştiring.", t: [function (s) { return s.v("Tanlangan nuqta") === 1; }],
      savol: "Vazn 0,3 → 1 → 2 → 5 oşganda masofa…", v: ["doim kamayadi", "doim oşadi", "avval oşib, keyin kamayadi"] },
    { q: "Uç nuqtani tanlang: <b>i = 0</b> yoki <b>i = 5</b>.", t: [function (s) { var i = s.v("Tanlangan nuqta"); return i === 0 || i === 5; }],
      savol: "Vazn egrining uçiga taʼsir qildimi?", v: ["Yöq — egri uç nuqtadan baribir ötadi", "Ha — uçi nuqtadan uzoqlaşdi", "Ha — egri qisqardi"] },
    { q: "<b>P2</b> ni tanlab, sudrang.", t: [function (s) { return s.v("Tanlangan nuqta") === 2 && s.drag; }],
      savol: "Qaysi egri nuqtaga eng yaqin ergaşadi?", v: ["w = 5", "w = 1", "w = 0,3"] }
  ],
  "10.3": [
    { q: "Burçak vaznini <b>0,6</b> va <b>1</b> qilib soliştiring.", t: [0.6, 1].map(function (k) { return function (s, n) { return n(s.v("Burçak nuqtalari"), k, 0.001); }; }),
      savol: "Qaysi holda egri aylanadan taşqariga çiqadi?", v: ["w = 1 da", "w = 0,6 da", "Ikkalasida ham"], a: "w > √2/2 — taşqariga, w < √2/2 — içkariga." },
    { q: "Slayder bilan <b>«Xato: qöldan»ni 0,001 dan kiçik</b> qiling.", t: [function (s) { return s.ch("Burçak nuqtalari") && s.r("Xato: qöldan") < 0.001; }], a: "w ≈ 0,71 ≈ √2/2." },
    { q: "<b>«w = √2/2 qöyiş»</b> tugmasini bosing.", t: [function (s) { return /^w = √2/.test(s.btn); }],
      savol: "Nega aynan √2/2?", v: ["Har yoy 90°: cos(90°/2) = √2/2", "Aylana radiusi √2/2 ga teng", "9 nuqtaning örtaça vazni şunday"] }
  ],
  "10.4": [
    { q: "<b>u</b> ni boşidan oxirigaça suring va ‖C(u)‖ ga qarang.", t: [function (s) { return s.v("Parametr u") <= 0.1; }, function (s) { var u = s.v("Parametr u"); return u >= 0.4 && u <= 0.6; }, function (s) { return s.v("Parametr u") >= 0.9; }],
      savol: "‖C(u)‖ qanday özgaradi?", v: ["Özgarmaydi — doim 1", "0,85 dan 1 gaça", "u bilan birga oşadi"] },
    { q: "Sahnani aylantirib, zarğaldoq 3D egriga yon tomondan qarang.", t: [function (s) { return s.drag; }],
      savol: "U qaysi sirtda yotadi?", v: ["x² + y² = w² konusida", "Sferada", "Silindrda"] },
    { q: "<b>w(u)</b> eng kiçik böladigan u ni toping.", t: [function (s) { return s.ch("Parametr u") && s.r("w(u)") <= 0.8537; }], a: "Masalan, u = 0,125 da w = (2 + √2)/4 ≈ 0,854 — yoyning qoq ortasi." }
  ],
  "11.1": [
    { q: "<b>Bilinear</b> lavhada h₁₁ ni 0 ga tuşiring (qolganlari ham 0).", t: [function (s) { return s.c("Sirt turi") === "Bilinear" && s.r("Burama z") === 0; }],
      savol: "Lavha qanday böldi?", v: ["Tekis", "Giperbolik paraboloid", "Silindrik"] },
    { q: "<b>Coons</b> lavhada kamida ikkita çetning kötarilişini özgartiring.", t: [function (s) { return s.c("Sirt turi") === "Coons" && [/^C₀/, /^C₁/, /^D₀/, /^D₁/].length && s.ch("C"); }, function (s) { return s.c("Sirt turi") === "Coons" && s.ch("D"); }],
      savol: "«Çegara xatosi» nega ≈ 0?", v: ["Coons sirti tört çegaradan aynan ötadi", "Çegaralar töğri çiziq", "Tör juda ziç olingan"] },
    { q: "<b>Bikubik Bezier</b>da <b>P11</b> ni tanlab, z ni özgartiring.", t: [function (s) { return /Bezier/.test(s.c("Sirt turi")) && s.c("Boşqaruv nuqtasi") === "P11" && s.ch("z"); }],
      savol: "Sirt P11 dan ötadimi?", v: ["Yöq — u faqat tortadi", "Ha — aynan ötadi", "Ha, agar z = 0 bölsa"], a: "Sirt faqat tört burçak nuqtadan ötadi: P00, P03, P30, P33." }
  ],
  "11.2": [
    { q: "<b>Ekstruziya</b>: «Yulduz» profil, buriliş <b>90°</b>, yuqori masştab <b>0,5</b>.", t: [function (s, n) { return s.c("Sirt turi") === "Ekstruziya" && s.c("Profil") === "Yulduz" && s.v("Burilişi") === 90 && n(s.v("Yuqori profil"), 0.5); }], a: "Bitta profildan buralib torayadigan şakl hosil böldi — bu twist va taper." },
    { q: "<b>Aylanma sirt</b>: «Sfera», k = 1, aylaniş burçagi <b>180°</b>.", t: [function (s, n) { return s.c("Sirt turi") === "Aylanma sirt" && s.c("Profil egri") === "Sfera" && n(s.v("Radius koef"), 1) && s.v("Aylaniş burçagi") === 180; }],
      savol: "360° dagi yuz ≈ 12,566 edi. Endi qança?", v: ["≈ 6,283 — ikki marta kam", "≈ 12,566 — özgarmadi", "≈ 3,142 — tört marta kam"] },
    { q: "<b>Loft</b>: 3 kesim — aylana, yulduz, aylana. Keyin kesimlar sonini <b>2</b> ga tuşiring.", ketma: 1,
      t: [function (s) { return s.c("Sirt turi") === "Loft" && s.c("Kesimlar soni") === "3 kesim" && s.c("Kesim 1 şakli") === "Aylana" && s.c("Kesim 2 şakli") === "Yulduz" && s.c("Kesim 3 şakli") === "Aylana"; }, function (s) { return s.c("Sirt turi") === "Loft" && s.c("Kesimlar soni") === "2 kesim"; }],
      savol: "Ortadagi yulduz nima böldi?", v: ["Hisobga olinmaydi — sirt ikki çet kesimni ulaydi", "Yuqoriga çiqdi", "Özgarmadi"] }
  ],
  "12.1": [
    { q: "t ni suring: <b>κ deyarli 0</b> böladigan nuqtani toping.", t: [function (s) { return s.ch("Parametr t") && Math.abs(s.r("κ (işorali)")) <= 0.04; }],
      savol: "Bu nuqtada R nimaga intiladi?", v: ["Çeksizlikka", "Nolga", "1 ga"], a: "Bu — bukiliş nuqtasi: κ işorasini almaştiradi." },
    { q: "Taroqning <b>eng uzun tişi</b>ga boring: R ni <b>1,25 dan kiçik</b> qiling.", t: [function (s) { return s.r("R = 1/|κ|") < 1.25; }], a: "Eng keskin burilgan joyda egrilik aylanasi eng kiçik." },
    { q: "Tört nuqtani <b>bir töğri çiziqqa</b> joylaştiring.", t: [function (s) { var p = s.pts(); if (p.length < 4) return false; var a = p[0], b = p[3], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return L > 1 && [p[1], p[2]].every(function (q) { return Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / L < 0.16; }); }],
      savol: "κ va taroq qanday özgardi?", v: ["κ → 0, taroq yöqoldi", "κ oşdi", "Taroq uzaydi"] }
  ],
  "12.2": [
    { q: "Sferada <b>R = 1</b> qöying.", t: [function (s, n) { return s.c("Sirt") === "Sfera" && n(s.v("Radius R"), 1); }],
      savol: "R ni 2 ga oşirsak, K qança böladi?", v: ["0,25", "0,5", "4"], a: "K = 1/R²." },
    { q: "<b>«Egar»</b> sirtini tanlang.", t: [function (s) { return /^Egar/.test(s.c("Sirt")); }],
      savol: "K qayerda eng manfiy?", v: ["Markazda — K = −4", "Çetlarda", "Hamma joyda bir xil"] },
    { q: "<b>Tor</b>ni tanlab, ranglarga qarang.", t: [function (s) { return s.c("Sirt") === "Tor"; }],
      savol: "K = 0 qayerda?", v: ["Eng yuqori va eng pastki aylanalarda", "Taşqi ekvatorda", "Içki ekvatorda"], a: "Taşqi tomonda K > 0, teşik tomonda K < 0." }
  ],
  "13.1": [
    { q: "UV-sferada segmentlarni <b>64</b> ga yetkazing (halqalar 16).", t: [function (s) { return s.c("Primitiv") === "UV-sfera" && s.v("Segmentlar") === 64 && s.v("Halqalar") === 16; }],
      savol: "F qanday özgardi?", v: ["2 marta oşdi: 512 → 1024", "4 marta oşdi", "Özgarmadi"] },
    { q: "<b>Silindr</b>da «Qopqoqlar»ni öçiring.", t: [function (s) { return s.c("Primitiv") === "Silindr" && !s.t("Qopqoqlar"); }],
      savol: "V − E + F nega 2 emas, 0?", v: ["Yuza yopiq emas — ikki uçi oçiq", "Çöqqilar soni kamaydi", "Yoqlar uçburçakka aylandi"] },
    { q: "<b>Tor</b>ni tanlang.", t: [function (s) { return s.c("Primitiv") === "Tor"; }],
      savol: "Yopiq yuzada V − E + F ni nima belgilaydi?", v: ["Teşiklar soni (genus)", "Segmentlar soni", "Obyekt ölçami"], a: "V − E + F = 2 − 2g." }
  ],
  "13.2": [
    { q: "r = 10 sm da <b>n = 32</b> qiling.", t: [function (s) { return s.v("Burçaklar soni") === 32 && s.v("Aylana radiusi") === 10; }],
      savol: "Sagitta qança?", v: ["≈ 0,048 sm", "≈ 0,76 sm", "≈ 0,5 sm"] },
    { q: "Perimetr xatosini <b>n = 16, 32, 64</b> da soliştiring.", t: [16, 32, 64].map(function (k) { return function (s) { return s.v("Burçaklar soni") === k; }; }),
      savol: "n ikki marta oşsa, xato neça marta kamayadi?", v: ["≈ 4 marta", "≈ 2 marta", "≈ 8 marta"] },
    { q: "Ruxsat etilgan s / r ni <b>0,1 %</b> ga tuşiring.", t: [function (s, n) { return n(s.v("Ruxsat etilgan"), 0.1, 0.001); }],
      savol: "Endi neçta burçak kerak?", v: ["71", "32", "320"], a: "0,5 % uçun 32 ta yetarli edi — Blender silindrining standart qiymati." }
  ],
  "13.3": [
    { q: "<b>Lathe</b>: segmentlarni <b>8</b> va <b>48</b> qiling.", t: [8, 48].map(function (k) { return function (s) { return /^Lathe/.test(s.c("Amal")) && s.v("Segmentlar") === k; }; }),
      savol: "F neça marta oşdi?", v: ["6 marta — n ga proporsional", "36 marta", "Özgarmadi"] },
    { q: "Profilning <b>1-nuqtasini</b> öqdan uzoqlaştiring.", t: [function (s) { return /^Lathe/.test(s.c("Amal")) && s.drag && s.r("V − E + F") !== 2; }],
      savol: "V − E + F nega özgardi?", v: ["Yuza oçildi — pastida teşik paydo böldi", "Segmentlar soni özgardi", "Yoqlar uçburçak böldi"] },
    { q: "<b>Extrusion</b>: «Yulduz», yuqori masştab <b>0,3</b>.", t: [function (s, n) { return /^Extrusion/.test(s.c("Amal")) && s.c("Asos şakli") === "Yulduz" && n(s.v("Yuqori masştab"), 0.3); }],
      savol: "V, E, F özgardimi?", v: ["Yöq — faqat şakl özgardi", "Ha — ikki marta kamaydi", "Ha — F oşdi"] }
  ],
  "13.4": [
    { q: "Burçak <b>15°</b>, nusxalar <b>24</b> ta bölsin.", t: [function (s) { return s.v("Burçak") === 15 && s.v("Nusxalar") === 24; }],
      savol: "Jami buriliş nega 360° emas, 345°?", v: ["24 nusxa orasida 23 ta qadam bor", "Radius kiçik", "Burçak yaxlitlangan"] },
    { q: "<b>Qadamni 0</b> ga tuşiring.", t: [function (s) { return s.v("Qadam") === 0; }],
      savol: "Zinapoya nimaga aylandi?", v: ["Yassi gulga", "Vertikal minoraga", "Bitta taxtaga"] },
    { q: "<b>Radius 0</b>, burçak <b>45°</b>, qadam 0 dan katta bölsin.", t: [function (s) { return s.v("Radius") === 0 && s.v("Burçak") === 45 && s.v("Qadam") > 0; }], a: "Taxtalar bitta öq atrofida burilib, ustma-ust taxlanadi — buralgan minora." }
  ],
  "14.1": [
    { q: "<b>«Yon»</b> körinişga öting, «Quloq oraliği» yoqilgan bölsin.", t: [function (s) { return s.c("Körinişi") === "Yon" && s.t("Quloq oraliği"); }],
      savol: "Quloq qaysi ikki çiziq orasida?", v: ["Qoş va burun asosi", "Soç çiziği va qoş", "Burun asosi va iyak"] },
    { q: "Yuz kengligini <b>0,80</b> qiling, söng köz kengligini sozlab nisbatni yana <b>5</b> ga keltiring.", t: [function (s, n) { return n(s.v("Yuz kengligi"), 0.8, 0.001) && n(s.r("Yuz kengligi / köz"), 5, 0.05); }], a: "0,80 / 5 = 0,16 F — «beş köz» qoidasi." },
    { q: "Köz kengligini <b>0,12</b> ga tuşiring.", t: [function (s, n) { return n(s.v("Köz kengligi"), 0.12, 0.0011); }],
      savol: "Beş köz qoidasi bajarildimi?", v: ["Yöq — yuzga 6 dan ortiq köz siğadi", "Ha — nisbat 5", "Yöq — yuzga 4 ta köz siğadi"] }
  ],
  "14.2": [
    { q: "Halqalar sonini <b>1</b> va <b>3</b> qilib soliştiring.", t: [1, 3].map(function (k) { return function (s) { return s.v("Halqalar soni") === k; }; }),
      savol: "Köz va oğiz atrofida halqalar nega kerak?", v: ["Mimikada sirt silliq egilişi uçun", "Model yengilroq bölişi uçun", "Faqat bezak uçun"] },
    { q: "<b>«Tabassum»</b>ni 1 ga yetkazing.", t: [function (s) { return s.v("Tabassum") === 1; }], a: "Oğiz burçaklari kötarilganda halqalar ular bilan birga çöziladi — qirralar mimika yönalişida yotgani uçun sirt buzilmaydi." },
    { q: "<b>«Köz qisiş»</b>ni 1 ga yetkazib, modelni yon tomonga aylantiring.", t: [function (s) { return s.v("Köz qisiş") === 1; }, function (s) { return s.v("Köz qisiş") >= 0.9 && s.drag; }], a: "Köz halqalari vertikal siqiladi, lekin halqaligiça qoladi." }
  ],
  "14.3": [
    { q: "Egilişni <b>150°</b> ga oşiring.", t: [function (s) { return s.v("Egiliş") === 150; }],
      savol: "Qaysi variantda hajm köproq saqlandi?", v: ["5 halqada — ≈ 88 %", "1 halqada — ≈ 77 %", "Ikkalasida bir xil"] },
    { q: "Burçakni sozlang: <b>1 halqali</b> böğimda hajm <b>95 %</b> dan yuqori, θ esa 0 dan katta bölsin.", t: [function (s) { return s.v("Egiliş") > 0 && s.r("Hajm: 1 halqa") >= 95; }], a: "Bitta halqa faqat kiçik egilişga yetadi; barmoq va tizzaga kamida 3–5 halqa kerak." },
    { q: "Böğim kesimi diametrini <b>0,5</b> ga (± 0,01) tuşiring.", t: [function (s, n) { return n(s.r("Böğim kesimi"), 0.5, 0.0101); }], a: "cos(θ/2) = 0,5 → θ = 120°." }
  ],
  "15.1": [
    { q: "Kubni <b>tola yoying</b> (t = 1).", t: [function (s) { return s.c("Obyekt") === "Kub" && s.v("Yoyiş darajasi") === 1; }],
      savol: "UV kvadratining qançasi işlatildi?", v: ["37,5 %", "50 %", "100 %"], a: "6 ta kvadrat 4 × 4 katakda: 6 / 16." },
    { q: "<b>Silindr</b>ga ötib, t ni 0 va 1 orasida toxtating.", t: [function (s) { var t = s.v("Yoyiş darajasi"); return s.c("Obyekt") === "Silindr" && t > 0.2 && t < 0.8; }],
      savol: "Qizil vertikal çok nima uçun kerak?", v: ["Yon sirt şu joydan kesilib, tekis yoyiladi", "Silindrni mustahkamlaydi", "Yoruğlikni yaxşilaydi"] },
    { q: "<b>«Avtomatik yoyiş»</b>ni işga tuşiring.", t: [function (s) { return /yoyiş/.test(s.btn); }], a: "Çok soni kamroq bölsa, teksturada körinadigan ulanişlar ham kam böladi." }
  ],
  "15.2": [
    { q: "<b>Sfera + Planar</b> ni tanlang.", t: [function (s) { return s.c("Obyekt") === "Sfera" && s.c("Proyeksiya") === "Planar"; }],
      savol: "Kataklar qayerda kuçli çöziladi?", v: ["Sfera çetlarida", "Markazda", "Heç qayerda"] },
    { q: "<b>Silindr + Cylindrical</b> ni tanlang.", t: [function (s) { return s.c("Obyekt") === "Silindr" && s.c("Proyeksiya") === "Cylindrical"; }], a: "Yon sirtda kataklar hamma joyda bir xil, faqat eniga π marta keng: aylana uzunligi 2π, balandlik 2. UV ni şu nisbatda masştablaş yetarli." },
    { q: "Kubda <b>Box</b> va <b>Planar</b> proyeksiyalarini soliştiring.", t: ["Box", "Planar"].map(function (k) { return function (s) { return s.c("Obyekt") === "Kub" && s.c("Proyeksiya") === k; }; }),
      savol: "Qaysi birida yon yoqlar çözilgan?", v: ["Planar", "Box", "Ikkalasida ham"] }
  ],
  "15.3": [
    { q: "Tekstura ruxsatini <b>1024</b> ga tuşiring (uluş 0,5, ölçam 2 m).", t: [function (s, n) { return s.c("Tekstura ruxsati") === "1024" && n(s.v("UV oroli"), 0.5) && s.v("Obyekt ölçami") === 2; }],
      savol: "TD qança böldi?", v: ["256 px/m", "512 px/m", "1024 px/m"] },
    { q: "Ruxsat <b>2048</b>, uluş <b>1</b>, obyekt <b>4 m</b> bölsin.", t: [function (s) { return s.c("Tekstura ruxsati") === "2048" && s.v("UV oroli") === 1 && s.v("Obyekt ölçami") === 4; }],
      savol: "TD 512 px/m dan özgardimi?", v: ["Yöq — uluş ham, ölçam ham 2 marta oşdi", "Ha — 1024 böldi", "Ha — 256 böldi"] },
    { q: "Parametrlarni sozlab, TD ni <b>1000 px/m</b> dan oşiring.", t: [function (s) { return s.r("Texel density") >= 1000; }], a: "Uç yöl bor: ruxsatni oşiriş, UV orolini kattalaştiriş yoki kiçikroq obyekt." }
  ],
  "16.1": [
    { q: "«Plastik»da <b>Roughness</b> ni <b>0,1</b> va <b>0,9</b> qilib soliştiring.", t: [0.1, 0.9].map(function (k) { return function (s, n) { return s.v("Metallic") === 0 && n(s.v("Roughness"), k, 0.011); }; }),
      savol: "Roughness oşsa, yaltiroq dog…", v: ["kengayib, xiralaşadi", "kiçrayib, yorqinlaşadi", "rangini özgartiradi"] },
    { q: "<b>«Tilla»</b>ni tanlang, söng Metallic ni <b>0</b> ga tuşiring.", ketma: 1, t: [function (s) { return s.c("Tayyor material") === "Tilla" && s.v("Metallic") === 1; }, function (s) { return s.v("Metallic") === 0; }],
      savol: "F₀ qança böldi?", v: ["≈ 0,04 — oddiy dielektrik", "Base Color ga teng", "1 ga teng"], a: "Metalda F₀ — Base Color ning özi, şuning uçun aks ham rangli edi." },
    { q: "<b>«Çiziqli → sRGB kodlaş»</b>ni öçiring.", t: [function (s) { return !s.t("Çiziqli"); }],
      savol: "Tasvir nega qoraydi?", v: ["Çiziqli yoruğlik gamma kodlaşsiz ekranga çiqdi", "Yoruğlik manbai öçdi", "Material metalga aylandi"] }
  ],
  "16.2": [
    { q: "n = 1,5 da θ ni <b>0°</b> va <b>85°</b> qiling.", t: [0, 85].map(function (k) { return function (s, n) { return n(s.v("IOR"), 1.5) && s.v("Tuşiş burçagi") === k; }; }),
      savol: "Akslaniş qanday özgardi?", v: ["4 % dan 60 % atrofigaça oşdi", "60 % dan 4 % ga tuşdi", "Özgarmadi"], a: "Şuning uçun suv va pol qiya qaraganda közgudek yaltiraydi." },
    { q: "<b>Rs va Rp</b> ni yoqib, θ ni Brewster burçagiga (<b>56°</b>) qöying.", t: [function (s, n) { return s.t("Rs va Rp") && n(s.v("IOR"), 1.5) && n(s.v("Tuşiş burçagi"), 56, 1); }],
      savol: "Bu burçakda Rp qança?", v: ["≈ 0", "≈ 1", "Rs ga teng"], a: "Akslangan nur tola qutblanadi — polarizatsion filtr şunga asoslangan." },
    { q: "IOR ni <b>2,5</b> ga oşiring.", t: [function (s, n) { return n(s.v("IOR"), 2.5, 0.011); }],
      savol: "F₀ va Brewster burçagi qanday özgardi?", v: ["Ikkalasi ham oşdi", "Ikkalasi ham kamaydi", "F₀ oşdi, burçak kamaydi"] }
  ],
  "17.1": [
    { q: "Fill va Rim ni öçirib, <b>faqat Key</b> ni qoldiring.", t: [function (s) { return s.t("Key yoqilgan") && !s.t("Fill yoqilgan") && !s.t("Rim yoqilgan"); }],
      savol: "Soyali tomon qanday böldi?", v: ["Deyarli qora — detallar yöqoldi", "Yoruğroq", "Özgarmadi"] },
    { q: "Kuçlarni sozlab, <b>Key : Fill = 2 : 1</b> qiling.", t: [function (s, n) { return n(s.r("Key : Fill"), 2, 0.04); }], a: "2 : 1 — aynan 1 stop farq." },
    { q: "Key rangini <b>3200 K</b>, Fill rangini <b>8000 K</b> qiling.", t: [function (s) { return /^3\s?200/.test(s.rt("Key rangi").replace(/\u00a0/g, "")) && /^8\s?000/.test(s.rt("Fill rangi").replace(/\u00a0/g, "")); }], a: "Iliq va sovuq rang qarşiligi yuz hajmini börttiradi — kinoda keng qöllanadigan usul." }
  ],
  "17.2": [
    { q: "Masofani <b>1 m</b> dan <b>2 m</b> ga özgartiring.", ketma: 1, t: [1, 2].map(function (k) { return function (s, n) { return n(s.v("Masofa d"), k); }; }),
      savol: "Yoritilganlik neça marta kamaydi?", v: ["4 marta", "2 marta", "8 marta"] },
    { q: "<b>Logarifmik öqni</b> yoqing.", t: [function (s) { return s.t("Vertikal öqni"); }],
      savol: "Logarifmik öq nima beradi?", v: ["Juda katta va juda kiçik E bir grafikda körinadi", "Yoritilganlikni oşiradi", "Masofani qisqartiradi"] },
    { q: "I = 100 cd da <b>E = 25 lx</b> böladigan masofani toping.", t: [function (s, n) { return s.v("Manba kuçi") === 100 && n(s.r("E(d)"), 25, 0.3); }], a: "E = I / d² → d = √(100 / 25) = 2 m." }
  ],
  "17.3": [
    { q: "d_o = <b>1 m</b>, d_r = <b>3 m</b> da manba ölçamini <b>0,5</b> dan <b>0,25 m</b> ga tuşiring.", ketma: 1, t: [0.5, 0.25].map(function (k) { return function (s, n) { return n(s.v("Manba ölçami"), k) && n(s.v("Manbadan töşiqqaça"), 1) && n(s.v("Manbadan sirtgaça"), 3); }; }),
      savol: "Yarim soya kengligi w qanday özgardi?", v: ["Ikki marta kamaydi", "Ikki marta oşdi", "Özgarmadi"], a: "w = s·(d_r − d_o) / d_o: 1 m → 0,5 m." },
    { q: "Sirtni uzoqlaştiring: <b>d_r = 8 m</b>.", t: [function (s) { return s.v("Manbadan sirtgaça") === 8; }],
      savol: "Soya çeti qanday böldi?", v: ["Yumşoqroq", "Keskinroq", "Özgarmadi"] },
    { q: "Nuqtaviy manba: <b>s = 0</b>.", t: [function (s) { return s.v("Manba ölçami") === 0; }],
      savol: "Yarim soya qoldimi?", v: ["Yöq — soya çeti keskin", "Ha — kengaydi", "Ha — ozgina"] }
  ],
  "18.1": [
    { q: "«Nur kuzatiş»da qaytiş sonini <b>0</b> va <b>4</b> qiling.", t: [0, 4].map(function (k) { return function (s) { return /^Nur/.test(s.c("Usul")) && s.v("Qaytiş soni") === k; }; }),
      savol: "0 da közgu pikseli nega qora?", v: ["Qaytgan nur hisoblanmaydi", "Közgu yoruğlikni yutadi", "Yoruğlik manbai öçgan"] },
    { q: "Sariq <b>yoruğlik manbaini</b> sudrang.", t: [function (s) { return s.drag; }],
      savol: "Pol pikseli qaçon soyada qoladi?", v: ["Undan manbaga ketgan nur sferaga uçrasa", "Kameradan uzoq bölsa", "Közguga yaqin bölsa"] },
    { q: "<b>«Rasterlaş»</b>ga öting.", t: [function (s) { return s.c("Usul") === "Rasterlaş"; }],
      savol: "Nurlar soni nega 0?", v: ["Geometriya tekislikka proyeksiyalanadi, nur yuborilmaydi", "Sahna boş", "Piksel soni 0"] }
  ],
  "18.2": [
    { q: "Namunalar sonini <b>1, 4, 16, 64</b> qilib oşiring.", t: [0, 2, 4, 6].map(function (k) { return function (s) { return s.v("Namunalar soni") === k; }; }),
      savol: "N 4 marta oşsa, şovqin (RMSE)…", v: ["2 marta kamayadi", "4 marta kamayadi", "özgarmaydi"], a: "RMSE ∝ 1/√N — şuning uçun sifatli render uzoq davom etadi." },
    { q: "Manba ölçamini <b>2 m</b> qiling va <b>«Xato xaritasi»</b>ni oçing.", t: [function (s) { return s.v("Manba ölçami") === 2 && s.c("Öng tasvir") === "Xato xaritasi"; }],
      savol: "Xato qayerda eng kuçli?", v: ["Yarim soya çegarasida", "Soyaning qoq markazida", "Tola yoritilgan joyda"] },
    { q: "<b>«Yangi uruğ»</b> tugmasini bosing.", t: [function (s) { return /^Yangi uruğ/.test(s.btn); }],
      savol: "Nima özgarmay qoldi?", v: ["Log–log çiziqning qiyaligi (≈ −0,5)", "Şovqin naqşi", "Tasvirning har bir pikseli"] }
  ],
  "18.3": [
    { q: "«Kesiş» rejimida EV ni <b>+4</b> ga oşiring.", t: [function (s) { return /^Kesiş/.test(s.c("Ton xaritalaş")) && s.v("Ekspozitsiya") === 4; }],
      savol: "Yoruğ joylarda nima böldi?", v: ["Oq bölib kesildi — maʼlumot yöqoldi", "Detallar köpaydi", "Özgarmadi"] },
    { q: "EV ni <b>−4</b> ga tuşiring.", t: [function (s) { return s.v("Ekspozitsiya") === -4; }],
      savol: "18 % kulrang karta qanday körindi?", v: ["Ança qoraydi", "Oqardi", "Özgarmadi"], a: "−4 EV — yoruğlik 16 marta kam." },
    { q: "<b>Reinhard</b> ga ötib, EV = <b>+3</b> qiling.", t: [function (s) { return /^Reinhard/.test(s.c("Ton xaritalaş")) && s.v("Ekspozitsiya") === 3; }],
      savol: "Kesiş rejimidan farqi nimada?", v: ["Yoruğ joylar siqiladi, lekin kesilmaydi", "Hamma piksel oq böladi", "Qora joylar kesiladi"] }
  ],
  "19.1": [
    { q: "<b>«Boş»</b> modelini tanlab, LOD3 ga qarang.", t: [function (s) { return /^Boş/.test(s.c("Model")); }],
      savol: "Qaysi detallar birinçi yöqoladi?", v: ["Burun va quloqlar", "Boşning umumiy şakli", "Heç narsa yöqolmaydi"] },
    { q: "<b>Ikosfera</b>ga qaytib, uçburçaklar sonini soliştiring.", ketma: 1, t: [function (s) { return /^Boş/.test(s.c("Model")); }, function (s) { return s.c("Model") === "Ikosfera"; }],
      savol: "Har darajada ular neça marta kamayadi?", v: ["4 marta", "2 marta", "10 marta"], a: "1280 → 320 → 80 → 20." },
    { q: "<b>Törni öçirib</b>, LOD0 va LOD1 ni siluetidan ajratib köring.", t: [function (s) { return !s.t("Tör (wire)"); }],
      savol: "Hamma LOD ni birga saqlaş xotirani qançaga oşiradi?", v: ["Taxminan 1/3 ga", "4 marta", "Oşirmaydi"] }
  ],
  "19.2": [
    { q: "Obyektni yaqinlaştiring: <b>LOD0</b> faol bölsin.", t: [function (s) { return s.rt("Faol daraja") === "LOD0"; }], a: "Kitob çegaralarida bu 4,7 m dan yaqin masofa." },
    { q: "Köriş burçagini <b>30°</b> ga kamaytiring.", t: [function (s) { return s.v("Köriş burçagi") === 30; }],
      savol: "Şu masofada obyekt ekranda…", v: ["kattaroq körinadi — LOD uzoqroqda almaşadi", "kiçikroq körinadi — LOD yaqinroqda almaşadi", "özgarmaydi"] },
    { q: "θ = 60°, ε = 1 sm da ekrandagi xato <b>1 px</b> (± 0,03) böladigan masofani toping.", t: [function (s, n) { return s.v("Köriş burçagi") === 60 && n(s.v("Geometrik xato"), 1) && n(s.r("Xato ε"), 1, 0.031); }], a: "≈ 9,4 m — LOD1 dan LOD2 ga ötiş joyi." }
  ],
  "19.3": [
    { q: "2048 × 2048, <b>RGBA8</b>, mipmap <b>öçiq</b>.", t: [function (s) { return s.c("Eni") === "2048" && s.c("Boyi") === "2048" && s.c("Tanlangan format") === "RGBA8" && !s.t("Mipmap"); }],
      savol: "Hajmi qança?", v: ["16 MiB", "4 MiB", "21,3 MiB"], a: "2048 · 2048 · 4 bayt. Mipmap yana ≈ 1/3 qöşadi: 21,3 MiB." },
    { q: "Formatni <b>ASTC 8×8</b> ga almaştiring.", t: [function (s) { return s.c("Tanlangan format") === "ASTC 8×8"; }],
      savol: "RGBA8 ga nisbatan neça marta kiçik?", v: ["16 marta", "8 marta", "4 marta"] },
    { q: "<b>3 ta</b> BC7 tekstura (mipmap bilan) jami <b>5 MiB</b> dan oşmasin.", t: [function (s) { return s.v("Teksturalar soni") === 3 && s.c("Tanlangan format") === "BC7" && s.t("Mipmap") && s.r("Hajm, MiB") <= 5; }], a: "1024 × 1024 ga tuşirsangiz, hajm 4 marta kamayadi: 16 → 4 MiB." }
  ],
  "20.1": [
    { q: "«Single-pass instanced» da çastotani oşirib, <b>GPU byudjetga siğmay qoladigan eng kiçik</b> qiymatni toping.", t: [function (s) { return /single-pass/.test(s.c("Renderlaş rejimi")) && s.v("Yangilaniş çastotasi") === 143 && s.r("GPU vaqti") === 7; }], a: "143 Hz: T = 1000 / 143 ≈ 6,99 ms < 7 ms." },
    { q: "90 Hz da <b>«Stereo: ikki pass»</b>ni tanlab, single-pass bilan soliştiring.", t: [function (s) { return /ikki pass/.test(s.c("Renderlaş rejimi")) && s.v("Yangilaniş çastotasi") === 90; }],
      savol: "Qaysi vaqt özgardi?", v: ["Faqat CPU", "Faqat GPU", "Ikkalasi"] },
    { q: "Çastotani <b>72 Hz</b> ga tuşiring.", t: [function (s) { return s.v("Yangilaniş çastotasi") === 72; }],
      savol: "Bir köz uçun GPU byudjeti qança?", v: ["6,9 ms", "5,6 ms", "13,9 ms"] }
  ],
  "20.2": [
    { q: "«Mustaqil şlem»da <b>«Katta sahna»</b>ni oçing.", t: [function (s) { return s.c("Platforma") === "Mustaqil şlem" && /^Katta/.test(s.btn); }],
      savol: "Draw call ni kamaytirişning eng oson yöli qaysi?", v: ["Instancing va material birlaştiriş", "Tekstura sifatini oşiriş", "Ekran çastotasini oşiriş"] },
    { q: "Katta sahnada <b>Instancing</b> va <b>Material birlaştiriş</b>ni yoqing.", t: [function (s) { return s.t("Instancing") && s.t("Material birlaştiriş") && s.r("Uçburçaklar") > 500; }],
      savol: "Uçburçaklar soni özgardimi?", v: ["Yöq — faqat draw call kamaydi", "Ha — u ham kamaydi", "Ha — oşdi"] },
    { q: "<b>«Smartfon AR»</b>ni tanlab, «Kiçik xona»ni oçing.", t: [function (s) { return s.c("Platforma") === "Smartfon AR" && /^Kiçik/.test(s.btn); }],
      savol: "Uçburçaklar oraliqdan oşdimi?", v: ["Yöq", "Ha, ikki marta", "Ha, ozgina"] }
  ],
  "20.3": [
    { q: "<b>Eşik</b>ni töğri balandlikka keltiruvçi koeffitsiyentni tanlang.", t: [function (s) { return s.not(/Eşik.*Fayl birligi/) && /^Töğri/.test(s.rt("Natija")); }], a: "Santimetr → metr: × 0,01. 200 birlik = 2 m." },
    { q: "«Keyingi vazifa»: <b>stul</b> dyuymda saqlangan. Töğri koeffitsiyentni toping.", t: [function (s) { return s.not(/Stul.*Fayl birligi/) && /^Töğri/.test(s.rt("Natija")); }], a: "1 dyuym = 0,0254 m, stul balandligi ≈ 0,9 m." },
    { q: "Yana davom eting: <b>krujka</b>ga ham töğri koeffitsiyent tanlang.", t: [function (s) { return s.not(/Krujka.*Fayl birligi/) && /^Töğri/.test(s.rt("Natija")); }], a: "Importdan keyin obyektni doim taniş narsa — odam yoki eşik bilan soliştiring." }
  ],
  "21.1": [
    { q: "P = (2; 3; 5) da <b>Unreal</b> ni tanlang.", t: [function (s) { return s.c("Maqsad tizim") === "Unreal" && /^\(2; 3; 5\)$/.test(s.rt("Blender (m)")); }],
      savol: "Koordinatalar nega 100 marta katta va y manfiy?", v: ["Birlik — santimetr, tizim — çap qöl", "Model kattalaştirilgan va ağdarilgan", "Z va Y örin almaşgan"] },
    { q: "P ni şunday tanlangki, glTF da u <b>(1; 4; −2)</b> bölsin.", t: [function (s) { return /^\(1; 4; −2\)$/.test(s.rt("glTF (m)")); }], a: "Blenderda P = (1; 2; 4): glTF (x; z; −y)." },
    { q: "<b>«Xato: öqlarni almaştirmay yuklaş»</b>ni yoqing (glTF tanlangan bölsin).", t: [function (s) { return s.c("Maqsad tizim") === "glTF" && s.t("Xato"); }],
      savol: "Model Blenderda qanday körindi?", v: ["Yotib qoldi", "Ikki marta kiçraydi", "Yöqoldi"] }
  ],
  "21.2": [
    { q: "Talab sifatida <b>«Skelet / skin»</b> va <b>«Animatsiya»</b> qatorlarini bosing.", t: [function (s) { return /^FBX, glTF 2\.0, USD$/.test(s.rt("Mos formatlar")) && s.r("Tanlangan talablar") >= 2; }],
      savol: "Qaysi formatlar tuşib qoldi?", v: ["OBJ va STL", "FBX va USD", "Faqat glTF"] },
    { q: "Bunga <b>«Yoruğlik»</b> ni ham qöşing va glTF ustunini bosing.", t: [function (s) { return s.r("Tanlangan talablar") >= 3; }, function (s) { return s.not(/^glTF/); }],
      savol: "glTF da yoruğlik nega «qisman» (▲)?", v: ["Faqat kengaytma orqali saqlanadi", "Faqat quyoş saqlanadi", "Umuman saqlanmaydi"], a: "KHR_lights_punctual kengaytmasi kerak." },
    { q: "<b>STL</b> ustunini bosing.", t: [function (s) { return s.not(/^STL/); }],
      savol: "3D bosmada STL bilan yana nimani aytib yuboriş kerak?", v: ["Ölçov birligini — faylda u yöq", "Uçburçaklar sonini", "Kamera joyini"] }
  ],
  "21.3": [
    { q: "<b>«buffer»</b> qutisini bosing va JSON dagi byteLength ga qarang.", t: [function (s) { return s.not(/^buffer —/); }],
      savol: "Nega aynan 36 bayt?", v: ["3 çöqqi × 3 son × 4 bayt", "36 ta çöqqi bor", "12 uçburçak × 3 bayt"] },
    { q: "Zanjirni boşidan bosib çiqing: <b>scene → node → mesh → primitive</b>.", ketma: 1, t: ["scene", "node", "mesh", "primitive"].map(function (k) { return function (s) { return s.not(new RegExp("^" + k + " —")); }; }), a: "Har bir bölak keyingisiga indeks bilan işora qiladi; nomlar emas, raqamlar işlatiladi." },
    { q: "Pastdagi <b>GLB</b> tuzilişida uçala qismni bosing.", t: [function (s) { return /arla|eader|12/.test(s.btn); }, function (s) { return /JSON/.test(s.btn); }, function (s) { return /BIN/.test(s.btn); }],
      savol: "Sarlavhadagi «length» nimaning yiğindisi?", v: ["12 + (8 + JSON) + (8 + BIN)", "Faqat JSON + BIN", "Faqat BIN"] }
  ]
};

// Mavzu testlari: öz-özini tekşiriş uçun. Birinçi variant — töğri javob, sahifa ularni aralaştirib körsatadi.
export const N = {"1": "Internet va veb tizimlar", "2": "Mijoz-server va HTTP", "3": "HTML5 asoslari", "4": "CSS3 asoslari", "5": "JavaScript özgaruvçilari", "6": "React va JSX", "7": "Node.js va Express", "8": "SQL va MongoDB", "9": "REST va GraphQL", "10": "Autentifikatsiya va avtorizatsiya", "11": "Veb xavfsizlik", "12": "Joylaştiriş va hosting", "13": "WebSocket", "14": "PWA", "15": "Testlaş va optimallaştiriş"};
export const Q = {
1: [
  {"q": "Internet va World Wide Web bir-biridan nimasi bilan farq qiladi?", "o": ["Internet — tarmoqning özi, WWW esa uning ustida işlaydigan xizmat", "Internet simsiz tarmoqlar uçun, WWW esa faqat kabelli tarmoqlar uçun", "Ular aynan bir narsaning ikki xil nomi", "WWW — tarmoqning özi, Internet esa undagi bitta sayt"], "e": "Elektron poçta yoki fayl almaşiş ham Internetda işlaydi, lekin ular WWW emas."},
  {"q": "Zamonaviy Internetning ilk namunasi qaysi loyiha?", "o": ["ARPANET", "Mosaic", "Ethernet", "HTTP"], "e": "ARPANET 1983-yilda TCP/IP protokollariga ötkazilgan."},
  {"q": "World Wide Web ğoyasi va ilk standartlari kimga tegişli?", "o": ["Tim Berners-Li", "Vinton Serf", "Linus Torvalds", "Bill Geyts"], "e": "U 1989–1991-yillarda HTML, HTTP va URL asoslarini işlab çiqqan."},
  {"q": "DNS serverning vazifasi nima?", "o": ["Domen nomini IP-manzilga aylantiradi", "Sahifani HTML körinişida saqlaydi", "Parollarni şifrlab beradi", "Rasmlarni siqib uzatadi"], "e": "Odam nomni eslab qoladi, tarmoq esa IP-manzil bilan işlaydi."},
  {"q": "Brauzer manzilni birinçi marta oçayotganda qaysi iş oldin bajariladi?", "o": ["DNS orqali IP-manzil topiladi", "HTML sahifa çiziladi", "HTTP javob keladi", "Veb-server bazadan sahifa matnini öqiydi"], "e": "Manzil maʼlum bölmasa, serverga ulanib bölmaydi."},
  {"q": "https://kitob.uz/dars/5?til=uz manzilida «kitob.uz» nima?", "o": ["Domen nomi", "Protokol", "Sörov parametri", "Resurs yöli"], "e": "Protokol — https, yöl — /dars/5, parametr — til=uz."},
  {"q": "DNS işlayapti, lekin veb-server öçiq. Foydalanuvçi nimani köradi?", "o": ["Serverga ulanib bölmadi degan xatoni", "Sahifaning eski dizaynini har doim", "404 kodli sahifani", "Domen topilmadi degan xatoni"], "e": "404 ni işlab turgan server qaytaradi. Bu yerda javob beradigan heç kim yöq."},
  {"q": "HTTPS oddiy HTTPdan nimasi bilan farq qiladi?", "o": ["Maʼlumot TLS bilan şifrlangan kanalda uzatiladi", "Sahifalar kamroq rasm saqlaydi", "Sahifalar faqat röyxatdan ötgan qurilmalarda oçiladi", "Server kerak bölmaydi"], "e": "TLS şifrlaydi va sertifikat orqali server haqiqiyligini tasdiqlaydi."}
],
2: [
  {"q": "Mijoz-server modelida muloqotni kim boşlaydi?", "o": ["Mijoz sörov yuboradi", "Server özi sahifa yuboradi", "Baza sörov yuboradi", "DNS server javob yuboradi"], "e": "Oddiy HTTPda server faqat sörovga javob beradi."},
  {"q": "Uç qatlamli arxitekturada biznes mantiq qayerda joylaşadi?", "o": ["Ilova qatlamida", "Taqdimot qatlamida", "Maʼlumotlar qatlamida", "Brauzer keşida"], "e": "Taqdimot — interfeys, maʼlumotlar qatlami — saqlaş."},
  {"q": "HTTP «holatsiz» (stateless) deganda nima tuşuniladi?", "o": ["Har bir sörov mustaqil, server oldingisini özi eslamaydi", "Server heç qaçon xato qaytarmaydi", "Sörovda sarlavha bölmaydi", "Sörov yuborilganda ulaniş har doim şifrlanmagan holda qoladi"], "e": "Foydalanuvçini eslaş uçun cookie, sessiya yoki token kerak."},
  {"q": "404 kodi nimani bildiradi?", "o": ["Söralgan resurs topilmadi", "Serverda içki xato yuz berdi", "Resurs yaratildi", "Kiriş uçun token kerak"], "e": "4xx — mijoz tomondagi xato."},
  {"q": "Yangi resurs yaratilganda qaysi kod eng mos?", "o": ["201 Created", "301 Moved Permanently", "204 No Content", "500 Internal Server Error"], "e": "201 yangi resurs paydo bölganini bildiradi."},
  {"q": "Qaysi metod serverdagi maʼlumotni özgartirmasligi kerak?", "o": ["GET", "POST", "PUT", "DELETE"], "e": "GET faqat öqiş uçun. Aks holda qidiruv roboti ham maʼlumotni özgartirib yuborişi mumkin."},
  {"q": "PUT nima uçun idempotent deyiladi?", "o": ["Bir xil sörov takrorlansa, natija holati özgarmaydi", "Har safar yangi yozuv yaratadi", "Uni faqat bir marta yuboriş mumkin, ikkinçisi xato beradi", "Javob tanasi bölmaydi"], "e": "POST esa takrorlanganda yana yangi yozuv yaratadi."},
  {"q": "Ilova serverlari böş, baza esa 100% band. Nima yordam beradi?", "o": ["Keş qöşiş yoki bazani kuçaytiriş", "Yana bir neçta ilova serveri qöşiş", "Brauzerni yangilaş", "HTTP metodini almaştiriş"], "e": "Tizim eng tor joyi tezligida işlaydi."}
],
3: [
  {"q": "HTML nima?", "o": ["Sahifa tuzilişini belgilaydigan belgilaş tili", "Maʼlumotlar bazasi tili", "Sahifa rangi va şriftini belgilaydigan uslub tili", "Server dasturlaş tili"], "e": "Rang va joylaşuvni CSS, harakatni JavaScript bajaradi."},
  {"q": "Saytning asosiy menyusi uçun qaysi teg mos?", "o": ["nav", "aside", "footer", "section"], "e": "nav ekran öqigiçga «navigatsiya» bölib eşitiladi."},
  {"q": "Mustaqil tarqatsa böladigan yangilik yoki maqola uçun qaysi element mos?", "o": ["article", "div", "span", "header"], "e": "article boşqa saytga köçirilsa ham maʼnosini saqlaydi."},
  {"q": "img tegidagi alt nima uçun kerak?", "o": ["Rasm körinmaganda yoki eşitib öqilganda maʼnosini beradi", "Rasm ölçamini belgilaydi", "Rasm ustiga siçqonça kelganda uni kattalaştiriş uçun kerak", "Rasmni siqadi"], "e": "alt ekran öqigiç va qidiruv tizimi uçun ham muhim."},
  {"q": "Bitta sahifada odatda neçta main bölişi kerak?", "o": ["Bitta körinadigan main", "Har bölimda bittadan", "Kamida ikkita", "main faqat formada işlatiladi"], "e": "main sahifaning yagona asosiy mazmunini bildiradi."},
  {"q": "type=\"email\" maydonining foydasi nima?", "o": ["Brauzer manzil şaklini yuborişdan oldin tekşiradi", "Xatni özi yuboradi", "Brauzer şunday poçta qutisi haqiqatan borligini tasdiqlaydi", "Matnni şifrlaydi"], "e": "Tekşiruv faqat şaklga tegişli, server baribir qayta tekşirişi şart."},
  {"q": "label elementini input bilan qanday boğlaş töğri?", "o": ["label for qiymati input id bilan bir xil bölişi kerak", "label name qiymati input class bilan bir xil bölişi kerak", "Ikkalasi bitta span içida turişi yetarli", "Boğlaş uçun JavaScript şart"], "e": "Şunda yozuvga bosilganda ham maydon faollaşadi."},
  {"q": "Quyidagilardan qaysi biri yopuvçi teg talab qilmaydi?", "o": ["img", "p", "section", "a"], "e": "img, br, input kabi elementlar içiga mazmun olmaydi."}
],
4: [
  {"q": "p.muhim selektori nimani tanlaydi?", "o": ["muhim sinfiga ega p elementlarini", "muhim id ga ega barça elementlarni", "p içidagi muhim tegini", "Hamma p elementlarini"], "e": "Nuqta sinfni, panjara (#) esa id ni bildiradi."},
  {"q": "content-box rejimida width 300px, padding 20px, border 5px. Körinadigan en qança?", "o": ["350px", "300px", "325px", "340px"], "e": "300 + 2·20 + 2·5 = 350."},
  {"q": "Xuddi şu qiymatlarda box-sizing: border-box bölsa-çi?", "o": ["300px", "350px", "250px", "320px"], "e": "border-box da padding va ramka yozilgan enning içiga kiradi."},
  {"q": "Flexboxda justify-content elementlarni qaysi öq böylab joylaştiradi?", "o": ["Asosiy öq böylab", "Faqat vertikal", "Köndalang öq böylab", "Faqat ekran markaziga"], "e": "flex-direction: column bölsa, asosiy öq vertikal böladi."},
  {"q": "Ham qator, ham ustunni bir vaqtda boşqariş uçun qaysi vosita qulay?", "o": ["CSS Grid", "float", "text-align", "z-index"], "e": "Flexbox bir ölçamli, Grid ikki ölçamli tartib uçun yaratilgan."},
  {"q": "@media (min-width: 900px) qoidasi qaçon işlaydi?", "o": ["Ekran eni 900px yoki undan katta bölganda", "Ekran eni 900px dan kiçik bölgan qurilmalarda", "Faqat bosib çiqarişda", "Faqat telefonlarda"], "e": "min-width — «kamida şunça»."},
  {"q": "«Mobile first» yondaşuvi nimani anglatadi?", "o": ["Avval kiçik ekran uslubi, keyin kattasi uçun qöşimça yoziladi", "Sayt faqat telefon uçun qilinadi", "Avval mobil ilova çiqariladi, sayt esa undan keyin yaratiladi", "Desktop uslubi kiçraytirib qöyiladi"], "e": "Şunda kiçik qurilmaga ortiqça qoidalar kerak bölmaydi."},
  {"q": "margin bilan padding farqi nimada?", "o": ["margin — ramkadan taşqaridagi, padding — içkaridagi boşliq", "margin faqat matnli elementlarga, padding esa faqat rasmlarga beriladi", "margin fon rangini oladi, padding olmaydi", "Farqi yöq, ikkalasi bir xil"], "e": "Element foni padding ostida körinadi, margin ostida esa yöq."}
],
5: [
  {"q": "Qiymati keyin almaşmaydigan özgaruvçi uçun nima işlatiladi?", "o": ["const", "let", "var", "static"], "e": "Odatda const dan boşlanadi, qayta qiymat beriş kerak bölsagina let olinadi."},
  {"q": "const t = {yosh: 20}; t.yosh = 21; Natija qanday?", "o": ["Bajariladi, t.yosh 21 böladi", "TypeError çiqadi, qiymat özgarmaydi", "SyntaxError çiqadi", "Qiymat 20 bölib qoladi"], "e": "const havolani qulflaydi, obyekt içini emas."},
  {"q": "let bilan blok içida eʼlon qilingan özgaruvçi taşqarida öqilsa nima böladi?", "o": ["ReferenceError", "undefined", "null", "0"], "e": "let va const blok çegarasida yaşaydi."},
  {"q": "var bilan eʼlon qilingan özgaruvçi eʼlondan oldin öqilsa-çi?", "o": ["undefined qaytadi", "ReferenceError çiqadi", "SyntaxError çiqadi", "Dastur töxtaydi"], "e": "var eʼloni yuqoriga kötariladi, qiymati esa öz joyida qoladi."},
  {"q": "Qaysi nom yaroqli?", "o": ["jamiSumma", "2talaba", "foydalanuvchi ism", "class"], "e": "Nom raqamdan boşlanmaydi, içida böş joy bölmaydi, kalit söz bölolmaydi."},
  {"q": "let a = 5; let b = a; b = 9; Endi a qança?", "o": ["5", "9", "undefined", "14"], "e": "Oddiy qiymatlar nusxalanadi, b mustaqil."},
  {"q": "let t2 = t1; (t1 — obyekt). t2 özgartirilsa nima böladi?", "o": ["t1 da ham özgariş körinadi", "t1 özgarmaydi, çunki t2 — nusxa", "Xato çiqadi", "t1 öçib ketadi"], "e": "Obyekt emas, unga havola nusxalandi."},
  {"q": "typeof 'salom' ifodasi nima qaytaradi?", "o": ["\"string\"", "\"text\"", "\"char\"", "\"object\""], "e": "JavaScriptda alohida belgi turi yöq, matnning turi — string."}
],
6: [
  {"q": "React nima?", "o": ["Foydalanuvçi interfeysi yaratiş uçun JavaScript kutubxonasi", "Maʼlumotlar bazasi", "Server va bazani boşqaradigan JavaScript operatsion tizimi", "CSS freymvorki"], "e": "U Meta (oldingi Facebook) tomonidan yaratilgan."},
  {"q": "props haqida qaysi fikr töğri?", "o": ["Ota komponentdan bolaga uzatiladi, bola uni özgartirmaydi", "Komponentning özi istagan payt özgartiradigan içki xotirasi", "Faqat server tomonda işlaydi", "Faqat sonlardan iborat böladi"], "e": "Özgaruvçan içki holat — state."},
  {"q": "JSXda sinf qanday yoziladi?", "o": ["className", "class", "cssClass", "styleName"], "e": "class — JavaScriptning kalit sözi."},
  {"q": "{} jingalak qavs JSXda nima uçun kerak?", "o": ["Içiga JavaScript ifodasini yoziş uçun", "Izohni yaşiriş uçun", "Yangi komponent yoki uslub yaratiş uçun", "CSS faylni ulaş uçun"], "e": "Masalan: h2 içida {nom}."},
  {"q": "Komponent bir neça yondoş elementni qanday qaytaradi?", "o": ["Ularni bitta ildiz element yoki Fragment içiga oladi", "Ketma-ket yozib qöyadi", "Har birini alohida return bilan ketma-ket qaytaradi", "Vergul bilan ajratib"], "e": "<>…</> ortiqça div yaratmaydi."},
  {"q": "Virtual DOM nimaga xizmat qiladi?", "o": ["Farqni hisoblab, haqiqiy DOMda faqat kerakli joyni yangilaydi", "Sahifa nusxasini serverda saqlab, uni har safar qayta yuklaydi", "Rasmlarni siqadi", "Internetsiz işlaşni taʼminlaydi"], "e": "Bu jarayon reconciliation deb ataladi."},
  {"q": "Röyxatda key sifatida nima eng maʼqul?", "o": ["Elementning barqaror id si", "Tartib raqami", "Math.random() bergan son", "Hammasiga bitta qiymat"], "e": "Tartib raqami element qöşilganda surilib ketadi, tasodifiy son esa har safar boşqa."},
  {"q": "Tugmada onClick={qosh()} deb yozilsa nima böladi?", "o": ["Funksiya çiziş paytida darhol çaqiriladi", "Funksiya har bosilganda ikki marta işlaydi", "Hammasi töğri işlaydi", "Tugma körinmaydi"], "e": "Töğrisi: onClick={qosh}."}
],
7: [
  {"q": "Node.js nima?", "o": ["JavaScriptni brauzerdan taşqarida bajaradigan muhit", "Yangi dasturlaş tili", "JavaScriptni tezlaştiradigan brauzer kengaytmasi", "Maʼlumotlar bazasi"], "e": "U V8 dvigateli asosida qurilgan."},
  {"q": "Node.jsda qaysi obyekt mavjud emas?", "o": ["document", "process", "Buffer", "console"], "e": "document — brauzerdagi sahifa, serverda sahifa yöq."},
  {"q": "console.log(\"1\"); setTimeout(() => console.log(\"2\"), 0); console.log(\"3\"); Tartib qanday?", "o": ["1, 3, 2", "1, 2, 3", "2, 1, 3", "3, 2, 1"], "e": "Taymer funksiyasi sinxron kod tugagaçgina işlaydi."},
  {"q": "Promise va setTimeout(0) dan qaysi biri oldin bajariladi?", "o": ["Promise, çunki mikrovazifalar oldin böşatiladi", "setTimeout, çunki uning kutiş vaqti 0 ms", "Ikkalasi bir vaqtda", "Tasodifiy tartibda"], "e": "Har vazifadan keyin mikrovazifalar navbati töliq bajariladi."},
  {"q": "Sörov içida readFileSync işlatişning xavfi nima?", "o": ["Fayl öqilgunça boşqa mijozlar ham kutib qoladi", "Fayl öçib ketadi", "Fayl faqat bitta mijoz uçun öqiladi va keyin öçib ketadi", "Xotira darhol tugaydi"], "e": "Asosiy oqim bitta, sinxron amal uni bloklaydi."},
  {"q": "package.json nimani saqlaydi?", "o": ["Loyiha haqidagi maʼlumot va boğliqliklar röyxatini", "Örnatilgan kutubxonalarning töliq manba kodini", "Foydalanuvçilar parolini", "Server jurnalini"], "e": "Kutubxonalar kodi node_modules papkasida turadi."},
  {"q": "Expressda middleware next() ni çaqirmasa va javob ham qaytarmasa nima böladi?", "o": ["Sörov osilib qoladi", "Server darhol öçadi", "Keyingi middleware baribir işlaydi", "Avtomatik 200 qaytadi"], "e": "Zanjir davom etişi uçun next() yoki javob kerak."},
  {"q": "req.body böş kelyapti. Eng ehtimolli sabab?", "o": ["express.json() yöldan oldin ulanmagan", "Server port raqami juda katta tanlangan", "Sahifada CSS yöq", "npm eskirgan"], "e": "express.json() JSON tanani öqib, req.body ga joylaydi."}
],
8: [
  {"q": "Relyatsion bazada maʼlumot qanday saqlanadi?", "o": ["Boğlangan jadvallarda", "Yagona matn faylida", "Faqat JSON hujjatlarda", "Rasm körinişida"], "e": "Jadval ustun va qatorlardan iborat, jadvallar kalitlar bilan boğlanadi."},
  {"q": "Birlamçi kalit (PRIMARY KEY) nima uçun kerak?", "o": ["Har bir qatorni yagona tarzda aniqlaş uçun", "Jadvalni şifrlaş uçun", "Jadval ustunlarining nomini özgartiriş uçun", "Bazaga kiriş paroli sifatida"], "e": "U takrorlanmaydi va böş bölmaydi."},
  {"q": "SELECT ism FROM talabalar WHERE yosh > 20 sörovi nima qaytaradi?", "o": ["20 yoşdan katta talabalar ismini", "Hamma talabalarning ismi va yoşini", "Yoşi 20 bölgan talabalarni", "Talabalar sonini"], "e": "20 ning özi kirmaydi, buning uçun >= kerak."},
  {"q": "Ikki jadvalni boğlab sörov beriş uçun nima işlatiladi?", "o": ["JOIN", "ORDER BY", "INSERT", "GROUP"], "e": "JOIN odatda taşqi kalit va birlamçi kalitni taqqoslaydi."},
  {"q": "MongoDBda hujjatlar töplami nima deyiladi?", "o": ["Kolleksiya", "Maʼlumotlar jadvali", "Sxema", "Ustun"], "e": "Kolleksiyadagi hujjatlarning maydonlari har xil bölişi mumkin."},
  {"q": "Pul ötkazişda «yo hammasi, yo heç narsa» qoidasini nima taʼminlaydi?", "o": ["Tranzaksiya", "Birlamçi kalit", "Keş", "JOIN"], "e": "MongoDB ham 4.0 versiyadan boşlab köp hujjatli tranzaksiyalarni qöllaydi."},
  {"q": "Indeksning kamçiligi nima?", "o": ["Joy oladi va yozişni biroz sekinlaştiradi", "Qidiruvni sekinlaştiradi, lekin joyni tejaydi", "Qatorlarni öçirib yuboradi", "Faqat sonlar bilan işlaydi"], "e": "Har INSERT va UPDATE da indeks ham yangilanadi."},
  {"q": "Mahsulotlar xususiyati juda har xil bölgan katalog uçun nima qulay?", "o": ["Hujjatli baza", "Bitta keng matn ustuni", "Faqat keş", "Jadvalsiz CSV fayl"], "e": "Hujjatda har mahsulot öz maydonlariga ega bölişi mumkin."}
],
9: [
  {"q": "RESTda URL nimani bildirişi kerak?", "o": ["Resursni (ot bilan)", "Bajariladigan amalni (feʼl bilan)", "Server parolini", "Baza jadvalining ölçamini"], "e": "Amalni HTTP metodi bildiradi."},
  {"q": "Bitta maydonni qisman yangilaş uçun qaysi metod mos?", "o": ["PATCH", "GET", "DELETE", "POST"], "e": "PUT resursni töliğiça almaştiriş uçun."},
  {"q": "CRUDdagi Read amaliga qaysi HTTP metod mos keladi?", "o": ["GET", "POST", "PUT", "DELETE"], "e": "Create — POST, Update — PUT/PATCH, Delete — DELETE."},
  {"q": "Over-fetching nima?", "o": ["Mijozga kerak bölmagan maydonlar ham kelişi", "Bitta ekran uçun bir neça marta sörov yuborilişi", "Serverning öçib qolişi", "Sörovning ikki marta yuborilişi"], "e": "Bir neça sörov kerak bölişi esa under-fetching deyiladi."},
  {"q": "GraphQLda qaysi maydonlar kelişini kim belgilaydi?", "o": ["Mijoz öz sörovida", "Faqat server dasturçisi", "Baza administratori", "Brauzer versiyasi"], "e": "Server faqat sxemada bor maydonlarni beradi."},
  {"q": "GraphQLda maʼlumotni özgartiriş amali nima deyiladi?", "o": ["mutation", "query", "update", "insert"], "e": "query — öqiş, subscription — özgarişlarni kuzatiş uçun."},
  {"q": "REST GraphQLga nisbatan qaysi jihatdan soddaroq?", "o": ["HTTP keşidan foydalaniş osonroq", "Har doim kamroq sörov kerak böladi", "Maydonlarni mijoz tanlaydi", "Bitta endpoint yetadi"], "e": "GET javobi URL böyiça keşlanadi."},
  {"q": "GET /talabalar?guruh=2&sahifa=3 dagi parametrlar nima qiladi?", "o": ["Filtrlaydi va sahifalaydi", "Yangi guruh va talaba yaratadi", "Talabani öçiradi", "Tokenni yuboradi"], "e": "Parametrlar qaysi resursni emas, uning qaysi qismini söraydi."}
],
10: [
  {"q": "Autentifikatsiya qaysi savolga javob beradi?", "o": ["Siz kimsiz?", "Sizga nima ruxsat etilgan?", "Server qayerda joylaşgan?", "Parol neçta belgidan iborat?"], "e": "Avtorizatsiya esa ruxsatlarni tekşiradi."},
  {"q": "Foydalanuvçi kirgan, lekin sahifaga huquqi yöq. Qaysi kod qaytadi?", "o": ["403", "401", "404", "500"], "e": "401 — kimligingiz nomaʼlum, 403 — maʼlum, lekin ruxsat yöq."},
  {"q": "Session usulida asosiy maʼlumot qayerda turadi?", "o": ["Serverda, mijozda faqat sessiya identifikatori", "Töliq mijoz brauzeridagi şifrlanmagan cookieda", "URL manzilda", "DNS yozuvida"], "e": "Identifikator odatda cookie orqali yuboriladi."},
  {"q": "JWT neça qismdan iborat?", "o": ["Uç: header, payload, imzo", "Ikki: login, parol", "Tört: kalit, qiymat, vaqt, imzo", "Bitta şifrlangan matn"], "e": "Qismlar nuqta bilan ajratiladi."},
  {"q": "JWT payloadini token egasi öqiy oladimi?", "o": ["Ha, u faqat Base64URL körinişida", "Yöq, u maxfiy kalit bilan şifrlangan", "Faqat admin öqiy oladi", "Faqat muddati tugagaç"], "e": "Şuning uçun payloadga parol yoki maxfiy maʼlumot yozilmaydi."},
  {"q": "Hujumçi payloaddagi rolni admin qilib özgartirdi. Nega bu ötmaydi?", "o": ["Imzo mos kelmay qoladi", "Brauzer uni tuzatib qöyadi", "Payload özgarmas fayl", "Server rolni heç qaçon öqimaydi"], "e": "Yangi imzo uçun serverdagi maxfiy kalit kerak."},
  {"q": "Access token muddati nega qisqa qilinadi?", "o": ["Öğirlangan token uzoq işlamasligi uçun", "Tezroq yuklanişi uçun", "Baza hajmini tejaş uçun", "Foydalanuvçi parolini eslab qolmasligi uçun"], "e": "JWT ni muddatidan oldin bekor qiliş qiyin."},
  {"q": "Tokenni JavaScript öqiy olmaydigan cookieda saqlaş uçun qaysi belgi kerak?", "o": ["HttpOnly", "SameSite", "Path", "Max-Age"], "e": "HttpOnly XSS paytida tokenning öğirlanişini qiyinlaştiradi."}
],
11: [
  {"q": "SQL Injectionga nima sabab böladi?", "o": ["Foydalanuvçi matni sörovga töğridan-töğri qöşilişi", "Bazadagi jadvallarda indeks va birlamçi kalit yöqligi", "Parolning uzunligi", "HTTPS işlatilişi"], "e": "Matn buyruqning bir qismiga aylanib qoladi."},
  {"q": "SQL Injectiondan asosiy himoya qaysi?", "o": ["Parametrlaştirilgan sörov", "Sahifa rangini özgartiriş", "Tugmani yaşiriş", "Faqat JavaScript tekşiruvi"], "e": "Buyruq va qiymat bazaga alohida boradi."},
  {"q": "XSS nima?", "o": ["Sahifaga begona skript kiritilib, boşqalar brauzerida işlaşi", "Serverga juda köp sörov yuborib, uni işdan çiqariş usuli", "Domenning muddati tugaşi", "Bazaning nusxalanişi"], "e": "Saqlangan XSS har bir taşrifçiga taʼsir qiladi."},
  {"q": "Foydalanuvçi izohini sahifaga xavfsiz qöyiş yöli?", "o": ["textContent", "innerHTML", "document.write", "eval"], "e": "textContent matnni teg sifatida emas, matn sifatida qöyadi."},
  {"q": "CSRF hujumi nimadan foydalanadi?", "o": ["Brauzer cookieni sörovga özi qöşib yuborişidan", "Foydalanuvçi paroli qisqa va oson topilişidan", "Bazaning sekinligidan", "Rasm hajmidan"], "e": "Himoya: CSRF token va SameSite."},
  {"q": "Parollar bazada qanday saqlanişi kerak?", "o": ["bcrypt yoki Argon2 xeşi sifatida", "Oçiq matn sifatida", "Base64 körinişida", "Tuzsiz SHA-256 xeşi sifatida"], "e": "Bu algoritmlar ataylab sekin va tuz işlatadi."},
  {"q": "HTTPS nimadan himoya qilmaydi?", "o": ["Sayt kodidagi SQL Injectiondan", "Yölda maʼlumot öqilişidan", "Yölda maʼlumot özgartirilişidan", "Soxta server bilan ulanişdan"], "e": "HTTPS yölni himoya qiladi, dastur xatosini emas."},
  {"q": "OWASP Top 10 nima?", "o": ["Eng muhim veb-xavflar röyxati", "Eng tez serverlar reytingi", "Parollar generatori", "Antivirus dasturi"], "e": "U bir neça yilda bir yangilanadi, 2025-yilgi nusxasi bor."}
],
12: [
  {"q": "Deployment nima?", "o": ["Dasturni foydalanuvçilar oçadigan serverga joylaştiriş", "Dastur kodini birinçi marta yoziş va uni sinab köriş", "Dizaynni çiziş", "Bazani öçiriş"], "e": "Undan keyin monitoring boşlanadi."},
  {"q": "A yozuvi nimani boğlaydi?", "o": ["Domen nomini IPv4 manzilga", "Bir nomni boşqa nomga", "Domenni poçta serveriga", "Domenni egasining ismiga"], "e": "CNAME — nomdan nomga, MX — poçta uçun."},
  {"q": "CI/CD konveyerida test yiqilsa nima bölişi kerak?", "o": ["Joylaştiriş töxtaydi", "Kod baribir jonli saytga çiqadi", "Test öçirib taşlanadi", "Domen almaştiriladi"], "e": "Şuning uçun xato foydalanuvçigaça yetmaydi."},
  {"q": "Kiçik portfolio sayt uçun qaysi hosting yetarli va arzon?", "o": ["Umumiy (shared) hosting yoki statik hosting", "Yuklama taqsimlagiçli bir neçta ajratilgan server", "Öz data-markazi", "Faqat superkompyuter"], "e": "Hosting yuklamaga qarab tanlanadi."},
  {"q": "Yuklama keskin özgaradigan tizim uçun nima qulay?", "o": ["Bulutli hosting va avtomatik kengayiş", "Bitta umumiy hosting va katta disk hajmi", "Uy kompyuteri", "Faqat DNS sozlaş"], "e": "Serverlar soni yuklamaga ergaşadi."},
  {"q": "Maxfiy kalitlar qayerda saqlanadi?", "o": ["Muhit özgaruvçilari yoki maxfiy kalitlar omborida", "Repozitoriyda, alohida oçiq konfiguratsiya faylida", "HTML izohda", "Sahifa manzilida"], "e": "Repozitoriyga tuşgan kalitni darhol almaştiriş kerak."},
  {"q": "Serverni köçirişdan oldin TTL nega kamaytiriladi?", "o": ["Yangi IP hamma joyda tezroq tanilişi uçun", "Sayt tezroq çizilişi uçun", "Xotira tejaş uçun", "HTTPS sertifikati muddati uzayişi uçun"], "e": "Eski manzil DNS keşida TTL tugagunça qoladi."},
  {"q": "Yangi versiyada jiddiy xato çiqdi. Birinçi qadam qaysi?", "o": ["Oldingi barqaror versiyaga qaytiş", "Domenni öçiriş", "Testlarni öçirib qöyiş", "Foydalanuvçilar xabarini kutiş"], "e": "Rollback vaqt beradi, xato keyin xotirjam tuzatiladi."}
],
13: [
  {"q": "Oddiy HTTP real vaqt uçun nega noqulay?", "o": ["Server özi boşlab xabar yubora olmaydi", "U matn uzata olmaydi", "U faqat matn uzatadi, rasm uzata olmaydi", "Unda sarlavha yöq"], "e": "Aloqa har doim mijoz sörovidan boşlanadi."},
  {"q": "Polling nima?", "o": ["Mijozning vaqti-vaqti bilan sörov yuborib turişi", "Mijoz va server orasidagi doimiy ikki tomonlama ulaniş", "Serverning özi ulanişi", "Faylni bölaklab yuklaş"], "e": "Köp sörovlar böş javob bilan qaytadi."},
  {"q": "WebSocket ulanişi qanday boşlanadi?", "o": ["HTTP orqali Upgrade sörovi bilan", "DNS serverga maxsus sörov bilan", "FTP orqali", "Elektron poçta bilan"], "e": "Handshakedan keyin protokol almaşadi."},
  {"q": "Muvaffaqiyatli handshakeda server qaysi kodni qaytaradi?", "o": ["101", "200", "301", "404"], "e": "101 Switching Protocols."},
  {"q": "WebSocketning polling oldidagi asosiy afzalligi?", "o": ["Ikkala tomon istagan paytda darhol xabar yubora oladi", "Internetsiz işlaydi", "Yuborilgan hamma xabarlarni özida abadiy saqlab turadi", "Server kerak bölmaydi"], "e": "Bitta ulaniş oçiq turadi."},
  {"q": "Şifrlangan WebSocket manzili nima bilan boşlanadi?", "o": ["wss://", "ws://", "http://", "ftp://"], "e": "wss — TLS ustidagi WebSocket."},
  {"q": "Faqat server yangilik yuborib turadigan lentaga qaysi yengilroq yeçim yetadi?", "o": ["Server-Sent Events", "FTP", "DNS", "Har soniyada sahifani yangilaş"], "e": "SSE bir tomonlama: serverdan mijozga."},
  {"q": "Mijoz uzilib qolgan paytda yuborilgan xabar nima böladi?", "o": ["Özidan-özi yetib bormaydi, dastur uni bazadan tiklaşi kerak", "WebSocket uni saqlab turadi va ulanganda özi yetkazib beradi", "Brauzer uni taxmin qiladi", "DNS keşida qoladi"], "e": "Qayta ulaniş va tarix — dasturçining vazifasi."}
],
14: [
  {"q": "PWA nima?", "o": ["Ilovaga öxşab işlaydigan veb-sayt", "Faqat Android uçun yozilgan ilova", "Yangi brauzer", "Server turi"], "e": "Qurilmaga örnatiladi va internetsiz ham oçilişi mumkin."},
  {"q": "Service Worker qayerda işlaydi?", "o": ["Brauzer fonida, sahifadan alohida oqimda", "Serverda, bazaga eng yaqin jarayonda", "DNS serverda", "HTML içida oddiy teg sifatida"], "e": "Şuning uçun u DOMga töğridan-töğri tega olmaydi."},
  {"q": "Service Worker işlaşi uçun nima şart?", "o": ["HTTPS (yoki localhost)", "Tölovli hosting", "React yoki Vue kutubxonasi", "5G tarmoq"], "e": "U sörovlarni uşlaydi, şuning uçun xavfsiz kanal talab qilinadi."},
  {"q": "Hayot siklining töğri tartibi?", "o": ["install, waiting, activate", "activate, install, waiting", "waiting, activate, install", "fetch, install, activate"], "e": "Eski sahifalar oçiq bölsa, yangi SW kutib turadi."},
  {"q": "Logotip va şrift uçun qaysi strategiya qulay?", "o": ["Avval keş", "Avval tarmoq", "Keşni işlatmaslik", "Har safar qayta örnatiş"], "e": "Ular kam özgaradi, tezlik muhimroq."},
  {"q": "Yangiliklar lentasi uçun qaysi strategiya maʼqul?", "o": ["Avval tarmoq, bölmasa keş", "Faqat keş", "Avval keş, tarmoq kerak emas", "Heç biri"], "e": "Bu yerda yangilik muhim, internet yöq paytda esa keş yordam beradi."},
  {"q": "Web App Manifestda nima yoziladi?", "o": ["Ilova nomi, belgilari va oçiliş körinişi", "Foydalanuvçining login va paroli", "SQL sörovlar", "Serverning IP-manzili"], "e": "U JSON fayl bölib, sahifaga link orqali ulanadi."},
  {"q": "display: \"standalone\" nima beradi?", "o": ["Ilova brauzer paneli bölmagan alohida oynada oçiladi", "Sahifa hamma qurilmada faqat bosma körinişda oçiladi", "Sayt internetsiz qoladi", "Ranglar öçadi"], "e": "Belgidan oçilganda oddiy ilovadek körinadi."}
],
15: [
  {"q": "Unit test nimani tekşiradi?", "o": ["Bitta kiçik qismni, masalan funksiyani", "Foydalanuvçining kirişdan tölovgaça yölini", "Server xonasini", "Dizayn çiroyliligini"], "e": "U juda tez, şuning uçun eng köp yoziladi."},
  {"q": "Testlar piramidasida eng kam bölişi kerak bölgani qaysi?", "o": ["E2E testlar", "Unit testlar", "Integratsion testlar", "Hammasi teng"], "e": "E2E sekin va mörtroq, lekin asosiy yöllar uçun kerak."},
  {"q": "Hamma test ötdi. Bundan qanday xulosa çiqadi?", "o": ["Tekşirilgan holatlarda xato topilmadi", "Dasturda umuman xato qolmagani aniq", "Testlar keraksiz", "Sayt tez işlaydi"], "e": "Tekşirilmagan holatda xato bölişi mumkin."},
  {"q": "LCP nimani ölçaydi?", "o": ["Eng katta element körinadigan vaqtni", "Kod qatorlari sonini", "Server birinçi baytni yuborgan vaqtni", "Testlar sonini"], "e": "2,5 soniyagaça bölsa yaxşi hisoblanadi."},
  {"q": "Lazy loading nima?", "o": ["Resursni kerak bölgandagina yuklaş", "Hamma resursni sahifa boşida yuklaş", "Rasmni öçiriş", "Testni keçiktiriş"], "e": "Ekrandan pastdagi rasmlar uçun foydali, asosiy rasm uçun emas."},
  {"q": "CDN sahifani qanday tezlaştiradi?", "o": ["Fayllarni foydalanuvçiga yaqin serverdan beradi", "Fayllar kodini brauzer uçun qayta yozib beradi", "Bazani öçiradi", "Ekranni kattalaştiradi"], "e": "Masofa qisqarsa, tarmoq keçikişi kamayadi."},
  {"q": "Baza sörovi sekin. Birinçi navbatda nima tekşiriladi?", "o": ["WHERE ustunida indeks bor-yöqligi", "Tugma rangi", "Domen nomi", "Sahifadagi rasmlar formati va ölçami"], "e": "Katta jadvalda indekssiz qidiruv hamma qatorni öqiydi."},
  {"q": "Sahifa tezligini ölçaş uçun qaysi vosita mos?", "o": ["Lighthouse", "Jest", "Git", "Postman"], "e": "Jest — unit test, Postman — API tekşiriş vositasi."}
]
};

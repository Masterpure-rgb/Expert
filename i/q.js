// Mavzu testlari: öz-özini tekşiriş uçun. Birinçi variant — töğri javob, sahifa ularni aralaştirib körsatadi.
export const N = {"1": "Fanning asosiy yönalişlari", "2": "Axborotni qanday ölçaymiz?", "3": "Axborotlaşgan jamiyat", "4": "Mantiq: rost va yolğon", "5": "Sanoq sistemalari", "6": "Axborotni kodlaş", "7": "Sonlar xotirada", "8": "Dasturiy vositalar", "9": "Ofis dasturlari", "10": "Qidiruv tizimlari", "11": "Raqamli iqtisodiyot", "12": "Elektron hukumat", "13": "Elektron raqamli imzo", "14": "Elektron tijorat", "15": "Aqlli texnologiyalar", "16": "Virtual borliq", "17": "Bulutli texnologiyalar", "18": "Blokçeyn", "19": "Raqamli marketing", "20": "Axborot xavfsizligi"};
export const Q = {
1: [
  {"q": "Informatika fani nimani örganadi?", "o": ["Axborot bilan işlaş usullari va vositalarini", "Kompyuter qurilmalarini yiğiş va taʼmirlaşni", "Elektr zanjirlari va ularning hisobini", "Internet xizmatlari narxi va şartlarini"], "e": "Kompyuter informatikaning quroli, predmeti esa axborot va u bilan bajariladigan işlardir."},
  {"q": "«Informatique» sözi qaysi ikki sözdan tuzilgan?", "o": ["information va automatique", "informer va matematique", "internet va automatique", "information va teçnique"], "e": "Söz 1960-yillarda Fransiyada paydo bölgan: axborotni avtomatik qayta işlaş."},
  {"q": "Ob-havo stansiyasi haroratni har soatda daftarga yozib boradi. Yozib qöyiş qaysi iş?", "o": ["Saqlaş", "Uzatiş", "Qayta işlaş", "Dasturlaş"], "e": "Ölçaş — töplaş, yozib qöyiş — saqlaş, örtaçasini hisoblaş — qayta işlaş."},
  {"q": "«Model — algoritm — dastur» uçligida algoritm nima?", "o": ["Masalani yeçiş qadamlarining aniq ketma-ketligi", "Obyektning vazifaga moslab soddalaştirilgan körinişi", "Dasturlaş tilida yozilgan va işga tuşadigan matn", "Hisob-kitobni bajaradigan elektron qurilmalar töplami"], "e": "Model nimani hisoblaşni, algoritm qanday tartibda bajarişni, dastur esa uni kompyuter tilida ifodalaydi."},
  {"q": "Sakkizta son içidan eng kattasini ketma-ket körib topiş uçun neçta taqqoslaş kerak?", "o": ["7 ta", "8 ta", "64 ta", "3 ta"], "e": "Birinçi sondan boşqa har bir son bir martadan soliştiriladi: 8 − 1 = 7."},
  {"q": "Kompyuter grafikasi informatikaning qaysi vazifasi bilan şuğullanadi?", "o": ["Tasvirni hosil qiliş va qayta işlaş", "Kompyuterlarni bir-biriga ulaş", "Dasturlardagi xatolarni topiş", "Matndan maʼnoni ajratib oliş"], "e": "Tarmoqlar qurilmalarni boğlaydi, grafika esa tasvir bilan işlaydi."},
  {"q": "Qaysi gap algoritmning xossasiga zid?", "o": ["Qadamlar soni çeksiz bölişi kerak", "Har bir qadam aniq bölişi kerak", "Natija çiqişi kerak", "Bir xil turdagi köp masalaga yaraydi"], "e": "Algoritm çekli: u albatta tugaşi şart."},
  {"q": "Maʼlumot va axborot farqi nimada?", "o": ["Axborot noaniqlikni kamaytiradi va kimgadir foydali", "Axborot faqat sonlardan, maʼlumot faqat matndan iborat", "Maʼlumot faqat qoğozda, axborot faqat kompyuterda böladi", "Ular bitta narsaning ikki nomi, farqi umuman yöq"], "e": "«24» — maʼlumot. «Ertaga 24 daraja iliq» — qaror qilişga yordam beradigan axborot."}
],
2: [
  {"q": "Qaysi biri uzluksiz (analog) axborotga misol?", "o": ["Simobli termometrdagi ustun balandligi", "Elektron soat ekranidagi vaqt yozuvi", "Ikki zar taşlanganda tuşgan oçkolar", "Guruhdagi talabalarning umumiy soni"], "e": "Ustun balandligi har qanday oraliq qiymatni olişi mumkin, qolganlari alohida qiymatlardan iborat."},
  {"q": "1 baytda neça bit bor?", "o": ["8", "2", "10", "1024"], "e": "Bayt sakkizta bitdan iborat, şuning uçun 2⁸ = 256 xil qiymat oladi."},
  {"q": "32 ta teng ehtimolli variantdan bittasi tanlandi. Xabar neça bit axborot beradi?", "o": ["5 bit", "32 bit", "16 bit", "6 bit"], "e": "Xartli formulasi: I = log₂32 = 5, çunki 2⁵ = 32."},
  {"q": "4 KB neça bayt?", "o": ["4096", "4000", "4004", "32768"], "e": "1 KB = 1024 bayt, 4 · 1024 = 4096."},
  {"q": "Ehtimolligi 1/8 bölgan voqea yuz berdi. U neça bit axborot beradi?", "o": ["3 bit", "8 bit", "1/8 bit", "4 bit"], "e": "I = log₂(1/p) = log₂8 = 3."},
  {"q": "Şennon formulasi Xartli formulasidan nimasi bilan farq qiladi?", "o": ["Natijalarning har xil ehtimolligini hisobga oladi", "Faqat ikkita natija bölgan holda işlaydi", "Axborotni bitda emas, baytda ölçaydi", "Ehtimollik örniga natija nomini işlatadi"], "e": "Hamma natija teng ehtimolli bölsa, ikkala formula bir xil javob beradi."},
  {"q": "Tanga taşlandi: «gerb» tuşdi. Bu xabar qança axborot beradi?", "o": ["1 bit", "2 bit", "0 bit", "0,5 bit"], "e": "Ikki teng ehtimolli natija: log₂2 = 1."},
  {"q": "Qaysi voqea haqidagi xabar köproq axborot beradi?", "o": ["Kam ehtimolli voqea", "Muqarrar voqea", "Ikkalasi teng", "Tez-tez böladigan voqea"], "e": "Kutilmagan xabar noaniqlikni köproq kamaytiradi. Muqarrar voqea esa 0 bit beradi."}
],
3: [
  {"q": "Axborotlaşgan jamiyatda asosiy boylik nima?", "o": ["Axborot va bilim", "Yer va hosil", "Maşina va zavod", "Qazilma boyliklar"], "e": "Agrar jamiyatda yer, industrial jamiyatda sanoat, axborotlaşgan jamiyatda bilim asosiy örinda."},
  {"q": "Kitob bosiş dastgohi qaysi asrda Yevropada tarqaldi?", "o": ["XV asrda", "X asrda", "XVIII asrda", "XX asrda"], "e": "Iogann Gutenberg dastgohi XV asr örtalarida işga tuşgan. Bu ikkinçi axborot inqilobi deb ataladi."},
  {"q": "Kompyuterlaştiriş axborotlaştirişdan nimasi bilan farq qiladi?", "o": ["U faqat texnika örnatişni anglatadi", "U faqat internetni anglatadi", "U axborotdan foydalaniş madaniyatini anglatadi", "Heç qanday farqi yöq"], "e": "Texnika bor, lekin undan foydalanilmasa, axborotlaştiriş hali boşlanmagan böladi."},
  {"q": "Yangi texnologiya foydalanuvçilari soni vaqt böyiça odatda qanday ösadi?", "o": ["S şaklidagi egri çiziq böyiça", "Doim bir xil tezlikda", "Faqat kamayadi", "Avval tez, keyin çeksiz tezlaşib"], "e": "Boşida sekin, örtada tez, oxirida yana sekin: çunki yangi odam qolmaydi."},
  {"q": "Xabarni ulaşişdan oldin eng avval nimani tekşiriş kerak?", "o": ["Manbasi, sanasi va muallifini", "Neçta odam yoqtirganini", "Rasmining çiroyliligini", "Matnining uzunligini"], "e": "Yoqtirişlar soni xabarning töğriligini isbotlamaydi."},
  {"q": "Axborot madaniyatiga ega inson qaysi işni qiladi?", "o": ["Olgan maʼlumotini boşqa manba bilan soliştiradi", "Birinçi topilgan javobni qabul qiladi", "Begona matnni öziniki qilib topşiradi", "Hamma xabarni darhol ulaşadi"], "e": "Soliştiriş, manbani körsatiş va tanqidiy baholaş axborot madaniyatining asosi."},
  {"q": "Raqamli tengsizlik deganda nima tuşuniladi?", "o": ["Texnologiyadan foydalaniş imkoniyati har xilligi", "Kompyuterlar protsessori tezligining har xilligi", "Raqamlarning turli tillarda har xil yozilişi", "Hisoblaşda yaxlitlaş natijasida çiqadigan xato"], "e": "Internet yöq yoki könikma yetişmaydigan joyda yangi xizmatlar odamga yetib bormaydi."},
  {"q": "Begona maqoladan parça oldingiz. Töğri yöl qaysi?", "o": ["Manbani körsatib iqtibos keltiriş", "Bir-ikki sözini almaştirib, öziniki deb yoziş", "Muallifni yozmaslik", "Rasmga aylantirib joylaş"], "e": "Manbasi körsatilmagan parça plagiat hisoblanadi."}
],
4: [
  {"q": "Qaysi gap mulohaza?", "o": ["15 soni 5 ga bölinadi", "Eşikni yoping!", "Soat neça böldi?", "Qanday gözal kun!"], "e": "Mulohaza rost yoki yolğon deb baholanadigan darak gapdir."},
  {"q": "A = 1, B = 0. A ∨ B nimaga teng?", "o": ["1", "0", "10", "Aniqlab bölmaydi"], "e": "Dizyunksiyada bitta rost qiymat yetarli."},
  {"q": "A → B qaçon yolğon?", "o": ["A = 1, B = 0 bölganda", "A = 0, B = 1 bölganda", "A = 0, B = 0 bölganda", "A = 1, B = 1 bölganda"], "e": "Şart bajarildi, vaʼda qilingan natija bölmadi: faqat şu holatda yolğon."},
  {"q": "¬(A ∨ B) ifodasi qaysi biriga teng?", "o": ["¬A ∧ ¬B", "¬A ∨ ¬B", "A ∧ B", "¬A ∨ B"], "e": "De Morgan qonuni: inkor qavsga kirganda «yoki» «va» ga almaşadi."},
  {"q": "Törtta özgaruvçili ifodaning rostlik jadvalida neçta qator bor?", "o": ["16", "8", "4", "32"], "e": "2⁴ = 16."},
  {"q": "A ∨ (A ∧ B) ifodasini soddalaştiring.", "o": ["A", "B", "A ∧ B", "1"], "e": "Yutiliş qonuni: A rost bölsa ifoda rost, A yolğon bölsa qavs ham yolğon."},
  {"q": "Ikki kalit ketma-ket ulangan zanjirda çiroq qaysi amalni ifodalaydi?", "o": ["Konyunksiya (VA)", "Dizyunksiya (YOKI)", "Inkor (EMAS)", "Implikatsiya"], "e": "Tok ötişi uçun ikkala kalit ham ulangan bölişi kerak. Parallel ulansa, YOKI hosil böladi."},
  {"q": "A ↔ B (ekvivalentlik) qaçon rost?", "o": ["A va B qiymatlari bir xil bölganda", "Faqat A va B ikkalasi 1 bölganda", "A yoki B dan kamida bittasi 1 bölganda", "A va B qiymatlari har xil bölganda"], "e": "1 va 1 yoki 0 va 0 bölsa rost."}
],
5: [
  {"q": "1011₂ önlik sistemada neçaga teng?", "o": ["11", "13", "9", "7"], "e": "8 + 0 + 2 + 1 = 11."},
  {"q": "20 sonining ikkilik yozuvi qaysi?", "o": ["10100", "11000", "10010", "10101"], "e": "16 + 4 = 20, demak 10100."},
  {"q": "XL rim raqami neçaga teng?", "o": ["40", "60", "45", "15"], "e": "X L dan oldin turibdi, şuning uçun ayiriladi: 50 − 10 = 40."},
  {"q": "FF₁₆ önlik sistemada neçaga teng?", "o": ["255", "256", "165", "1515"], "e": "15 · 16 + 15 = 255."},
  {"q": "11010110₂ sonini ön oltilikda yozing.", "o": ["D6", "E6", "C6", "6D"], "e": "1101 = D, 0110 = 6."},
  {"q": "Sakkizlik sistemada qaysi raqam işlatilmaydi?", "o": ["8", "7", "0", "1"], "e": "Sakkizlik sistemada 0 dan 7 gaça sakkizta raqam bor."},
  {"q": "Ikkilikdagi 101 + 11 yiğindisi neçaga teng?", "o": ["1000", "112", "1010", "111"], "e": "5 + 3 = 8, ikkilikda 1000."},
  {"q": "Pozitsion sistemaning belgisi qaysi?", "o": ["Raqamning qiymati u turgan xonaga boğliq", "Har bir belgining qiymati özgarmaydi", "Unda nol bölmaydi", "U faqat butun sonlar uçun"], "e": "555 da uçta 5 raqami 500, 50 va 5 ni bildiradi. Rim sistemasida bunday emas."}
],
6: [
  {"q": "Inglizça ASCII jadvalida neçta belgi bor?", "o": ["128", "256", "64", "1024"], "e": "Asl ASCII 7 bitli: 2⁷ = 128."},
  {"q": "«A» harfining ASCII kodi 65. «D» niki neçta?", "o": ["68", "67", "69", "97"], "e": "Katta harflar ketma-ket joylaşgan: A 65, B 66, C 67, D 68."},
  {"q": "UTF-8 da kirill «Ж» harfi neça bayt oladi?", "o": ["2", "1", "4", "8"], "e": "Lotin harflari 1 bayt, kirill harflari 2 bayt, köp emojilar 4 bayt oladi."},
  {"q": "Siljişi 3 bölgan Sezar şifrida «BOOK» qanday yoziladi?", "o": ["ERRN", "YLLH", "CPPL", "DQQM"], "e": "B → E, O → R, O → R, K → N."},
  {"q": "Sezar şifrining asosiy kamçiligi nima?", "o": ["Siljişlar soni kam, hammasini sinab çiqiş oson", "Şifrlangan matn asl matndan ikki baravar uzun", "U faqat raqamlarni şifrlaydi, harflarni emas", "Kalitni bilgan odam ham matnni tiklay olmaydi"], "e": "Lotin alifbosida atigi 25 ta siljiş bor. Bundan taşqari, harf çastotasi ham saqlanib qoladi."},
  {"q": "Juftlik biti nima uçun kerak?", "o": ["Uzatişdagi bitta bit xatosini seziş uçun", "Matnni siqib, hajmini kamaytiriş uçun", "Matnni begona közdan yaşiriş uçun", "Rasmdagi rangni aniqroq saqlaş uçun"], "e": "U xatoni sezadi, lekin qaysi bitda ekanini aytmaydi. Ikkita bit buzilsa, sezmaydi."},
  {"q": "Tovuş 44 100 Hz çastotada diskretlandi. Bu nimani bildiradi?", "o": ["Sekundiga 44 100 ta ölçov olinadi", "Tovuş 44 100 sekund davom etadi", "Fayl 44 100 bayt böladi", "Eng baland tovuş 44 100 dB"], "e": "Diskretlaş çastotasi — bir sekunddagi ölçovlar soni."},
  {"q": "100 × 100 pikselli rasmning har bir pikseliga 3 bayt kerak. Rasm hajmi siqilmasa qança?", "o": ["30 000 bayt", "10 000 bayt", "300 bayt", "3 000 bayt"], "e": "100 · 100 · 3 = 30 000."}
],
7: [
  {"q": "8 bitli işorasiz butun sonning eng katta qiymati qança?", "o": ["255", "256", "127", "128"], "e": "2⁸ − 1 = 255, çunki hisob noldan boşlanadi."},
  {"q": "8 bitli işorali son (qöşimça kod) qaysi oraliqda böladi?", "o": ["−128 dan 127 gaça", "−127 dan 128 gaça", "0 dan 255 gaça", "−255 dan 255 gaça"], "e": "Jami 256 ta qiymat, bittasi nolga ketgani uçun musbat tomon bitta kam."},
  {"q": "00000011 (3) ning teskari kodi qaysi?", "o": ["11111100", "11111101", "10000011", "00000100"], "e": "Har bir bit almaştiriladi. Unga 1 qöşilsa, qöşimça kod 11111101 = −3 çiqadi."},
  {"q": "11111111 qöşimça kodda qaysi son?", "o": ["−1", "255", "−127", "−128"], "e": "Unga 1 qöşsak, 00000000 çiqadi, demak bu −1."},
  {"q": "Qöşimça kod protsessorga nimasi bilan qulay?", "o": ["Ayirişni qöşiş bilan bajaradi", "Sonni qisqaroq saqlaydi", "Kasr sonlarni aniq saqlaydi", "Xotirani tozalaydi"], "e": "a − b örniga a + (−b) hisoblanadi, alohida ayiriş qurilmasi kerak emas."},
  {"q": "8 bitli işorali sonda 127 + 1 nima beradi?", "o": ["−128", "128", "0", "−1"], "e": "Bu tölib ketiş: natija oraliqdan çiqib, eng kiçik songa aylanadi."},
  {"q": "32 bitli haqiqiy sonda (IEEE 754) mantissaga neça bit ajratilgan?", "o": ["23", "8", "1", "32"], "e": "1 bit işora, 8 bit tartib, 23 bit mantissa."},
  {"q": "Nega kompyuterda 0,1 + 0,2 aynan 0,3 ga teng çiqmaydi?", "o": ["Bu kasrlar ikkilikda çeksiz bölib, yaxlitlanadi", "Protsessor kasr sonlarni qöşişni bajara olmaydi", "Natija manfiy çiqib, işorasi yöqolib qoladi", "Kasr sonlar xotirada butun songa aylantiriladi"], "e": "Yaxlitlaş xatosi juda kiçik, lekin bor. Şuning uçun haqiqiy sonlar tenglikka emas, farqining kiçikligiga tekşiriladi."}
],
8: [
  {"q": "Operatsion tizimning asosiy vazifasi nima?", "o": ["Qurilmalarni boşqariş va dasturlarga xizmat", "Internet sahifalarini tuziş va joylaştiriş", "Matn, jadval va taqdimot tayyorlaş", "Viruslarni topiş va fayllarni siqiş"], "e": "U qurilmalar bilan amaliy dasturlar orasida turadi."},
  {"q": "Drayver nima?", "o": ["Tizimga qurilmani boşqartiradigan dastur", "Fayllarni siqib, bitta arxivga yiğadigan dastur", "Viruslarni topib, zararsizlantiradigan dastur", "Hisob-kitobni jadvalda bajaradigan dastur"], "e": "Printer yoki videokarta tizim bilan drayver orqali «gaplaşadi»."},
  {"q": "Qaysi dastur xizmatçi (servis) guruhga kiradi?", "o": ["Arxivator", "Matn muharriri", "Linux", "Öyin"], "e": "Arxivator, antivirus va diskni tekşiriş vositalari kompyuterga xizmat qiladi."},
  {"q": "Bitta yadroli protsessorda uç dastur bir vaqtda işlayotgandek körinadi. Sababi nima?", "o": ["Tizim ularga vaqtni navbat bilan mayda bölaklab beradi", "Uçala dastur xotirada bitta dasturga birlaşib ketadi", "Har bir dastur diskdagi alohida protsessorda işlaydi", "Ikkitasi töxtab turadi, ekranda eski tasviri qoladi"], "e": "Almaşiş bir neça millisekundda bölgani uçun odam sezmaydi."},
  {"q": "Linux tizimining öziga xos tomoni qaysi?", "o": ["Kodi oçiq, uni örganiş va özgartiriş mumkin", "Faqat mobil telefon va planşetlarda işlaydi", "Bitta kompaniyaga tegişli va faqat pullik", "Grafik interfeysi yöq, faqat buyruq yoziladi"], "e": "Linux yadrosini 1991-yilda Linus Torvalds boşlagan, hozir uni butun hamjamiyat rivojlantiradi."},
  {"q": "Tezkor xotira tölib qolsa, nega kompyuter sekinlaşadi?", "o": ["Tizim maʼlumotni sekinroq diskka köçiradi", "Protsessor öz çastotasini nolga tuşiradi", "Ekran tasvirni kamroq rangda çiqaradi", "Internet ulanişi vaqtinça töxtatiladi"], "e": "Disk tezkor xotiradan ança sekin."},
  {"q": "Kompyuter öçirilganda qaysi xotiradagi maʼlumot yöqoladi?", "o": ["Tezkor xotira", "Qattiq disk", "SSD disk", "Fleşka"], "e": "RAM elektr quvvatiga boğliq, qolganlari esa quvvatsiz ham saqlaydi."},
  {"q": "Dasturning yangilanişini nega keçiktirmaslik kerak?", "o": ["U topilgan xavfsizlik teşiklarini yopadi", "U kompyuter xotirasining hajmini oşiradi", "U internet tezligini ikki baravar oşiradi", "U eski fayllarni avtomatik öçirib taşlaydi"], "e": "Köp hujumlar allaqaçon tuzatilgan, lekin yangilanmagan dasturlar orqali amalga oşadi."}
],
9: [
  {"q": "C2 katagidagi =A2+B2 formulasi C7 ga nusxalandi. C7 da nima yoziladi?", "o": ["=A7+B7", "=A2+B2", "=C2+5", "=A7+B2"], "e": "Nisbiy manzillar formula bilan birga siljiydi."},
  {"q": "Formulada &#36;D&#36;1 yozuvi nimani bildiradi?", "o": ["Mutlaq manzil: nusxalaganda özgarmaydi", "Nisbiy manzil: nusxalaganda siljiydi", "Katakdagi son dollarda körsatiladi", "Formulada xato borligini bildiradi"], "e": "Umumiy kurs, stavka yoki foiz bitta katakda turganda işlatiladi."},
  {"q": "A1:A10 oraliğida neçta katak bor?", "o": ["10", "9", "11", "2"], "e": "Ikkala çet ham kiradi."},
  {"q": "=IF(B2>=60;\"ötdi\";\"ötmadi\") formulasi B2 = 60 da nima çiqaradi?", "o": ["ötdi", "ötmadi", "60", "Xato"], "e": "«>=» belgisi tenglikni ham qamraydi."},
  {"q": "Hujjatda mundarijani avtomatik tuziş uçun nima qiliş kerak?", "o": ["Sarlavhalarga «Sarlavha» uslubini beriş", "Sarlavhalarni qölda kattalaştiriş", "Har bir betga raqam yozib çiqiş", "Matnni jadvalga soliş"], "e": "Dastur mundarijani uslubga qarab yiğadi, şrift ölçamiga qarab emas."},
  {"q": "Örtaça bahoni topadigan funksiya qaysi?", "o": ["AVERAGE (СРЗНАЧ)", "SUM (СУММ)", "MAX (МАКС)", "COUNT (СЧЁТ)"], "e": "SUM yiğindini, MAX eng kattasini, COUNT sonlar sonini beradi."},
  {"q": "Yillar böyiça talabalar soni özgarişini qaysi diagrammada körsatgan maʼqul?", "o": ["Çiziqli", "Doiraviy", "Nuqtali", "Halqa"], "e": "Vaqt böyiça özgariş çiziqda yaxşi körinadi. Doiraviy diagramma butunning uluşlari uçun."},
  {"q": "Maʼlumotlar bazasida birlamçi kalit nima uçun kerak?", "o": ["Har bir yozuvni takrorlanmas qilib ajratiş uçun", "Jadvaldagi yozuvlarni rang bilan belgilaş uçun", "Bazaga kirişni parol bilan himoyalaş uçun", "Eskirgan yozuvlarni avtomatik öçiriş uçun"], "e": "Masalan, talabaning ID raqami: ism bir xil bölişi mumkin, ID esa yöq."}
],
10: [
  {"q": "Qidiruv roboti yangi sahifalarni qanday topadi?", "o": ["Sahifalardagi havolalar böylab yurib", "Foydalanuvçilar yozgan sörovlardan", "Ijtimoiy tarmoqdagi reklamalardan", "Tasodifiy manzillarni sinab körib"], "e": "Heç kim havola bermagan sahifani robot özi topa olmaydi."},
  {"q": "Teskari indeks nima?", "o": ["Har bir söz uçun u uçragan sahifalar röyxati", "Sahifalarning eskisidan yangisiga qarab tartibi", "Saytdan öçirib taşlangan sahifalar arxivi", "Har bir sahifa uçun unga kirgan odamlar soni"], "e": "Şu röyxat tufayli javob butun internetni öqimasdan, bir zumda topiladi."},
  {"q": "Faqat edu.uz saytidan qidiriş uçun nima yoziladi?", "o": ["site:edu.uz", "\"edu.uz\"", "−edu.uz", "filetype:edu"], "e": "site: operatori qidiruvni bitta sayt bilan çeklaydi."},
  {"q": "\"axborot xavfsizligi asoslari\" sörovini qöştirnoqqa olsak nima böladi?", "o": ["Sözlar aynan şu tartibda turgan sahifalar çiqadi", "Sözlardan kamida bittasi bor sahifalar çiqadi", "Şu sözlar uçramaydigan sahifalar çiqadi", "Sözlar istalgan tartibda kelgan sahifalar çiqadi"], "e": "Qöştirnoq aniq iborani bildiradi."},
  {"q": "Qidiruvdan bitta sözni çiqarib taşlaş uçun qaysi belgi qöyiladi?", "o": ["− (minus)", "+ (plyus)", "* (yulduzça)", "? (söroq)"], "e": "Masalan: informatika −test."},
  {"q": "Birinçi turgan natija doim eng işonçlimi?", "o": ["Yöq, manbasi baribir tekşiriladi", "Ha, tizim faqat töğri sahifani birinçi qöyadi", "Ha, agar rasmi bölsa", "Faqat ertalab"], "e": "Yuqorida reklama ham turişi mumkin, reyting esa töğrilikni emas, moslikni baholaydi."},
  {"q": "PDF hujjatlarni topiş uçun qaysi operator kerak?", "o": ["filetype:pdf", "site:pdf", "\"pdf\"", "−pdf"], "e": "filetype: fayl turini çeklaydi."},
  {"q": "Ilmiy maqola izlaş uçun qaysi manba mos?", "o": ["Ilmiy qidiruv tizimi: Google Scholar", "Ijtimoiy tarmoqdagi maşhur sahifalar", "Video joylaştiriladigan sayt şarhlari", "Xarita va joylaşuv xizmati: Google Maps"], "e": "Ilmiy qidiruv maqola, muallif va iqtiboslar böyiça işlaydi."}
],
11: [
  {"q": "Raqamli mahsulotning har bir yangi nusxasi tannarxi haqida qaysi gap töğri?", "o": ["Deyarli nolga teng", "Birinçi nusxa bilan bir xil", "Har safar ikki baravar oşadi", "Qoğoz narxiga boğliq"], "e": "Asosiy xarajat birinçi nusxani yaratişga ketadi."},
  {"q": "10 kişi orasida neçta juft aloqa bölişi mumkin?", "o": ["45", "10", "100", "20"], "e": "10 · 9 : 2 = 45."},
  {"q": "Platforma biznesining daromadi odatda qayerdan keladi?", "o": ["Ikki tomon bitimidan olinadigan foizdan", "Öz maşinalarini ijaraga berişdan", "Zavod mahsulotidan", "Davlat subsidiyasidan"], "e": "Taksi ilovasi maşinaga emas, haydovçi va yölovçini boğlaşga egalik qiladi."},
  {"q": "Kurs yaratişga 6 mln söm ketdi, narxi 150 ming söm. Xarajat neçta sotuvda qoplanadi?", "o": ["40 ta", "60 ta", "15 ta", "400 ta"], "e": "6 000 000 : 150 000 = 40."},
  {"q": "Tarmoq effekti nima?", "o": ["Foydalanuvçi köpaygan sari xizmat foydaliroq bölişi", "Foydalanuvçi köpaygan sari internet sekinlaşişi", "Xizmat ommalaşgan sari narxi albatta oşib borişi", "Server uzoqlaşgan sari signal keçikib kelişi"], "e": "Messenjer yolğiz odamga kerak emas, tanişlar köpaysa, foydasi oşadi."},
  {"q": "Özbekistondagi raqamlaştiriş strategiyasi qanday nomlangan?", "o": ["«Raqamli Özbekiston — 2030»", "«Elektron şahar — 2020»", "«Internet — 2000»", "«Aqlli dunyo — 2050»"], "e": "Strategiya 2020-yil 5-oktabrdagi PF-6079-son Farmon bilan tasdiqlangan."},
  {"q": "Raqamli iqtisodiyotning xavfi qaysi?", "o": ["Şaxsiy maʼlumotlarning öğirlanişi", "Xizmat körsatiş vaqtining qisqarişi", "Masofadan turib xarid qiliş imkoni", "Hujjatlarga qoğoz sarfining kamayişi"], "e": "Foydasi bilan birga xavflari ham bor: maʼlumot xavfsizligi, ayrim kasblarning qisqarişi."},
  {"q": "Qaysi biri raqamli iqtisodiyotga misol?", "o": ["Mobil ilova orqali kommunal tölov", "Bozorda sabzavotni naqd pulga oliş", "Qölda yozilgan tilxat bilan qarz beriş", "Kassada navbatda turib tölaş"], "e": "Xizmat raqamli texnologiya yordamida körsatiladi."}
],
12: [
  {"q": "G2C qisqartmasi nimani bildiradi?", "o": ["Davlat va fuqaro munosabati", "Davlat va biznes munosabati", "Ikki davlat idorasi munosabati", "Davlat va xodim munosabati"], "e": "Citizen — fuqaro, Business — biznes, Employee — xodim."},
  {"q": "Tadbirkor soliq hisobotini onlayn topşirdi. Bu qaysi tur?", "o": ["G2B", "G2G", "G2E", "C2C"], "e": "Davlat (G) va biznes (B) orasidagi munosabat."},
  {"q": "«Hujjat bir marta topşiriladi» tamoyili nimani anglatadi?", "o": ["Idoralar maʼlumotni fuqarodan qayta söramaydi", "Fuqaro davlatga umrida bir marta murojaat qiladi", "Hujjat faqat qoğozda, bir nusxada topşiriladi", "Har bir idora hujjatning öz nusxasini söraydi"], "e": "Buning uçun idoralar bazalari bir-biriga ulangan bölişi kerak."},
  {"q": "Soatiga 24 kişi keladi, markaz soatiga 18 kişiga xizmat qiladi. 5 soatda navbat qança böladi?", "o": ["30 kişi", "6 kişi", "90 kişi", "42 kişi"], "e": "Har soatda 24 − 18 = 6 kişi ortadi, 5 soatda 30."},
  {"q": "Yagona interaktiv davlat xizmatlari portalining manzili qaysi?", "o": ["my.gov.uz", "lex.uz", "gov.com", "edu.uz"], "e": "lex.uz — qonunçilik bazasi."},
  {"q": "Ikki bosqiçli kirişda ikkinçi bosqiç nima uçun kerak?", "o": ["Parol öğirlansa ham begona kira olmasligi uçun", "Sahifa telefonda ikki baravar tez oçilişi uçun", "Parolni unutgan odam parolsiz kira olişi uçun", "Portalga bir vaqtda ikki kişi kira olişi uçun"], "e": "Begona odamda sizning telefoningiz bölmaydi."},
  {"q": "Portal xodimi deb taniştirgan odam SMS kodni söradi. Nima qilasiz?", "o": ["Aytmayman", "Kodni aytaman", "Faqat yarmini aytaman", "Kodni rasmga olib yuboraman"], "e": "Haqiqiy xodim kodni heç qaçon söramaydi."},
  {"q": "Qonun hujjatining amaldagi matnini qayerdan köriş töğri?", "o": ["lex.uz saytidan", "Ijtimoiy tarmoqdan", "Eski darslikdan", "Tanişlardan sörab"], "e": "Qonunlar özgarib turadi, amaldagi matn milliy bazada böladi."}
],
13: [
  {"q": "Elektron raqamli imzoda hujjatni imzolaş uçun qaysi kalit işlatiladi?", "o": ["Yopiq kalit", "Oçiq kalit", "Ikkalasi baravar", "Heç qaysi"], "e": "Yopiq kalit faqat egasida böladi, şuning uçun imzoni faqat u qöya oladi."},
  {"q": "Imzoni tekşiriş uçun nima kerak?", "o": ["Imzolovçining oçiq kaliti", "Imzolovçining yopiq kaliti", "Tekşiruvçining paroli", "Qoğoz nusxa"], "e": "Oçiq kalit hammaga maʼlum, u bilan imzo qöyib bölmaydi, faqat tekşiriş mumkin."},
  {"q": "Hujjatdagi bitta vergul öçirildi. Xeş qanday özgaradi?", "o": ["Butunlay boşqaça böladi", "Özgarmaydi", "Oxirgi belgisi özgaradi", "Qisqaradi"], "e": "Xeşning uzunligi doim bir xil, mazmuni esa kiçik özgarişga ham kuçli taʼsirlanadi."},
  {"q": "Xeş qiymatidan hujjat matnini tiklasa böladimi?", "o": ["Yöq, xeş bir tomonlama funksiya", "Ha, har doim", "Ha, oçiq kalit bilan", "Ha, agar hujjat uzun bölsa"], "e": "Uzun hujjatdan qisqa «iz» olinadi, teskari yöl yöq."},
  {"q": "Sertifikat nimani tasdiqlaydi?", "o": ["Oçiq kalit aynan şu şaxsga tegişli ekanini", "Hujjatda yozilgan maʼlumotlar töğri ekanini", "Yopiq kalit markazda ham saqlanayotganini", "Hujjat begona közdan yaşirilgan ekanini"], "e": "Uni röyxatga oliş markazi beradi, amal qiliş muddati körsatiladi."},
  {"q": "Yopiq kalitingiz yozilgan fleşka yöqoldi. Birinçi navbatda nima qilasiz?", "o": ["Markazga murojaat qilib, sertifikatni bekor qildiraman", "Yangi fleşka olib, eski kalitni unga köçiraman", "Fleşka topilişini kutaman, çunki u parolli", "Oçiq kalitimni hamma hujjatlardan öçiraman"], "e": "Topgan odam sizning nomingizdan imzo qöyişi mumkin."},
  {"q": "Elektron raqamli imzo nimani kafolatlaydi?", "o": ["Muallifni va hujjat özgarmaganini", "Hujjatning maxfiyligini", "Hujjatning adabiy sifatini", "Internetning tezligini"], "e": "Imzo matnni yaşirmaydi. Maxfiylik uçun hujjat alohida şifrlanadi."},
  {"q": "Özbekistonda bu soha hozir qaysi qonun bilan tartibga solinadi?", "o": ["2022-yilgi ÖRQ-793-son qonun", "2003-yilgi 562-II-son qonun", "2004-yilgi 611-II-son qonun", "2015-yilgi ÖRQ-385-son qonun"], "e": "2003-yilgi qonun öz kuçini yöqotgan. Amaldagi matnni lex.uz dan köring."}
],
14: [
  {"q": "Kiyim dökoni mahsulotni xaridorga sayt orqali sotdi. Bu qaysi model?", "o": ["B2C", "B2B", "C2C", "G2C"], "e": "Biznesdan isteʼmolçiga (business to consumer)."},
  {"q": "Işlatilgan velosipedini eʼlon sayti orqali sotgan odam qaysi modelda qatnaşadi?", "o": ["C2C", "B2B", "B2C", "G2B"], "e": "Isteʼmolçidan isteʼmolçiga."},
  {"q": "Saytga 2500 kişi kirdi, 50 kişi xarid qildi. Konversiya neça foiz?", "o": ["2%", "5%", "0,2%", "50%"], "e": "50 : 2500 · 100 = 2."},
  {"q": "Karta orqasidagi uç xonali kod (CVV) kimga aytiladi?", "o": ["Heç kimga", "Sotuvçiga", "Bank xodimiga", "Kuryerga"], "e": "Bu kod tölovni tasdiqlaydi. Uni faqat özingiz işonçli tölov sahifasida kiritasiz."},
  {"q": "Sahifaga 100 kişi kirdi, 60 tasi mahsulotni kördi, 12 tasi savatga soldi, 9 tasi töladi. Eng köp odam qayerda yöqolgan?", "o": ["Mahsulotdan savatgaça", "Kirişdan mahsulotgaça", "Savatdan tölovgaça", "Hamma qadamda bir xil"], "e": "40, 48 va 3 kişi: eng kattasi 48. Avval şu qadam tuzatiladi."},
  {"q": "Tölov sahifasining manzilida nimani tekşiriş kerak?", "o": ["Sayt nomining har bir harfini va https borligini", "Sahifaning rangi va logotipi çiroyli ekanini", "Sahifada neçta rasm va tugma borligini", "Manzil qisqa va eslab qolişga oson ekanini"], "e": "https şifrlangan ulanişni bildiradi, lekin soxta saytda ham bölişi mumkin. Şuning uçun nom ham tekşiriladi."},
  {"q": "Elektron tijorat töğrisidagi amaldagi qonun qaysi?", "o": ["2022-yilgi ÖRQ-792-son", "2004-yilgi 613-II-son", "2015-yilgi ÖRQ-385-son", "1996-yilgi qonun"], "e": "Avvalgi qonunlar öz kuçini yöqotgan. Amaldagi matn lex.uz da."},
  {"q": "Internet-bankingning asosiy qulayligi nima?", "o": ["Hisobni istalgan joydan boşqariş mumkin", "Hisobdagi pul har kuni özi köpayib boradi", "Tölov uçun parol va kod umuman kerak emas", "Bank kartaning barça yöqotişini tölaydi"], "e": "Qulaylik bilan birga masʼuliyat ham bor: parol va kodlarni sir saqlaş kerak."}
],
15: [
  {"q": "Aqlli isitiş tizimida harorat datçigi qaysi işni bajaradi?", "o": ["Ölçaydi", "Qaror qiladi", "Isitadi", "Narxni belgilaydi"], "e": "Datçik ölçaydi, dastur qaror qiladi, isitgiç bajaradi."},
  {"q": "Buyumlar interneti (IoT) nima?", "o": ["Datçikli qurilmalarning özaro maʼlumot almaşişi", "Dökondagi buyumlarning onlayn röyxati", "Buyumlarni internet orqali sotiş va yetkaziş", "Uydagi simlarni almaştiruvçi tezkor internet"], "e": "Aqlli hisoblagiç, soat, suğoriş tizimi bunga misol."},
  {"q": "Katta maʼlumotlarning uçta asosiy belgisi qaysi?", "o": ["Hajmi, tezligi, xilma-xilligi", "Narxi, manbasi, muallifi", "Sanasi, joyi, mualliflari", "Matni, rasmi, jadvallari"], "e": "Inglizça 3V: volume, velocity, variety."},
  {"q": "Dasturga faqat oq muşuklar rasmi körsatildi. Qora muşukni u qanday taniydi?", "o": ["Adaşişi mumkin", "Albatta töğri taniydi", "Rangini oqqa özgartiradi", "Işlamay qoladi"], "e": "Model faqat körgan misollariga tayanadi, şuning uçun misollar xilma-xil bölişi kerak."},
  {"q": "3D bosmada buyum qanday hosil böladi?", "o": ["Qatlam ustiga qatlam qöyib", "Butun bölakdan kesib", "Qolipga quyib", "Böyab"], "e": "Şuning uçun u additiv, yaʼni qöşib boruvçi texnologiya deyiladi."},
  {"q": "Wi-Fi 6 qaysi standartning nomi?", "o": ["802.11ax", "802.11n", "802.11b", "5G"], "e": "Wi-Fi 4 — 802.11n, Wi-Fi 5 — 802.11ac, Wi-Fi 6 — 802.11ax."},
  {"q": "Maşinali örganiş oddiy dasturdan nimasi bilan farq qiladi?", "o": ["Qoidani misollardan özi topadi", "Heç qaçon adaşmaydi", "Elektr talab qilmaydi", "Faqat robotlarda işlaydi"], "e": "Oddiy dasturda qoidani dasturçi yozadi."},
  {"q": "Raqamli iz nima?", "o": ["Internetdagi harakatlardan qoladigan maʼlumot", "Barmoq izi bilan oçiladigan telefon qulfi", "Printer qoğozda qoldiradigan böyoq nuqtalari", "Diskdan butunlay öçirilgan fayl örni"], "e": "Yozgan izohingiz, qidiruvlaringiz va joylaşuvingiz saqlanib qoladi."}
],
16: [
  {"q": "Virtual borliq (VR) va töldirilgan borliq (AR) farqi nimada?", "o": ["VR hammasini yaratadi, AR haqiqiy körinişga qöşadi", "VR faqat telefonda, AR faqat kompyuterda işlaydi", "VR harakatsiz tasvir, AR esa harakatli tasvir beradi", "VR faqat öyin uçun, AR esa faqat taʼlim uçun"], "e": "Telefon kamerasida xonaga virtual divan qöyiş — AR."},
  {"q": "VR közoynagida hajm hissi qanday paydo böladi?", "o": ["Har bir közga biroz boşqaça tasvir beriladi", "Ikkala közga bir xil, lekin yoruğroq tasvir beriladi", "Tasvir sekundiga bir marta aylantirib turiladi", "Buyumlar soyasi juda qora qilib çiziladi"], "e": "Miya ikki tasvir farqidan masofani hisoblaydi."},
  {"q": "Boş harakati va tasvir orasidagi keçikiş katta bölsa nima böladi?", "o": ["Boş aylanadi", "Tasvir aniqroq böladi", "Hajm hissi kuçayadi", "Közoynak öçadi"], "e": "Köz va muvozanat aʼzosi har xil xabar beradi. Odatda 20 ms dan oşmasligi tavsiya qilinadi."},
  {"q": "Közga yaqin buyum çap va öng köz tasvirida qanday farq qiladi?", "o": ["Uzoqdagidan köproq suriladi", "Umuman surilmaydi", "Uzoqdagidan kamroq suriladi", "Rangi özgaradi"], "e": "Buni bir barmoğingizni yaqin tutib, közlaringizni navbat bilan yumib körsangiz sezasiz."},
  {"q": "«Virtual reality» atamasini 1980-yillarda kim ommalaştirgan?", "o": ["Jaron Lanye", "Linus Torvalds", "Klod Şennon", "Tim Berners-Li"], "e": "Lanye VPL Research kompaniyasida ilk VR qölqop va közoynaklarni işlab çiqqan."},
  {"q": "VR ning öquv maşqlaridagi asosiy foydasi nima?", "o": ["Xavfli vaziyatni zararsiz takrorlaş mumkin", "Darsga tayyorlaniş kerak bölmaydi", "Öqituvçi umuman kerak emas", "Narxi doim tekin"], "e": "Jarroh, uçuvçi va öt öçiruvçi xato qilib örganişi mumkin."},
  {"q": "Aralaş borliq (MR) ning belgisi qaysi?", "o": ["Virtual buyum haqiqiy muhit bilan taʼsirlaşadi", "Haqiqiy muhit umuman körinmay qoladi", "Ekranga faqat matnli izohlar çiqariladi", "Tasvirsiz, faqat hajmli tovuş beriladi"], "e": "Masalan, virtual töp haqiqiy stoldan sakraydi."},
  {"q": "Sekundiga 90 kadr körsatadigan közoynakda bitta kadrga qança vaqt töğri keladi?", "o": ["≈ 11 ms", "≈ 90 ms", "≈ 1 ms", "≈ 33 ms"], "e": "1000 : 90 ≈ 11,1."}
],
17: [
  {"q": "Bulutli hisoblaş deganda nima tuşuniladi?", "o": ["Server va dasturdan internet orqali foydalaniş", "Ob-havoni kuçli kompyuterda oldindan hisoblaş", "Fayllarni fleşkada olib yurib işlatiş", "Kompyuterlarni xona içida simsiz ulaş"], "e": "Qurilma sizniki emas, siz uning işidan foydalanasiz."},
  {"q": "Brauzerdagi matn muharririda hujjat yozyapsiz. Bu qaysi model?", "o": ["SaaS", "IaaS", "PaaS", "LAN"], "e": "Tayyor dastur xizmat sifatida beriladi."},
  {"q": "Dasturçi virtual server ijaraga olib, operatsion tizimni özi örnatdi. Bu qaysi model?", "o": ["IaaS", "SaaS", "PaaS", "C2C"], "e": "Infratuzilma ijaraga olinadi, qolganini mijoz boşqaradi."},
  {"q": "PaaS modelida dasturçi nimani boşqaradi?", "o": ["Öz dasturi va maʼlumotini", "Server va tarmoq qurilmalarini", "Operatsion tizim yangilanişini", "Disklar va elektr taʼminotini"], "e": "Operatsion tizim va işlaş muhiti xizmat egasida."},
  {"q": "Bank muhim maʼlumotni öz serverida, saytini esa ommaviy bulutda saqlaydi. Bu qanday bulut?", "o": ["Aralaş (gibrid)", "Ommaviy", "Xususiy", "Mahalliy"], "e": "Ikki turning birikmasi."},
  {"q": "Avtomatik kengayiş qaçon foyda beradi?", "o": ["Yuklama keskin özgarib turganda", "Yuklama heç qaçon özgarmaganda", "Internet yöq bölganda", "Dastur işlatilmaganda"], "e": "Server kerak paytda qöşiladi, keyin öçiriladi va pul tejaladi."},
  {"q": "Bulutdagi hisobingiz himoyasida sizga qaysi vazifa qoladi?", "o": ["Kuçli parol va ikki bosqiçli kiriş", "Server xonasini keçayu kunduz qöriqlaş", "Işdan çiqqan disklarni almaştiriş", "Tarmoq kabellarini tekşirib turiş"], "e": "Masʼuliyat bölinadi: qurilma xizmat egasida, kiriş huquqi sizda."},
  {"q": "Bulutning kamçiligi qaysi?", "o": ["Internet uzilsa, xizmatga kirib bölmaydi", "Faylni istalgan joydan oçsa böladi", "Zaxira nusxa saqlanadi", "Hamkorlikda işlaş oson"], "e": "Qolgan uçtasi — afzallik."}
],
18: [
  {"q": "Blokçeyndagi har bir blok oldingisi bilan nima orqali boğlanadi?", "o": ["Oldingi blokning xeşi orqali", "Tartib raqami orqali", "Foydalanuvçi ismi orqali", "Sanasi orqali"], "e": "Bitta blok özgarsa, uning xeşi özgaradi va keyingi bloklar bilan aloqa uziladi."},
  {"q": "10 blokli zanjirda 4-blok özgartirildi. Neçta blok yaroqsiz böladi?", "o": ["7 ta", "1 ta", "4 ta", "10 ta"], "e": "4-dan 10-gaça: 10 − 4 + 1 = 7."},
  {"q": "Xeş boşida 2 ta (16 lik) nol bölişi uçun örtaça neçta uriniş kerak?", "o": ["256", "16", "32", "1024"], "e": "Har bir nol ehtimolligi 1/16, ikkitasi uçun 16² = 256."},
  {"q": "Bitkoinlarning umumiy soni qança bilan çeklangan?", "o": ["21 million", "21 ming", "100 million", "Çeklanmagan"], "e": "Mukofot taxminan har tört yilda ikki baravar kamayadi, jami son 21 millionga yaqinlaşadi."},
  {"q": "Blokçeynda maʼlumot nega qalbakilaştirilişi qiyin?", "o": ["Nusxasi köpçilikda va bloklar xeş bilan boğlangan", "Yozuvlarni heç kim köra olmaydi, ular yaşirin", "Hamma yozuv bitta kuçli serverda qöriqlanadi", "Har bir blok alohida parol bilan yopib qöyilgan"], "e": "Ommaviy blokçeynda yozuvlar aksinça, hammaga oçiq."},
  {"q": "Ethereum nima?", "o": ["Aqlli şartnomali blokçeyn platformasi", "Bitkoinni saqlaydigan xalqaro bank", "Kriptovalyutani tekşiradigan antivirus", "Mayning uçun çiqarilgan videokarta"], "e": "Uni 2013-yilda Vitalik Buterin taklif qilgan, tarmoq 2015-yilda işga tuşgan."},
  {"q": "Aqlli şartnoma nima?", "o": ["Şart bajarilganda özi işga tuşadigan dastur", "Elektron imzo qöyilgan oddiy matnli şartnoma", "Yurist tekşirib, tasdiqlab beradigan hujjat", "Telefon orqali oğzaki tuzilgan kelişuv"], "e": "U blokçeynda saqlanadi va hamma qatnaşçi uçun bir xil bajariladi."},
  {"q": "Kriptovalyuta sotib olişdan oldin nimani biliş kerak?", "o": ["Narxi keskin özgarişi va qonun talablari borligini", "Sotuvçi foydani yozma ravişda kafolatlaganini", "Narxi uzoq muddatda faqat ösib borişini", "Zarar körilsa, davlat uni qoplab berişini"], "e": "Kafolatlangan daromad vaʼdasi odatda firibgarlik belgisidir."}
],
19: [
  {"q": "CTR nimani körsatadi?", "o": ["Reklamani körganlarning neça foizi bosganini", "Bosganlarning neça foizi sotib olganini", "Reklama narxini", "Sahifalar sonini"], "e": "Bosganlardan sotib olganlar uluşi — konversiya."},
  {"q": "Reklama 20 000 marta körsatildi, 300 kişi bosdi. CTR qança?", "o": ["1,5%", "15%", "0,15%", "3%"], "e": "300 : 20 000 · 100 = 1,5."},
  {"q": "300 kişi saytga kirdi, 12 tasi sotib oldi. Konversiya qança?", "o": ["4%", "12%", "0,4%", "25%"], "e": "12 : 300 · 100 = 4."},
  {"q": "Reklamaga 900 ming söm ketib, 6 xaridor keldi. Bitta xaridor qançaga tuşdi?", "o": ["150 ming söm", "54 ming söm", "90 ming söm", "600 ming söm"], "e": "900 : 6 = 150."},
  {"q": "A/B test qanday ötkaziladi?", "o": ["Ikki variant tasodifiy ikki guruhga bir vaqtda körsatiladi", "Bir oy A variant, keyingi oy B variant körsatiladi", "Rahbar ikki variantdan öziga yoqqanini tanlaydi", "Ikkala variant hammaga birdan, yonma-yon körsatiladi"], "e": "Bir vaqtda va tasodifiy bölmasa, farq mavsum yoki auditoriya tufayli çiqişi mumkin."},
  {"q": "SMM nima?", "o": ["Ijtimoiy media marketingi", "Qisqa xabar yuboriş texnologiyasi", "Qidiruv tizimi", "Elektron poçta turi"], "e": "SMS — qisqa xabar, SMM — ijtimoiy tarmoqdagi marketing."},
  {"q": "Qaysi usul mijoz işonçini yöqotadi?", "o": ["Soxta şarh yozdiriş", "Savolga tez javob beriş", "Haqiqiy narxni körsatiş", "Ruxsat bilan xabar yuboriş"], "e": "Soxta şarh aniqlansa, haqiqiy şarhlarga ham işonç qolmaydi."},
  {"q": "Frilanser kim?", "o": ["Ştatga kirmasdan, buyurtma asosida işlaydigan odam", "Kompaniyada köngilli bölib bepul işlaydigan odam", "Bir vaqtda ikki idorada ştatda turgan odam", "Reklama agentligiga rahbarlik qiladigan odam"], "e": "U işni özi tanlaydi, soliq va muddat uçun ham özi javob beradi."}
],
20: [
  {"q": "Axborot xavfsizligining uçta tayançi qaysi?", "o": ["Maxfiylik, yaxlitlik, mavjudlik", "Tezlik, arzonlik, qulaylik", "Login, parol, tasdiqlaş kodi", "Şifrlaş, siqiş, nusxalaş"], "e": "Faqat ruxsati bor köradi, yaşirinça özgarmaydi, kerak paytda oçiladi."},
  {"q": "Qaysi parol kuçliroq?", "o": ["çoynak-bulut-anor", "123456789012", "Aziz19990512", "P@rol1!"], "e": "Uzun va tasodifiy sözlarni tanlab topiş qiyin. Ketma-ket raqam, ism va sana, P@rol1! kabi almaştirişlar esa birinçi bölib sinab köriladi."},
  {"q": "Bitta parolni hamma saytda işlatiş nega xavfli?", "o": ["Bir sayt buzilsa, hamma hisoblar oçilib qoladi", "Parol tez eskiradi va özi bekor böladi", "Saytlar bir-biriga xalaqit berib, sekin oçiladi", "Brauzer bunday hisoblarni avtomatik öçiradi"], "e": "Har bir muhim hisobga alohida parol kerak."},
  {"q": "Fişing nima?", "o": ["Soxta xat yoki sayt bilan maxfiy maʼlumotni oliş", "Diskni töldirib, kompyuterni sekinlaştiriş", "Tarmoqdagi ulaniş tezligini yaşirin ölçaş", "Faylni siqib, içiga boşqa fayl joylaş"], "e": "Belgilari: şoşiriş, begona havola, kod yoki karta maʼlumotini söraş."},
  {"q": "Bankning haqiqiy sayti mening-bank.uz. Qaysi manzil soxta emas?", "o": ["mening-bank.uz/kirish", "mening-bank.uz.xyz", "rnening-bank.uz", "mening-bank.xyz"], "e": "Qolganlarida boşqa domen yoki «m» örniga «rn» yozilgan."},
  {"q": "3–2–1 qoidasida «1» nimani bildiradi?", "o": ["Bitta nusxa boşqa joyda saqlanadi", "Nusxa haftada bir marta yangilanadi", "Nusxani faqat bitta odam oça oladi", "Hamma nusxaga bitta parol qöyiladi"], "e": "Uçta nusxa, ikki xil joy (qurilma), bittasi boşqa binoda yoki bulutda."},
  {"q": "Steganografiya kriptografiyadan nimasi bilan farq qiladi?", "o": ["Xabarning borligini yaşiradi", "Xabarni tezroq uzatadi", "Faqat raqamlarni şifrlaydi", "Kalitsiz işlaydi, şuning uçun mustahkamroq"], "e": "Masalan, matn rasm içiga yaşiriladi. Kriptografiya esa mazmunni yaşiradi."},
  {"q": "Tarmoqlararo ekran (firewall) nima qiladi?", "o": ["Tarmoq ulanişlarini qoidaga qarab ötkazadi yoki tösadi", "Kompyuter ekranini begona odam kelganda qulflaydi", "Diskdagi fayllarni jadval böyiça zaxiralab boradi", "Kiritilgan parollarni eslab qolib, özi töldiradi"], "e": "U antivirus örnini bosmaydi, ikkalasi birga işlatiladi."}
]
};

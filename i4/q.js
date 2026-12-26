// Mavzu testlari: öz-özini tekşiriş uçun. Birinçi variant — töğri javob, sahifa ularni aralaştirib körsatadi.
export const N = {"1": "Raqamli efir va teleuzatkiç", "2": "Xavfsizlik", "3": "Stoyka va signal yöli", "4": "HP rp5800: kompyuter, tarmoq va monitoring", "5": "RX8305 yöldoş qabul qilgiçi", "6": "EN8030 video kodlovçi", "7": "MX5210 multipleksor va transport oqimi", "8": "TX CONTROL boşqaruv va himoya", "9": "DM-4100 modulyator: bitdan radiotölqingaça", "10": "Adaptiv raqamli korrektor", "11": "DLP30 quvvat kuçaytirgiçi", "12": "Yuklama, filtr va antenna yöli", "13": "Liebert GXT4: uzluksiz quvvat manbai", "14": "Openbox pristavka va signal sifati", "15": "Yoqiş, işlatiş va öçiriş", "16": "Nosozlikni topiş va texnik xizmat"};
export const Q = {
1: [
  {"q": "Raqamli tasvir signal susayganda qanday özgaradi?", "o": ["Çegaragaça toza turadi, keyin birdan yöqoladi", "Sekin-asta «qor» bilan qoplanadi", "Avval ranglari oqaradi, keyin ovozi pasayadi", "Ovozi yöqoladi, tasvir esa saqlanib qoladi"], "e": "Tuzatuvçi kod xatolarni çegaragaça töliq yöqotadi, undan keyin uddalay olmaydi."},
  {"q": "40-kanalning markaziy çastotasi neça MHz?", "o": ["626", "642", "320", "586"], "e": "306 + 8 × 40 = 626 MHz."},
  {"q": "UHF diapazonida bitta televizion kanalning kengligi qança?", "o": ["8 MHz", "1 MHz", "30 MHz", "642 MHz"], "e": "Hamma UHF kanali 8 MHz, bizniki 638 dan 646 MHz gaça."},
  {"q": "«Multipleks» nima?", "o": ["Bitta kanalda birga uzatiladigan dasturlar töplami", "Bir neça antennadan iborat uzatiş tizimi", "Dasturni bir neça tilga tarjima qilgan qurilma", "Kanallarni almaştiradigan masofaviy pult"], "e": "Raqamli efirda bitta kanalga butun dasturlar töplami siğadi."},
  {"q": "DVB-T2 ning DVB-T dan asosiy ustunligi nimada?", "o": ["Öşa kanalga köproq maʼlumot siğadi", "Antenna umuman kerak bölmaydi", "Uzatkiç quvvati ön barobar kamayadi", "Eski analog televizor ham qabul qiladi"], "e": "Kuçliroq kod va kam himoya oraliği tufayli tezlik 24 dan 30 Mbit/s gaça oşadi."},
  {"q": "30 vattli uzatkiç nega butun şaharçaga yetadi?", "o": ["Antenna quvvatni ufqqa yiğadi va baland turadi", "Raqamli signal havoda umuman söndirilmaydi", "Tomoşabin pristavkasi signalni qayta uzatadi", "Yöldoş uning signalini yerga qaytaradi"], "e": "Yönaltirilgan antenna va maçta balandligi quvvatdan köra köproq hal qiladi."},
  {"q": "Operator tasvir toza bölsa ham nega MER ga qaraydi?", "o": ["Tasvir jarlikkaça zaxira qançaligini körsatmaydi", "MER tasvirni yanada tiniqroq qiladi", "Tasvirni köriş uçun alohida ruxsat kerak", "MER ovoz balandligini bildiradi"], "e": "Toza tasvir jarlik labida ham toza körinadi."},
  {"q": "Uzatkiçning beş vazifasiga qaysi biri kirmaydi?", "o": ["Dastur videosini suratga oliş", "Oqimni modulyatsiya qiliş", "Signal quvvatini oşiriş", "Signalni kerakli çastotaga qöyiş"], "e": "Uzatkiç tayyor oqimni oladi, dastur yaratmaydi."}
],
2: [
  {"q": "Tarmoq kabeli suğurildi, UPS yoniq. Stoykada qança kuçlaniş bor?", "o": ["220 V", "0 V", "12 V", "48 V"], "e": "UPS batareyadan işlab, çiqişida töliq kuçlanişni saqlaydi."},
  {"q": "Qopqoqni oçişdan oldin kamida qança kutiladi?", "o": ["5 daqiqa", "5 sekund", "1 soat", "Kutiş şart emas"], "e": "Kondensatorlar zaryadsizlanişi uçun. Keyin kuçlaniş yöqligi asbob bilan tekşiriladi."},
  {"q": "Yonayotgan elektr jihozini nima bilan öçiriladi?", "o": ["CO₂ yoki kukunli öt öçirgiç bilan", "Bir çelak suv bilan", "Köpikli öt öçirgiç bilan", "Nam latta yopib qöyiş bilan"], "e": "Suv va köpik tokni ötkazadi."},
  {"q": "Antennadan 2 barobar uzoqlaşilsa, nurlaniş ziçligi qança özgaradi?", "o": ["4 marta kamayadi", "2 marta kamayadi", "8 marta kamayadi", "Özgarmaydi"], "e": "U masofaning kvadratiga teskari proporsional."},
  {"q": "Hamkasbingizni tok urdi. Birinçi harakat qaysi?", "o": ["Taʼminotni uziş", "Uni qölidan tortib oliş", "Ustidan suv quyiş", "Rahbarga xabar beriş"], "e": "Taʼminot uzilmasdan tegsangiz, tok sizga ham ötadi."},
  {"q": "Nega kondensatorni otvyortka bilan tutaştirib bölmaydi?", "o": ["Kuçli uçqun va kuyiş xavfi bor", "Kondensator zaryadi köpayib ketadi", "Otvyortka magnitlanib qoladi", "Bu usul juda köp vaqt oladi"], "e": "Yiğilgan energiya bir zumda ajraladi, metall sathi eriydi va saçraydi."},
  {"q": "Işlayotgan uzatkiçdan RF kabel uzilsa, nima böladi?", "o": ["Elektr yoyi çiqadi va quvvat orqaga qaytadi", "Uzatkiç tejamli rejimga ötadi", "Signal havo orqali antennaga yetib boradi", "Heç narsa, quvvat atigi 30 vatt"], "e": "Yoy teri va közni şikastlaydi, qaytgan quvvat tranzistorni kuydiradi."},
  {"q": "CO₂ öt öçirgiçdan keyin nega xonadan çiqiladi?", "o": ["Gaz kislorodni siqib çiqaradi", "Gaz terini qizdiradi", "Gaz qaytadan alangalanadi", "Gaz platalarni yemiradi"], "e": "Yopiq xonada nafas oliş xavfli bölib qoladi. Şamollatiş kerak."}
],
3: [
  {"q": "1U balandlik neça millimetr?", "o": ["44,45", "100", "19", "482,6"], "e": "Stoyka balandligi unitlarda ölçanadi, eni esa 19 düym."},
  {"q": "Qaysi qurilmadan keyin signal radiosignalga aylanadi?", "o": ["DM-4100", "MX5210", "RX8305", "EN8030"], "e": "Modulyatorgaça raqamli oqim, undan keyin 642 MHz li radiosignal."},
  {"q": "MX5210 öçib qoldi. Efirda nima böladi?", "o": ["Hamma dastur yöqoladi, quvvat qoladi", "Faqat mahalliy dastur yöqoladi", "Faqat yöldoş dasturlari yöqoladi", "Heç narsa özgarmaydi"], "e": "Modulyator böş oqim bilan signal yasayveradi."},
  {"q": "ASI kabeli qanday qarşilikda böladi?", "o": ["75 Ω", "50 Ω", "300 Ω", "600 Ω"], "e": "Video va oqim yölida 75 om, uzatkiçning radio yölida 50 om."},
  {"q": "Uzatkiç çiqişiga 75 omli kabel ulansa, nima böladi?", "o": ["4 % quvvat qaytadi", "Quvvat ikki barobar oşadi", "Çastota 75 MHz ga siljiydi", "Heç qanday farq bölmaydi"], "e": "(75 − 50) / (75 + 50) = 0,2; kvadrati 0,04."},
  {"q": "Qaysi qurilma signal yölida turmaydi?", "o": ["HP rp5800", "DM-4100", "MX5210", "DLP30"], "e": "Kompyuter faqat kuzatadi va boşqaradi."},
  {"q": "SDI va ASI ning umumiy tomoni nima?", "o": ["Ikkalasi ham BNC ulagiçda", "Ikkalasi ham siqilgan video", "Ikkalasi ham radiosignal", "Ikkalasi ham 50 omli"], "e": "Ulagiç bir xil, içidagi signal boşqa: SDI siqilmagan video, ASI transport oqimi."},
  {"q": "Poçta öxşatmasida dispetçer kim?", "o": ["TX CONTROL", "MX5210", "DLP30", "Antenna"], "e": "U hamma narsani kuzatadi va xavf bölsa, töxtatadi."}
],
4: [
  {"q": "Niqob 255.255.255.0 nimani bildiradi?", "o": ["Birinçi uçta son tarmoqni, oxirgisi qurilmani bildiradi", "Tarmoqda faqat 255 megabit tezlik borligini", "Qurilma internetga çiqişi mumkinligini", "Parol uzunligi 255 belgi ekanini"], "e": "Şuning uçun birinçi uç son bir xil bölişi kerak."},
  {"q": "ping buyruği nima qiladi?", "o": ["Paket yuborib, javobini kutadi", "Qurilmani qayta yuklaydi", "Parolni tekşirib beradi", "Kabel uzunligini ölçaydi"], "e": "Javob kelsa, kabel, kommutator va manzil joyida."},
  {"q": "Kompyuter öçib qoldi. Efirga taʼsiri qanday?", "o": ["Taʼsiri yöq, faqat nazorat yöqoladi", "Efir darhol töxtaydi", "Quvvat yarmiga tuşadi", "Dastur nomlari yöqoladi"], "e": "Signal kompyuterdan ötmaydi."},
  {"q": "SNMP trap nima?", "o": ["Qurilma özi yuboradigan avariya xabari", "Tarmoqdagi virusni uşlovçi dastur", "Kompyuterning zaxira nusxasi", "Kabelni himoya qiladigan qopqoq"], "e": "Dastur söraşini kutmasdan yuboriladi."},
  {"q": "Multikastda EN8030 neçta nusxa yuboradi?", "o": ["1 ta", "Tomoşabinlar soniça", "Kommutator portlari soniça", "254 ta"], "e": "Nusxalarni kommutator yasaydi."},
  {"q": "IGMP snooping öçiq bölsa, nima yuz beradi?", "o": ["Oqim hamma portga tarqaladi", "Oqim butunlay töxtaydi", "Qurilmalar manzilini yöqotadi", "Tasvir oq-qora bölib qoladi"], "e": "Kommutator kim guruhga yozilganini bilmaydi."},
  {"q": "Töğri quvvat normal, qaytgani oşgan. Qayerga qaraymiz?", "o": ["Antenna va kabelga", "Kodlovçiga", "Kommutatorga", "Pristavkaga"], "e": "Qaytgan quvvat antenna-fider yölining holatini bildiradi."},
  {"q": "Tarmoq kontrolleridagi PHY qismi nima qiladi?", "o": ["Kadrni kabeldagi elektr impulslarga aylantiradi", "Paketlarga IP manzil taqsimlaydi", "Fayllarni diskka yozib boradi", "Protsessorni sovitadi"], "e": "MAC kadr yasaydi, PHY uni simga uzatadi."}
],
5: [
  {"q": "LNB nega signal çastotasini tuşiradi?", "o": ["Yuqori çastota kabelda tez sönadi", "Past çastota tiniqroq tasvir beradi", "Yöldoş faqat past çastotada eşitadi", "Qabul qilgiç batareyasini tejaş uçun"], "e": "11 GHz li tölqin koaksial kabelda bir neça metrdayoq sönadi."},
  {"q": "Kanal 11,600 GHz, generator 9,75 GHz. Oraliq çastota qança?", "o": ["1850 MHz", "1160 MHz", "21 350 MHz", "975 MHz"], "e": "11 600 − 9 750 = 1850 MHz."},
  {"q": "18 volt berilganda LNB qaysi qutblanişni qabul qiladi?", "o": ["Gorizontal", "Vertikal", "Aylanma", "Ikkalasini birga"], "e": "13 V vertikal, 18 V gorizontal."},
  {"q": "8PSK da bitta simvol neçta bit taşiydi?", "o": ["3", "8", "2", "6"], "e": "2³ = 8 holat."},
  {"q": "FEC dekoderining vazifasi nima?", "o": ["Buzilgan bitlarni ortiqça bitlar yordamida tuzatiş", "Kanal çastotasini tanlaş", "Videoni televizorga çiqariş", "LNB ga kuçlaniş beriş"], "e": "Ortiqça bitlar uzatişda ataylab qöşiladi."},
  {"q": "Sifat yaxşi, tasvir yöq. Eng ehtimoliy sabab?", "o": ["Şifr oçilmagan yoki litsenziya yöq", "Antenna yöldoşdan burilib ketgan", "LNB ga kuçlaniş bormayapti", "F ulagiç uzilgan"], "e": "Sifat yaxşi bölsa, qabul qismi soz. Muammo keyingi bosqiçda."},
  {"q": "RX8305 dan uzatkiç yöliga qaysi çiqiş ulanadi?", "o": ["ASI", "CVBS", "HDMI", "Ethernet"], "e": "Multipleksorga transport oqimi kerak."},
  {"q": "22 kHz li ton nima uçun?", "o": ["LNB ni yuqori diapazonga ötkaziş uçun", "Ovozni sinaş uçun", "Antennani isitiş uçun", "Kabel uzunligini ölçaş uçun"], "e": "Ton bor bölsa, 10,6 GHz li generator işlaydi."}
],
6: [
  {"q": "Siqilmagan SD video SDI da qança tezlik oladi?", "o": ["270 Mbit/s", "27 Mbit/s", "3 Mbit/s", "1000 Mbit/s"], "e": "27 million namuna × 10 bit."},
  {"q": "Siqişda maʼlumot qaysi bosqiçda yöqoladi?", "o": ["Kvantlaşda", "DCT da", "Paketlarga bölişda", "SDI ni öqişda"], "e": "DCT qaytariladi, yaxlitlangan sonni esa aniq tiklab bölmaydi."},
  {"q": "P-kadr nimani saqlaydi?", "o": ["Oldingi kadrdan siljiş va farqni", "Kadrning hamma pikselini", "Faqat ovoz yölakçasini", "Dasturlar jadvalini"], "e": "Töliq tasvir I-kadrda."},
  {"q": "GOP juda uzun qilinsa, tomoşabin nimani sezadi?", "o": ["Kanal sekin oçiladi", "Ovoz balandlaşadi", "Tasvir kattalaşadi", "Ranglar almaşadi"], "e": "Pristavka keyingi I-kadrni kutadi."},
  {"q": "Qaysi sahnaga eng köp bitreyt kerak?", "o": ["Futbol öyini", "Diktorning suhbati", "Qotib turgan jadval", "Qora ekran"], "e": "Hamma qismi harakatda, oldingi kadrdan taxmin qiliş qiyin."},
  {"q": "ALARM yondi, displeyda NO VIDEO INPUT. Nima tekşiriladi?", "o": ["Manba, kabel va tanlangan kiriş", "Antenna va fider", "Kuçaytirgiç ventilyatori", "UPS batareyalari"], "e": "Kodlovçiga video yetib kelmayapti."},
  {"q": "Şovqin filtri nega siqişdan oldin turadi?", "o": ["Şovqin siqilmaydi va bitlarni behuda sarflaydi", "Filtr ovozni kuçaytirib beradi", "Filtr kadr ölçamini kattalaştiradi", "Şovqin kabelni qizdiradi"], "e": "Tasodifiy nuqtalarni taxmin qilib bölmaydi."},
  {"q": "Statistik taqsimlaş nima?", "o": ["Dasturlar umumiy bitreytni ehtiyojga qarab bölişadi", "Tomoşabinlar sonini hisoblaydigan usul", "Dasturlarni navbat bilan öçirib-yoqiş", "Xatolar jurnalini yuritiş"], "e": "Qaysi dasturda harakat köp bölsa, öşanga köproq beriladi."}
],
7: [
  {"q": "Transport oqimi paketi neça bayt?", "o": ["188", "1316", "4", "270"], "e": "4 bayt sarlavha va 184 bayt maʼlumot."},
  {"q": "Paketning qaysi dasturga tegişli ekani qayerda yozilgan?", "o": ["PID da", "Sinxrobaytda", "Sanoq maydonida", "PCR da"], "e": "PID 13 bitlik paket raqami."},
  {"q": "Televizor dastur nomini qaysi jadvaldan oladi?", "o": ["SDT", "PAT", "TDT", "PCR"], "e": "SDT 17-raqamli paketlarda keladi."},
  {"q": "Kanal 24 Mbit/s, dasturlar yiğindisi 25 Mbit/s. Natija?", "o": ["Hamma dastur uziladi", "Faqat oxirgi dastur uziladi", "Ovozlar uziladi, tasvir qoladi", "Kanal avtomatik kengayadi"], "e": "Ortiqça paketlar tasodifiy yöqoladi."},
  {"q": "Ikki dasturda video raqami bir xil. MX5210 nima qiladi?", "o": ["Bittasining raqamini almaştiradi", "Ikkalasini ham öçiradi", "Ikkalasini bitta tasvirga yiğadi", "Sekinroq uzatadi"], "e": "Aks holda televizor paketlarni aralaştiradi."},
  {"q": "Nol paketlar nima uçun kerak?", "o": ["Çiqiş tezligini doimiy uşlaş uçun", "Şifr kalitini uzatiş uçun", "Ovozni tekislaş uçun", "Xatolarni tuzatiş uçun"], "e": "Foydali paket yetmagan joyni töldiradi."},
  {"q": "PCR notöğri bölsa, qanday belgi çiqadi?", "o": ["Ovoz tasvirdan siljiydi yoki tasvir qotadi", "Dastur nomi boşqaça yoziladi", "Quvvat nolga tuşadi", "Antenna qiziydi"], "e": "PCR televizor soatini moslaydigan vaqt belgisi."},
  {"q": "«Hamma dastur yöq, quvvat bor». Birinçi navbatda nima tekşiriladi?", "o": ["MX5210 çiqişi va ASI kabeli", "Antenna va ulagiçlar", "DLP30 ventilyatori", "LNB taʼminoti"], "e": "Radio qism işlayapti, oqim uzilgan."}
],
8: [
  {"q": "Interlock zanjirida kontaktlar qanday ulangan?", "o": ["Ketma-ket", "Parallel", "Simsiz", "Navbatma-navbat"], "e": "Şuning uçun bittasi oçilsa ham, ruxsat yöqoladi."},
  {"q": "Taʼmirga kelganda birinçi qaysi rejim tanlanadi?", "o": ["LOCAL", "REMOTE", "CONTROL", "OPTION"], "e": "Boşqa odam masofadan yoqib yubora olmaydi."},
  {"q": "RESET tugmasi nima qiladi?", "o": ["Sababi tuzatilgan xabarni tozalaydi", "Nosoz qismni özi taʼmirlaydi", "Quvvatni oşiradi", "Zavod sozlamasini qaytaradi"], "e": "Sabab qolsa, himoya yana işlaydi."},
  {"q": "TX OFF bosildi. Bloklar tokdami?", "o": ["Ha, faqat RF çiqişi töxtaydi", "Yöq, hammasi toksizlanadi", "Faqat displey tokda qoladi", "Faqat ventilyator öçadi"], "e": "Töliq toksizlantiriş alohida bajariladi."},
  {"q": "TX CONTROL orqali efir signali ötadimi?", "o": ["Yöq, faqat buyruq va maʼlumot ötadi", "Ha, hamma dastur ötadi", "Faqat ovoz qismi ötadi", "Faqat kiçik quvvatda ötadi"], "e": "U boşqaradi va himoya qiladi."},
  {"q": "Nega rele tok yöqolganda oçiladigan qilingan?", "o": ["Blok işdan çiqsa ham, uzatiş özi töxtaydi", "Rele arzonroq tuşadi", "Şunda elektr tejaladi", "Tugma ovozi baland çiqadi"], "e": "Himoya nosozlikda xavfsiz tomonga ötişi kerak."},
  {"q": "Retranslyator nega boşqa çastotada uzatadi?", "o": ["Öz signalini özi qabul qilib qolmasligi uçun", "Ikkinçi çastota tekin bölgani uçun", "Tomoşabin kanalni tez topişi uçun", "Quvvatni ikki barobar oşiriş uçun"], "e": "Kuçli çiqiş signali qabul antennasiga tuşadi."},
  {"q": "Interlock zanjirini sim bilan ulab qöyiş mumkinmi?", "o": ["Yöq, u odam hayotini himoya qiladi", "Ha, sinov vaqtida mumkin", "Ha, agar eşik yopiq bölsa", "Ha, REMOTE rejimida"], "e": "Bu qatʼiy taqiqlangan."}
],
9: [
  {"q": "64-QAM da bitta nuqta neçta bit?", "o": ["6", "64", "8", "4"], "e": "2⁶ = 64."},
  {"q": "OFDM da maʼlumot qanday uzatiladi?", "o": ["Minglab sekin eltuvçiga bölinadi", "Bitta juda tez tölqinda", "Har dastur alohida kanalda", "Navbat bilan ikki çastotada"], "e": "Şuning uçun qaytgan signal kam zarar qiladi."},
  {"q": "Eltuvçilarning ortogonalligi nimani beradi?", "o": ["Ular bir-biriga xalaqit bermaydi", "Ular bir xil quvvat sarflamaydi", "Ular antennasiz tarqaladi", "Ular faqat ovoz taşiydi"], "e": "Birining çöqqisi qolganlarining noliga tuşadi."},
  {"q": "Himoya oraliği nima uçun kerak?", "o": ["Keçikib kelgan nusxa simvolni buzmasligi uçun", "Uzatkiç dam olişi uçun", "Reklama qöyiş uçun", "Televizorni yoqiş uçun"], "e": "Priyomnik bu bölakni taşlab yuboradi."},
  {"q": "Himoya oraliği uzaytirilsa, nima yöqotiladi?", "o": ["Tezlikning bir qismi", "Antenna kuçaytirişi", "Ovoz sifati", "Kanal raqami"], "e": "Vaqtning köproq qismi foydasiz sarflanadi."},
  {"q": "Sintezator nima yasaydi?", "o": ["Aniq 642 MHz li tölqin", "Transport oqimi", "50 V kuçlaniş", "Dasturlar jadvali"], "e": "Taşqi 10 MHz etaloniga moslaşa oladi."},
  {"q": "SFN tarmoğida nega GPS etaloni kerak?", "o": ["Hamma uzatkiç bir vaqtda va bir çastotada uzatişi uçun", "Tomoşabin manzilini aniqlaş uçun", "Antennani yöldoşga buriş uçun", "Uzatkiç örnini xaritada körsatiş uçun"], "e": "Ikkinçi uzatkiç signali oddiy qaytgan nusxadek qabul qilinadi."},
  {"q": "Kiriş oqimi uzilsa, DM-4100 çiqişida nima böladi?", "o": ["Signal bor, dasturlar yöq", "Signal ham, quvvat ham yöq", "Eski dastur qayta körsatiladi", "Çastota özgaradi"], "e": "Modulyator nol paketlar bilan işlayveradi."}
],
10: [
  {"q": "Korrektor qayerda joylaşgan?", "o": ["DM-4100 modulyatori içida", "Alohida stoyka blokida", "DLP30 radiatorida", "Antenna maçtasida"], "e": "4-blok egadi, 7-blok ölçaydi."},
  {"q": "OFDM signalining çöqqisi örtaça quvvatdan taxminan qança baland?", "o": ["8 dB, yaʼni 6 marta", "3 dB, yaʼni 2 marta", "30 dB, yaʼni 1000 marta", "Çöqqisi bölmaydi"], "e": "Şuning uçun 30 W uzatkiç 190 W li çöqqini ham ötkazişi kerak."},
  {"q": "Yelka (IM) kimga xalaqit beradi?", "o": ["Qöşni kanallarga", "Faqat ovozga", "Boşqaruv tarmoğiga", "UPS ga"], "e": "Buziliş kerak bölmagan çastotalarni yasaydi."},
  {"q": "MER 40 dB degani nima?", "o": ["Xato quvvati signaldan 10 000 marta kiçik", "Quvvat 40 vatt", "Kanal raqami 40", "40 ta bit xato"], "e": "10⁴ = 10 000."},
  {"q": "Korrektor işlaydi, quvvat 64 W, MER past. Nega?", "o": ["Çöqqi töyiniş çegarasiga urilgan", "Korrektor öçirib qöyilgan", "Kanal raqami notöğri", "Kompyuter sekin işlayapti"], "e": "Korrektor kuçaytirgiçning çegarasini oşira olmaydi."},
  {"q": "Nega korrektor «adaptiv»?", "o": ["Jadvalini özi uzluksiz yangilab turadi", "Har qanday kabelga moslaşadi", "Uni qölda sozlaş kerak", "Faqat qişda işlaydi"], "e": "Harorat va eskiriş egri çiziqni siljitadi."},
  {"q": "Namuna qayerdan olinadi?", "o": ["Kuçaytirgiç çiqişidan", "Kodlovçi kirişidan", "Pristavkadan", "UPS çiqişidan"], "e": "Buziliş aynan kuçaytirgiçda paydo böladi."},
  {"q": "MER birdan tuşdi, quvvat normal. Ehtimoliy sabab?", "o": ["Teskari aloqa kabeli uzilgan", "Kamera öçib qolgan", "IP manzil özgargan", "Dastur nomi özgargan"], "e": "Korrektor namunasiz töğri jadval tuza olmaydi."}
],
11: [
  {"q": "DLP30 signalni taxminan neça marta kuçaytiradi?", "o": ["3000 marta", "30 marta", "100 marta", "1 million marta"], "e": "10 mW dan 30 W gaça."},
  {"q": "30 W neça dBm?", "o": ["44,8", "30,0", "14,8", "64,0"], "e": "10 lg 30 000 ≈ 44,8."},
  {"q": "Moslaş zanjiri nima qiladi?", "o": ["Bir neça omli qarşilikni 50 omga keltiradi", "Kuçlanişni 230 dan 50 voltga tuşiradi", "Raqamli oqimni tölqinga aylantiradi", "Ventilyator tezligini boşqaradi"], "e": "Mos bölmasa, quvvat kabelga ötmaydi."},
  {"q": "AB sinfida tranzistorlar qanday işlaydi?", "o": ["Navbat bilan, ikkalasi ham biroz oçiq turadi", "Ikkalasi doim töliq oçiq turadi", "Faqat bittasi işlaydi", "Ikkalasi bir vaqtda öçib-yonadi"], "e": "Tejamlilik va tozalik orasidagi murosa."},
  {"q": "FIK 28 %. 30 W efirga ketsa, qançasi issiqlik?", "o": ["77 W", "28 W", "3 W", "300 W"], "e": "107 W olinadi, 30 W efirga ketadi."},
  {"q": "MONITOR çiqişida qança quvvat bor?", "o": ["≈ 18 mW", "30 W", "0", "100 W"], "e": "44,8 − 32,3 = 12,5 dBm."},
  {"q": "FAN FAULT yondi. Nima qilinadi?", "o": ["Darhol TX OFF", "Smena oxirigaça kutiladi", "Quvvat oşiriladi", "RESET bosib davom etiladi"], "e": "Ventilyatorsiz harorat bir neça daqiqada xavfli çegaraga yetadi."},
  {"q": "Uzatkiç yuklamasiz yoqilsa, nima kuyadi?", "o": ["Çiqiş tranzistorlari", "Kompyuter diski", "UPS batareyalari", "RX8305 tyuneri"], "e": "Quvvat orqaga qaytib, issiqlikka aylanadi."}
],
12: [
  {"q": "Ekvivalent yuklama quvvatni nimaga aylantiradi?", "o": ["Issiqlikka", "Yoruğlikka", "Raqamli oqimga", "Kuçliroq signalga"], "e": "Efirga heç narsa çiqmaydi."},
  {"q": "KSV 1,5 da qança quvvat qaytadi?", "o": ["4 %", "50 %", "15 %", "1,5 %"], "e": "(0,5 / 2,5)² = 0,04."},
  {"q": "KSV ideal holatda neçaga teng?", "o": ["1,0", "0", "10", "50"], "e": "Tölqin qaytmaydi, kuçlaniş hamma joyda bir xil."},
  {"q": "Yönaltirilgan tarmoqlagiç nima beradi?", "o": ["Töğri va qaytgan tölqinning alohida nusxasini", "Signalni ikkita antennaga teng bölib", "Kuçaytirgiçga qöşimça quvvat", "Kabelning aniq uzunligini"], "e": "TX CONTROL himoyasi şu ikki songa tayanadi."},
  {"q": "Kanal filtri nimani uşlab qoladi?", "o": ["Yelka va garmonikalarni", "Hamma dastur ovozini", "Çangni va namlikni", "Begona IP paketlarni"], "e": "Faqat 42-kanal ötadi."},
  {"q": "642 MHz ning ikkinçi garmonikasi qaysi?", "o": ["1284 MHz", "321 MHz", "644 MHz", "6420 MHz"], "e": "2 × 642."},
  {"q": "Yuklama bilan qaytgan quvvat normal, antenna bilan katta. Ayb qayerda?", "o": ["Antenna yölida", "Uzatkiç içida", "Multipleksorda", "Kodlovçida"], "e": "Uzatkiç yuklamada sozligini isbotladi."},
  {"q": "Yuklama va antennani qaçon almaştirsa böladi?", "o": ["TX OFF va kuçaytirgiç avtomati öçiq bölganda", "Istalgan vaqtda, quvvat kam", "REMOTE rejimida işlab turganda", "Faqat tunda, efir payti"], "e": "Işlab turganda uzilsa, yoy va qaytgan quvvat xavfli."}
],
13: [
  {"q": "Online UPS da ötiş vaqti qança?", "o": ["0", "10 ms", "1 sekund", "5 daqiqa"], "e": "Stoyka doim invertordan oziqlanadi."},
  {"q": "Töğrilagiç nima qiladi?", "o": ["Özgaruvçan tokni özgarmasga aylantiradi", "Özgarmas tokni özgaruvçanga aylantiradi", "Batareyani sovitadi", "Çastotani oşiradi"], "e": "Teskari işni invertor bajaradi."},
  {"q": "50 % yuklamada yangi batareya qança yetadi?", "o": ["12 daqiqa", "3 daqiqa", "83 daqiqa", "5 soat"], "e": "Zavod jadvali böyiça."},
  {"q": "Bypass çiroği yonsa, nima yöq?", "o": ["Batareya himoyasi", "Çiqiş kuçlanişi", "Displey", "Yerga ulaş"], "e": "Stoyka töğridan-töğri tarmoqda."},
  {"q": "UPS vaqti nima uçun beriladi?", "o": ["Tizimni tartib bilan öçiriş uçun", "Kun böyi işlaş uçun", "Batareyani zaryadlaş uçun", "Filtrni almaştiriş uçun"], "e": "Vaqt çeklangan, tarmoq tiklanmasa, öçiriş boşlanadi."},
  {"q": "GXT4 içida neçta 12 voltli batareya bor?", "o": ["6", "1", "2", "20"], "e": "Ketma-ket 72 V."},
  {"q": "Batareya umrini eng köp nima qisqartiradi?", "o": ["Yuqori harorat", "Past yuklama", "Yaşil çiroq", "Tarmoq kabeli uzunligi"], "e": "25 °C dan har 10 daraja yuqorisi umrni ikki barobar qisqartiradi."},
  {"q": "UPS ni nega kamida ikki kişi kötaradi?", "o": ["Oğirligi 32 kg dan ortiq", "U juda uzun", "U magnitlangan", "Uning tutqiçi yöq"], "e": "Yolğiz kötariş şikastga olib keladi."}
],
14: [
  {"q": "Pristavkadagi SoC nima?", "o": ["Hamma asosiy bloklar yiğilgan bitta kristall", "Antenna kuçaytirgiçining nomi", "Televizor bilan boğlaydigan kabel", "Masofaviy pult batareyasi"], "e": "Demodulyator, dekoder va protsessor bir joyda."},
  {"q": "Kuç 80 %, sifat 0 %. Köpinça nega?", "o": ["Standart xato tanlangan", "Televizor öçiq", "Pult batareyasi tugagan", "HDMI kabeli uzun"], "e": "DVB-T2 örniga DVB-T tanlangan bölişi mumkin."},
  {"q": "MER nimani ölçaydi?", "o": ["Nuqtalarning ideal joydan oğişini", "Tomoşabinlar sonini", "Antenna balandligini", "Kabel uzunligini"], "e": "Qança katta bölsa, şunça yaxşi."},
  {"q": "BER qaçon sezilarli oşadi?", "o": ["Çegaraga yaqinlaşganda", "Darhol, birinçi buzilişda", "Faqat ovoz öçganda", "Uzatkiç öçirilganda"], "e": "Şuning uçun MER oldinroq ogohlantiradi."},
  {"q": "Uzatkiç çiqişida MER qança bölişi kerak?", "o": ["32 dB dan yuqori", "10 dB dan past", "Aniq 20 dB", "Ahamiyati yöq"], "e": "Yölda şovqin qöşilişi uçun zaxira kerak."},
  {"q": "Pristavka MONITOR ga kabel bilan ulansa?", "o": ["Kirişi kuyadi", "Tasvir tiniqlaşadi", "Kanal tez topiladi", "Heç narsa bölmaydi"], "e": "U kutgan darajadan kamida ön ming marta kuçli."},
  {"q": "Foizdagi «sifat» körsatkiçini nega ikki pristavkada soliştirib bölmaydi?", "o": ["Har işlab çiqaruvçi uni öziça hisoblaydi", "Foiz har daqiqada özgaradi", "Pristavkalar bir-biriga xalaqit beradi", "Ekran ölçamiga boğliq"], "e": "Aniq ölçov uçun analizator kerak."},
  {"q": "Tasvir bor, ovoz yöq, boşqa dasturda ovoz bor. Ayb qayerda?", "o": ["Şu dasturning manbasida", "Uzatkiç antennasida", "Kuçaytirgiçda", "Korrektorda"], "e": "Uzatkiç hamma dasturga birdek taʼsir qiladi."}
],
15: [
  {"q": "Yoqişda birinçi nima yoqiladi?", "o": ["UPS", "DLP30", "DM-4100", "TX ON tugmasi"], "e": "Hamma narsa undan oziqlanadi."},
  {"q": "TX ON dan keyin birinçi nimaga qaraladi?", "o": ["Töğri va qaytgan quvvatga", "Dastur nomiga", "Xona haroratiga", "Jurnalga"], "e": "Qaytgan quvvat 1,2 W dan oşsa, darhol TX OFF."},
  {"q": "Öçirişda avtomatdan oldin qança kutiladi?", "o": ["5 daqiqa", "5 sekund", "1 soat", "Kutilmaydi"], "e": "Ventilyatorlar kuçaytirgiçni sovitadi."},
  {"q": "DLP30 avtomati yoqilganda uzatiş holati qanday bölişi kerak?", "o": ["TX OFF", "TX ON", "REMOTE", "ALARM"], "e": "Quvvat faqat hamma tekşiruvdan keyin beriladi."},
  {"q": "Işlaşdagi töğri quvvat meʼyori?", "o": ["28–30 W", "1–2 W", "100 W", "45–50 W"], "e": "Oşsa, kuçaytirgiç qiziydi va signal buziladi."},
  {"q": "Qaysi holat darhol TX OFF ni talab qiladi?", "o": ["Qaytgan quvvat oşdi", "Kiriş oqimi yöqoldi", "Bitta dastur yöqoldi", "Kompyuter öçib qoldi"], "e": "Tranzistorlar xavf ostida."},
  {"q": "Yoqişda LOCAL nega bosiladi?", "o": ["Boşqaruv faqat sizning qölingizda bölişi uçun", "Quvvat ikki barobar oşişi uçun", "Tasvir ranglari tiklanişi uçun", "Jurnal avtomatik tölişi uçun"], "e": "Masofadan tasodifiy buyruq kelmaydi."},
  {"q": "Tutun çiqdi. Tartib qanday?", "o": ["TX OFF, DLP30 avtomati, UPS, stoyka avtomati", "Avval jurnalga yozib, keyin öçiriş", "5 daqiqa kutib, keyin öçiriş", "Qopqoqni oçib, içini köriş"], "e": "UPS öçirilmasa, stoykada kuçlaniş qoladi."}
],
16: [
  {"q": "Nosozlikni qidirişdagi asosiy savol qaysi?", "o": ["Signal kiryaptimi va çiqyaptimi?", "Qurilma qaysi yilda çiqqan?", "Kim oxirgi bölib işlagan?", "Kafolat muddati tugaganmi?"], "e": "Kirib, çiqmayotgan qurilma aybdor."},
  {"q": "32 ta nuqtadan aybdorni örtadan böliş bilan neça ölçovda topamiz?", "o": ["5", "16", "32", "8"], "e": "2⁵ = 32."},
  {"q": "Stoykada örtadan bölişni qayerdan boşlagan qulay?", "o": ["MX5210 çiqişidan", "Kameradan", "Antennadan", "UPS dan"], "e": "U dastur qismi bilan radio qism çegarasida."},
  {"q": "Faqat yöldoş dasturlari yöq. Qayer tekşiriladi?", "o": ["Antenna, LNB va RX8305", "EN8030 va kamera", "DLP30 va filtr", "TX CONTROL"], "e": "Qolgan zanjir soz, aks holda hamma dastur yöqolardi."},
  {"q": "Harorat har hafta sekin oşyapti. Eng ehtimoliy sabab?", "o": ["Havo filtri tölgan", "Kanal özgargan", "Oqim tezligi past", "IP manzil takrorlangan"], "e": "Havo oqimi kamayadi, issiqlik çiqmaydi."},
  {"q": "Havo filtri qança vaqtda tozalanadi?", "o": ["Har oy", "Har 5 yilda", "Har soatda", "Heç qaçon"], "e": "Zavodda boşqa muddat körsatilgan bölsa, öşanga amal qilinadi."},
  {"q": "Yaxşi jurnal yozuvida nima bölişi kerak?", "o": ["Vaqt, raqamlar, sabab va natija", "Faqat «tuzatildi» sözi", "Faqat navbatçining imzosi", "Ob-havo maʼlumoti"], "e": "Keyingi navbatçi tayyor yöldan boradi."},
  {"q": "Hamma dastur kvadratlaşadi, MER 35 dB. Sabab?", "o": ["Multipleksorda tezlik oşgan", "Antenna yiqilgan", "LNB kuygan", "Ventilyator töxtagan"], "e": "Radio qism soz, muammo oqimda."}
]
};

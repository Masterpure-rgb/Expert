// Boşqaruv paneli: statistika, kitoblar va mavzular, videolar, foydalanuvçilar, tölovlar, promokodlar.
import { fpDecode } from './protect.js';
import { state, t, L, LANGS, esc, icon, fmtNum, fmtPrice, cur, fmtDate, fmtDT, fmtAgo, fmtDur, $, $$, toast, modal, confirmBox, go, emit } from './core.js';

const AD = {
  uz: { course: 'Kurs va sertifikat', card: 'Kartaga ötkazma', payer: 'Tölovçi kartasi', noCard: 'Karta raqami yozilmagan', account: 'Akkaunt', tPay: 'Pul ötkazilgan', tReq: 'Sörov kelgan', tOk: 'Tasdiqlangan', tNo: 'Rad etilgan', twin: 'Şu karta va summa bilan yana bir sörov bor: {id}, {t}. Bankda ikkita alohida ötkazma tuşganini tekşiring.', confirm: 'Tasdiqlaş', reject: 'Rad etiş', waiting: 'Tasdiq kutmoqda', confirmQ: 'Pul kartangizga tuşganini bank ilovasida tekşirdingizmi? Tasdiqlasangiz, kitob foydalanuvçiga oçiladi.', rejectQ: 'Sörov rad etilsinmi? Kitob oçilmaydi.', findU: 'Ism, Gmail, telefon yoki kitob', findO: 'Ism, Gmail yoki karta 4 raqami', noHit: 'Heç kim topilmadi', noHitO: 'Bunday tölov topilmadi', ordDel: 'Röyxatdan öçiriş', ordDelQ: '{d}. Rad etilgan bu sörov butunlay öçirilsinmi? Keyin qaytarib bölmaydi.', ordDelOk: 'Sörov öçirildi', confirmed: 'Tasdiqlandi, kitob oçildi', sec: 'Xavfsizlik', secS: 'Nusxalaş, çop etiş, ekran surati va boşqa urinişlar jurnali. Har bir foydalanuvçi uçun daqiqasiga bitta yozuv saqlanadi.', secType: 'Voqea', secWhere: 'Sahifa', secNone: 'Urinişlar qayd etilmagan', traceT: 'Sizgan matn kimniki?', traceS: 'Internetda tarqalgan matn parçasini şu yerga qöying. Matn içidagi körinmas iz foydalanuvçini körsatadi. Surat yoki skrinşot tarqalgan bölsa, undagi ID raqamini yozing (masalan, 2E51-E061).', traceBtn: 'Tekşiriş', traceNo: 'Bu matnda iz topilmadi. Matn qayta terilgan yoki bepul mavzudan olingan böliși mumkin.', traceCode: 'Topilgan iz', traceWho: 'Foydalanuvçi', traceUnknown: 'bu iz egasi topilmadi', ev_copy: 'Nusxalaş', ev_menu: 'Kontekst menyu', ev_print: 'Çop etiş', ev_save: 'Sahifani saqlaş', ev_devtools: 'Işlab çiquvçi asboblari', ev_screenshot: 'Ekran surati', ev_pip: 'Rasm içida rasm', ev_ext: 'Kengaytma (nusxa yoki javob topuvçi)', ev_ratelimit: 'Ommaviy yuklab oliş', name: 'Nomi', title: 'Boşqaruv paneli', dash: 'Statistika', books: 'Kitoblar', videos: 'Videolar', users: 'Foydalanuvçilar', orders: 'Tölovlar', promos: 'Promokodlar', settings: 'Sozlamalar',
    users_: 'foydalanuvçi', views: 'köriş', likes: 'yoqtiriş', shares: 'ulaşiş', revenue: 'tuşum', orders_: 'buyurtma', daily: 'Kunlik körişlar, oxirgi 30 kun', top: 'Eng köp körilgan materiallar',
    demoStats: 'Sinov rejimida statistika faqat şu brauzerdagi faollikdan hisoblanadi. Server ulangaç barça foydalanuvçilar böyiça yiğiladi.',
    quizT: 'Mavzu testlari', quizNo: 'Savollar yuklanmagan. Usiz «Test» bölimi körinmaydi.', quizN: '{m} ta mavzu, {q} ta savol yuklangan', quizUp: 'Savollar faylini yuklaş (.json)', quizOk: 'Testlar yangilandi', quizBad: 'Bu savollar fayli emas yoki unda xato bor', quizBook: 'Bu fayl boşqa kitobniki: {b}', quizTopic: '{n}-mavzu savollarida xato bor', quizDelQ: 'Bu kitobning hamma test savollari öçirilsinmi?', auPhoto: 'Muallif surati', auS: 'Kitob sahifasida muallif ismi yonida turadi. Surat egasining roziligi bilan qöying.', auName: 'Muallifning töliq ismi', auPick: 'Surat tanlaş', auDel: 'Olib taşlaş', auDelQ: 'Muallif surati olib taşlansinmi?', onSite: 'Saytda', vidS: 'Har bir kitobning videolari alohida turadi. Kitob yonidagi surgiç uning hamma videosini birdan yopadi yoki oçadi. Içida har bir videoning öz surgiçi bor: «Saytda» uni körsatadi yoki yaşiradi, «Bepul» esa hammaga oçadi. Yopilgan video faqat sizga va töliq paketni sotib olganlarga körinadi.', vbN: '{n} ta video', vbFree: '{n} tasi bepul', vbAll: 'hammasi serverda', vbSome: 'serverda {k} / {n}', vbUp: 'Fayl yuklaş', vbShut: 'Kitob yopiq', vbOn: '«{b}» videolari oçildi', vbOff: '«{b}» videolari yopildi', opened: 'Oçiq', shut: 'Yopiq', openedT: '«{b}» oçildi', shutT: '«{b}» yopildi', shutS: 'Surgiç yopiq bölsa, kitob saytda heç kimga körinmaydi va sotilmaydi. Uni avval sotib olgan öquvçida esa oçiq qoladi. Siz uni şu yerdan istalgan payt qayta oçasiz.', edit: 'Tahrirlaş', hT: 'Tizim holati', h_google: 'Google orqali kiriş', h_phone: 'Telefon kodi', h_tg: 'Tölov sörovi haqida Telegram xabari', h_free: 'Serverda böş joy', h_db: 'Maʼlumotlar bazasi', h_backup: 'Oxirgi zaxira nusxa', h_vid: 'Pullik videolar', h_up: 'Server işlayapti', h_on: 'yoqilgan', h_off: 'yoqilmagan', h_none: 'hali yöq', h_vidS: '{a} / {b} yuklangan', h_test: 'Sinab köriş', h_sent: 'Xabar yuborildi', h_fail: 'Xabar ketmadi: {w}', h_tgS: 'Yoqiş uçun: Telegramda BotFather orqali bot oçing, unga bitta xabar yozing, söng serverdagi /opt/expert/.env fayliga TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID qatorlarini qöşib, restart.sh ni işga tuşiring.', upT: 'Video yuklaş', upS: 'Fayllarni şu yerga taşlang yoki tanlang. Fayl nomi böyiça öz kitobi va joyini topadi (masalan, 6-dars_1-qism_….mp4 yoki 07-mavzu_….mp4). Aloqa uzilsa, yuklaş qolgan joyidan davom etadi.', upPick: 'Fayllarni tanlaş', upFree: 'Serverda böş joy: {n}', upFile: 'Serverdagi fayl', upNone: 'yuklanmagan', upSub: 'subtitr', upNoSub: 'subtitrsiz', upWait: 'navbatda', upDone: 'yuklandi', upStop: 'Töxtatiş', upRetry: 'Qayta uriniş', upTo: 'Qaysi qism uçun?', upLeave: 'Video hali yuklanmoqda.', upPub: 'oçiq papkada', upReplace: 'Bu qismda video bor. Yangi fayl eskisining örnini egallaydi. Davom etilsinmi?', upReplaceOk: 'Almaştiriş', upPart: '{p}% yuklangan',
    upE_type: 'Bu fayl mp4 yoki vtt emas', upE_disk: 'Serverda joy yetarli emas', upE_readonly: 'Server papkasiga yozib bölmadi: serverda «chown -R 1000:1000 /opt/expert/data/video» buyruğini bajaring', upE_net: 'Aloqa uzildi', upE_admin: 'Qaytadan kiring', upE_file: 'Bu qism katalogda yöq', upE_abort: 'töxtatildi', addBook: 'Yangi kitob', addUnit: 'Yangi mavzu', addVideo: 'Yangi video', units: 'Mavzular', free: 'Bepul', price: 'Narx', kind: 'Turi', authors: 'Mualliflar (vergul bilan)', about: 'Qisqa tavsif', cover: 'Muqova rasmi (URL)', accent: 'Rang',
    content: 'Matn (HTML yoki Markdown)', upload: 'Fayldan yuklaş (.html, .md)', lab: 'Laboratoriya havolasi', labT: 'Laboratoriya nomi', idea: 'Asosiy ğoya', minutes: 'Öqiş vaqti, daq', saved: 'Saqlandi', grant: 'Kiriş beriş', revoke: 'Kirişni olib taşlaş',
    code: 'Kod', pct: 'Çegirma, %', limit: 'Limit (0 — çeksiz)', until: 'Amal qiliş muddati', anyBook: 'Hamma kitoblar', used: 'işlatilgan', none: 'Hozirça böş', src: 'Video fayl (URL)', poster: 'Muqova kadri (URL)', lesson: 'Dars', part: 'Qism', unit: 'Mavzu', duration: 'Davomiyligi, s', durT: 'Davomiyligi',
    mode: 'Işlaş rejimi', modeDemo: 'Sinov rejimi (localStorage)', modeFb: 'Server', reset: 'Sinov maʼlumotlarini tozalaş', resetQ: 'Şu brauzerdagi barça sinov maʼlumotlari öçiriladi. Davom etasizmi?', setupT: 'Serverni ulaş', setupS: 'Haqiqiy hisoblar, Payme/Click tölovlari, himoyalangan videolar va umumiy statistika uçun Firebase loyihasini ulang. Qadamlar ombordagi platforma/server/README.md faylida.',
    contentNote: 'Pullik mavzular matni serverda (Firestore) saqlanadi va faqat kirişi bor foydalanuvçiga beriladi. Sinov rejimida bu yerga kiritilgan matn faqat şu brauzerda saqlanadi.', deleteQ: 'Öçirilsinmi?', newId: 'Identifikator (lotin harflari, masalan: vr-asoslari)' },
  ru: { course: 'Курс и сертификаты', card: 'Перевод на карту', payer: 'Карта плательщика', noCard: 'Номер карты не указан', account: 'Аккаунт', tPay: 'Деньги переведены', tReq: 'Заявка получена', tOk: 'Подтверждено', tNo: 'Отклонено', twin: 'Есть ещё одна заявка с этой картой и суммой: {id}, {t}. Проверьте, что в банке два отдельных перевода.', confirm: 'Подтвердить', reject: 'Отклонить', waiting: 'Ждут подтверждения', confirmQ: 'Вы проверили в банковском приложении, что деньги поступили на карту? После подтверждения книга откроется пользователю.', rejectQ: 'Отклонить заявку? Книга не откроется.', findU: 'Имя, Gmail, телефон или книга', findO: 'Имя, Gmail или 4 цифры карты', noHit: 'Никого не найдено', noHitO: 'Такой платёж не найден', ordDel: 'Удалить из списка', ordDelQ: '{d}. Удалить эту отклонённую заявку насовсем? Вернуть её будет нельзя.', ordDelOk: 'Заявка удалена', confirmed: 'Подтверждено, книга открыта', sec: 'Безопасность', secS: 'Журнал попыток копирования, печати, снимков экрана и других действий. По каждому пользователю сохраняется одна запись в минуту.', secType: 'Событие', secWhere: 'Страница', secNone: 'Попыток не зафиксировано', traceT: 'Чей текст утёк?', traceS: 'Вставьте сюда фрагмент текста, появившийся в интернете. Невидимая метка внутри текста укажет пользователя. Если это фотография или скриншот, введите ID, который на нём виден (например, 2E51-E061).', traceBtn: 'Проверить', traceNo: 'Метка в тексте не найдена. Возможно, текст перепечатан или взят из бесплатной темы.', traceCode: 'Найденная метка', traceWho: 'Пользователь', traceUnknown: 'владелец метки не найден', ev_copy: 'Копирование', ev_menu: 'Контекстное меню', ev_print: 'Печать', ev_save: 'Сохранение страницы', ev_devtools: 'Инструменты разработчика', ev_screenshot: 'Снимок экрана', ev_pip: 'Картинка в картинке', ev_ext: 'Расширение (копирование или ответы)', ev_ratelimit: 'Массовая выгрузка', name: 'Название', title: 'Панель управления', dash: 'Статистика', books: 'Книги', videos: 'Видео', users: 'Пользователи', orders: 'Платежи', promos: 'Промокоды', settings: 'Настройки',
    users_: 'пользователей', views: 'просмотров', likes: 'лайков', shares: 'репостов', revenue: 'выручка', orders_: 'заказов', daily: 'Просмотры по дням, последние 30 дней', top: 'Самые просматриваемые материалы',
    demoStats: 'В тестовом режиме статистика считается только по активности в этом браузере. После подключения сервера она собирается по всем пользователям.',
    quizT: 'Тесты по темам', quizNo: 'Вопросы не загружены. Без них раздел «Тест» не виден.', quizN: 'Загружено: тем {m}, вопросов {q}', quizUp: 'Загрузить файл вопросов (.json)', quizOk: 'Тесты обновлены', quizBad: 'Это не файл вопросов, или в нём есть ошибка', quizBook: 'Этот файл от другой книги: {b}', quizTopic: 'Ошибка в вопросах темы {n}', quizDelQ: 'Удалить все вопросы тестов этой книги?', auPhoto: 'Фото автора', auS: 'Показывается на странице книги рядом с именем автора. Размещайте с согласия автора.', auName: 'Полное имя автора', auPick: 'Выбрать фото', auDel: 'Убрать', auDelQ: 'Убрать фото автора?', onSite: 'На сайте', vidS: 'Видео каждой книги — отдельным списком. Переключатель у книги закрывает или открывает сразу все её видео. Внутри у каждого видео свои переключатели: «На сайте» показывает или скрывает его, «Бесплатно» открывает всем. Скрытое видео видите только вы и те, кто купил полный пакет.', vbN: 'Видео: {n}', vbFree: 'бесплатных: {n}', vbAll: 'все на сервере', vbSome: 'на сервере {k} / {n}', vbUp: 'Загрузить файлы', vbShut: 'Книга закрыта', vbOn: 'Видео «{b}» открыты', vbOff: 'Видео «{b}» закрыты', opened: 'Открыта', shut: 'Закрыта', openedT: '«{b}» открыта', shutT: '«{b}» закрыта', shutS: 'Если переключатель выключен, книга не видна на сайте и не продаётся. У тех, кто купил её раньше, она остаётся доступной. Открыть снова можно здесь в любой момент.', edit: 'Изменить', hT: 'Состояние системы', h_google: 'Вход через Google', h_phone: 'Код на телефон', h_tg: 'Сообщение в Telegram о новой оплате', h_free: 'Свободно на сервере', h_db: 'База данных', h_backup: 'Последняя резервная копия', h_vid: 'Платные видео', h_up: 'Сервер работает', h_on: 'включено', h_off: 'не включено', h_none: 'пока нет', h_vidS: 'загружено {a} из {b}', h_test: 'Проверить', h_sent: 'Сообщение отправлено', h_fail: 'Не отправлено: {w}', h_tgS: 'Чтобы включить: создайте бота через BotFather, напишите ему одно сообщение, затем добавьте в файл /opt/expert/.env на сервере строки TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID и запустите restart.sh.', upT: 'Загрузка видео', upS: 'Перетащите файлы сюда или выберите их. Книга и место определяются по имени файла (например, 6-dars_1-qism_….mp4 или 07-mavzu_….mp4). При обрыве связи загрузка продолжится с того же места.', upPick: 'Выбрать файлы', upFree: 'Свободно на сервере: {n}', upFile: 'Файл на сервере', upNone: 'не загружен', upSub: 'субтитры', upNoSub: 'без субтитров', upWait: 'в очереди', upDone: 'загружено', upStop: 'Остановить', upRetry: 'Повторить', upTo: 'Для какой части?', upLeave: 'Видео ещё загружается.', upPub: 'в открытой папке', upReplace: 'У этой части уже есть видео. Новый файл заменит его. Продолжить?', upReplaceOk: 'Заменить', upPart: 'загружено {p}%',
    upE_type: 'Это не mp4 и не vtt', upE_disk: 'На сервере не хватает места', upE_readonly: 'Не удалось записать в папку сервера: выполните на сервере «chown -R 1000:1000 /opt/expert/data/video»', upE_net: 'Связь прервалась', upE_admin: 'Войдите заново', upE_file: 'Такой части нет в каталоге', upE_abort: 'остановлено', addBook: 'Новая книга', addUnit: 'Новая тема', addVideo: 'Новое видео', units: 'Темы', free: 'Бесплатно', price: 'Цена', kind: 'Тип', authors: 'Авторы (через запятую)', about: 'Краткое описание', cover: 'Обложка (URL)', accent: 'Цвет',
    content: 'Текст (HTML или Markdown)', upload: 'Загрузить из файла (.html, .md)', lab: 'Ссылка на лабораторию', labT: 'Название лаборатории', idea: 'Главная идея', minutes: 'Время чтения, мин', saved: 'Сохранено', grant: 'Выдать доступ', revoke: 'Забрать доступ',
    code: 'Код', pct: 'Скидка, %', limit: 'Лимит (0 — без ограничений)', until: 'Действует до', anyBook: 'Все книги', used: 'использовано', none: 'Пока пусто', src: 'Видеофайл (URL)', poster: 'Обложка (URL)', lesson: 'Урок', part: 'Часть', unit: 'Тема', duration: 'Длительность, с', durT: 'Длительность',
    mode: 'Режим работы', modeDemo: 'Тестовый режим (localStorage)', modeFb: 'Сервер', reset: 'Очистить тестовые данные', resetQ: 'Все тестовые данные в этом браузере будут удалены. Продолжить?', setupT: 'Подключить сервер', setupS: 'Для настоящих аккаунтов, оплаты Payme/Click, защищённых видео и общей статистики подключите проект Firebase. Шаги — в файле platforma/server/README.md.',
    contentNote: 'Текст платных тем хранится на сервере (Firestore) и выдаётся только пользователям с доступом. В тестовом режиме текст сохраняется только в этом браузере.', deleteQ: 'Удалить?', newId: 'Идентификатор (латиница, например: vr-osnovy)' },
  en: { course: 'Course and certificates', card: 'Card transfer', payer: 'Payer card', noCard: 'No card number given', account: 'Account', tPay: 'Money sent', tReq: 'Request received', tOk: 'Confirmed', tNo: 'Rejected', twin: 'There is another request with this card and amount: {id}, {t}. Check that the bank shows two separate transfers.', confirm: 'Confirm', reject: 'Reject', waiting: 'Awaiting confirmation', confirmQ: 'Have you checked in your banking app that the money arrived? Confirming opens the book for the user.', rejectQ: 'Reject this request? The book stays locked.', findU: 'Name, Gmail, phone or book', findO: 'Name, Gmail or card digits', noHit: 'No one found', noHitO: 'No such payment', ordDel: 'Remove from the list', ordDelQ: '{d}. Delete this rejected request for good? This cannot be undone.', ordDelOk: 'Request deleted', confirmed: 'Confirmed, book unlocked', sec: 'Security', secS: 'Log of copy, print, screenshot and similar attempts. One entry per minute is kept for each user.', secType: 'Event', secWhere: 'Page', secNone: 'No attempts recorded', traceT: 'Whose copy leaked?', traceS: 'Paste a piece of text found online. The invisible mark inside it points to the user. For a photo or screenshot, type the ID visible on it (for example, 2E51-E061).', traceBtn: 'Check', traceNo: 'No mark found. The text may have been retyped or taken from a free topic.', traceCode: 'Mark found', traceWho: 'User', traceUnknown: 'no owner found for this mark', ev_copy: 'Copy', ev_menu: 'Context menu', ev_print: 'Print', ev_save: 'Save page', ev_devtools: 'Developer tools', ev_screenshot: 'Screenshot', ev_pip: 'Picture-in-picture', ev_ext: 'Extension (copy or answer finder)', ev_ratelimit: 'Bulk download', name: 'Title', title: 'Admin panel', dash: 'Statistics', books: 'Books', videos: 'Videos', users: 'Users', orders: 'Payments', promos: 'Promo codes', settings: 'Settings',
    users_: 'users', views: 'views', likes: 'likes', shares: 'shares', revenue: 'revenue', orders_: 'orders', daily: 'Daily views, last 30 days', top: 'Most viewed materials',
    demoStats: 'In test mode, statistics are counted from activity in this browser only. Once the server is connected they cover all users.',
    quizT: 'Topic tests', quizNo: 'No questions uploaded. The Test tab stays hidden without them.', quizN: 'Uploaded: {m} topics, {q} questions', quizUp: 'Upload question file (.json)', quizOk: 'Tests updated', quizBad: 'This is not a question file, or it has an error', quizBook: 'This file belongs to another book: {b}', quizTopic: 'Topic {n} has an error in its questions', quizDelQ: 'Delete all test questions of this book?', auPhoto: 'Author photo', auS: 'Shown on the book page next to the author’s name. Add it with the author’s consent.', auName: 'Author’s full name', auPick: 'Choose a photo', auDel: 'Remove', auDelQ: 'Remove the author photo?', onSite: 'On site', vidS: 'Each book has its own video list. The switch next to a book turns all of its videos on or off at once. Inside, every video has its own switches: “On site” shows or hides it, “Free” opens it to everyone. A hidden video is visible only to you and to people who bought the full package.', vbN: '{n} videos', vbFree: '{n} free', vbAll: 'all on the server', vbSome: '{k} / {n} on the server', vbUp: 'Upload files', vbShut: 'Book is closed', vbOn: 'Videos of “{b}” are on', vbOff: 'Videos of “{b}” are off', opened: 'Open', shut: 'Closed', openedT: '“{b}” is open', shutT: '“{b}” is closed', shutS: 'When the switch is off, the book is hidden from the site and cannot be bought. People who already bought it keep access. You can open it again here at any time.', edit: 'Edit', hT: 'System status', h_google: 'Google sign-in', h_phone: 'Phone code', h_tg: 'Telegram message about a new payment', h_free: 'Free on the server', h_db: 'Database', h_backup: 'Latest backup', h_vid: 'Paid videos', h_up: 'Server running for', h_on: 'on', h_off: 'off', h_none: 'none yet', h_vidS: '{a} of {b} uploaded', h_test: 'Test it', h_sent: 'Message sent', h_fail: 'Not sent: {w}', h_tgS: 'To turn it on: create a bot with BotFather, send it one message, then add the TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID lines to /opt/expert/.env on the server and run restart.sh.', upT: 'Upload videos', upS: 'Drop files here or choose them. Each file finds its book and place by its name (for example 6-dars_1-qism_….mp4 or 07-mavzu_….mp4). If the connection drops, the upload continues from where it stopped.', upPick: 'Choose files', upFree: 'Free on the server: {n}', upFile: 'File on the server', upNone: 'not uploaded', upSub: 'subtitles', upNoSub: 'no subtitles', upWait: 'queued', upDone: 'uploaded', upStop: 'Stop', upRetry: 'Retry', upTo: 'Which part is it for?', upLeave: 'A video is still uploading.', upPub: 'in the public folder', upReplace: 'This part already has a video. The new file will replace it. Continue?', upReplaceOk: 'Replace', upPart: '{p}% uploaded',
    upE_type: 'This file is not mp4 or vtt', upE_disk: 'Not enough space on the server', upE_readonly: 'Could not write to the server folder: run “chown -R 1000:1000 /opt/expert/data/video” on the server', upE_net: 'The connection dropped', upE_admin: 'Sign in again', upE_file: 'No such part in the catalogue', upE_abort: 'stopped', addBook: 'New book', addUnit: 'New topic', addVideo: 'New video', units: 'Topics', free: 'Free', price: 'Price', kind: 'Type', authors: 'Authors (comma-separated)', about: 'Short description', cover: 'Cover image (URL)', accent: 'Colour',
    content: 'Text (HTML or Markdown)', upload: 'Upload from file (.html, .md)', lab: 'Lab link', labT: 'Lab title', idea: 'Key idea', minutes: 'Reading time, min', saved: 'Saved', grant: 'Grant access', revoke: 'Revoke access',
    code: 'Code', pct: 'Discount, %', limit: 'Limit (0 = unlimited)', until: 'Valid until', anyBook: 'All books', used: 'used', none: 'Nothing yet', src: 'Video file (URL)', poster: 'Poster (URL)', lesson: 'Lesson', part: 'Part', unit: 'Topic', duration: 'Duration, s', durT: 'Duration',
    mode: 'Mode', modeDemo: 'Test mode (localStorage)', modeFb: 'Server', reset: 'Clear test data', resetQ: 'All test data in this browser will be deleted. Continue?', setupT: 'Connect the server', setupS: 'Connect a Firebase project for real accounts, Payme/Click payments, protected videos and shared statistics. Steps are in platforma/server/README.md.',
    contentNote: 'Paid topic text is stored on the server (Firestore) and served only to users with access. In test mode, text entered here is kept in this browser only.', deleteQ: 'Delete?', newId: 'Identifier (Latin letters, e.g. vr-basics)' },
};
const A = (k) => (AD[state.lang] || AD.uz)[k] || AD.uz[k] || k;
let H; // yordamçilar (app.js dan)
const allV = () => state.allVideos || state.catalog.videos; const allB = () => state.allBooks || state.catalog.books; // yopiq kitoblar ham (admin hammasini köradi)

export function renderAdmin(view, sub, helpers) {
  H = helpers;
  const nav0 = [['', 'chart', 'dash'], ['kitoblar', 'library', 'books'], ['videolar', 'screen', 'videos'], ['foydalanuvchilar', 'users', 'users'], ['tolovlar', 'receipt', 'orders'], ['shartnomalar', 'text', 'contracts'], ['kurs', 'award', 'course'], ['promokodlar', 'gift', 'promos'], ['xavfsizlik', 'shield', 'sec'], ['sozlamalar', 'settings', 'settings']];
  const nav = nav0.filter(x => x[2] !== 'contracts' || state.api.contract);
  document.title = A('title') + ' — Expert';
  view.innerHTML = `<div class="wrap page-enter"><div class="acc-grid">
    <nav class="acc-nav"><div class="acc-user"><span class="avatar">${icon('settings')}</span><div><b>${A('title')}</b><span>${state.api.mode === 'demo' ? A('modeDemo') : A('modeFb')}</span></div></div>
      ${nav.map(([k, ic, lab]) => `<a href="#/admin${k ? '/' + k : ''}" aria-current="${k === sub ? 'page' : 'false'}">${icon(ic)} ${lab === 'contracts' ? t('acc.contracts') : A(lab)}${lab === 'orders' ? '<span class="cnt" data-cnt hidden></span>' : lab === 'course' ? '<span class="cnt" data-cntk hidden></span>' : ''}</a>`).join('')}
      <a href="#/kabinet">${icon('left')} ${t('nav.account')}</a></nav>
    <div data-adm></div></div></div>`;
  const box = $('[data-adm]', view);
  ({ '': dash, kitoblar: books, videolar: videos, foydalanuvchilar: users, tolovlar: orders, shartnomalar: contracts, promokodlar: promos, kurs: course, xavfsizlik: security, sozlamalar: settings }[sub] || dash)(box);
}

const contrMod = () => import('./contract.js');
const contracts = async (box) => { if (!state.api.contract) { box.innerHTML = ''; return; } return (await contrMod()).adminContracts(box, allB()); };
const course = async (box) => { if (!state.api.course) { box.innerHTML = ''; return; } const m = await import('./course.js'); m.setup(H.courseCtx()); return m.adminCourse(box); };

// ---------- statistika: onlayn, taşriflar, kitoblar böyiça foydalaniş va sotuvlar (hammualliflar hisobi uçun)
const ST = {
  uz: {
    title: 'Statistika', live: 'Hozir saytda', liveS: (o) => `${o.users} ta kirgan, ${o.guests} ta mehmon`,
    p_today: 'Bugun', p_d7: '7 kun', p_d30: '30 kun', p_month: 'Şu oy', p_prev: 'Ötgan oy', p_year: 'Şu yil', p_all: 'Hammasi', from: 'Boşlaniş sanasi', to: 'Tugaş sanasi',
    k_visits: 'Taşriflar', k_visitsS: 'har kuni noyob kişilar yiğindisi', k_active: 'Faol foydalanuvçilar', k_activeS: (n, all) => `yangi: ${n} · jami röyxatda: ${all}`, k_rev: 'Tuşum', salesN: 'ta sotuv',
    chart: 'Kunlik taşrifçilar', all_: 'hammasi', users_: 'kirganlar', oneDay: (a, b) => `Bu kun ${a} kişi kirdi, ulardan ${b} tasi hisobi bilan.`,
    books: 'Kitoblar böyiça', booksS: 'Qatorni bosing: şu kitobning har bir sotuvi, tariflar va eng köp öqilgan mavzular oçiladi. Uluş foizini yozsangiz, hammualliflarga tegişli summa hisoblanadi.',
    c_book: 'Kitob', c_now: 'Hozir', c_readers: 'Öquvçilar', c_units: 'Mavzular oçildi', c_videos: 'Video', c_sold: 'Sotildi', c_rev: 'Tuşum', c_share: 'Hammualliflar uluşi', c_owners: 'Kitob egalari',
    done_: 'oxirigaça', inUsers: 'kirgan', free_: 'bepul', grants: 'Admin bepul bergan', promo100: '100 % promokod bilan', offers: 'Tariflar', topUnits: 'Eng köp oçilgan mavzular', noSales: 'Bu davrda sotuv yöq',
    salesList: 'Sotuvlar', s_date: 'Tasdiqlangan', s_req: 'Sörov yuborilgan', s_id: 'Buyurtma', s_buyer: 'Xaridor', s_offer: 'Tarif', s_promo: 'Promokod', s_payer: 'Karta (oxirgi 4 raqam)', s_name: 'Karta egasi', s_pat: 'Pul ötkazilgan vaqt', s_sum: 'Summa',
    csv: 'Yuklab oliş (CSV)', months: 'Oylar böyiça sotuvlar', monthsS: 'Hammualliflarga uluş ajratiş uçun: har oyda qaysi kitob neça marta sotilgan va qança pul tuşgan.', month: 'Oy', noSalesAll: 'Hali birorta sotuv tasdiqlanmagan.',
    total: 'Jami', pcs: 'ta', shareShort: 'uluş', shareSaved: 'Uluş foizi saqlandi', how: 'Qanday hisoblanadi', nodata: 'Bu davrda maʼlumot yöq', err: 'Statistikani yuklab bölmadi. Sahifani yangilang.',
    howL: ['Sotuv — faqat siz tasdiqlagan tölov. U tasdiqlangan kuni (Toşkent vaqti) böyiça va promokod çegirmasidan keyingi haqiqiy summa bilan hisoblanadi. Elektron kitobdan töliq paketga ötiş farq summasi bilan alohida sotuv bölib yoziladi.',
      'Admin qölda bergan kiriş va 0 sömlik (100 % promokod) buyurtmalar sotuv va tuşumga qöşilmaydi, «bepul» deb alohida körsatiladi.',
      'Öquvçilar — tanlangan davrda kitob sahifasi, mavzusi, videosi, testi yoki laboratoriyasini oçgan kişilar. Hisobga kirmagan mehmon har kuni alohida sanaladi.',
      'Hozir saytda — oxirgi 2 daqiqada sahifasi oçiq turganlar. Sizning (admin) faolligingiz hiç qayerda hisobga olinmaydi.',
      'Taşrif, öquvçi va «hozir saytda» hisobi 20-dekabr 2026 dan boşlab yiğiladi. Sotuvlar esa birinçi kundan beri töliq.'],
  },
  ru: {
    title: 'Статистика', live: 'Сейчас на сайте', liveS: (o) => `вошли: ${o.users}, гостей: ${o.guests}`,
    p_today: 'Сегодня', p_d7: '7 дней', p_d30: '30 дней', p_month: 'Этот месяц', p_prev: 'Прошлый месяц', p_year: 'Этот год', p_all: 'Всё время', from: 'Дата начала', to: 'Дата окончания',
    k_visits: 'Посещения', k_visitsS: 'сумма уникальных людей по дням', k_active: 'Активные пользователи', k_activeS: (n, all) => `новых: ${n} · всего: ${all}`, k_rev: 'Выручка', salesN: 'продаж',
    chart: 'Посетители по дням', all_: 'все', users_: 'вошедшие', oneDay: (a, b) => `За день: ${a} чел., из них ${b} с аккаунтом.`,
    books: 'По книгам', booksS: 'Нажмите на строку — откроются все продажи этой книги, тарифы и самые читаемые темы. Укажите процент доли — сумма для соавторов посчитается.',
    c_book: 'Книга', c_now: 'Сейчас', c_readers: 'Читатели', c_units: 'Открыто тем', c_videos: 'Видео', c_sold: 'Продано', c_rev: 'Выручка', c_share: 'Доля соавторов', c_owners: 'Владельцы',
    done_: 'дочитано', inUsers: 'с аккаунтом', free_: 'бесплатно', grants: 'Выдано админом бесплатно', promo100: 'По промокоду 100 %', offers: 'Тарифы', topUnits: 'Самые открываемые темы', noSales: 'За период продаж нет',
    salesList: 'Продажи', s_date: 'Подтверждено', s_req: 'Заявка', s_id: 'Заказ', s_buyer: 'Покупатель', s_offer: 'Тариф', s_promo: 'Промокод', s_payer: 'Карта (последние 4 цифры)', s_name: 'Владелец карты', s_pat: 'Время перевода', s_sum: 'Сумма',
    csv: 'Скачать (CSV)', months: 'Продажи по месяцам', monthsS: 'Для расчёта с соавторами: сколько раз и на какую сумму продана каждая книга по месяцам.', month: 'Месяц', noSalesAll: 'Подтверждённых продаж пока нет.',
    total: 'Итого', pcs: 'шт.', shareShort: 'доля', shareSaved: 'Процент доли сохранён', how: 'Как считается', nodata: 'За период данных нет', err: 'Не удалось загрузить статистику. Обновите страницу.',
    howL: ['Продажа — только оплата, которую вы подтвердили. Считается по дню подтверждения (время Ташкента) и по фактической сумме после скидки промокода. Переход с электронной книги на полный пакет записывается отдельной продажей на сумму разницы.',
      'Доступ, выданный админом вручную, и заказы на 0 сумов (промокод 100 %) не входят в продажи и выручку, они показаны отдельно как «бесплатно».',
      'Читатели — люди, открывшие за период страницу книги, тему, видео, тест или лабораторию. Гость без аккаунта считается отдельно в каждый день.',
      'Сейчас на сайте — у кого страница открыта в последние 2 минуты. Ваша (админ) активность нигде не учитывается.',
      'Посещения, читатели и «сейчас на сайте» собираются с 20 декабря 2026 г. Продажи — полностью с первого дня.'],
  },
  en: {
    title: 'Statistics', live: 'On the site now', liveS: (o) => `${o.users} signed in, ${o.guests} guests`,
    p_today: 'Today', p_d7: '7 days', p_d30: '30 days', p_month: 'This month', p_prev: 'Last month', p_year: 'This year', p_all: 'All time', from: 'Start date', to: 'End date',
    k_visits: 'Visits', k_visitsS: 'unique people per day, summed', k_active: 'Active users', k_activeS: (n, all) => `new: ${n} · registered: ${all}`, k_rev: 'Revenue', salesN: 'sales',
    chart: 'Daily visitors', all_: 'all', users_: 'signed in', oneDay: (a, b) => `${a} people visited this day, ${b} of them signed in.`,
    books: 'By book', booksS: 'Click a row to see every sale of that book, its plans and most-read topics. Enter a share percentage to calculate the co-authors’ amount.',
    c_book: 'Book', c_now: 'Now', c_readers: 'Readers', c_units: 'Topics opened', c_videos: 'Video', c_sold: 'Sold', c_rev: 'Revenue', c_share: 'Co-author share', c_owners: 'Owners',
    done_: 'finished', inUsers: 'signed in', free_: 'free', grants: 'Granted free by admin', promo100: 'With a 100 % promo code', offers: 'Plans', topUnits: 'Most opened topics', noSales: 'No sales in this period',
    salesList: 'Sales', s_date: 'Confirmed', s_req: 'Requested', s_id: 'Order', s_buyer: 'Buyer', s_offer: 'Plan', s_promo: 'Promo code', s_payer: 'Card (last 4 digits)', s_name: 'Cardholder', s_pat: 'Time of transfer', s_sum: 'Amount',
    csv: 'Download (CSV)', months: 'Sales by month', monthsS: 'For paying co-authors: how many times each book sold each month and for how much.', month: 'Month', noSalesAll: 'No sales have been confirmed yet.',
    total: 'Total', pcs: 'pcs', shareShort: 'share', shareSaved: 'Share saved', how: 'How it is counted', nodata: 'No data for this period', err: 'Could not load statistics. Refresh the page.',
    howL: ['A sale is a payment you confirmed. It counts on the day you confirmed it (Tashkent time) at the real amount after any promo discount. An upgrade from the e-book to the full package is recorded as a separate sale for the difference.',
      'Access you granted by hand and 0-sum orders (100 % promo code) are not counted as sales or revenue; they are shown separately as “free”.',
      'Readers are people who opened the book page, a topic, video, test or lab in the period. A guest without an account is counted separately each day.',
      'On the site now means the page was open within the last 2 minutes. Your own (admin) activity is never counted.',
      'Visits, readers and “on the site now” are collected from 20 December 2026. Sales are complete from the first day.'],
  },
};
const MN = { uz: ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'], ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
const S = (k) => { const d = ST[state.lang] || ST.uz; return d[k] !== undefined ? d[k] : ST.uz[k]; };
const TZH = 5 * 3600e3;
const tday = (t = Date.now()) => new Date(t + TZH).toISOString().slice(0, 10);
const tstamp = (t, n = 16) => new Date(t + TZH).toISOString().slice(0, n).replace('T', ' ');
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const PRESETS = ['today', 'd7', 'd30', 'month', 'prev', 'year', 'all'];
function preset(k) {
  const td = tday(), m = td.slice(0, 7);
  if (k === 'today') return [td, td];
  if (k === 'd7') return [addDays(td, -6), td];
  if (k === 'month') return [m + '-01', td];
  if (k === 'prev') { const last = addDays(m + '-01', -1); return [last.slice(0, 7) + '-01', last]; }
  if (k === 'year') return [td.slice(0, 4) + '-01-01', td];
  if (k === 'all') return [addDays(td, -399), td];
  return [addDays(td, -29), td];
}
const PER = { k: 'd30', from: '', to: '' }, OPEN = new Set();
let liveT = 0, dashTok = 0;
function csvDownload(name, rows) {
  const s = '\ufeff' + rows.map(r => r.map(c => { c = String(c == null ? '' : c); return /[;"\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' })); a.download = name;
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function chart2(pts) {
  const W = 720, Hh = 190, P = { l: 34, r: 12, t: 16, b: 26 }, n = pts.length;
  const mx = Math.max(4, ...pts.map(p => p[1])), step = Math.pow(10, Math.floor(Math.log10(mx))), top = Math.ceil(mx / step) * step;
  const x = (i) => P.l + i * (W - P.l - P.r) / Math.max(1, n - 1), y = (v) => P.t + (1 - v / top) * (Hh - P.t - P.b);
  const path = (k) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join(' ');
  const every = Math.max(1, Math.ceil(n / 8)), lab = (d) => `${+d.slice(8)}.${d.slice(5, 7)}`;
  return `<svg class="spark st-chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(S('chart'))}">
    ${[0, top / 2, top].map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${P.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--text-3)">${fmtNum(v)}</text>`).join('')}
    <path d="${path(1)} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z" fill="var(--cyan)" opacity=".12"/>
    <path d="${path(1)}" fill="none" stroke="var(--cyan)" stroke-width="2" stroke-linejoin="round"/>
    <path d="${path(2)}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>
    ${pts.map((p, i) => ((i % every === 0 && n - 1 - i >= every / 2) || i === n - 1) ? `<text x="${x(i)}" y="${Hh - 6}" text-anchor="middle" font-size="11" fill="var(--text-3)">${lab(p[0])}</text>` : '').join('')}
    ${pts.map((p, i) => `<rect x="${x(i) - Math.max(3, (W - P.l - P.r) / n / 2)}" y="${P.t}" width="${Math.max(6, (W - P.l - P.r) / n)}" height="${Hh - P.t - P.b}" fill="transparent"><title>${lab(p[0])}: ${S('all_')} ${p[1]}, ${S('users_')} ${p[2]}</title></rect>`).join('')}
  </svg>`;
}
async function dash(box) {
  if (!PER.from) [PER.from, PER.to] = preset(PER.k);
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${S('title')}</h1><div class="card card-pad muted">…</div>`;
  const tok = ++dashTok;
  let r; try { r = await state.api.admin.report(PER.from, PER.to); if (tok !== dashTok) return; } catch { if (tok !== dashTok) return; box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${S('title')}</h1><div class="note warn">${icon('alert')}<span>${S('err')}</span></div>`; return; }
  const shares = { ...(r.shares || {}) };
  const books = allB().filter(b => r.books[b.id]);
  const C = cur(), pcs = S('pcs');
  const shareOf = (id, sum) => Math.round(sum * (Number(shares[id]) || 0) / 100);
  const hasVideo = new Set(allV().map(v => v.book));
  const onCell = (n) => n ? `<span class="st-on">${fmtNum(n)}</span>` : '<span class="muted">0</span>';
  const sub = (v) => v ? `<div class="small muted">${v}</div>` : '';
  const kv = (a, b) => `<div class="st-kv"><span>${a}</span><b>${b}</b></div>`;
  const detail = (b) => {
    const p = r.books[b.id], ss = r.sales.filter(o => o.bookId === b.id), tu = (r.units || []).filter(([k]) => k.startsWith(b.id + '/')).slice(0, 5);
    return `<div class="st-dgrid">
      <div><h4>${S('offers')}</h4>${Object.keys(p.offers).length ? Object.entries(p.offers).map(([k, x]) => kv(esc(t('offer.' + k)), `${fmtNum(x.n)} ${pcs} · ${fmtPrice(x.sum)} ${C}`)).join('') : `<p class="small muted">${S('noSales')}</p>`}
        ${p.free ? kv(S('promo100'), `${fmtNum(p.free)} ${pcs}`) : ''}${p.grants ? kv(S('grants'), `${fmtNum(p.grants)} ${pcs}`) : ''}</div>
      <div><h4>${S('topUnits')}</h4>${tu.length ? `<ol class="st-top">${tu.map(([k, n]) => { const u = H.unitOf(b, k.split('/')[1]); return `<li><span>${esc(u ? L(u.title) : k)}</span><b>${fmtNum(n)}</b></li>`; }).join('')}</ol>` : `<p class="small muted">${S('nodata')}</p>`}</div></div>
      ${ss.length ? `<div class="st-sales-h"><h4>${S('salesList')}: ${fmtNum(ss.length)}</h4><button type="button" class="btn btn-sm btn-ghost" data-csv="${b.id}">${icon('download')} ${S('csv')}</button></div>
      <div class="tbl-wrap"><table class="tbl st-sales"><thead><tr><th>${S('s_date')}</th><th>${S('s_id')}</th><th>${S('s_buyer')}</th><th>${S('s_offer')}</th><th>${S('s_promo')}</th><th class="num">${S('s_sum')}, ${C}</th></tr></thead><tbody>
      ${ss.map(o => `<tr><td class="small">${tstamp(o.done)}</td><td class="mono small">${esc(o.id)}</td><td>${o.payname ? `<b>${esc(o.payname)}</b>${o.payer ? ` <span class="mono small">*${esc(o.payer)}</span>` : ''}<div class="small muted">${esc(o.who || '')}</div>` : esc(o.who || '—')}</td><td class="small">${esc(t('offer.' + o.offer))}</td><td class="small">${esc(o.promo || '')}</td><td class="num">${fmtPrice(o.amount)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  };
  const row = (b) => {
    const p = r.books[b.id];
    return `<tr class="st-row" data-b="${b.id}" tabindex="0" aria-expanded="${OPEN.has(b.id)}">
      <td><div class="st-bk"><i style="background:${esc(b.accent || '#F59E1B')}"></i><div><b>${esc(L(b.title))}</b><span class="small muted">${esc((b.authors || []).join(', '))}</span></div></div></td>
      <td class="num" data-onb="${b.id}">${onCell(r.online.books[b.id] || 0)}</td>
      <td class="num">${fmtNum(p.readers)}${sub(p.readerUsers ? `${S('inUsers')}: ${fmtNum(p.readerUsers)}` : '')}</td>
      <td class="num">${fmtNum(p.units)}${sub([p.completes ? `${S('done_')}: ${fmtNum(p.completes)}` : '', hasVideo.has(b.id) ? `${S('c_videos')}: ${fmtNum(p.videos)}` : ''].filter(Boolean).join('<br>'))}</td>
      <td class="num"><b>${fmtNum(p.sales)}</b>${sub(p.free + p.grants ? `${S('free_')}: ${fmtNum(p.free + p.grants)}` : '')}</td>
      <td class="num">${fmtPrice(p.revenue)}</td>
      <td class="num st-share"><label><input type="number" inputmode="decimal" min="0" max="100" step="0.5" data-share="${b.id}" value="${shares[b.id] != null && shares[b.id] !== 0 ? shares[b.id] : ''}" placeholder="0" aria-label="${esc(S('c_share'))}, %, ${esc(L(b.title))}"> %</label>${sub(shares[b.id] ? `${fmtPrice(shareOf(b.id, p.revenue))} ${C}` : '')}</td>
      <td class="num">${fmtNum(p.owners)}${sub(p.ownersFull && hasVideo.has(b.id) ? `${esc(t('offer.full'))}: ${fmtNum(p.ownersFull)}` : '')}</td></tr>
      <tr class="st-det" data-det="${b.id}"${OPEN.has(b.id) ? '' : ' hidden'}><td colspan="8">${detail(b)}</td></tr>`;
  };
  const tot = books.reduce((a, b) => { const p = r.books[b.id]; a.units += p.units; a.videos += p.videos; a.sales += p.sales; a.free += p.free + p.grants; a.rev += p.revenue; a.share += shareOf(b.id, p.revenue); a.owners += p.owners; return a; }, { units: 0, videos: 0, sales: 0, free: 0, rev: 0, share: 0, owners: 0 });
  const ms = Object.keys(r.months || {}).sort().reverse();
  const mlab = (m) => `${(MN[state.lang] || MN.uz)[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
  const days = Object.entries(r.daily).map(([d, v]) => [d, v.visitors, v.users]);
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${S('title')}</h1>${r.totals.pending ? `<a class="badge badge-acc" href="#/admin/tolovlar">${A('waiting')}: ${fmtNum(r.totals.pending)}</a>` : ''}</div>
    ${state.api.mode === 'demo' ? `<div class="note warn" style="margin-bottom:16px">${icon('info')}<span>${A('demoStats')}</span></div>` : ''}
    <div class="st-per">
      <div class="seg" role="group" aria-label="${esc(S('title'))}">${PRESETS.map(k => `<button type="button" data-pk="${k}" aria-pressed="${PER.k === k}">${S('p_' + k)}</button>`).join('')}</div>
      <div class="st-range"><input type="date" data-from value="${PER.from}" max="${tday()}" aria-label="${esc(S('from'))}"><span aria-hidden="true">–</span><input type="date" data-to value="${PER.to}" max="${tday()}" aria-label="${esc(S('to'))}"></div>
    </div>
    <div class="kpis st-kpis">
      <div class="card kpi">${icon('users')}<b data-on>${fmtNum(r.online.total)}</b><span><i class="dot-live" aria-hidden="true"></i>${S('live')}<small data-ons>${S('liveS')(r.online)}</small></span></div>
      <div class="card kpi">${icon('eye')}<b>${fmtNum(r.totals.visits)}</b><span>${S('k_visits')}<small>${S('k_visitsS')}</small></span></div>
      <div class="card kpi">${icon('user')}<b>${fmtNum(r.totals.active)}</b><span>${S('k_active')}<small>${S('k_activeS')(fmtNum(r.totals.newUsers), fmtNum(r.totals.users))}</small></span></div>
      <div class="card kpi">${icon('card')}<b>${fmtPrice(r.totals.revenue)}</b><span>${S('k_rev')}, ${C}<small>${fmtNum(r.totals.sales)} ${S('salesN')}</small></span></div>
    </div>
    <div class="card card-pad" style="margin-top:16px"><div class="st-ch-h"><h3 style="font-size:16px">${S('chart')}</h3><div class="st-legend"><span><i style="background:var(--cyan)"></i>${S('all_')}</span><span><i style="background:var(--accent)"></i>${S('users_')}</span></div></div>
      ${days.length > 1 ? chart2(days) : `<p class="muted" style="margin-top:8px">${S('oneDay')(fmtNum(days[0] ? days[0][1] : 0), fmtNum(days[0] ? days[0][2] : 0))}</p>`}</div>
    <div class="card" style="margin-top:16px"><div class="card-pad"><h3 style="font-size:16px">${S('books')}</h3><p class="small muted" style="margin-top:4px">${S('booksS')}</p></div>
      <div class="tbl-wrap"><table class="tbl st-tbl"><thead><tr><th>${S('c_book')}</th><th class="num">${S('c_now')}</th><th class="num">${S('c_readers')}</th><th class="num">${S('c_units')}</th><th class="num">${S('c_sold')}</th><th class="num">${S('c_rev')}, ${C}</th><th class="num">${S('c_share')}</th><th class="num">${S('c_owners')}</th></tr></thead>
      <tbody>${books.map(row).join('')}</tbody>
      <tfoot><tr><td>${S('total')}</td><td class="num" data-ontot>${onCell(r.online.total)}</td><td></td><td class="num">${fmtNum(tot.units)}${sub(tot.videos ? `${S('c_videos')}: ${fmtNum(tot.videos)}` : '')}</td><td class="num">${fmtNum(tot.sales)}${sub(tot.free ? `${S('free_')}: ${fmtNum(tot.free)}` : '')}</td><td class="num">${fmtPrice(tot.rev)}</td><td class="num">${tot.share ? `${fmtPrice(tot.share)} ${C}` : ''}</td><td class="num">${fmtNum(tot.owners)}</td></tr></tfoot></table></div></div>
    <div class="card" style="margin-top:16px"><div class="card-pad st-sales-h"><div><h3 style="font-size:16px">${S('months')}</h3><p class="small muted" style="margin-top:4px">${S('monthsS')}</p></div>${ms.length ? `<button type="button" class="btn btn-sm btn-ghost" data-mcsv>${icon('download')} ${S('csv')}</button>` : ''}</div>
      ${ms.length ? `<div class="tbl-wrap"><table class="tbl st-months"><thead><tr><th>${S('month')}</th>${books.map(b => `<th class="num st-mh"><i style="background:${esc(b.accent || '#F59E1B')}"></i>${esc(L(b.title))}</th>`).join('')}<th class="num">${S('total')}</th></tr></thead><tbody>
      ${ms.map(m => { const mr = r.months[m]; let n = 0, s = 0; return `<tr><td>${mlab(m)}</td>${books.map(b => { const x = mr[b.id]; if (!x) return '<td class="num"><span class="muted">—</span></td>'; n += x.n; s += x.sum; return `<td class="num"><b>${fmtPrice(x.sum)}</b>${sub(`${fmtNum(x.n)} ${pcs}${shares[b.id] ? ` · ${S('shareShort')} ${fmtPrice(shareOf(b.id, x.sum))}` : ''}`)}</td>`; }).join('')}<td class="num"><b>${fmtPrice(s)}</b>${sub(`${fmtNum(n)} ${pcs}`)}</td></tr>`; }).join('')}
      </tbody></table></div>` : `<p class="card-pad muted" style="padding-top:0">${S('noSalesAll')}</p>`}</div>
    <div class="card card-pad st-how" style="margin-top:16px"><h3 style="font-size:16px">${S('how')}</h3><ul>${S('howL').map(x => `<li>${x}</li>`).join('')}</ul></div>`;

  const reload = () => dash(box);
  $$('[data-pk]', box).forEach(x => x.onclick = () => { PER.k = x.dataset.pk; [PER.from, PER.to] = preset(PER.k); reload(); });
  const rng = () => { const f = $('[data-from]', box).value, g = $('[data-to]', box).value; if (!f || !g) return; PER.k = ''; [PER.from, PER.to] = f <= g ? [f, g] : [g, f]; reload(); };
  $('[data-from]', box).onchange = rng; $('[data-to]', box).onchange = rng;
  const toggle = (tr) => { const det = $(`[data-det="${tr.dataset.b}"]`, box), open = det.hidden; det.hidden = !open; tr.setAttribute('aria-expanded', String(open)); open ? OPEN.add(tr.dataset.b) : OPEN.delete(tr.dataset.b); };
  $$('.st-row', box).forEach(tr => {
    tr.onclick = (e) => { if (e.target.closest('input,label,button,a')) return; toggle(tr); };
    tr.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === tr) { e.preventDefault(); toggle(tr); } };
  });
  $$('[data-share]', box).forEach(inp => inp.onchange = async () => {
    const v = inp.value === '' ? 0 : Math.min(100, Math.max(0, Number(inp.value) || 0)); shares[inp.dataset.share] = v;
    if (Number(r.shares[inp.dataset.share] || 0) === v) return;
    try { r.shares = await state.api.admin.saveShares(shares); toast(S('shareSaved')); } catch { toast(t('err.generic'), 'err'); return; }
    dash(box);
  });
  $$('[data-csv]', box).forEach(btn => btn.onclick = () => {
    const b = H.book(btn.dataset.csv), ss = r.sales.filter(o => o.bookId === b.id), sum = ss.reduce((s, o) => s + o.amount, 0);
    const rows = [[S('s_date'), S('s_req'), S('s_id'), S('c_book'), S('s_offer'), S('s_buyer'), S('s_promo'), S('s_name'), S('s_payer'), S('s_pat'), `${S('s_sum')}, ${C}`],
      ...ss.map(o => [tstamp(o.done, 19), tstamp(o.ts, 19), o.id, L(b.title), t('offer.' + o.offer), o.who || '', o.promo || '', o.payname || '', o.payer ? '*' + o.payer : '', o.payat ? tstamp(o.payat) : '', o.amount]),
      [], [S('total'), '', '', '', '', '', '', `${ss.filter(o => o.amount > 0).length} ${pcs}`, sum]];
    if (shares[b.id]) rows.push([S('c_share'), '', '', '', '', '', '', `${shares[b.id]} %`, shareOf(b.id, sum)]);
    csvDownload(`sotuvlar_${b.id}_${r.from}_${r.to}.csv`, rows);
  });
  const mc = $('[data-mcsv]', box); if (mc) mc.onclick = () => {
    const rows = [[S('month'), S('c_book'), S('c_sold'), `${S('c_rev')}, ${C}`, `${S('c_share')}, %`, `${S('c_share')}, ${C}`]];
    for (const m of ms) for (const b of books) { const x = r.months[m][b.id]; if (x) rows.push([m, L(b.title), x.n, x.sum, shares[b.id] || 0, shareOf(b.id, x.sum)]); }
    csvDownload(`sotuvlar_oylar_${tday()}.csv`, rows);
  };
  clearInterval(liveT);
  liveT = setInterval(async () => {
    const on = $('[data-on]', box); if (!box.isConnected || !on) return clearInterval(liveT);
    try {
      const o = await state.api.admin.online(); on.textContent = fmtNum(o.total); $('[data-ons]', box).textContent = S('liveS')(o);
      $$('[data-onb]', box).forEach(td => { td.innerHTML = onCell(o.books[td.dataset.onb] || 0); }); const tt = $('[data-ontot]', box); if (tt) tt.innerHTML = onCell(o.total);
    } catch { }
  }, 20000);
}

// ---------- kitoblar va mavzular
function ov() { return state.api.admin.overrides(); }
async function saveOv(o) { await state.api.admin.saveOverrides(o); await H.reloadCatalog(); }
async function books(box) {
  const bs = allB();
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('books')}</h1><button class="btn btn-primary btn-sm" data-new>${icon('plus', 'ico-sm')} ${A('addBook')}</button></div>
    <p class="muted small" style="margin:-6px 0 14px;max-width:70ch">${A('shutS')}</p>
    <div class="card list">${bs.map(b => `<div class="row bk-row ${b.hidden ? 'shut' : ''}" data-row="${esc(b.id)}"><div class="bk-row-c">${H.coverHtml(b)}</div><div class="t"><b>${esc(L(b.title))}</b><span>${esc(L(b.kindLabel))}, ${b.units.length} ${A('units').toLowerCase()}, ${b.units.filter(u => u.free).length} ${A('free').toLowerCase()}</span><span class="bk-ct" data-ct></span></div>
      <label class="bk-sw"><span data-st>${A(b.hidden ? 'shut' : 'opened')}</span><span class="switch"><input type="checkbox" role="switch" data-open="${esc(b.id)}" aria-label="${esc(L(b.title))}" ${b.hidden ? '' : 'checked'}><span></span></span></label>
      <button class="btn btn-sm btn-ghost" data-edit="${esc(b.id)}">${icon('edit', 'ico-sm')} ${t('edit')}</button></div>`).join('')}</div>
    <div data-ed style="margin-top:20px"></div>`;
  let ctr = null; if (state.api.contract) Promise.all([state.api.contract.adminList(), contrMod()]).then(([r, m]) => { ctr = { C: m.C, by: {} }; r.authors.forEach(a => { const x = ctr.by[a.book] = ctr.by[a.book] || { n: 0, ok: 0 }; x.n++; if (a.status === 'signed') x.ok++; }); bs.forEach(b => { const el = $(`[data-row="${b.id}"] [data-ct]`, box), x = ctr.by[b.id]; if (!el) return; el.textContent = !x ? m.C('bkNone') : x.ok === x.n ? m.C('bkAll') : m.C('bkPart', { a: x.ok, b: x.n }); el.classList.toggle('ok', !!x && x.ok === x.n); }); }).catch(() => { });
  $('[data-new]', box).onclick = () => editBook(box, null);
  $$('[data-edit]', box).forEach(x => x.onclick = () => editBook(box, H.book(x.dataset.edit)));
  $$('[data-open]', box).forEach(x => x.onchange = async () => {
    const id = x.dataset.open, row = $(`[data-row="${id}"]`, box), on = x.checked; x.disabled = true;
    if (on && ctr) { const c = ctr.by[id]; if (!(c && c.ok === c.n) && !(await confirmBox(ctr.C('openQ'), ctr.C('open'), false))) { x.checked = false; x.disabled = false; return; } }
    try { const o = ov(); o.books = o.books || {}; o.books[id] = { ...(o.books[id] || {}), hidden: !on }; await saveOv(o); H.renderFoot && H.renderFoot(); toast(A(on ? 'openedT' : 'shutT').replace('{b}', esc(L((H.book(id) || {}).title)))); }
    catch { x.checked = !on; toast(t('err.generic'), 'err'); }
    x.disabled = false; row.classList.toggle('shut', !x.checked); $('[data-st]', row).textContent = A(x.checked ? 'opened' : 'shut');
  });
}
function langInputs(name, val, tag = 'input', label = '') {
  return LANGS.map(l => `<div class="field"><label>${label || A(name === 'title' ? 'name' : name)} (${l.toUpperCase()})</label>${tag === 'textarea' ? `<textarea class="textarea" data-f="${name}.${l}" rows="3">${esc((val || {})[l] || '')}</textarea>` : `<input class="input" data-f="${name}.${l}" value="${esc((val || {})[l] || '')}">`}</div>`).join('');
}
function readFields(scope) { const o = {}; $$('[data-f]', scope).forEach(el => { const [a, b] = el.dataset.f.split('.'); const v = el.type === 'checkbox' ? el.checked : el.value.trim(); if (b) { o[a] = o[a] || {}; o[a][b] = v; } else o[a] = v; }); return o; }
function editBook(box, b) {
  const ed = $('[data-ed]', box); const isNew = !b;
  const off = (k) => (b ? (state.catalog.offers[b.id + ':' + k] || {}).price : '') || '';
  ed.innerHTML = `<div class="card card-pad"><h2 style="font-size:22px;margin-bottom:16px">${isNew ? A('addBook') : esc(L(b.title))}</h2>
    <div class="form-grid">
      ${isNew ? `<div class="field full"><label>${A('newId')}</label><input class="input" data-f="id" pattern="[a-z0-9-]+"></div>` : ''}
      <div class="field"><label>${A('kind')}</label><select class="select" data-f="kind">${['qollanma', 'uslubiy', 'darslik', 'kurs'].map(k => `<option value="${k}" ${(b ? b.kind : 'qollanma') === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
      <div class="field"><label>${A('accent')}</label><input class="input" type="color" data-f="accent" value="${esc(b ? b.accent || '#F59E1B' : '#3E63DD')}" style="padding:4px"></div>
      ${langInputs('title', b && b.title)}
      ${langInputs('kindLabel', b ? b.kindLabel : { uz: 'Öquv qöllanma', ru: 'Учебное пособие', en: 'Textbook' }, 'input', A('kind'))}
      <div class="field full"><label>${A('authors')}</label><input class="input" data-f="authors" value="${esc(b ? (b.authors || []).join(', ') : '')}"></div>
      ${!isNew && state.api.admin.saveAuthor ? `<div class="field full"><label>${A('auPhoto')}</label><div class="au-ed" data-au></div><p class="small muted" style="margin-top:6px">${A('auS')}</p></div>` : ''}
      ${langInputs('about', b && b.about, 'textarea')}
      <div class="field"><label>${A('cover')}</label><input class="input" data-f="cover" value="${esc(b ? b.cover || '' : '')}" placeholder="https://… yoki assets/img/…"></div>
      <div class="field"><label>${t('book.pages')}</label><input class="input" type="number" data-f="pages" value="${esc(b ? b.pages || '' : '')}"></div>
      <div class="field"><label>${t('offer.ebook')}, ${cur()}</label><input class="input" type="number" step="1000" data-f="p_ebook" value="${off('ebook')}"></div>
      <div class="field"><label>${t('offer.full')}, ${cur()}</label><input class="input" type="number" step="1000" data-f="p_full" value="${off('full')}"></div>
    </div>
    <div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary" data-sv>${t('save')}</button>${!isNew && b._new ? `<button class="btn btn-danger" data-rm>${t('delete')}</button>` : ''}</div>
    ${isNew ? '' : `<h3 style="font-size:18px;margin:28px 0 12px">${A('units')}</h3><div class="card list" data-units></div><button class="btn btn-ghost btn-sm" style="margin-top:12px" data-nu>${icon('plus', 'ico-sm')} ${A('addUnit')}</button>${state.api.admin.saveQuiz ? `<h3 style="font-size:18px;margin:28px 0 12px">${A('quizT')}</h3><div class="qz-ad" data-quiz></div>` : ''}`}</div>`;
  ed.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const paintUnits = () => {
    const bb = H.book(b.id); const list = $('[data-units]', ed); if (!list) return;
    list.innerHTML = bb.units.map(u => `<div class="row" style="grid-template-columns:40px 1fr auto auto"><b class="mono">${u.n}</b><div class="t"><b>${esc(L(u.title))}</b><span>${u.minutes || 0} ${t('unit.min', { n: '' }).trim()}${u.lab ? ', ' + t('unit.lab') : ''}</span></div>
      <label class="switch" title="${A('free')}"><input type="checkbox" data-free="${u.n}" ${u.free ? 'checked' : ''}><span></span></label>
      <button class="btn btn-sm btn-ghost" data-eu="${u.n}">${icon('edit', 'ico-sm')}</button></div>`).join('');
    $$('[data-free]', list).forEach(x => x.onchange = async () => { const o = ov(); o.books[b.id] = o.books[b.id] || {}; o.books[b.id].units = o.books[b.id].units || {}; o.books[b.id].units[x.dataset.free] = { ...(o.books[b.id].units[x.dataset.free] || {}), free: x.checked }; await saveOv(o); toast(A('saved')); });
    $$('[data-eu]', list).forEach(x => x.onclick = () => editUnit(H.book(b.id), H.unitOf(H.book(b.id), x.dataset.eu), paintUnits));
  };
  const au = $('[data-au]', ed); if (au) {
    const setAu = async (data, name) => { const r = await state.api.admin.saveAuthor(b.id, data); const o = ov(); o.books = o.books || {}; const x = o.books[b.id] = { ...(o.books[b.id] || {}) }; x.author = { ...(x.author || b.author || {}), v: r.v, ...(name ? { name } : {}) }; await saveOv(o); b = H.book(b.id) || b; toast(A('saved')); paintAu(); };
    const paintAu = () => {
      const a = (H.book(b.id) || b).author || {};
      au.innerHTML = `${a.v ? `<img src="api/author?book=${esc(b.id)}&v=${Number(a.v)}" alt="">` : `<span class="au-no">${icon('users')}</span>`}<div><input class="input" data-aun value="${esc(L(a.name) || (b.authors || []).join(', '))}" aria-label="${A('auName')}"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><label class="btn btn-ghost btn-sm">${icon('upload', 'ico-sm')} ${A('auPick')}<input type="file" accept="image/*" data-aup hidden></label>${a.v ? `<button type="button" class="btn btn-ghost btn-sm" data-aux>${A('auDel')}</button>` : ''}</div></div>`;
      const name = () => $('[data-aun]', au).value.trim(); $('[data-aun]', au).onchange = async () => { if (!a.v) return; const o = ov(); o.books = o.books || {}; o.books[b.id] = { ...(o.books[b.id] || {}), author: { ...a, name: name() } }; await saveOv(o); toast(A('saved')); };
      $('[data-aup]', au).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const im = await createImageBitmap(f), k = Math.min(1, 640 / im.width), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', .84); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', .86); await setAu(d, name()); } catch { toast(t('err.generic'), 'err'); } };
      const x = $('[data-aux]', au); if (x) x.onclick = async () => { if (!await confirmBox(A('auDelQ'))) return; try { await setAu(null); } catch { toast(t('err.generic'), 'err'); } };
    }; paintAu();
  }
  const qb = $('[data-quiz]', ed); if (qb) {
    const paintQ = () => {
      const c = H.book(b.id).units.map(u => state.api.quiz.count(b.id, u.n)).filter(Boolean), sum = c.reduce((a, x) => a + x, 0);
      qb.innerHTML = `<p class="muted">${sum ? A('quizN').replace('{m}', c.length).replace('{q}', sum) : A('quizNo')}</p><div><label class="btn btn-ghost btn-sm">${icon('upload', 'ico-sm')} ${A('quizUp')}<input type="file" accept=".json,application/json" class="sr" data-qf></label>${sum ? `<button type="button" class="btn btn-ghost btn-sm" data-qx>${t('delete')}</button>` : ''}</div>`;
      $('[data-qf]', qb).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return toast(A('quizBad'), 'err', 5000); }
        try { await state.api.admin.saveQuiz(b.id, j); toast(A('quizOk')); paintQ(); } catch (x) { toast(x.code === 'book' ? A('quizBook').replace('{b}', (j && j.book) || '?') : x.code === 'topic' ? A('quizTopic').replace('{n}', (x.data && x.data.n) || '?') : ['file', 'arg'].includes(x.code) ? A('quizBad') : t('err.generic'), 'err', 5000); e.target.value = ''; }
      };
      const x = $('[data-qx]', qb); if (x) x.onclick = async () => { if (!await confirmBox(A('quizDelQ'))) return; try { await state.api.admin.saveQuiz(b.id, null); paintQ(); } catch { toast(t('err.generic'), 'err'); } };
    }; paintQ();
  }
  if (!isNew) { paintUnits(); $('[data-nu]', ed).onclick = () => editUnit(H.book(b.id), null, paintUnits); }
  $('[data-sv]', ed).onclick = async () => {
    const f = readFields(ed); const id = isNew ? (f.id || '').toLowerCase().replace(/[^a-z0-9-]/g, '') : b.id;
    if (!id || !f.title || !f.title.uz) return toast(t('err.generic'), 'err');
    if (isNew && H.book(id)) return toast(t('err.generic'), 'err');
    const o = ov(); o.books = o.books || {}; o.offers = o.offers || {};
    const patch = { id, kind: f.kind, accent: f.accent, title: f.title, kindLabel: f.kindLabel, authors: f.authors.split(',').map(s => s.trim()).filter(Boolean), about: f.about, cover: f.cover || null, pages: Number(f.pages) || null, offers: [f.p_ebook && 'ebook', f.p_full && 'full'].filter(Boolean) };
    if (isNew) Object.assign(patch, { _new: true, org: { uz: 'Muhammad al-Xorazmiy nomidagi TATU', ru: 'ТУИТ имени Мухаммада аль-Хорезми', en: 'Muhammad al-Khwarizmi TUIT' }, year: new Date().getFullYear(), lang: 'uz', units: [], blocks: [], stats: {} });
    o.books[id] = { ...(o.books[id] || {}), ...patch };
    if (f.p_ebook) o.offers[id + ':ebook'] = { price: Number(f.p_ebook), includes: ['text'] };
    if (f.p_full) o.offers[id + ':full'] = { price: Number(f.p_full), includes: ['text', 'video'] };
    await saveOv(o); toast(A('saved')); books(box); setTimeout(() => editBook(box, H.book(id)), 0);
  };
  const rm = $('[data-rm]', ed); if (rm) rm.onclick = async () => { if (!await confirmBox(A('deleteQ'))) return; const o = ov(); o.books[b.id] = { ...o.books[b.id], _deleted: true }; await saveOv(o); books(box); };
}
async function editUnit(b, u, after) {
  const isNew = !u; const n = isNew ? (Math.max(0, ...b.units.map(x => x.n)) + 1) : u.n;
  const existing = isNew ? '' : (state.api.admin.getContent ? (await state.api.admin.getContent(b.id, n)) || '' : '');
  const m = modal(`<h2>${isNew ? A('addUnit') : unitLbl(b, n)}</h2><div class="stack" style="display:grid;gap:12px;margin-top:12px">
    ${langInputs('title', u && u.title)}
    <div class="form-grid"><div class="field"><label>${A('minutes')}</label><input class="input" type="number" data-f="minutes" value="${u ? u.minutes || '' : ''}"></div>
      <label class="check" style="align-self:end"><input type="checkbox" data-f="free" ${u && u.free ? 'checked' : ''}><span>${A('free')}</span></label></div>
    <div class="field"><label>${A('idea')}</label><textarea class="textarea" data-f="idea" rows="2">${esc(u ? u.idea || '' : '')}</textarea></div>
    <div class="form-grid"><div class="field"><label>${A('labT')}</label><input class="input" data-f="labT" value="${esc(u && u.lab ? u.lab.title : '')}"></div><div class="field"><label>${A('lab')}</label><input class="input" data-f="labU" value="${esc(u && u.lab ? u.lab.url : '')}"></div></div>
    <div class="field"><label>${A('content')}</label><textarea class="textarea" data-c rows="10" placeholder="# …">${esc(existing)}</textarea></div>
    <label class="btn btn-ghost btn-sm" style="justify-self:start">${icon('upload', 'ico-sm')} ${A('upload')}<input type="file" accept=".html,.htm,.md,.txt" data-file hidden></label>
    <div class="note">${icon('shield')}<span>${A('contentNote')}</span></div>
    <button class="btn btn-primary" data-sv>${t('save')}</button></div>`, { wide: true });
  $('[data-file]', m.el).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; $('[data-c]', m.el).value = await f.text(); };
  $('[data-sv]', m.el).onclick = async () => {
    const f = readFields(m.el); if (!f.title || !f.title.uz) return toast(t('err.generic'), 'err');
    let html = $('[data-c]', m.el).value.trim();
    if (html && !/^\s*</.test(html)) { const { marked } = await import('../vendor/marked.esm.js'); html = marked.parse(html); }
    const o = ov(); o.books = o.books || {}; o.books[b.id] = o.books[b.id] || {}; o.books[b.id].units = o.books[b.id].units || {};
    const patch = { n, title: f.title, free: !!f.free, minutes: Number(f.minutes) || (html ? Math.max(3, Math.round(html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 160)) : 5), idea: f.idea, lab: f.labU ? { title: f.labT || t('lab.title'), url: f.labU } : (u ? u.lab : null) };
    if (isNew) Object.assign(patch, { _new: true, block: 0, outcomes: [], keywords: [], sections: [], preview: '', figures: 0, examples: 0, videos: [], audio: null, test: null });
    o.books[b.id].units[n] = { ...(o.books[b.id].units[n] || {}), ...patch };
    if (html) await state.api.admin.saveContent(b.id, n, html, !!f.free);
    await saveOv(o); m.close(); toast(A('saved')); after && after();
  };
}
const unitLbl = (b, n) => t(b.kind === 'uslubiy' ? 'unit.nU' : 'unit.n', { n });

// ---------- videolar
const fmtSize = (n) => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : n >= 1e6 ? Math.round(n / 1e6) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const AV = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace(`{${a}}`, b), A(k));
// yuklaş navbati sahifa almaşsa ham davom etadi
const UP = { q: [], busy: false, files: null, box: null };
const upErr = (c) => A({ admin: 'upE_admin', auth: 'upE_admin', csrf: 'upE_admin', type: 'upE_type', disk: 'upE_disk', readonly: 'upE_readonly', file: 'upE_file', abort: 'upE_abort' }[c] || 'upE_net');
addEventListener('beforeunload', (e) => { if (UP.q.some(x => x.st === 'up' || x.st === 'wait')) { e.preventDefault(); e.returnValue = A('upLeave'); } });
function upTarget(file, only, bid) {
  const name = (file.webkitRelativePath || file.name).toLowerCase(), base = name.split('/').pop(), vtt = /\.vtt$/.test(base); if (!/\.(mp4|vtt)$/.test(base)) return { bad: 'type' };
  const vs = allV().filter(v => v.file && (!bid || v.book === bid)); if (only) return { v: only, vtt };
  const bn = (s) => String(s).split('/').pop().toLowerCase(); let v = vs.filter(x => bn(vtt ? x.vttFile || x.file.replace(/\.mp4$/, '.vtt') : x.file) === base); if (v.length === 1) return { v: v[0], vtt };
  const m = /(\d{1,2})\s*[-_ ]*dars.*?(\d{1,2})\s*[-_ ]*qism/.exec(name) || /^(\d{1,2})[-_.](\d{1,2})(?!\d)/.exec(base);
  v = m ? vs.filter(x => /^\d+-dars\//.test(x.file) && x.lesson === Number(m[1]) && x.part === Number(m[2])) : []; return v.length === 1 ? { v: v[0], vtt } : { ask: true, vtt };
}
const clipLen = (file) => new Promise((ok) => { const v = document.createElement('video'), u = URL.createObjectURL(file); const end = (x) => { URL.revokeObjectURL(u); ok(x); }; v.preload = 'metadata'; v.onloadedmetadata = () => end(v.duration || 0); v.onerror = () => end(0); setTimeout(() => end(0), 6000); v.src = u; });
async function upAdd(list, only, bid) {
  for (const file of list) {
    const tg = upTarget(file, only, bid); const it = { file, st: tg.bad ? 'err' : tg.ask ? 'ask' : 'wait', err: tg.bad, v: tg.v, vtt: tg.vtt, done: 0, t0: 0 };
    if (it.v && !it.vtt && it.st === 'wait') { const f = UP.files && UP.files.files.find(x => x.id === it.v.id); if (f && f.mp4 && !only && list.length === 1 && !await confirmBox(A('upReplace'), A('upReplaceOk'), false)) continue; }
    UP.q.push(it);
  }
  upPaint(); upRun();
}
async function upRun() {
  if (UP.busy) return; const it = UP.q.find(x => x.st === 'wait'); if (!it) return; UP.busy = true;
  it.st = 'up'; it.ctl = new AbortController(); it.t0 = Date.now(); it.base = null; const rel = it.vtt ? it.v.vttFile || it.v.file.replace(/\.mp4$/, '.vtt') : it.v.file; upPaint();
  try {
    const f = UP.files && UP.files.files.find(x => x.id === it.v.id); const len = it.vtt ? 0 : await clipLen(it.file);
    await state.api.admin.uploadVideo(rel, it.file, { chunk: (UP.files && UP.files.chunk) || 6e6, signal: it.ctl.signal, from: it.from || 0, onProgress: (n) => { if (it.base == null) { it.base = n; it.t0 = Date.now(); } it.done = n; upTick(it); } });
    it.st = 'done'; it.done = it.file.size;
    if (len > 1 && Math.abs(len - (it.v.duration || 0)) > 1.5) { const o = ov(); o.videos = o.videos || {}; o.videos[it.v.id] = { ...(o.videos[it.v.id] || {}), duration: Math.round(len) }; await saveOv(o); }
  } catch (e) { it.st = 'err'; it.err = e.code || 'net'; it.from = 0; }
  UP.busy = false; upPaint(); upFiles(); upRun();
}
const upInfo = (it) => { const p = Math.floor(it.done / it.file.size * 100), dt = (Date.now() - it.t0) / 1000, sp = dt > 1 && it.done > (it.base || 0) ? (it.done - (it.base || 0)) / dt : 0; return `${p}%, ${fmtSize(it.done)} / ${fmtSize(it.file.size)}${sp ? `, ${fmtSize(sp)}/s, ${fmtDur(Math.round((it.file.size - it.done) / sp))}` : ''}`; };
function upTick(it) { const i = UP.q.indexOf(it), r = UP.box && UP.box.isConnected && $(`[data-up="${i}"]`, UP.box); if (!r) return; $('.up-bar i', r).style.width = (it.done / it.file.size * 100) + '%'; $('[data-inf]', r).textContent = upInfo(it); }
function upPaint() {
  const el = UP.box && UP.box.isConnected && $('[data-upq]', UP.box); if (!el) return;
  const nm = (v) => v ? `${v.lesson ? `${v.lesson}-${v.part}. ` : ''}${esc(v.title)}${v.book && allV().some(x => x.book !== v.book && x.lesson === v.lesson && x.lesson) ? ` (${esc(L((H.book(v.book) || {}).title))})` : ''}` : '';
  el.innerHTML = UP.q.map((it, i) => `<div class="up-row ${it.st}" data-up="${i}"><div class="up-n"><b>${esc(it.file.name)}</b><span class="small muted">${it.st === 'ask' ? '' : nm(it.v)}${it.vtt && it.v ? `, ${A('upSub')}` : ''}</span></div>
    ${it.st === 'ask' ? `<select class="select" data-pick><option value="">${A('upTo')}</option>${allV().filter(v => v.file).map(v => `<option value="${esc(v.id)}">${nm(v)}</option>`).join('')}</select>` : `<div class="up-bar"><i style="width:${it.done / it.file.size * 100}%"></i></div>`}
    <span class="small" data-inf>${it.st === 'up' ? upInfo(it) : it.st === 'done' ? A('upDone') : it.st === 'err' ? esc(upErr(it.err)) : it.st === 'ask' ? '' : A('upWait')}</span>
    ${it.st === 'up' ? `<button class="btn btn-sm btn-ghost" data-stop>${A('upStop')}</button>` : it.st === 'err' && it.err !== 'type' ? `<button class="btn btn-sm btn-ghost" data-again>${A('upRetry')}</button>` : `<button class="icon-btn" data-rm aria-label="${t('close')}">${icon('x', 'ico-sm')}</button>`}</div>`).join('');
  $$('[data-up]', el).forEach(r => { const it = UP.q[r.dataset.up]; const on = (s, f) => { const b = $(s, r); if (b) b.onclick = f; }; on('[data-stop]', () => it.ctl.abort()); on('[data-again]', () => { const f = UP.files && UP.files.files.find(x => x.id === it.v.id); it.from = !it.vtt && f ? f.part : 0; it.st = 'wait'; upPaint(); upRun(); }); on('[data-rm]', () => { UP.q.splice(UP.q.indexOf(it), 1); upPaint(); }); const s = $('[data-pick]', r); if (s) s.onchange = () => { it.v = allV().find(v => v.id === s.value); if (it.v) { it.st = 'wait'; upPaint(); upRun(); } }; });
}
async function upFiles() {
  if (!state.api.admin.videoFiles) return; try { UP.files = await state.api.admin.videoFiles(); } catch { return; } const box = UP.box; if (!box || !box.isConnected) return;
  const fr = $('[data-free-sp]', box); if (fr) fr.textContent = UP.files.writable ? AV('upFree', { n: fmtSize(UP.files.free) }) : upErr('readonly');
  $$('[data-vb]', box).forEach(sec => { const need = allV().filter(v => (v.book || '') === sec.dataset.vb && v.file && !(v.free && v.src)), have = need.filter(v => { const f = UP.files.files.find(x => x.id === v.id); return f && f.mp4; }).length, el = $('[data-vbs]', sec); if (el) el.innerHTML = need.length ? `, <span class="${have < need.length ? 'vb-w' : ''}">${have === need.length ? A('vbAll') : AV('vbSome', { k: have, n: need.length })}</span>` : ''; });
  $$('[data-file]', box).forEach(td => { const f = UP.files.files.find(x => x.id === td.dataset.file), v = allV().find(x => x.id === td.dataset.file); if (!f) { td.innerHTML = '<span class="small muted">—</span>'; return; }
    td.innerHTML = f.mp4 ? `<b>${fmtSize(f.mp4.size)}</b><div class="small muted">${fmtDate(f.mp4.mtime)}, ${f.vtt ? A('upSub') : A('upNoSub')}</div>` : `<span class="badge ${v && v.free && v.src ? 'badge-free' : 'badge-warn'}">${v && v.free && v.src ? A('upPub') : A('upNone')}</span>${f.part ? `<div class="small muted">${fmtSize(f.part)}</div>` : ''}`; });
}
const VOPEN = new Set(); // yoyilgan kitoblar (sahifa almaşsa ham eslab qolinadi)
function videos(box) {
  const vs = allV(), can = !!state.api.admin.uploadVideo; UP.box = box;
  const ids = [...new Set(vs.map(v => v.book || ''))], rank = (id) => { const i = allB().findIndex(b => b.id === id); return i < 0 ? 999 : i; };
  const groups = ids.sort((a, b) => rank(a) - rank(b)).map(id => [allB().find(b => b.id === id) || null, vs.filter(v => (v.book || '') === id)]);
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('videos')}</h1><button class="btn btn-ghost btn-sm" data-new>${icon('plus', 'ico-sm')} ${A('addVideo')}</button></div>
    ${can ? `<div class="card up-drop" data-drop>${icon('upload', 'ico-lg')}<div><b>${A('upT')}</b><p class="small muted">${A('upS')}</p><p class="small muted" data-free-sp></p></div><button class="btn btn-primary" data-choose>${A('upPick')}</button><input type="file" accept=".mp4,.vtt,video/mp4,text/vtt" multiple hidden data-inp><input type="file" accept=".mp4,.vtt,video/mp4,text/vtt" multiple hidden data-one><input type="file" accept=".mp4,.vtt,video/mp4,text/vtt" multiple hidden data-inb></div><div class="up-q" data-upq></div>` : ''}
    <p class="muted small" style="margin:4px 0 14px;max-width:74ch">${A('vidS')}</p>
    ${groups.map(([bk, xs]) => { const id = bk ? bk.id : '', open = VOPEN.has(id), on = !(bk && bk.videosOff); return `<section class="card vb ${on ? '' : 'shut'}" data-vb="${esc(id)}">
      <div class="vb-h"><button type="button" class="vb-t" data-tg aria-expanded="${open}"><span class="vb-c">${bk ? H.coverHtml(bk) : ''}</span><span class="vb-n"><b>${esc(bk ? L(bk.title) : A('videos'))}</b><span>${AV('vbN', { n: xs.length })}, ${AV('vbFree', { n: xs.filter(v => v.free).length })}<span data-vbs></span></span>${bk && bk.hidden ? `<span class="badge badge-lock">${icon('lock')} ${A('vbShut')}</span>` : ''}</span><i class="vb-i" aria-hidden="true"></i></button>
        ${can ? `<button type="button" class="btn btn-sm btn-ghost" data-upbook="${esc(id)}">${icon('upload', 'ico-sm')} ${A('vbUp')}</button>` : ''}
        ${bk ? `<label class="bk-sw"><span data-st>${A(on ? 'opened' : 'shut')}</span><span class="switch"><input type="checkbox" role="switch" data-vbook="${esc(id)}" aria-label="${A('onSite')}: ${esc(L(bk.title))}" ${on ? 'checked' : ''}><span></span></span></label>` : ''}</div>
      <div class="vb-l" ${open ? '' : 'hidden'}>${xs.map(v => `<div class="vbr ${v.off ? 'off' : ''}" data-vr="${esc(v.id)}"><img src="${esc(v.poster)}" alt="" loading="lazy"><div class="vbr-t"><b>${esc(v.title)}</b><span class="small muted">${v.lesson ? `${v.lesson}.${v.part}, ` : ''}${fmtDur(v.duration)}</span></div>
        ${can ? `<div class="vbr-f" data-file="${esc(v.id)}"><span class="small muted">…</span></div>` : '<div></div>'}
        <label class="vbr-s"><span class="switch"><input type="checkbox" role="switch" data-on="${esc(v.id)}" aria-label="${A('onSite')}: ${esc(v.title)}" ${v.off ? '' : 'checked'}><span></span></span><small>${A('onSite')}</small></label>
        <label class="vbr-s"><span class="switch"><input type="checkbox" role="switch" data-free="${esc(v.id)}" aria-label="${A('free')}: ${esc(v.title)}" ${v.free ? 'checked' : ''}><span></span></span><small>${A('free')}</small></label>
        <div class="vbr-a">${can && v.file ? `<button class="btn btn-sm btn-ghost" data-upone="${esc(v.id)}" aria-label="${A('upT')}: ${esc(v.title)}" title="${A('upT')}">${icon('upload', 'ico-sm')}</button>` : ''}<button class="btn btn-sm btn-ghost" data-edit="${esc(v.id)}" aria-label="${A('edit')}: ${esc(v.title)}" title="${A('edit')}">${icon('edit', 'ico-sm')}</button></div></div>`).join('')}</div></section>`; }).join('')}`;
  const setV = async (x, patch) => { x.disabled = true; try { const o = ov(); o.videos = o.videos || {}; o.videos[x.dataset.on || x.dataset.free] = { ...(o.videos[x.dataset.on || x.dataset.free] || {}), ...patch }; await saveOv(o); toast(A('saved')); } catch { x.checked = !x.checked; toast(t('err.generic'), 'err'); } x.disabled = false; };
  $$('[data-free]', box).forEach(x => x.onchange = () => setV(x, { free: x.checked }));
  $$('[data-on]', box).forEach(x => x.onchange = async () => { await setV(x, { off: !x.checked }); x.closest('.vbr').classList.toggle('off', !x.checked); });
  $$('[data-tg]', box).forEach(x => x.onclick = () => { const sec = x.closest('.vb'), id = sec.dataset.vb, o = !VOPEN.has(id); o ? VOPEN.add(id) : VOPEN.delete(id); x.setAttribute('aria-expanded', o); $('.vb-l', sec).hidden = !o; });
  $$('[data-vbook]', box).forEach(x => x.onchange = async () => {
    const id = x.dataset.vbook, sec = x.closest('.vb'), on = x.checked; x.disabled = true;
    try { const o = ov(); o.books = o.books || {}; o.books[id] = { ...(o.books[id] || {}), videosOff: !on }; await saveOv(o); toast(A(on ? 'vbOn' : 'vbOff').replace('{b}', esc(L((H.book(id) || {}).title)))); } catch { x.checked = !on; toast(t('err.generic'), 'err'); }
    x.disabled = false; sec.classList.toggle('shut', !x.checked); $('[data-st]', sec).textContent = A(x.checked ? 'opened' : 'shut');
  });
  $('[data-new]', box).onclick = () => editVideo(box, null);
  $$('[data-edit]', box).forEach(x => x.onclick = () => editVideo(box, allV().find(v => v.id === x.dataset.edit)));
  if (!can) return;
  const inp = $('[data-inp]', box), one = $('[data-one]', box), drop = $('[data-drop]', box); let target = null;
  $('[data-choose]', box).onclick = () => inp.click(); inp.onchange = () => { upAdd([...inp.files]); inp.value = ''; };
  $$('[data-upone]', box).forEach(b => b.onclick = () => { target = allV().find(v => v.id === b.dataset.upone); one.click(); }); one.onchange = () => { upAdd([...one.files], target); one.value = ''; };
  let bid = ''; const byB = $('[data-inb]', box); $$('[data-upbook]', box).forEach(b => b.onclick = () => { bid = b.dataset.upbook; byB.click(); }); byB.onchange = () => { upAdd([...byB.files], null, bid); byB.value = ''; };
  for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }); for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); });
  drop.addEventListener('drop', (e) => upAdd([...e.dataTransfer.files]));
  upPaint(); upFiles();
}
function editVideo(box, v) {
  const isNew = !v;
  const m = modal(`<h2>${isNew ? A('addVideo') : esc(v.title)}</h2><div class="form-grid" style="margin-top:12px">
    <div class="field full"><label>${A('name')}</label><input class="input" data-f="title" value="${esc(v ? v.title : '')}"></div>
    <div class="field"><label>${A('books')}</label><select class="select" data-f="book">${allB().map(b => `<option value="${esc(b.id)}" ${v && v.book === b.id ? 'selected' : ''}>${esc(L(b.title))}</option>`).join('')}</select></div>
    <div class="field"><label>${A('unit')}</label><input class="input" type="number" data-f="unit" value="${v ? v.unit : ''}"></div>
    <div class="field"><label>${A('lesson')}</label><input class="input" type="number" data-f="lesson" value="${v ? v.lesson : ''}"></div>
    <div class="field"><label>${A('part')}</label><input class="input" type="number" data-f="part" value="${v ? v.part : ''}"></div>
    <div class="field"><label>${A('duration')}</label><input class="input" type="number" data-f="duration" value="${v ? v.duration : ''}"></div>
    <label class="check" style="align-self:end"><input type="checkbox" data-f="free" ${v && v.free ? 'checked' : ''}><span>${A('free')}</span></label>
    <div class="field full"><label>${A('src')}</label><input class="input" data-f="src" value="${esc(v ? v.src || '' : '')}"></div>
    <div class="field full"><label>${A('poster')}</label><input class="input" data-f="poster" value="${esc(v ? v.poster || '' : '')}"></div>
    <button class="btn btn-primary full" data-sv>${t('save')}</button></div>`, { wide: true });
  $('[data-sv]', m.el).onclick = async () => {
    const f = readFields(m.el); if (!f.title) return;
    const id = v ? v.id : 'v' + Date.now().toString(36);
    const o = ov(); o.videos = o.videos || {};
    o.videos[id] = { ...(o.videos[id] || {}), id, title: f.title, book: f.book, unit: Number(f.unit) || 0, lesson: Number(f.lesson) || 0, part: Number(f.part) || 1, duration: Number(f.duration) || 0, free: !!f.free, src: f.src || null, poster: f.poster || 'media/v/promo.webp', ...(isNew ? { _new: true, ...(f.src ? {} : { file: `${f.book}/${id}.mp4`, vttFile: `${f.book}/${id}.vtt` }) } : {}) };
    await saveOv(o); m.close(); toast(A('saved')); videos(box);
  };
}

// ---------- röyxatdan qidiriş: yangi va eski alifbo, kirill, apostrof farq qilmaydi (Şahnoza = Shaxnoza = Шахноза)
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
export const foldName = (s) => String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, c => CYR[c] ?? c).replace(/[ʻʼ'`’‘]/g, '').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş|sh/g, 's').replace(/ç|ch/g, 'c').replace(/h/g, 'x');
const findBar = (ph) => `<label class="find">${icon('search', 'ico-sm')}<input class="input" type="search" data-find placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off" spellcheck="false"></label>`;
function finder(box, rows, keys, q, none, onN) { // rows — körinadigan satrlar, keys — har biriga mos qidiruv matni
  const inp = $('[data-find]', box); if (!inp) return; const ks = keys.map(foldName), no = document.createElement('p'); no.className = 'find-no muted'; no.setAttribute('role', 'status'); no.hidden = true; rows[0].closest('.card').after(no);
  const go1 = () => { const w = foldName(inp.value).split(/\s+/).filter(Boolean); let n = 0; rows.forEach((r, i) => { const ok = w.every(x => ks[i].includes(x)); r.hidden = !ok; if (ok) n++; }); rows[0].closest('.card').hidden = !n; no.hidden = !!n; no.textContent = n ? '' : none; onN(n, w.length > 0); };
  inp.oninput = go1; if (q) { inp.value = q; go1(); }
}

// ---------- foydalanuvçilar
async function users(box, q = '') {
  const us = await state.api.admin.users(), bt = (id) => L((H.book(id) || {}).title || id), qv = () => ($('[data-find]', box) || {}).value || '';
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('users')} <span class="muted" style="font-size:18px" data-n>${us.length}</span></h1>${us.length ? findBar(A('findU')) : ''}</div>
    ${us.length ? `<div class="card tbl-wrap"><table class="tbl tbl-cards tbl-us"><thead><tr><th>${t('acc.name')}</th><th>${t('acc.providers')}</th><th>${A('books')}</th><th>${t('acc.lastSeen', { t: '' }).replace(':', '').trim()}</th><th></th></tr></thead><tbody>
    ${us.map(u => `<tr><td class="w"><b>${esc(u.name || '—')}</b><div class="small muted">${esc(u.email || u.phone || '')}</div></td><td>${esc((u.providers || []).join(', '))}</td><td>${(u.books || []).map(b => `<span class="chip">${esc(b)}</span>`).join(' ') || '—'}</td><td class="small g">${u.lastSeen ? fmtAgo(u.lastSeen) : '—'}</td><td><button class="btn btn-sm btn-ghost" data-g="${esc(u.uid)}">${icon('key', 'ico-sm')} ${A('grant')}</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="card empty">${icon('users')}<h3>${A('none')}</h3></div>`}`;
  if (us.length) finder(box, $$('tbody tr', box), us.map(u => [u.name, u.email, u.phone, ...(u.books || []).flatMap(b => [b, bt(b)])].join(' ')), q, A('noHit'), (n, on) => { $('[data-n]', box).textContent = on ? `${n} / ${us.length}` : us.length; });
  $$('[data-g]', box).forEach(x => x.onclick = () => {
    const m = modal(`<h2>${A('grant')}</h2><div class="stack" style="display:grid;gap:12px;margin-top:12px"><select class="select" data-b>${allB().map(b => `<option value="${esc(b.id)}">${esc(L(b.title))}</option>`).join('')}</select><select class="select" data-o><option value="full">${t('offer.full')}</option><option value="ebook">${t('offer.ebook')}</option></select><div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn btn-primary" data-ok>${A('grant')}</button><button class="btn btn-danger" data-rv>${A('revoke')}</button></div></div>`);
    $('[data-ok]', m.el).onclick = async () => { await state.api.admin.grant(x.dataset.g, $('[data-b]', m.el).value, $('[data-o]', m.el).value); m.close(); toast(A('saved')); users(box, qv()); };
    $('[data-rv]', m.el).onclick = async () => { await state.api.admin.revoke(x.dataset.g, $('[data-b]', m.el).value); m.close(); toast(A('saved')); users(box, qv()); };
  });
}

// ---------- tölovlar
async function orders(box, q = '') {
  const os = (await state.api.admin.orders()).sort((a, b) => (b.status === 'pending' && b.method === 'card') - (a.status === 'pending' && a.method === 'card'));
  const ctx = state.api.contract ? await contrMod() : null;
  const wait = os.filter(o => o.status === 'pending' && o.method === 'card').length;
  const total = os.filter(o => o.status === 'paid').reduce((s, o) => s + (o.amount || 0), 0);
  // bitta ötkazma ikki sörovga işlatilmasin: şu karta va summa bilan 3 kun içida boşqa sörov bormi
  const twin = (o) => (o.payer && o.amount ? os.find(x => x.id !== o.id && x.payer === o.payer && x.amount === o.amount && x.status !== 'rejected' && Math.abs((x.payat || x.ts) - (o.payat || o.ts)) < 3 * 864e5) : null);
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('orders')}</h1>${os.length > 1 ? findBar(A('findO')) : ''}<span class="price">${fmtPrice(total)}<small>${cur()}</small></span></div>
    ${os.length ? `<div class="card ords">${os.map(o => { const b = H.book(o.bookId), act = o.status === 'pending' && o.method === 'card', tw = act ? twin(o) : null; return `<article class="ord ${act ? 'wait' : ''}">
      <div class="ord-w"><b class="ord-n">${esc(o.payname || (o.who || '—').replace(/ \([^)]*\)$/, ''))}</b>${o.payer ? `<span class="ord-c" title="${A('payer')}">•••• ${esc(o.payer)}</span>` : `<span class="small muted">${A('noCard')}</span>`}
        <span class="small muted">${A('account')}: ${esc(o.who || '—')}</span></div>
      <dl class="ord-t">${o.payat ? `<div><dt>${A('tPay')}</dt><dd>${fmtDT(o.payat)}</dd></div>` : ''}<div><dt>${A('tReq')}</dt><dd>${fmtDT(o.ts, true)}</dd></div>${o.done && !act ? `<div><dt>${A(o.status === 'paid' ? 'tOk' : 'tNo')}</dt><dd>${fmtDT(o.done, true)}</dd></div>` : ''}</dl>
      <div class="ord-s"><b class="price">${fmtPrice(o.amount)}<small>${cur()}</small></b>${o.status === 'paid' ? `<span class="badge badge-free">${t('acc.paid')}</span>` : act ? `<span class="badge badge-acc">${A('waiting')}</span>` : `<span class="ord-r"><span class="badge badge-lock">${esc(o.status === 'rejected' ? t('acc.rejected') : o.status)}</span>${o.status === 'rejected' && state.api.admin.deleteOrder ? `<button class="ord-del" data-del="${esc(o.id)}" aria-label="${A('ordDel')}" title="${A('ordDel')}">${icon('x')}</button>` : ''}</span>`}${o.test ? ' <span class="badge badge-acc">test</span>' : ''}</div>
      <div class="ord-b"><span>${esc(b ? L(b.title) : o.bookId)}, ${t('offer.' + o.offer)}${o.promo ? ` <span class="chip">${esc(o.promo)}</span>` : ''}</span><span class="mono small muted">${esc(o.id)}</span></div>
      ${state.api.contract ? `<div class="ord-g">${o.agr ? `<a href="api/contract/doc?id=${encodeURIComponent(o.agr.id)}" target="_blank" rel="noopener">${icon('checkc', 'ico-sm')} ${ctx.C('agrOk')}</a> <span class="small muted">${esc(o.agr.name)}, ${fmtDT(o.agr.ts, true)}</span>` : `<span class="small muted">${ctx.C('agrNo')}</span>`}</div>` : ''}
      ${tw ? `<p class="ord-x">${icon('info', 'ico-sm')} <span>${A('twin').replace('{id}', esc(tw.id)).replace('{t}', fmtDT(tw.payat || tw.ts))}</span></p>` : ''}
      ${act ? `<div class="ord-a"><button class="btn btn-primary btn-sm" data-ok="${esc(o.id)}">${icon('check', 'ico-sm')} ${A('confirm')}</button><button class="btn btn-ghost btn-sm" data-no="${esc(o.id)}">${A('reject')}</button></div>` : ''}</article>`; }).join('')}</div>` : `<div class="card empty">${icon('receipt')}<h3>${A('none')}</h3></div>`}`;
  const qv = () => ($('[data-find]', box) || {}).value || '', re = () => orders(box, qv());
  if (os.length > 1) finder(box, $$('.ord', box), os.map(o => [o.payname, o.who, o.payer, o.id, o.bookId, L((H.book(o.bookId) || {}).title || '')].join(' ')), q, A('noHitO'), () => { });
  const desc = (o) => [o.payname || o.who, o.payer && '•••• ' + o.payer, `${fmtPrice(o.amount)} ${cur()}`, o.payat && fmtDT(o.payat)].filter(Boolean).join(', ');
  $$('[data-del]', box).forEach(x => x.onclick = async () => { const o = os.find(z => z.id === x.dataset.del); if (!(await confirmBox(A('ordDelQ').replace('{d}', () => `${o.payname || (o.who || '—').replace(/ \([^)]*\)$/, '')}, ${fmtPrice(o.amount)} ${cur()}, ${fmtDT(o.ts)}`)))) return; x.disabled = true; try { await state.api.admin.deleteOrder(o.id); toast(A('ordDelOk')); } catch { toast(t('err.generic'), 'err'); } re(); });
  emit('wait');
  if (wait) $('h1', box).insertAdjacentHTML('afterend', `<span class="badge badge-acc">${A('waiting')}: ${wait}</span>`);
  $$('[data-ok]', box).forEach(x => x.onclick = async () => { const d = desc(os.find(z => z.id === x.dataset.ok)); if (!(await confirmBox(`${d}. ${A('confirmQ')}`, A('confirm'), false))) return; x.disabled = true; try { await state.api.admin.confirmOrder(x.dataset.ok); toast(A('confirmed')); } catch { toast(t('err.generic'), 'err'); } re(); });
  $$('[data-no]', box).forEach(x => x.onclick = async () => { if (!(await confirmBox(A('rejectQ'), A('reject')))) return; try { await state.api.admin.rejectOrder(x.dataset.no); } catch { toast(t('err.generic'), 'err'); } re(); });
}

// ---------- xavfsizlik: urinişlar jurnali va sizgan nusxa egasini aniqlaş
async function security(box) {
  let ev = []; try { ev = await state.api.admin.secEvents(); } catch { }
  const by = {}; ev.forEach(e => { by[e.type] = (by[e.type] || 0) + 1; });
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:8px">${A('sec')}</h1><p class="muted small" style="margin-bottom:18px;max-width:70ch">${A('secS')}</p>
    <div class="card card-pad"><h3 style="font-size:16px">${A('traceT')}</h3><p class="muted small" style="margin:6px 0 12px;max-width:70ch">${A('traceS')}</p>
      <textarea class="input allow-copy" data-leak rows="5" style="width:100%;resize:vertical"></textarea>
      <div style="display:flex;gap:12px;align-items:center;margin-top:10px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-trace>${icon('search', 'ico-sm')} ${A('traceBtn')}</button><div data-res class="small"></div></div></div>
    ${Object.keys(by).length ? `<div class="facts" style="margin:16px 0 0">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="fact"><b>${v}</b> ${esc(A('ev_' + k))}</span>`).join('')}</div>` : ''}
    ${ev.length ? `<div class="card tbl-wrap" style="margin-top:16px"><table class="tbl"><thead><tr><th></th><th>${A('secType')}</th><th>${A('traceWho')}</th><th>${A('secWhere')}</th></tr></thead><tbody>
      ${ev.map(e => `<tr><td class="small">${fmtAgo(e.ts)}</td><td><span class="chip">${esc(A('ev_' + e.type))}</span></td><td>${esc(e.user || (e.uid === 'anon' ? '—' : e.uid))}</td><td class="mono small">${esc(e.where || '')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty" style="margin-top:16px">${icon('shield')}<h3>${A('secNone')}</h3></div>`}`;
  $('[data-trace]', box).onclick = async () => {
    const v = $('[data-leak]', box).value, codes = fpDecode(v); if (v.length < 160) for (const m of v.matchAll(/\b([0-9a-f]{4})[-–— ]?([0-9a-f]{4})\b/gi)) codes.push((m[1] + m[2]).toLowerCase()); const res = $('[data-res]', box);
    if (!codes.length) { res.textContent = A('traceNo'); return; }
    let us = []; try { us = await state.api.admin.traceLeak(codes); } catch { }
    res.innerHTML = codes.map(c => { const u = us.find(x => x.fp === c); return `<div>${A('traceCode')}: <b class="mono">${esc(c.toUpperCase().replace(/(.{4})/, '$1-'))}</b> — ${u ? `${A('traceWho')}: <b>${esc(u.name || '—')}</b> ${esc(u.phone || u.email || '')}` : A('traceUnknown')}</div>`; }).join('');
  };
}

// ---------- promokodlar
async function promos(box) {
  const ps = await state.api.admin.promos();
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${A('promos')}</h1>
    <div class="card card-pad"><div class="form-grid">
      <div class="field"><label>${A('code')}</label><input class="input" data-f="code" placeholder="EXPO2026" style="text-transform:uppercase"></div>
      <div class="field"><label>${A('pct')}</label><input class="input" type="number" min="1" max="100" data-f="pct" value="20"></div>
      <div class="field"><label>${A('limit')}</label><input class="input" type="number" min="0" data-f="limit" value="0"></div>
      <div class="field"><label>${A('until')}</label><input class="input" type="date" data-f="until"></div>
      <div class="field full"><label>${A('books')}</label><select class="select" data-f="book"><option value="">${A('anyBook')}</option>${allB().map(b => `<option value="${esc(b.id)}">${esc(L(b.title))}</option>`).join('')}</select></div>
      <button class="btn btn-primary" data-add style="justify-self:start">${icon('plus', 'ico-sm')} ${t('add')}</button></div></div>
    <div class="card list" style="margin-top:16px">${ps.length ? ps.map(p => `<div class="row">${icon('gift')}<div class="t"><b class="mono">${esc(p.code)} <span class="badge badge-acc">−${p.pct}%</span></b><span>${p.book ? esc(L((H.book(p.book) || {}).title || p.book)) : A('anyBook')}, ${p.used || 0}${p.limit ? '/' + p.limit : ''} ${A('used')}${p.until ? ', ≤ ' + fmtDate(p.until) : ''}</span></div><button class="btn btn-sm btn-danger" data-del="${esc(p.code)}">${icon('trash', 'ico-sm')}</button></div>`).join('') : `<div class="empty">${A('none')}</div>`}</div>`;
  $('[data-add]', box).onclick = async () => {
    const f = readFields(box); const code = f.code.toUpperCase().replace(/[^A-Z0-9_-]/g, ''); const pct = Math.min(100, Math.max(1, Number(f.pct) || 0));
    if (code.length < 3) return toast(t('err.generic'), 'err');
    await state.api.admin.savePromo({ code, pct, limit: Number(f.limit) || 0, until: f.until ? new Date(f.until + 'T23:59:59').getTime() : null, book: f.book || null, used: 0 });
    toast(A('saved')); promos(box);
  };
  $$('[data-del]', box).forEach(x => x.onclick = async () => { await state.api.admin.deletePromo(x.dataset.del); promos(box); });
}

// ---------- sozlamalar
function settings(box) {
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${A('settings')}</h1>
    <div class="card card-pad"><div class="lbl">${A('mode')}</div><p style="font-size:18px;margin:6px 0 14px"><b>${state.api.mode === 'demo' ? A('modeDemo') : A('modeFb')}</b></p>
      ${state.api.mode === 'demo' ? `<div class="note">${icon('info')}<span><b>${A('setupT')}.</b> ${A('setupS')}</span></div><button class="btn btn-danger" style="margin-top:16px" data-reset>${icon('trash', 'ico-sm')} ${A('reset')}</button>` : ''}</div>${state.api.admin.health ? `<div class="card card-pad" style="margin-top:16px"><h3 style="font-size:17px">${A('hT')}</h3><dl class="health" data-health></dl></div>` : ''}`;
  if (state.api.admin.health) state.api.admin.health().then(h => {
    const el = $('[data-health]', box); if (!el) return; const sw = (v) => `<span class="badge ${v ? 'badge-free' : 'badge-lock'}">${A(v ? 'h_on' : 'h_off')}</span>`; const upt = h.up > 172800 ? Math.floor(h.up / 86400) + ' d' : h.up > 7200 ? Math.floor(h.up / 3600) + ' h' : Math.max(1, Math.floor(h.up / 60)) + ' min';
    el.innerHTML = [[A('h_google'), sw(h.google)], [A('h_phone'), sw(h.phone)], [A('h_tg'), sw(h.telegram) + (h.telegram ? ` <button class="btn btn-sm btn-ghost" data-tg>${A('h_test')}</button>` : `<p class="small muted">${A('h_tgS')}</p>`)], [A('h_vid'), `${AV('h_vidS', { a: h.videos - h.videosMissing, b: h.videos })}${h.videosMissing ? ` <a href="#/admin/videolar">${A('videos')}</a>` : ''}`], [A('h_free'), fmtSize(h.free)], [A('h_db'), fmtSize(h.db)], [A('h_backup'), h.backup || A('h_none')], [A('h_up'), `${upt}, Node ${esc(h.node)}`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const b = $('[data-tg]', el); if (b) b.onclick = async () => { b.disabled = true; try { const r = await state.api.admin.notifyTest(); r.ok ? toast(A('h_sent')) : toast(AV('h_fail', { w: r.why || '' }), 'err'); } catch { toast(t('err.generic'), 'err'); } b.disabled = false; };
  }).catch(() => { });
  const r = $('[data-reset]', box); if (r && state.api.admin.reset) r.onclick = async () => { if (await confirmBox(A('resetQ'))) { await state.api.admin.reset(); location.hash = '#/'; location.reload(); } };
}

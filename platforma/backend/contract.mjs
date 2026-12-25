// Shartnomalar: xaridor bilan (ommaviy oferta) va muallif bilan (asardan foydalaniş huquqi).
// Matnning yagona manbasi şu fayl: sayt uni API orqali oladi, tasdiqlangan nusxa bazada özgarmas holda saqlanadi.
import fs from 'node:fs';
import path from 'node:path';

export const BUYER_VER = '25.12.2026';
export const AUTHOR_VER = '25.12.2026';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// matn odatdagi lotin yozuvida yozilgan, ekranga yangi alifboda çiqadi (ism va sarlavhalar keyin qöyiladi, ularga tegilmaydi)
const nw = (s) => s.replace(/O‘/g, 'Ö').replace(/o‘/g, 'ö').replace(/G‘/g, 'Ğ').replace(/g‘/g, 'ğ').replace(/S[hH]/g, 'Ş').replace(/sh/g, 'ş').replace(/C[hH]/g, 'Ç').replace(/ch/g, 'ç').replace(/’/g, 'ʼ');
const fill = (s, v) => s.replace(/@(\w+)@/g, (m, k) => (k in v ? v[k] : m));
const money = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+$)/g, ' ');
export const stamp = (ts) => { const d = new Date(ts + 5 * 36e5).toISOString(); return `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)} ${d.slice(11, 19)}`; };
const rows = (r) => `<table class="ct-t"><tbody>${r.filter(x => x && x[1]).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
// bölimlar: [sarlavha, [bandlar]]; band ichida massiv bölsa — kiçik röyxat
const body = (secs) => secs.map(([h, ps], i) => `<h3>${i + 1}. ${h}</h3>${ps.map((p, j) => { const [a, li] = Array.isArray(p) ? p : [p]; return `<p><span class="ct-n">${i + 1}.${j + 1}.</span> ${a}</p>${li ? `<ul>${li.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`; }).join('')}`).join('');

// ================================================================ xaridor
const BUYER = {
  uz: {
    title: 'Raqamli materialga kirish huquqini berish shartnomasi (ommaviy oferta)',
    l: { seller: 'Sotuvchi', buyer: 'Xaridor', item: 'Material', offer: 'Tarif', price: 'Narx', ver: 'Tahrir', access: 'Kirish muddati', accessV: 'muddatsiz, Platforma ishlab turgan davrda', som: 'so‘m', ebook: 'Elektron kitob', full: 'To‘liq paket (matn va videolar)', contact: 'Murojaat uchun', addr: 'Manzil', reg: 'Ro‘yxatdan o‘tgan maqomi', sign: 'Elektron tasdiq', signName: 'Tasdiqlagan shaxs', signAcc: 'Hisob', signTime: 'Vaqt (Toshkent)', signDev: 'Qurilma', order: 'Buyurtma', print: 'Matnning nazorat kodi', gen: 'Tanlangan material va narx xarid oynasida ko‘rsatiladi' },
    secs: [
      ['Umumiy qoidalar', [
        'Ushbu hujjat Sotuvchining ommaviy ofertasi hisoblanadi. U O‘zbekiston Respublikasining Fuqarolik kodeksi hamda «Elektron tijorat to‘g‘risida»gi Qonuniga (O‘RQ-792) muvofiq tuzilgan.',
        'Xaridor ism va familiyasini yozib, ikkala belgini o‘zi qo‘yib, to‘lov so‘rovini yuborgan payt oferta qabul qilingan va shartnoma tuzilgan hisoblanadi. Tomonlar bu elektron tasdiqni qo‘l bilan imzolangan hujjatga teng deb tan oladi.',
        'So‘rov yuborilguncha Xaridor istalgan payt voz kechishi mumkin: xarid oynasini yopish kifoya.',
        'Xaridor shartnomani o‘qiganini, tushunganini va unga o‘z xohishi bilan rozi bo‘lganini tasdiqlaydi. Xaridor 18 yoshga to‘lgan yoki ota-onasi (vasiysi) roziligi bilan harakat qilayotgan bo‘lishi shart.',
      ]],
      ['Shartnoma predmeti', [
        'Sotuvchi Xaridorga «Expert» platformasida (keyingi o‘rinlarda — Platforma) Materialdan onlayn foydalanish uchun shaxsiy, boshqa shaxsga o‘tkazilmaydigan, mutlaq bo‘lmagan kirish huquqini beradi.',
        'Xaridor fayl, bosma nusxa yoki mualliflik huquqini sotib olmaydi. Materialni yuklab olish imkoniyati berilmaydi.',
        'Xaridor to‘lovdan oldin Materialning bepul mavzulari, mundarijasi, tavsifi va narxi bilan tanishganini hamda Material o‘ziga mos kelishini shular asosida o‘zi baholaganini tasdiqlaydi.',
        'Sertifikatni Platformaning o‘zi beradi. U davlat namunasidagi hujjat emas. Sotuvchi ishga joylashish, imtihon bahosi yoki daromadni va’da qilmaydi.',
      ]],
      ['Narx va to‘lov', [
        'Narx yuqoridagi jadvalda ko‘rsatilgan. Bank yoki to‘lov ilovasi oladigan komissiya Xaridor hisobidan to‘lanadi.',
        'To‘lov ko‘rsatilgan kartaga o‘tkazma bilan qilinadi. Xaridor karta egasining ismi, kartaning oxirgi 4 raqami va o‘tkazma vaqtini to‘g‘ri yozadi. Noto‘g‘ri ma’lumot tufayli yuzaga kelgan kechikish uchun Sotuvchi javob bermaydi.',
        'To‘lov kelib tushgani tekshirilgach kirish ochiladi. Bu eng kechi 3 ish kuni ichida bajariladi.',
        'Pul o‘tkazilmasdan yoki soxta ma’lumot bilan yuborilgan so‘rov rad etiladi, bunday hisob bloklanishi mumkin.',
        'Narxning keyinchalik pasayishi, chegirma yoki aksiya oldingi xaridni qayta hisoblashga asos bo‘lmaydi.',
      ]],
      ['Foydalanish tartibi', [
        'Hisobdan faqat Xaridorning o‘zi, bir vaqtda ko‘pi bilan ikkita qurilmada foydalanadi.',
        'Sotuvchi Materialning umumiy mazmunini saqlagan holda uni yangilashi, xatolarni tuzatishi, mavzu, test, video va simulyatsiyalarni almashtirishi mumkin.',
        'Texnik ishlar uchun qisqa muddatli to‘xtash shartnomani buzish hisoblanmaydi. Platforma faoliyati to‘xtatiladigan bo‘lsa, bu haqda kamida 30 kun oldin Platformada e’lon qilinadi.',
      ]],
      ['Taqiqlanadigan harakatlar', [
        ['Xaridorga quyidagilar taqiqlanadi:', ['Materialni nusxalash, chop etish, yuklab olish, skrinshot, foto yoki video orqali yozib olish;', 'uni to‘liq yoki qisman tarqatish, sotish, Telegram kanallari, ijtimoiy tarmoq, sayt yoki fayl almashish xizmatlariga joylash;', 'hisobni, kirish kodini yoki ochiq seansni boshqa shaxsga berish, bitta hisobdan birgalikda foydalanish;', 'himoya vositalari va suv belgisini chetlab o‘tish yoki olib tashlash, Materialni dastur yordamida ommaviy yig‘ish;', 'Materialdan sun’iy intellektni o‘qitish yoki pullik kurs yaratish uchun foydalanish.']],
        'Material ustida va ichida Xaridor hisobiga bog‘langan shaxsiy belgilar bo‘ladi. Ular tarqalgan nusxa qaysi hisobdan chiqqanini ko‘rsatadi. Xaridor bundan xabardor va bunga rozi.',
        'Qonunda ruxsat etilgan hajmda, muallif va manbani ko‘rsatib iqtibos keltirish taqiqlanmaydi.',
      ]],
      ['Javobgarlik', [
        'Xaridor 5-bo‘limni buzsa, Sotuvchi kirishni ogohlantirmasdan to‘xtatadi. Bunda qonun yo‘l qo‘ygan doirada to‘langan pul qaytarilmaydi.',
        'Huquq egalari qoidabuzardan yetkazilgan zararni yoki u olgan daromadni undirishni, shuningdek bazaviy hisoblash miqdorining 20 baravaridan 1000 baravarigacha kompensatsiya to‘lashni sud orqali talab qilishi mumkin («Mualliflik huquqi va turdosh huquqlar to‘g‘risida»gi Qonun, 65-modda).',
        'Xaridorning hisobi orqali bajarilgan harakatlar Xaridor bajargan hisoblanadi. Hisobga begona shaxs kirganini sezgan Xaridor darhol xabar berishi shart.',
        'Sotuvchi internet aloqasi, Xaridor qurilmasi, bank, Google, Telegram va boshqa uchinchi tomon xizmatlaridagi uzilishlar, yengib bo‘lmaydigan kuch holatlari hamda Xaridorning o‘quv natijalari uchun javob bermaydi.',
        'Sotuvchining javobgarligi Xaridor shu Material uchun haqiqatda to‘lagan summadan oshmaydi. Qonun bunday chegarani taqiqlagan hollar bundan mustasno.',
      ]],
      ['Pulni qaytarish', [
        'Kirish ochilgan payt xizmat to‘liq ko‘rsatilgan hisoblanadi. Shundan keyin fikr o‘zgargani, vaqt yetmagani, Material yoqmagani yoki undan foydalanilmagani sababli pul qaytarilmaydi.',
        ['Pul quyidagi hollarda qaytariladi:', ['to‘lov tushgan, lekin kirish 3 ish kuni ichida ochilmagan bo‘lsa;', 'bitta xarid uchun ikki marta yoki ortiqcha to‘langan bo‘lsa (ortiqcha qismi);', 'Material tavsifiga jiddiy mos kelmasa va Sotuvchi murojaatdan keyin 20 kun ichida kamchilikni tuzatmasa.']],
        'Asosli talab bo‘yicha pul 10 kun ichida to‘lov qilingan usulda qaytariladi va kirish yopiladi.',
        'Shartnoma Xaridorning «Iste’molchilarning huquqlarini himoya qilish to‘g‘risida»gi Qonunda berilgan va shartnoma bilan cheklab bo‘lmaydigan huquqlariga ta’sir qilmaydi.',
      ]],
      ['Elektron dalillar va shaxsiy ma’lumotlar', [
        'Tomonlar Platforma serveridagi yozuvlarni dalil sifatida tan oladi: tasdiqlangan shartnoma matni, tasdiq vaqti va hisobi, to‘lov so‘rovi, Materialga kirish hamda nusxalashga urinish qaydlari.',
        'Xaridor shartnomani bajarish uchun ismi, hisob ma’lumoti va to‘lov ma’lumotlari qayta ishlanishiga, jumladan O‘zbekistondan tashqaridagi serverda saqlanishiga rozi. Tartibi Maxfiylik siyosatida yozilgan.',
        'Shartnoma va to‘lov yozuvlari hisob o‘chirilgandan keyin ham qonunda belgilangan muddat davomida saqlanadi.',
      ]],
      ['Nizolar va yakuniy qoidalar', [
        'Xaridor e’tirozi bo‘lsa, avval Sotuvchiga yozma murojaat qiladi va dalillarini ilova qiladi. Sotuvchi 10 ish kuni ichida javob beradi.',
        'Kelishuvga erishilmasa, nizo O‘zbekiston Respublikasi qonunchiligiga muvofiq sudda ko‘riladi.',
        'Shartnomaning biror bandi haqiqiy emas deb topilsa, qolgan bandlari kuchda qoladi.',
        'Sotuvchi ofertani o‘zgartirishi mumkin. Yangi tahrir faqat keyingi xaridlarga qo‘llanadi, Xaridor tasdiqlagan nusxa esa o‘zgarmaydi va uning kabinetida turadi.',
        'Matnning o‘zbek tilidagi nusxasi asosiy hisoblanadi.',
      ]],
    ],
    key: ['Material faqat o‘zingiz uchun. Nusxalash, skrinshot qilish, tarqatish va hisobni boshqaga berish taqiqlanadi.', 'Qoida buzilsa, kirish yopiladi va sud orqali bazaviy hisoblash miqdorining 20 baravaridan 1000 baravarigacha kompensatsiya talab qilinishi mumkin.', 'Siz onlayn kirish huquqini olasiz. Fayl yoki bosma kitob berilmaydi.', 'Kirish ochilgach, pul faqat shartnomaning 7-bo‘limidagi hollarda qaytariladi. Avval bepul mavzularni ko‘rib chiqing.', 'Sertifikat davlat namunasidagi hujjat emas.'],
    ok: ['Shartnomani o‘qidim. Uning shartlariga, jumladan pulni qaytarish tartibiga o‘z xohishim bilan roziman.', 'Materialni nusxalash va tarqatish taqiqlanganini hamda buning uchun javobgar bo‘lishimni tushundim.'],
  },
  ru: {
    title: 'Договор о предоставлении доступа к цифровому материалу (публичная оферта)',
    l: { seller: 'Продавец', buyer: 'Покупатель', item: 'Материал', offer: 'Тариф', price: 'Цена', ver: 'Редакция', access: 'Срок доступа', accessV: 'бессрочно, пока работает Платформа', som: 'сум', ebook: 'Электронная книга', full: 'Полный пакет (текст и видео)', contact: 'Для обращений', addr: 'Адрес', reg: 'Регистрационный статус', sign: 'Электронное подтверждение', signName: 'Подтвердил', signAcc: 'Аккаунт', signTime: 'Время (Ташкент)', signDev: 'Устройство', order: 'Заказ', print: 'Контрольный код текста', gen: 'Выбранный материал и цена указываются в окне покупки' },
    secs: [
      ['Общие положения', [
        'Настоящий документ является публичной офертой Продавца. Он составлен в соответствии с Гражданским кодексом и Законом Республики Узбекистан «Об электронной коммерции» (ЗРУ-792).',
        'Оферта считается принятой, а договор заключённым, когда Покупатель написал имя и фамилию, сам поставил обе отметки и отправил заявку на оплату. Стороны признают это электронное подтверждение равным собственноручной подписи.',
        'До отправки заявки Покупатель может отказаться в любой момент: достаточно закрыть окно покупки.',
        'Покупатель подтверждает, что прочитал и понял договор и согласен с ним добровольно. Покупателю должно быть 18 лет, либо он действует с согласия родителей (опекуна).',
      ]],
      ['Предмет договора', [
        'Продавец предоставляет Покупателю личное, непередаваемое, неисключительное право онлайн-доступа к Материалу на платформе «Expert» (далее — Платформа).',
        'Покупатель не приобретает файл, печатный экземпляр или авторские права. Возможность скачать Материал не предоставляется.',
        'Покупатель подтверждает, что до оплаты ознакомился с бесплатными темами, содержанием, описанием и ценой и сам оценил, подходит ли ему Материал.',
        'Сертификат выдаёт сама Платформа. Он не является документом государственного образца. Продавец не обещает трудоустройство, оценку на экзамене или доход.',
      ]],
      ['Цена и оплата', [
        'Цена указана в таблице выше. Комиссию банка или платёжного приложения оплачивает Покупатель.',
        'Оплата производится переводом на указанную карту. Покупатель правильно указывает имя владельца карты, последние 4 цифры карты и время перевода. За задержку из-за неверных данных Продавец не отвечает.',
        'Доступ открывается после проверки поступления платежа, не позднее 3 рабочих дней.',
        'Заявка без перевода или с ложными данными отклоняется, такой аккаунт может быть заблокирован.',
        'Последующее снижение цены, скидка или акция не являются основанием для перерасчёта прежней покупки.',
      ]],
      ['Порядок использования', [
        'Аккаунтом пользуется только сам Покупатель, не более чем на двух устройствах одновременно.',
        'Продавец может обновлять Материал, исправлять ошибки, заменять темы, тесты, видео и симуляции, сохраняя общее содержание.',
        'Краткая остановка для технических работ не является нарушением договора. О прекращении работы Платформы объявляется на ней не менее чем за 30 дней.',
      ]],
      ['Запрещённые действия', [
        ['Покупателю запрещается:', ['копировать, печатать, скачивать Материал, записывать его скриншотами, на фото или видео;', 'распространять его полностью или частично, продавать, размещать в Telegram-каналах, соцсетях, на сайтах и файлообменниках;', 'передавать другому лицу аккаунт, код входа или открытый сеанс, пользоваться одним аккаунтом совместно;', 'обходить или удалять средства защиты и водяные знаки, массово собирать Материал программами;', 'использовать Материал для обучения искусственного интеллекта или создания платных курсов.']],
        'На Материале и внутри него есть личные метки, связанные с аккаунтом Покупателя. Они показывают, из какого аккаунта вышла распространённая копия. Покупатель знает об этом и согласен.',
        'Цитирование в объёме, разрешённом законом, с указанием автора и источника не запрещено.',
      ]],
      ['Ответственность', [
        'При нарушении раздела 5 Продавец прекращает доступ без предупреждения. В пределах, допустимых законом, уплаченные деньги при этом не возвращаются.',
        'Правообладатели могут через суд требовать от нарушителя возмещения ущерба или полученного им дохода, а также компенсации от 20 до 1000 базовых расчётных величин (Закон «Об авторском праве и смежных правах», статья 65).',
        'Действия, совершённые через аккаунт Покупателя, считаются совершёнными Покупателем. Заметив вход постороннего, Покупатель обязан сразу сообщить об этом.',
        'Продавец не отвечает за сбои интернета, устройства Покупателя, банка, Google, Telegram и других сторонних сервисов, обстоятельства непреодолимой силы и учебные результаты Покупателя.',
        'Ответственность Продавца не превышает суммы, фактически уплаченной Покупателем за этот Материал, кроме случаев, когда закон запрещает такое ограничение.',
      ]],
      ['Возврат денег', [
        'В момент открытия доступа услуга считается полностью оказанной. После этого деньги не возвращаются из-за того, что Покупатель передумал, не нашёл времени, Материал не понравился или не использовался.',
        ['Деньги возвращаются, если:', ['платёж поступил, но доступ не открыт в течение 3 рабочих дней;', 'за одну покупку заплачено дважды или больше нужного (возвращается излишек);', 'Материал существенно не соответствует описанию и Продавец не исправил это за 20 дней после обращения.']],
        'По обоснованному требованию деньги возвращаются в течение 10 дней тем же способом, которым была произведена оплата, доступ закрывается.',
        'Договор не затрагивает права, которые Закон «О защите прав потребителей» даёт Покупателю и которые нельзя ограничить договором.',
      ]],
      ['Электронные доказательства и персональные данные', [
        'Стороны признают доказательствами записи на сервере Платформы: подтверждённый текст договора, время и аккаунт подтверждения, заявку на оплату, записи о доступе к Материалу и попытках копирования.',
        'Покупатель согласен на обработку имени, данных аккаунта и платежа для исполнения договора, в том числе на хранение на сервере за пределами Узбекистана. Порядок описан в Политике конфиденциальности.',
        'Записи о договоре и платежах хранятся в течение установленного законом срока и после удаления аккаунта.',
      ]],
      ['Споры и заключительные положения', [
        'При возражениях Покупатель сначала письменно обращается к Продавцу и прикладывает доказательства. Продавец отвечает в течение 10 рабочих дней.',
        'Если договориться не удалось, спор рассматривает суд по законодательству Республики Узбекистан.',
        'Если какой-либо пункт договора признан недействительным, остальные сохраняют силу.',
        'Продавец может изменять оферту. Новая редакция применяется только к следующим покупкам, а подтверждённый Покупателем экземпляр не меняется и хранится в его кабинете.',
        'Основным считается текст на узбекском языке.',
      ]],
    ],
    key: ['Материал только для вас. Копировать, делать скриншоты, распространять и передавать аккаунт запрещено.', 'При нарушении доступ закрывается, а через суд может быть потребована компенсация от 20 до 1000 базовых расчётных величин.', 'Вы получаете право онлайн-доступа. Файл или печатная книга не выдаются.', 'После открытия доступа деньги возвращаются только в случаях из раздела 7 договора. Сначала посмотрите бесплатные темы.', 'Сертификат не является документом государственного образца.'],
    ok: ['Я прочитал(а) договор и добровольно согласен(на) с его условиями, включая порядок возврата денег.', 'Я понимаю, что копировать и распространять материал запрещено и что я несу за это ответственность.'],
  },
  en: {
    title: 'Agreement on access to digital material (public offer)',
    l: { seller: 'Seller', buyer: 'Buyer', item: 'Material', offer: 'Plan', price: 'Price', ver: 'Version', access: 'Access period', accessV: 'unlimited, while the Platform operates', som: 'UZS', ebook: 'E-book', full: 'Full package (text and videos)', contact: 'Contact', addr: 'Address', reg: 'Registration status', sign: 'Electronic confirmation', signName: 'Confirmed by', signAcc: 'Account', signTime: 'Time (Tashkent)', signDev: 'Device', order: 'Order', print: 'Text control code', gen: 'The chosen material and price are shown in the purchase window' },
    secs: [
      ['General', [
        'This document is the Seller’s public offer, made under the Civil Code and the Law of the Republic of Uzbekistan “On Electronic Commerce” (ZRU-792).',
        'The offer is accepted and the agreement is concluded when the Buyer types their first and last name, ticks both boxes and sends the payment request. The parties treat this electronic confirmation as equal to a handwritten signature.',
        'The Buyer may withdraw at any time before sending the request by closing the purchase window.',
        'The Buyer confirms that they have read and understood the agreement and accept it of their own free will. The Buyer must be 18 or act with the consent of a parent or guardian.',
      ]],
      ['Subject', [
        'The Seller gives the Buyer a personal, non-transferable, non-exclusive right to use the Material online on the Expert platform (the Platform).',
        'The Buyer does not buy a file, a printed copy or any copyright. The Material cannot be downloaded.',
        'The Buyer confirms that before paying they looked at the free topics, contents, description and price and judged for themselves whether the Material suits them.',
        'Certificates are issued by the Platform itself and are not state-recognized documents. The Seller does not promise employment, exam grades or income.',
      ]],
      ['Price and payment', [
        'The price is shown in the table above. Any bank or payment app fee is paid by the Buyer.',
        'Payment is made by transfer to the card shown. The Buyer correctly states the cardholder’s name, the last 4 digits of the card and the time of the transfer. The Seller is not responsible for delays caused by wrong details.',
        'Access opens once the payment has been checked, within 3 business days at the latest.',
        'A request sent without a transfer or with false details is rejected, and the account may be blocked.',
        'A later price cut, discount or promotion does not entitle the Buyer to a recalculation of an earlier purchase.',
      ]],
      ['Use', [
        'Only the Buyer may use the account, on no more than two devices at a time.',
        'The Seller may update the Material, correct errors and replace topics, tests, videos and simulations while keeping its general content.',
        'A short stop for maintenance is not a breach. If the Platform is to close, this is announced on it at least 30 days in advance.',
      ]],
      ['Prohibited actions', [
        ['The Buyer may not:', ['copy, print or download the Material, or record it with screenshots, photos or video;', 'distribute it in whole or in part, sell it, or post it in Telegram channels, social networks, websites or file-sharing services;', 'give another person the account, sign-in code or an open session, or share one account;', 'bypass or remove protection or watermarks, or collect the Material in bulk with software;', 'use the Material to train artificial intelligence or to create paid courses.']],
        'The Material carries personal marks linked to the Buyer’s account. They show which account a leaked copy came from. The Buyer knows and accepts this.',
        'Quoting to the extent the law allows, with the author and source named, is not prohibited.',
      ]],
      ['Liability', [
        'If section 5 is breached, the Seller ends access without notice. To the extent the law allows, the money paid is not refunded.',
        'Rights holders may claim in court the damage caused or the income gained by the infringer, as well as compensation of 20 to 1,000 base calculation amounts (Law “On Copyright and Related Rights”, Article 65).',
        'Actions carried out through the Buyer’s account are treated as the Buyer’s own. The Buyer must report any access by someone else at once.',
        'The Seller is not liable for failures of the internet, the Buyer’s device, banks, Google, Telegram or other third-party services, for force majeure, or for the Buyer’s learning results.',
        'The Seller’s liability does not exceed the amount the Buyer actually paid for this Material, except where the law forbids such a limit.',
      ]],
      ['Refunds', [
        'The service is fully provided when access opens. After that, no refund is given because the Buyer changed their mind, had no time, did not like the Material or did not use it.',
        ['Money is refunded if:', ['the payment arrived but access was not opened within 3 business days;', 'one purchase was paid twice or overpaid (the excess is returned);', 'the Material seriously differs from its description and the Seller has not fixed this within 20 days of the complaint.']],
        'On a justified claim the money is returned within 10 days by the method used for payment, and access is closed.',
        'The agreement does not affect rights the Law “On Protection of Consumer Rights” gives the Buyer and which cannot be limited by contract.',
      ]],
      ['Electronic evidence and personal data', [
        'The parties accept the Platform’s server records as evidence: the confirmed agreement text, the time and account of confirmation, the payment request, and records of access to the Material and copy attempts.',
        'The Buyer agrees to the processing of their name, account and payment details to perform the agreement, including storage on a server outside Uzbekistan, as described in the Privacy Policy.',
        'Agreement and payment records are kept for the period set by law, even after the account is deleted.',
      ]],
      ['Disputes and final provisions', [
        'A Buyer with an objection first writes to the Seller and attaches evidence. The Seller replies within 10 business days.',
        'If no settlement is reached, the dispute is heard in court under the law of the Republic of Uzbekistan.',
        'If any clause is held invalid, the rest remain in force.',
        'The Seller may change the offer. A new version applies only to later purchases; the copy the Buyer confirmed does not change and stays in their account.',
        'The Uzbek text prevails.',
      ]],
    ],
    key: ['The material is for you only. Copying, screenshots, sharing it and passing on your account are prohibited.', 'A breach closes your access, and compensation of 20 to 1,000 base calculation amounts may be claimed in court.', 'You get online access. No file or printed book is provided.', 'Once access opens, money is refunded only in the cases listed in section 7. Look at the free topics first.', 'The certificate is not a state-recognized document.'],
    ok: ['I have read the agreement and freely accept its terms, including the refund rules.', 'I understand that copying and sharing the material is prohibited and that I am liable for it.'],
  },
};
const uzN = (o) => (typeof o === 'string' ? nw(o) : Array.isArray(o) ? o.map(uzN) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, uzN(v)])) : o);
BUYER.uz = uzN(BUYER.uz);
const pick = (lang) => (BUYER[lang] ? lang : 'uz');
const T = (x, lang) => (x && typeof x === 'object' ? x[lang] || x.uz || Object.values(x)[0] || '' : x || '');
const ST = { yur: { uz: 'Yuridik şaxs', ru: 'Юридическое лицо', en: 'Legal entity' }, yatt: { uz: 'Yakka tartibdagi tadbirkor', ru: 'Индивидуальный предприниматель', en: 'Individual entrepreneur' }, ozb: { uz: 'Özini özi band qilgan şaxs', ru: 'Самозанятое лицо', en: 'Self-employed person' } };
export const sellerOk = (s) => !!(s && s.name && s.status && s.reg && s.addr && s.contact);
const sellerCell = (s, l, lang) => [`<b>${esc(s.name)}</b>`, s.status && ST[s.status] ? `${esc(ST[s.status][lang])}${s.reg ? `, ${esc(s.reg)}` : ''}` : '', s.addr ? `${l.addr}: ${esc(s.addr)}` : '', s.contact ? `${l.contact}: ${esc(s.contact)}` : ''].filter(Boolean).join('<br>');

// x: { seller, book, offer, price, name, account, sign:{…} } — book yöq bölsa umumiy oferta
export function buyerDoc(langIn, x) {
  const lang = pick(langIn), B = BUYER[lang], l = B.l;
  const top = rows([[l.seller, sellerCell(x.seller, l, lang)], x.book && [l.buyer, `<span data-cn>${esc(x.name || '')}</span>${x.account ? `<br>${esc(x.account)}` : ''}`], [l.item, x.book ? esc(T(x.book.title, lang)) : l.gen], x.book && [l.offer, l[x.offer] || esc(x.offer)], x.book && [l.price, `${money(x.price)} ${l.som}`], x.book && [l.access, l.accessV], [l.ver, BUYER_VER]]);
  const s = x.sign; const sg = s ? `<h3>${l.sign}</h3>${rows([[l.signName, `<b>${esc(s.name)}</b>`], [l.signAcc, esc(s.account)], [l.signTime, s.time], [l.order, esc(s.order)], [l.signDev, esc(s.device)], [l.print, s.code]])}<ul class="ct-ok">${B.ok.map(o => `<li>${o}</li>`).join('')}</ul>` : '';
  return `<h2>${B.title}</h2>${top}${body(B.secs)}${sg}`;
}
export const buyerKey = (lang) => ({ key: BUYER[pick(lang)].key, ok: BUYER[pick(lang)].ok });

// ================================================================ muallif (davlat tilida)
const authorSecs = (a) => [
  ['Shartnoma predmeti', [
    'Muallif Platformaga Asardan ushbu shartnomada ko‘rsatilgan usullarda foydalanish huquqini beradi. Shartnoma «Mualliflik huquqi va turdosh huquqlar to‘g‘risida»gi Qonunning (O‘RQ-42) 38, 39 va 42-moddalari asosida tuzilgan.',
    a.excl
      ? 'Huquq turi: mutlaq huquq. Shartnoma amal qilayotgan davrda Muallif Asarni yoki uning katta qismini boshqa onlayn platforma, sayt, ilova yoki kanalga pullik ham, bepul ham joylamaydi va bunga boshqalarga ruxsat bermaydi. Bosma nashr, kutubxona fondi va Muallif ishlaydigan ta’lim muassasasining ichki o‘quv jarayonida foydalanish bundan mustasno.'
      : 'Huquq turi: mutlaq bo‘lmagan huquq. Muallif Asardan o‘zi foydalanishi va bunga boshqalarga ham ruxsat berishi mumkin.',
    'Muallif bu huquqni o‘z hissasi va hammuallif sifatidagi ulushi doirasida beradi. Har bir hammuallif bilan alohida shartnoma tuziladi.',
  ]],
  ['Foydalanish usullari', [
    ['Platforma Asardan quyidagi usullarda foydalanadi:', ['Asarni raqamli ko‘rinishga o‘tkazish, serverga joylash va zaxira nusxasini saqlash;', 'internet orqali, sayt va mobil ilovada foydalanuvchilar e’tiboriga yetkazish;', 'unga pullik yoki bepul kirish huquqini berish, uni to‘plam va kurslar tarkibiga kiritish;', 'interaktiv ko‘rinishga keltirish, Asar asosida video dars, ovozli matn, test, simulyatsiya, 3D model va taqdimot yaratish;', 'boshqa tillarga tarjima qilish, yangi alifboga o‘tkazish, imlo va texnik xatolarni, eskirgan ma’lumotlarni tuzatish;', 'tanishtirish va reklama uchun muqovasi, mundarijasi, parchalari va bepul mavzularini ko‘rsatish.']],
    'Platforma xaridorlarga shaxsiy foydalanish uchun kirish berishi hamda hosting, to‘lov va texnik xizmatlarni jalb qilishi mumkin. Muallif bunga oldindan ruxsat beradi, har safar alohida rozilik talab qilinmaydi.',
    'Muallifning ismi Asar yonida doim ko‘rsatiladi. O‘zgartirishlar Asarning ilmiy mazmunini buzmasligi kerak.',
    'Platforma yaratgan video, ovoz, test, simulyatsiya, dizayn, dastur kodi va tarjimalarga bo‘lgan mulkiy huquqlar Platformaga tegishli. Asarning o‘ziga bo‘lgan mualliflik huquqi Muallifda qoladi.',
    'Shartnomada aytilmagan huquqlar, jumladan Asarni bosma nashr qilish huquqi, Muallifda qoladi.',
  ]],
  ['Hudud va muddat', [
    'Hudud: butun dunyo, chunki Asar internet orqali taqdim etiladi.',
    `Muddat: Muallif shartnomani tasdiqlagan kundan boshlab ${a.years} yil. Tomonlardan biri muddat tugashidan kamida 60 kun oldin yozma xabar bermasa, shartnoma har safar yana shuncha muddatga uzayadi.`,
  ]],
  ['Muallif haqi', a.pct > 0 ? [
    `Muallifga Asar sotuvidan tushgan sof tushumning <b>${String(a.pct).replace('.', ',')} foizi</b> to‘lanadi.`,
    'Sof tushum — xaridorlardan Asar uchun haqiqatda kelib tushgan summadan qaytarilgan to‘lovlar, bank va to‘lov tizimi komissiyasi hamda sotuvdan to‘lanadigan soliqlar chegirilgandan qolgan qismi.',
    'Bepul berilgan kirish, sinov hisoblari va 100 foizlik promokodlar uchun haq hisoblanmaydi.',
    'Platforma har chorak tugagach 30 kun ichida Muallifga sotuv hisobotini beradi va haqini to‘laydi. Muallif hisobotni olgan kundan boshlab 30 kun ichida asosli yozma e’tiroz bildirmasa, hisobot qabul qilingan hisoblanadi.',
    'Asar narxi, chegirma, promokod, aksiya va tariflar tarkibini Platforma belgilaydi.',
    'Bu haq shartnomada ko‘rsatilgan barcha foydalanish usullari uchun to‘liq haq hisoblanadi. Hammualliflarning o‘zaro hisob-kitobi uchun Platforma javob bermaydi.',
    'Muallif haqidan olinadigan soliqlar qonunda belgilangan tartibda ushlab qolinadi yoki Muallif tomonidan to‘lanadi.',
  ] : [
    'Tomonlar kelishuviga ko‘ra Muallif ushbu shartnoma bo‘yicha huquqlarni haq olmasdan beradi. Muallif bu shartning ma’nosini tushunadi va unga o‘z xohishi bilan rozi.',
    'Asar narxi, chegirma, promokod, aksiya va tariflar tarkibini Platforma belgilaydi. Asar pullik sotilishi Muallifga haq talab qilish huquqini bermaydi.',
    'Hammualliflarning o‘zaro hisob-kitobi uchun Platforma javob bermaydi.',
  ]],
  ['Muallifning kafolatlari', [
    ['Muallif quyidagilarni kafolatlaydi:', ['Asar uning o‘zi tomonidan yoki ko‘rsatilgan hammualliflar bilan birga yaratilgan, o‘zgalar asarlaridan olingan qismlarning manbasi ko‘rsatilgan yoki ularga ruxsat olingan;', 'Muallif bu huquqlarni berishga haqli va ushbu shartnomaga zid boshqa majburiyati yo‘q;', 'Asarning grifi, ekspertiza xulosasi va guvohnomasi haqidagi ma’lumotlar to‘g‘ri;', 'Asarda qonunga zid, maxfiy yoki boshqa shaxsning sha’niga putur yetkazadigan ma’lumot yo‘q.']],
    '@service@',
    'Asar yoki unga bo‘lgan huquq bo‘yicha hammuallif, ish beruvchi yoki boshqa shaxs e’tiroz bildirsa, Muallif uni o‘z kuchi va hisobidan hal qiladi. Muallifning kafolati noto‘g‘ri bo‘lgani uchun Platforma ko‘rgan isbotlangan zararni Muallif to‘liq qoplaydi.',
    'Muallif ismi, ilmiy darajasi, lavozimi va o‘zi bergan surati Platformada hamda uning reklamasida ko‘rsatilishiga rozi. Suratni olib tashlashni istalgan payt so‘rashi mumkin.',
  ]],
  ['Platformaning huquq va majburiyatlari', [
    'Platforma Asarni nusxalashdan himoya qilish uchun odatdagi texnik choralarni ko‘radi. Uchinchi shaxslar bu himoyani chetlab o‘tib Asarni tarqatgani uchun Platforma Muallif oldida javobgar bo‘lmaydi, lekin buzilishni to‘xtatish choralarini ko‘radi.',
    'Muallif Platformaga Asar noqonuniy tarqatilganda o‘z nomidan ogohlantirish yuborish va tarqatilgan nusxani o‘chirishni talab qilish huquqini beradi.',
    'Platforma Asarni qachon ochish, vaqtincha yopish yoki sotuvdan olishni o‘zi hal qiladi. Sotuv soni va daromad miqdori kafolatlanmaydi.',
    'Platformaning javobgarligi Muallifga hisoblangan, lekin to‘lanmagan haq miqdori bilan cheklanadi. Qonun bunday chegarani taqiqlagan hollar bundan mustasno.',
  ]],
  ['Shartnomani bekor qilish', [
    ['Shartnoma muddatidan oldin quyidagi hollarda bekor qilinadi:', ['tomonlar kelishuvi bilan;', 'Platforma tashabbusi bilan, Muallifni 30 kun oldin xabardor qilib;', 'Muallif tashabbusi bilan, agar Platforma hisoblangan haqni 60 kundan ortiq kechiktirsa yoki Asardan shartnomada yo‘q usulda foydalansa va yozma talabdan keyin 30 kun ichida buni tuzatmasa.']],
    'Muallifning qonunda bevosita berilgan boshqa bekor qilish huquqlari saqlanadi.',
    'Shartnoma tugagach yangi sotuvlar to‘xtaydi. Asarni ungacha sotib olgan foydalanuvchilarning kirish huquqi saqlanadi, Muallif bunga rozi. Tugash kunigacha hisoblangan haq to‘lanadi.',
  ]],
  ['Elektron tasdiq va dalillar', [
    'Muallif o‘z hisobi bilan Platformaga kirib, to‘liq ismini yozib, tasdiqlash tugmasini bosganda shartnoma tuzilgan hisoblanadi. Tomonlar bu elektron tasdiqni qo‘l bilan qo‘yilgan imzoga teng deb tan oladi.',
    'Tomonlardan biri so‘rasa, xuddi shu matn qog‘ozda yoki elektron raqamli imzo (E-IMZO) bilan ham imzolanadi. Bu shartnomaning kuchini to‘xtatib turmaydi.',
    'Platforma serveridagi yozuvlar (tasdiqlangan matn, vaqt, hisob, sotuv va to‘lov qaydlari) tomonlar o‘rtasida dalil hisoblanadi.',
    'Muallif shaxsiy ma’lumotlari shartnomani bajarish uchun qayta ishlanishiga, jumladan O‘zbekistondan tashqaridagi serverda saqlanishiga rozi.',
  ]],
  ['Nizolar va yakuniy qoidalar', [
    'E’tiroz avval yozma ravishda yuboriladi va 30 kun ichida ko‘rib chiqiladi. Kelishuvga erishilmasa, nizo O‘zbekiston Respublikasi qonunchiligiga muvofiq Platforma egasi joylashgan yerdagi sudda ko‘riladi.',
    'Shartnomani faqat ikkala tomon yozma yoki elektron tasdiqlagan kelishuv bilan o‘zgartirish mumkin.',
    'Biror band haqiqiy emas deb topilsa, qolgan bandlar kuchda qoladi.',
  ]],
];
const SERVICE = {
  own: 'Muallif Asar xizmat vazifasi doirasida yaratilmaganini va ish beruvchining unga huquqi yo‘qligini bildiradi.',
  emp: 'Muallif Asar xizmat vazifasi doirasida yaratilganini bildiradi (Qonunning 34-moddasi) va Asardan shu tarzda foydalanish uchun ish beruvchining ruxsati borligini kafolatlaydi. Ruxsat nusxasini Platforma so‘raganda taqdim etadi.',
  '': 'Muallif tasdiqlash paytida Asar xizmat vazifasi doirasida yaratilgan yoki yaratilmaganini ko‘rsatadi.',
};
// a: { id, name, pct, excl, years, created }, x: { seller, book, service, account, sign }
export function authorDoc(a, x) {
  const L = BUYER.uz.l, u = (s) => nw(s), b = x.book || {}; const co = (b.authors || []).join(', ');
  const top = rows([[u('Shartnoma raqami'), esc(a.id)], [u('Platforma egasi'), sellerCell(x.seller, L, 'uz')], [u('Muallif'), `<b>${esc(a.name)}</b>${x.account ? `<br>${esc(x.account)}` : ''}`], [u('Asar'), `<b>${esc(T(b.title, 'uz'))}</b>${b.kindLabel ? `<br>${esc(T(b.kindLabel, 'uz'))}` : ''}`], [u('Barcha mualliflar'), esc(co)], [u('Huquq turi'), a.excl ? u('Mutlaq (onlayn foydalanish bo‘yicha)') : u('Mutlaq bo‘lmagan')], [u('Muallif haqi'), a.pct > 0 ? `${u('Sof tushumning')} ${String(a.pct).replace('.', ',')} ${u('foizi')}` : u('Haq olinmaydi')], [u('Muddat'), `${a.years} ${u('yil, avtomatik uzayadi')}`], [u('Hudud'), u('Butun dunyo (internet)')], [u('Tahrir'), AUTHOR_VER]]);
  const html = fill(body(authorSecs(a).map(uzN)), { service: u(SERVICE[x.service || ''] || SERVICE['']) });
  const s = x.sign; const sg = s ? `<h3>${L.sign}</h3>${rows([[L.signName, `<b>${esc(s.name)}</b>`], [L.signAcc, esc(s.account)], [L.signTime, s.time], [L.signDev, esc(s.device)], [L.print, s.code]])}` : '';
  const paper = `<div class="ct-paper"><h3>${u('Qog‘ozda imzolash uchun')}</h3><div class="ct-2"><div><b>${u('Platforma egasi')}</b><p>${esc(x.seller.name)}</p><p class="ln">${u('Imzo')}</p><p class="ln">${u('Sana')}</p></div><div><b>${u('Muallif')}</b><p>${esc(a.name)}</p><p class="ln">${u('Pasport ma’lumoti')}</p><p class="ln">${u('Imzo')}</p><p class="ln">${u('Sana')}</p></div></div></div>`;
  return `<h2>${u('Mualliflik shartnomasi')}</h2>${top}${html}${sg}${paper}`;
}
export function authorKey(a) {
  return uzN([a.excl ? 'Asarni shartnoma muddatida boshqa sayt, platforma yoki kanalga joylamaysiz. Bosma nashr va o‘z muassasangizdagi darslar bundan mustasno.' : 'Asardan foydalanishga ruxsat berasiz. Uni boshqa joyda ham ishlatishingiz mumkin.', a.pct > 0 ? `Sof tushumning ${String(a.pct).replace('.', ',')} foizi sizga har chorakda to‘lanadi. Narx va chegirmalarni Platforma belgilaydi.` : 'Bu shartnoma bo‘yicha sizga haq to‘lanmaydi.', `Muddat ${a.years} yil. 60 kun oldin xabar berilmasa, o‘zi uzayadi. Muddatidan oldin faqat 7-bo‘limdagi hollarda bekor qilasiz.`, 'Asar asosida video, test, tarjima va simulyatsiya yaratishga ruxsat berasiz. Ismingiz doim ko‘rsatiladi.', 'Asar sizniki ekaniga kafolat berasiz. Kafolat noto‘g‘ri chiqsa, Platforma ko‘rgan zararni qoplaysiz.', 'Shartnoma tugasa ham, kitobni oldin sotib olganlar undan foydalanaveradi.']);
}

// ================================================================ alohida sahifa (çop etiş, PDF)
export function docPage(title, html, nonce, lang = 'uz') {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><style>
*{box-sizing:border-box}body{margin:0;background:#eef1f6;color:#14213a;font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}main{max-width:820px;margin:24px auto;background:#fff;padding:44px 52px;border-radius:10px}h2{font-size:23px;line-height:1.3;margin:0 0 18px}h3{font-size:16px;margin:24px 0 6px;break-after:avoid}p{margin:0 0 8px}ul{margin:0 0 10px;padding-left:44px}li{margin:3px 0}.ct-n{color:#5b6780;margin-right:4px}table{width:100%;border-collapse:collapse;margin:0 0 10px}th,td{text-align:left;vertical-align:top;padding:8px 10px;border:1px solid #d5dbe6}th{width:210px;font-weight:600;background:#f5f7fb}.bar{max-width:820px;margin:20px auto -8px;display:flex;justify-content:flex-end}.bar button{font:600 15px system-ui;padding:11px 20px;border:0;border-radius:9px;background:#f59e1b;color:#14213a;cursor:pointer}.ct-paper{margin-top:30px;break-inside:avoid}.ct-2{display:grid;grid-template-columns:1fr 1fr;gap:36px}.ln{border-bottom:1px solid #14213a;padding-top:22px;color:#5b6780;font-size:13px}
@media(max-width:640px){main{margin:0;padding:22px 16px;border-radius:0}.bar{margin:12px 16px}th{width:38%}.ct-2{gap:18px}}@media print{body{background:#fff;font-size:12pt}main{margin:0;padding:0;max-width:none}.bar{display:none}}@page{margin:18mm}</style></head><body><div class="bar"><button id="p">${{ uz: 'Çop etiş yoki PDF saqlaş', ru: 'Печать или PDF', en: 'Print or save PDF' }[lang] || 'PDF'}</button></div><main>${html}</main><script nonce="${nonce}">document.getElementById('p').onclick=()=>print()</script></body></html>`;
}

// ================================================================ API
export default function contractInit(X) {
  const { R, db, get, all, run, kvGet, kvSet, bad, json, need, needAdmin, isAdminUser, limited, now, SITE, sha, rid, catalog, overrides, tgNotify, deviceLabel, priceFor, SITE_URL, crypto } = X;
  db.exec(`CREATE TABLE IF NOT EXISTS agreements(id TEXT PRIMARY KEY, kind TEXT, uid TEXT, name TEXT, account TEXT, book TEXT, offer TEXT, amount INTEGER, ord TEXT, ver TEXT, lang TEXT, code TEXT, device TEXT, ts INTEGER, html TEXT);
CREATE INDEX IF NOT EXISTS agr_uid ON agreements(uid); CREATE INDEX IF NOT EXISTS agr_ord ON agreements(ord);
CREATE TABLE IF NOT EXISTS actr(id TEXT PRIMARY KEY, token TEXT UNIQUE, book TEXT, name TEXT, email TEXT, pct REAL, excl INTEGER, years INTEGER, status TEXT, created INTEGER, by TEXT, seen INTEGER, done INTEGER, uid TEXT, reason TEXT);
CREATE INDEX IF NOT EXISTS actr_book ON actr(book);`);
  // sotuvçi rekvizitlari: admin panelidan; töldirilmagan bölsa config.js dagi ism va aloqa
  const seller = () => {
    const s = kvGet('seller', null) || {}; if (s.name && s.contact) return s; let c = '';
    try { c = fs.readFileSync(path.join(SITE, 'config.js'), 'utf8'); } catch { /* yöq */ }
    const m = (k) => ((new RegExp(`legal:[\\s\\S]*?${k}:\\s*"([^"]*)"`).exec(c) || [])[1] || '');
    return { ...s, name: s.name || m('operator') || 'Expert', contact: s.contact || m('contact') };
  };
  const bookOf = (id) => { const o = (overrides().books || {})[id] || {}, b = catalog().books.find(x => x.id === id) || (o._new ? { id, ...o } : null); return b && { ...b, ...(o.title ? { title: o.title } : {}), ...(o.authors ? { authors: o.authors } : {}), ...(o.kindLabel ? { kindLabel: o.kindLabel } : {}) }; };
  const acct = (u) => u.email || u.phone || u.uid;
  const code = (s) => sha(s).slice(0, 16).toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
  const cleanName = (s) => String(s || '').replace(/[^\p{L}\p{M}\s.'’ʼʻ‘`-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const fullName = (s) => /\p{L}{2,}\S*\s+\S*\p{L}{2,}/u.test(s);

  R['GET /api/terms'] = (req, res, u, b, sp) => json(res, { html: buyerDoc(sp.get('lang'), { seller: seller() }) });
  const draft = (u, book, offer, promo, lang) => { const p = priceFor(u.uid, book, offer, promo); const bk = bookOf(book); if (!bk) throw bad(400, 'offer'); const x = { seller: seller(), book: bk, offer, price: p.price, account: acct(u) }; return { x, html: buyerDoc(lang, x) }; };
  R['GET /api/contract/buyer'] = (req, res, u, b, sp) => {
    need(u); const lang = pick(sp.get('lang')); const d = draft(u, sp.get('book') || '', sp.get('offer') || '', sp.get('promo') || '', lang);
    json(res, { html: d.html, code: code(d.html), lang, ...buyerKey(lang) });
  };
  // xarid sörovi bilan birga çaqiriladi: matn aynan foydalanuvçi körgan matn ekani tekşiriladi va nusxasi saqlanadi
  const checkBuyer = (u, o) => {
    const g = o.agree; if (!g || typeof g !== 'object' || g.terms !== true || g.copy !== true) throw bad(409, 'contract');
    const name = cleanName(g.name); if (!fullName(name)) throw bad(409, 'contract');
    const lang = pick(g.lang), d = draft(u, o.bookId, o.offer, o.promo, lang), c = code(d.html); if (c !== g.code) throw bad(409, 'contract');
    return (ord, req) => {
      const ts = now(), dev = deviceLabel(req.headers['user-agent']);
      const html = buyerDoc(lang, { ...d.x, name, sign: { name, account: acct(u), time: stamp(ts), order: ord, device: dev, code: c } });
      run('INSERT INTO agreements(id,kind,uid,name,account,book,offer,amount,ord,ver,lang,code,device,ts,html) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', 'X' + ord, 'buyer', u.uid, name, acct(u), o.bookId, o.offer, d.x.price, ord, BUYER_VER, lang, c, dev, ts, html);
    };
  };
  const ofOrder = (ord) => { const a = get('SELECT id, name, ts FROM agreements WHERE ord=?', ord); return a ? { id: a.id, name: a.name, ts: a.ts } : null; };

  // ---- muallif
  const EM = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const aDoc = (a, extra = {}) => authorDoc({ ...a, excl: !!a.excl }, { seller: seller(), book: bookOf(a.book), ...extra });
  const mask = (e) => e.replace(/^(.).*(@.*)$/, '$1***$2');
  const findA = (u, t, view) => {
    const a = get('SELECT * FROM actr WHERE token=?', String(t || '')); if (!a || a.status === 'void') throw bad(404, 'contract');
    if (view && isAdminUser(u) && a.uid !== u.uid && a.email !== u.email) return a;
    if (a.uid ? a.uid !== u.uid : a.email && a.email !== u.email) throw Object.assign(bad(403, 'account'), { extra: { account: a.email ? mask(a.email) : '' } });
    return a;
  };
  const aOut = (a, adm) => ({ id: a.id, book: a.book, title: (bookOf(a.book) || {}).title || a.book, name: a.name, pct: a.pct, excl: !!a.excl, years: a.years, status: a.status, created: a.created, done: a.done || 0, token: a.token, ...(adm ? { email: a.email || '', seen: a.seen || 0, reason: a.reason || '', account: a.uid ? (get('SELECT account FROM agreements WHERE id=?', a.id) || {}).account || '' : '' } : {}) });
  R['GET /api/contract/author'] = (req, res, u, b, sp) => {
    need(u); if (limited('ctr|' + u.uid, 60, 600)) throw bad(429, 'rate'); let a;
    try { a = findA(u, sp.get('t'), true); } catch (e) { if (e.extra) return json(res, { wrong: true, ...e.extra }); throw e; }
    const adm = isAdminUser(u) && a.uid !== u.uid && a.email !== u.email;
    if (!adm && !a.seen) run('UPDATE actr SET seen=?, status=CASE WHEN status=\'sent\' THEN \'seen\' ELSE status END WHERE id=?', now(), a.id);
    const html = a.status === 'signed' ? (get('SELECT html FROM agreements WHERE id=?', a.id) || {}).html : aDoc(a);
    json(res, { ...aOut(a), html, code: code(html), key: authorKey({ ...a, excl: !!a.excl }), preview: adm });
  };
  R['POST /api/contract/author/sign'] = (req, res, u, b) => {
    need(u); const a = findA(u, b.t); if (!['sent', 'seen', 'declined'].includes(a.status)) throw bad(409, 'state');
    const name = cleanName(b.name); if (!fullName(name)) throw bad(400, 'name'); if (!['own', 'emp'].includes(b.service) || b.terms !== true || b.own !== true) throw bad(400, 'agree');
    const c = code(aDoc(a)); if (c !== b.code) throw bad(409, 'changed');
    const ts = now(), dev = deviceLabel(req.headers['user-agent']);
    const html = aDoc(a, { service: b.service, account: acct(u), sign: { name, account: acct(u), time: stamp(ts), device: dev, code: c } });
    X.tx(() => {
      run('INSERT INTO agreements(id,kind,uid,name,account,book,offer,amount,ord,ver,lang,code,device,ts,html) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', a.id, 'author', u.uid, name, acct(u), a.book, b.service, 0, null, AUTHOR_VER, 'uz', c, dev, ts, html);
      run('UPDATE actr SET status=\'signed\', done=?, uid=?, reason=NULL WHERE id=?', ts, u.uid, a.id);
    });
    const left = get('SELECT COUNT(*) n FROM actr WHERE book=? AND status NOT IN (\'signed\',\'void\')', a.book).n;
    tgNotify(`Muallif şartnomani tasdiqladi: ${a.name}\n${T((bookOf(a.book) || {}).title, 'uz')}\n${left ? `Yana ${left} ta muallif kutilmoqda` : 'Barça mualliflar tasdiqladi, kitobni oçsa böladi'}\n${SITE_URL}/#/admin/shartnomalar`);
    json(res, { ok: true, id: a.id });
  };
  R['POST /api/contract/author/decline'] = (req, res, u, b) => {
    need(u); const a = findA(u, b.t); if (!['sent', 'seen'].includes(a.status)) throw bad(409, 'state');
    const reason = String(b.reason || '').replace(/\s+/g, ' ').trim().slice(0, 500); run('UPDATE actr SET status=\'declined\', done=?, uid=?, reason=? WHERE id=?', now(), u.uid, reason, a.id);
    tgNotify(`Muallif şartnomaga rozi bölmadi: ${a.name}\n${SITE_URL}/#/admin/shartnomalar`); json(res, { ok: true });
  };
  R['GET /api/contract/mine'] = (req, res, u) => {
    need(u); json(res, {
      author: all('SELECT * FROM actr WHERE (uid=? OR (uid IS NULL AND email=?)) AND status<>\'void\' ORDER BY created DESC', u.uid, u.email || '-').map(a => aOut(a)),
      buyer: all('SELECT id, book, offer, amount, ord, ts FROM agreements WHERE uid=? AND kind=\'buyer\' ORDER BY ts DESC LIMIT 200', u.uid).map(x => ({ ...x, title: (bookOf(x.book) || {}).title || x.book })),
    });
  };
  // alohida sahifa: çop etiş yoki PDF saqlaş. Faqat hujjat egasi va admin
  R['GET /api/contract/doc'] = (req, res, u, b, sp) => {
    need(u); const id = String(sp.get('id') || ''); let html, lang = 'uz'; const g = get('SELECT * FROM agreements WHERE id=?', id);
    if (g) { if (g.uid !== u.uid && !isAdminUser(u)) throw bad(404, 'doc'); html = g.html; lang = g.lang; }
    else { const a = get('SELECT * FROM actr WHERE id=?', id); if (!a || !(isAdminUser(u) || a.uid === u.uid || (!a.uid && a.email && a.email === u.email))) throw bad(404, 'doc'); html = aDoc(a); }
    const nonce = crypto.randomBytes(12).toString('base64'); const buf = Buffer.from(docPage(id, html, nonce, lang));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': buf.length, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'` }); res.end(buf);
  };

  // ---- boşqaruv
  R['GET /api/admin/contracts'] = (req, res, u) => { needAdmin(u); const s = seller(); json(res, { seller: s, sellerOk: sellerOk(s), authors: all('SELECT * FROM actr WHERE status<>\'void\' ORDER BY created DESC LIMIT 500').map(a => aOut(a, true)), buyers: get('SELECT COUNT(*) n FROM agreements WHERE kind=\'buyer\'').n }); };
  R['POST /api/admin/seller'] = (req, res, u, b) => {
    needAdmin(u); const s = b.seller || {}, c = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
    const o = { name: c(s.name, 160), status: ST[s.status] ? s.status : '', reg: c(s.reg, 120), addr: c(s.addr, 240), contact: c(s.contact, 200) }; if (!o.name || !o.contact) throw bad(400, 'arg');
    kvSet('seller', o); json(res, { ok: true, seller: o, sellerOk: sellerOk(o) });
  };
  R['POST /api/admin/contract/new'] = (req, res, u, b) => {
    needAdmin(u); const bk = bookOf(String(b.book || '')); if (!bk) throw bad(400, 'book'); const years = Math.min(50, Math.max(1, Math.round(Number(b.years) || 5)));
    const list = (Array.isArray(b.authors) ? b.authors : []).slice(0, 20).map(a => ({ name: cleanName(a.name), email: String(a.email || '').trim().toLowerCase(), pct: Math.round(Number(a.pct) * 100) / 100 }));
    if (!list.length) throw bad(400, 'authors'); for (const a of list) { if (!fullName(a.name)) throw bad(400, 'name'); if (a.email && !EM.test(a.email)) throw bad(400, 'email'); if (!(a.pct >= 0 && a.pct <= 100)) throw bad(400, 'pct'); }
    const old = all('SELECT pct, name FROM actr WHERE book=? AND status<>\'void\'', bk.id); if (list.reduce((s, a) => s + a.pct, old.reduce((s, a) => s + a.pct, 0)) > 100) throw bad(400, 'sum');
    const y = new Date(now() + 5 * 36e5).getUTCFullYear(); const out = [];
    X.tx(() => { for (const a of list) { const id = `M-${y}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`, token = rid(24); run('INSERT INTO actr(id,token,book,name,email,pct,excl,years,status,created,by) VALUES(?,?,?,?,?,?,?,?,?,?,?)', id, token, bk.id, a.name, a.email || null, a.pct, b.excl === false ? 0 : 1, years, 'sent', now(), u.uid); out.push(id); } });
    json(res, { ok: true, ids: out });
  };
  R['POST /api/admin/contract/void'] = (req, res, u, b) => { needAdmin(u); const r = run('UPDATE actr SET status=\'void\', done=? WHERE id=? AND status IN (\'sent\',\'seen\',\'declined\')', now(), String(b.id)); if (!r.changes) throw bad(409, 'state'); json(res, { ok: true }); };

  return {
    checkBuyer, ofOrder,
    // kirgan foydalanuvçini kutayotgan muallif şartnomalari (Gmail böyiça)
    pendingFor: (u) => (u.email ? all('SELECT token, book FROM actr WHERE email=? AND uid IS NULL AND status IN (\'sent\',\'seen\') ORDER BY created', u.email).map(a => ({ token: a.token, title: (bookOf(a.book) || {}).title || a.book })) : []),
    byBook: () => { const m = {}; all('SELECT book, status, COUNT(*) n FROM actr WHERE status<>\'void\' GROUP BY book, status').forEach(r => { const x = m[r.book] = m[r.book] || { all: 0, signed: 0 }; x.all += r.n; if (r.status === 'signed') x.signed += r.n; }); return m; },
  };
}

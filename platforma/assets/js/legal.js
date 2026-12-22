// Maxfiylik siyosati va foydalaniş şartlari. Operator maʼlumotlari config.js dagi `legal` bölimidan olinadi.
import { CFG, esc } from './core.js';
const G = CFG.legal || {};
const op = esc(G.operator || 'Muhammad al-Xorazmiy nomidagi Toşkent axborot texnologiyalari universiteti, «Televizion va media texnologiyalar» kafedrasi');
const contact = esc(G.contact || 'platformadagi «Boğlaniş» bölimi');
const updated = esc(G.updated || '05.12.2026');

export const LEGAL = {
  maxfiylik: {
    uz: `<h1>Maxfiylik siyosati</h1><p class="muted">Kuçga kirgan sana: ${updated}</p>
<p>Uşbu siyosat «Expert» raqamli öquv platformasi (keyingi örinlarda — Platforma) foydalanuvçilarining şaxsiy maʼlumotlari qanday yiğiliş, işlatiliş va himoya qilinişini tuşuntiradi. Maʼlumotlar operatori: ${op}. Maʼlumotlar Özbekiston Respublikasining «Şaxsiy maʼlumotlar töğrisida»gi Qonuniga muvofiq qayta işlanadi.</p>
<h2>1. Qanday maʼlumotlar yiğiladi</h2><ul><li>Kiriş maʼlumotlari: ism, elektron poçta (Google yoki poçta orqali kirganda), telefon raqami (Telegram yoki SMS kodi orqali kirganda).</li><li>Öquv faoliyati: öqilgan mavzular, video qayerda töxtatilgani, yoqtirilgan va saqlangan materiallar.</li><li>Xaridlar: buyurtma raqami, sana, summa va holati. Kartaning töliq raqami, muddati va kodi söralmaydi; ötkazmani topiş uçun tölovçi kartasining faqat oxirgi 4 raqami saqlanadi.</li><li>Texnik maʼlumotlar: qurilma va brauzer turi, faol seanslar, nusxalaş va çop etişga uriniş qaydlari — hisob va mualliflik huquqini himoya qiliş uçun. Taşriflar soni bir kunlik xeş orqali sanaladi, IP manzil saqlanmaydi.</li></ul>
<h2>2. Maqsadlar</h2><ul><li>Hisobni yaratiş va unga xavfsiz kiriş.</li><li>Sotib olingan materiallarga kiriş beriş va progressni saqlaş.</li><li>Umumlaştirilgan statistika (körişlar, yoqtirişlar) — materiallarni yaxşilaş uçun.</li><li>Tölovlarni hisobga oliş va qonunçilikda belgilangan hisobotlar.</li></ul>
<h2>3. Saqlaş va himoya</h2><p>Maʼlumotlar şifrlangan aloqa (HTTPS) orqali uzatiladi. Parollar saqlanmaydi: kiriş Google, Telegram, SMS kodi yoki poçtaga yuborilgan havola bilan tasdiqlanadi. Kod bilan kirişda urinişlar soni çeklangan. Pullik videolarda foydalanuvçining qisman yaşirilgan identifikatori (suv belgisi) körsatiladi.</p>
<h2>4. Uçinçi tomonlar</h2><p>Maʼlumotlar sotilmaydi va reklama uçun berilmaydi. Ular faqat xizmat körsatiş uçun zarur provayderlarga (hosting, kiriş xizmati, tölov tizimi) beriladi.</p>
<h2>5. Sizning huquqlaringiz</h2><ul><li>Kabinetdagi «Xavfsizlik» bölimidan barça maʼlumotlaringizni JSON faylida yuklab oliş.</li><li>Hisobni va u bilan boğliq maʼlumotlarni öçiriş (qonunçilik böyiça saqlanişi şart bölgan tölov yozuvlaridan taşqari).</li><li>Boşqa qurilmalardagi seanslarni yopiş.</li></ul>
<h2>6. Boğlaniş</h2><p>Savollar uçun: ${contact}.</p>`,
    ru: `<h1>Политика конфиденциальности</h1><p class="muted">Действует с ${updated}</p>
<p>Политика объясняет, как цифровая учебная платформа «Expert» (далее — Платформа) собирает, использует и защищает персональные данные пользователей. Оператор данных: ${op}. Данные обрабатываются в соответствии с Законом Республики Узбекистан «О персональных данных».</p>
<h2>1. Какие данные собираются</h2><ul><li>Данные для входа: имя, электронная почта (при входе через Google или почту), номер телефона (при входе по коду в Telegram или SMS).</li><li>Учебная активность: прочитанные темы, место остановки видео, понравившиеся и сохранённые материалы.</li><li>Покупки: номер заказа, дата, сумма и статус. Полный номер карты, срок и код не запрашиваются; чтобы найти перевод, сохраняются только последние 4 цифры карты плательщика.</li><li>Технические данные: тип устройства и браузера, активные сеансы, записи о попытках копирования и печати — для защиты аккаунта и авторских прав. Посещения считаются по хешу, действующему один день; IP-адрес не сохраняется.</li></ul>
<h2>2. Цели</h2><ul><li>Создание аккаунта и безопасный вход.</li><li>Доступ к купленным материалам и сохранение прогресса.</li><li>Обобщённая статистика (просмотры, лайки) для улучшения материалов.</li><li>Учёт платежей и отчётность по законодательству.</li></ul>
<h2>3. Хранение и защита</h2><p>Данные передаются по защищённому соединению (HTTPS). Пароли не хранятся: вход подтверждается через Google, Telegram, SMS-код или ссылку на почту. Число попыток ввода кода ограничено. В платных видео отображается частично скрытый идентификатор пользователя (водяной знак).</p>
<h2>4. Третьи лица</h2><p>Данные не продаются и не передаются для рекламы — только поставщикам, необходимым для работы сервиса (хостинг, сервис входа, платёжная система).</p>
<h2>5. Ваши права</h2><ul><li>Скачать все свои данные в JSON в разделе «Безопасность» кабинета.</li><li>Удалить аккаунт и связанные данные (кроме записей о платежах, которые закон требует хранить).</li><li>Завершить сеансы на других устройствах.</li></ul>
<h2>6. Контакты</h2><p>По вопросам: ${contact}.</p>`,
    en: `<h1>Privacy policy</h1><p class="muted">Effective from ${updated}</p>
<p>This policy explains how the Expert digital learning platform (the Platform) collects, uses and protects users' personal data. Data controller: ${op}. Data is processed under the Law of the Republic of Uzbekistan «On Personal Data».</p>
<h2>1. What we collect</h2><ul><li>Sign-in data: name, email (when signing in with Google or email), phone number (when signing in with a Telegram or SMS code).</li><li>Learning activity: topics read, video positions, liked and saved items.</li><li>Purchases: order number, date, amount and status. The full card number, expiry date and code are never requested; only the last 4 digits of the payer's card are kept, to match the transfer.</li><li>Technical data: device and browser type, active sessions, and records of copy or print attempts, used to protect your account and copyright. Visits are counted with a hash that lasts one day; the IP address is not stored.</li></ul>
<h2>2. Purposes</h2><ul><li>Creating your account and signing you in securely.</li><li>Giving access to purchased materials and saving progress.</li><li>Aggregate statistics (views, likes) to improve the materials.</li><li>Recording payments and statutory reporting.</li></ul>
<h2>3. Storage and protection</h2><p>Data travels over encrypted connections (HTTPS). No passwords are stored: sign-in is confirmed via Google, Telegram, an SMS code or an email link, and code attempts are limited. Paid videos show a partly masked user identifier as a watermark.</p>
<h2>4. Third parties</h2><p>We do not sell data or share it for advertising. It is shared only with providers needed to run the service (hosting, sign-in, payments).</p>
<h2>5. Your rights</h2><ul><li>Download all your data as JSON from the Security section of your account.</li><li>Delete your account and related data (except payment records the law requires us to keep).</li><li>Sign out of other devices.</li></ul>
<h2>6. Contact</h2><p>Questions: ${contact}.</p>`,
  },
  shartlar: {
    uz: `<h1>Foydalaniş şartlari va ommaviy oferta</h1><p class="muted">Kuçga kirgan sana: ${updated}</p>
<h2>1. Umumiy qoidalar</h2><p>Platformadan röyxatdan ötib foydalaniş va tölov qiliş uşbu şartlarni qabul qilişni anglatadi. Xizmat körsatuvçi: ${op}.</p>
<h2>2. Xizmat</h2><p>Platforma öquv qöllanmalar, uslubiy körsatmalar, video darslar va interaktiv laboratoriyalarga onlayn kiriş beradi. Bir qism materiallar bepul, qolgani tölovdan söng oçiladi. Narxlar «Narxlar» sahifasida körsatilgan.</p>
<h2>3. Tölov va kiriş</h2><ul><li>Tölov bank ilovasi orqali kartaga ötkazma bilan amalga oşiriladi (Uzcard, Humo). Tölov kelib tuşgani tekşirilgaç kiriş oçiladi.</li><li>Kiriş muddatsiz beriladi, materiallar yangilansa, yangilangan versiya ham oçiladi.</li><li>Bitta hisobdan bir vaqtda ikkitagaça qurilmada foydalaniş mumkin.</li></ul>
<h2>4. Mualliflik huquqi</h2><p>Materiallar mualliflik huquqi bilan himoyalangan. Ularni nusxalaş, tarqatiş, ekrandan yozib oliş yoki hisobni boşqalarga beriş taqiqlanadi. Qoidabuzarlik aniqlansa, hisob bloklanişi mumkin.</p>
<h2>5. Qaytariş</h2><p>Tölovdan söng texnik sabablarga köra kiriş oçilmasa, mablağ qaytariladi yoki kiriş qölda beriladi. Boşqa holatlar böyiça murojaatlar alohida körib çiqiladi.</p>
<h2>6. Javobgarlik</h2><p>Platforma internet aloqasi, foydalanuvçi qurilmasi yoki uçinçi tomon xizmatlaridagi uzilişlar uçun javob bermaydi, lekin ularni tez bartaraf etişga harakat qiladi.</p>
<h2>7. Boğlaniş</h2><p>${contact}.</p>`,
    ru: `<h1>Условия использования и публичная оферта</h1><p class="muted">Действуют с ${updated}</p>
<h2>1. Общие положения</h2><p>Регистрация, использование Платформы и оплата означают принятие этих условий. Исполнитель: ${op}.</p>
<h2>2. Услуга</h2><p>Платформа даёт онлайн-доступ к учебным и методическим пособиям, видеоурокам и интерактивным лабораториям. Часть материалов бесплатна, остальные открываются после оплаты. Цены указаны на странице «Цены».</p>
<h2>3. Оплата и доступ</h2><ul><li>Оплата — переводом на карту через банковское приложение (Uzcard, Humo). Доступ открывается после проверки поступления платежа.</li><li>Доступ бессрочный; при обновлении материалов открывается и новая версия.</li><li>Одним аккаунтом можно пользоваться не более чем на двух устройствах одновременно.</li></ul>
<h2>4. Авторские права</h2><p>Материалы защищены авторским правом. Копирование, распространение, запись с экрана и передача аккаунта третьим лицам запрещены; при нарушении аккаунт может быть заблокирован.</p>
<h2>5. Возврат</h2><p>Если после оплаты доступ не открылся по техническим причинам, средства возвращаются или доступ выдаётся вручную. Другие обращения рассматриваются индивидуально.</p>
<h2>6. Ответственность</h2><p>Платформа не отвечает за сбои интернет-соединения, устройства пользователя или сторонних сервисов, но старается быстро их устранять.</p>
<h2>7. Контакты</h2><p>${contact}.</p>`,
    en: `<h1>Terms of use and public offer</h1><p class="muted">Effective from ${updated}</p>
<h2>1. General</h2><p>Signing up, using the Platform or paying means you accept these terms. Provider: ${op}.</p>
<h2>2. The service</h2><p>The Platform gives online access to textbooks, lab manuals, video lessons and interactive labs. Some materials are free; the rest open after payment. Prices are listed on the Pricing page.</p>
<h2>3. Payment and access</h2><ul><li>Payment is made by card transfer in a banking app (Uzcard, Humo); access opens once the payment has been checked.</li><li>Access does not expire; when materials are updated, the new version opens too.</li><li>One account may be used on up to two devices at a time.</li></ul>
<h2>4. Copyright</h2><p>The materials are protected by copyright. Copying, redistributing, screen-recording or sharing your account is not allowed and may lead to the account being blocked.</p>
<h2>5. Refunds</h2><p>If access does not open after payment for technical reasons, the money is refunded or access is granted manually. Other requests are reviewed case by case.</p>
<h2>6. Liability</h2><p>The Platform is not liable for outages of the internet connection, the user's device or third-party services, but works to resolve them quickly.</p>
<h2>7. Contact</h2><p>${contact}.</p>`,
  },
};

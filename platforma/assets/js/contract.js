// Şartnomalar oynalari: xariddan oldingi rozilik, muallif şartnomasi, kabinetdagi nusxalar va boşqaruv bölimi.
// Şartnoma matni serverdan keladi (backend/contract.mjs), bu yerda faqat körsatiladi.
import { state, L, esc, icon, fmtPrice, cur, fmtDT, $, $$, toast, modal, confirmBox, t } from './core.js';
import { bookify } from './justify.js';

const TX = {
  uz: {
    aT: 'Sotib olişdan oldin öqing', aName: 'Ismingiz va familiyangiz', aNameP: 'Ism Familiya', aFull: 'Şartnomaning töliq matni', aBtn: 'Roziman, tölovga ötiş', aBack: 'Ortga', aFree: 'Roziman, davom etiş',
    eName: 'Şartnoma uçun ism va familiyangizni töliq yozing.', eOk: 'Davom etiş uçun ikkala belgini ham qöying.', changed: 'Şartnoma şartlari yangilandi. Qaytadan öqib tasdiqlang.', load: 'Şartnomani yuklab bölmadi. Internetni tekşirib, qayta urinib köring.',
    nav: 'Şartnomalar', view: 'Şartnoma', open: 'Oçiş', mineA: 'Mualliflik şartnomalari', mineB: 'Xarid şartnomalari', none: 'Hozirça şartnoma yöq', noneS: 'Kitob sotib olganingizda tasdiqlagan şartnomangiz şu yerda saqlanadi.',
    pT: 'Siz uçun şartnoma bor', pS: 'Kitobingizni saytda oçiş uçun mualliflik şartnomasini öqib, tasdiqlaşingiz kerak.', pBtn: 'Şartnomani öqiş', pLater: 'Keyinroq',
    cT: 'Mualliflik şartnomasi', cKey: 'Eng muhim şartlar', cLogin: 'Şartnomani öqiş uçun hisobingiz bilan kiring', cLoginS: 'Şu hisob şartnomani tasdiqlagan şaxs sifatida yoziladi. Öz hisobingizdan foydalaning.', cLoginB: 'Kiriş',
    cWrong: 'Bu şartnoma boşqa hisob uçun', cWrongS: 'Hozir {a} hisobi bilan kirgansiz.', cWrongE: 'Şartnoma {e} hisobiga yuborilgan. Hisobdan çiqib, öşa hisob bilan kiring.', cNone: 'Şartnoma topilmadi', cNoneS: 'Havola eskirgan yoki bekor qilingan. Sizga havolani yuborgan odamdan yangisini sörang.',
    cPrev: 'Bu — körib çiqiş rejimi. Muallif şu sahifani köradi va quyida tasdiqlaydi.', cSign: 'Tasdiqlaş', cName: 'Töliq ismingiz', cSrv: 'Asar qanday yaratilgan?', cOwn: 'Ijodiy iş sifatida, xizmat vazifamdan taşqari yaratganman', cEmp: 'Iş joyimdagi vazifam doirasida yaratganman, iş beruvçining ruxsati bor',
    cOk1: 'Şartnomani öqidim va uning barça şartlariga öz xohişim bilan roziman.', cOk2: 'Asar meniki ekanini va bu huquqni berişga haqli ekanimni kafolatlayman. Kafolat notöğri çiqsa, javobgar bölişimni tuşundim.', cBtn: 'Şartnomani tasdiqlayman', cNo: 'Rozi emasman', cNoT: 'Nimaga rozi emassiz?', cNoP: 'Masalan: foiz, muddat yoki huquq turi', cNoB: 'Yuboriş', cNoD: 'Javobingiz yuborildi',
    eSrv: 'Asar qanday yaratilganini belgilang.', eOk2: 'Tasdiqlaş uçun ikkala belgini ham qöying.', done: 'Şartnoma tasdiqlandi', doneS: 'Nusxasi kabinetingizda saqlanadi. Istalgan payt oçib, çop etişingiz yoki PDF qilib saqlaşingiz mumkin.', pdf: 'Çop etiş yoki PDF', decl: 'Siz bu şartnomaga rozi bölmagansiz. Fikringiz özgargan bölsa, quyida tasdiqlaşingiz mumkin.',
    adT: 'Şartnomalar', adS: 'Sotuvçi maʼlumotlari', adSS: 'Bu maʼlumot har bir şartnomada körinadi. Qonun böyiça xaridor sotuvçining ismi, maqomi va manzilini biliş kerak.', adMiss: 'Maʼlumot töliq emas. Onlayn sotuv uçun yuridik şaxs, YATT yoki özini özi band qilgan şaxs sifatida röyxatdan ötgan böliş kerak. Röyxatdan ötgaç, quyidagini töldiring.',
    fName: 'Sotuvçi (F.I.O. yoki taşkilot nomi)', fSt: 'Maqomi', fSt0: 'Tanlang', yur: 'Yuridik şaxs', yatt: 'Yakka tartibdagi tadbirkor (YATT)', ozb: 'Özini özi band qilgan şaxs', fReg: 'Guvohnoma raqami yoki STIR', fAddr: 'Manzil', fCon: 'Telefon, Telegram yoki poçta', save: 'Saqlaş', saved: 'Saqlandi',
    buyT: 'Xaridor şartnomasi', buyS: 'Har bir xaridor tölovdan oldin uni öqib, ikkita belgi qöyadi. Tasdiqlangan: {n} ta. Nusxasi «Tölovlar» bölimida har bir tölov yonida turadi.', buyV: 'Matnini köriş',
    auT: 'Mualliflar bilan şartnoma', auS: 'Kitobni tanlang, foizni yozing. Har bir muallif uçun alohida şartnoma va havola tayyorlanadi. Gmail yozsangiz, muallif saytga kirganda şartnoma özi oçiladi; yozmasangiz, havolani Telegramda yuborasiz.', book: 'Kitob', bookP: 'Kitobni tanlang', author: 'Muallif', gmail: 'Gmail (ixtiyoriy)', pct: 'Foiz', years: 'Muddat, yil', excl: 'Mutlaq huquq: muallif kitobni boşqa saytga joylamaydi', add: 'Muallif qöşiş', make: 'Şartnomalarni tayyorlaş', made: 'Şartnomalar tayyor. Endi havolalarni yuboring',
    zero: 'Foiz 0 bölsa, şartnomada muallif haq olmaydi deb yoziladi.', st: { sent: 'Yuborilmagan yoki oçilmagan', seen: 'Oçib kördi', signed: 'Tasdiqladi', declined: 'Rozi bölmadi' }, link: 'Havola', msg: 'Xabar matni', copied: 'Nusxalandi', see: 'Köriş', void: 'Bekor qiliş', voidQ: 'Şartnoma bekor qilinsinmi? Muallif havolani oça olmaydi.', all: 'Hamma muallif tasdiqladi, kitobni oçsa böladi', left: '{a} / {b} muallif tasdiqladi', toBook: 'Kitoblarga ötiş', noA: 'Hali muallif şartnomasi yöq',
    e_name: 'Har bir muallifning ismi va familiyasi töliq yozilsin.', e_email: 'Gmail manzilini tekşiring.', e_pct: 'Foiz 0 dan 100 gaça böliş kerak.', e_pct0: 'Har bir muallifning foizini yozing. Haq olmaydigan muallifga 0 qöying.', e_sum: 'Bu kitob mualliflarining foizlari yiğindisi 100 dan oşib ketdi.', e_book: 'Kitobni tanlang.', e_authors: 'Kamida bitta muallifni belgilang.', declW: 'Sababi', exclY: 'mutlaq', exclN: 'mutlaq emas', yrs: 'yil', crt: 'Yaratilgan', sgn: 'Tasdiqlangan', seenA: 'Oçilgan', dcl: 'Rad etilgan',
    bkNone: 'Muallif şartnomasi yöq', bkPart: 'Şartnoma: {a} / {b} tasdiqlangan', bkAll: 'Şartnoma: hammasi tasdiqlangan', openQ: 'Bu kitob böyiça mualliflar şartnomasi töliq tasdiqlanmagan. Baribir oçilsinmi?', agrOk: 'Şartnoma tasdiqlangan', agrNo: 'Şartnomasiz (eski sörov)',
  },
  ru: {
    aT: 'Прочитайте перед покупкой', aName: 'Ваши имя и фамилия', aNameP: 'Имя Фамилия', aFull: 'Полный текст договора', aBtn: 'Согласен, перейти к оплате', aBack: 'Назад', aFree: 'Согласен, продолжить',
    eName: 'Для договора напишите имя и фамилию полностью.', eOk: 'Чтобы продолжить, поставьте обе отметки.', changed: 'Условия договора обновились. Прочитайте и подтвердите снова.', load: 'Не удалось загрузить договор. Проверьте интернет и попробуйте снова.',
    nav: 'Договоры', view: 'Договор', open: 'Открыть', mineA: 'Авторские договоры', mineB: 'Договоры покупки', none: 'Договоров пока нет', noneS: 'Здесь хранятся договоры, которые вы подтвердили при покупке.',
    pT: 'Для вас есть договор', pS: 'Чтобы открыть вашу книгу на сайте, прочитайте и подтвердите авторский договор.', pBtn: 'Прочитать договор', pLater: 'Позже',
    cT: 'Авторский договор', cKey: 'Главные условия', cLogin: 'Войдите, чтобы прочитать договор', cLoginS: 'Этот аккаунт будет записан как аккаунт подписавшего. Используйте свой.', cLoginB: 'Войти',
    cWrong: 'Этот договор для другого аккаунта', cWrongS: 'Сейчас вы вошли как {a}.', cWrongE: 'Договор отправлен на {e}. Выйдите и войдите с тем аккаунтом.', cNone: 'Договор не найден', cNoneS: 'Ссылка устарела или отменена. Попросите новую у того, кто её прислал.',
    cPrev: 'Это режим просмотра. Автор видит эту страницу и подтверждает договор внизу.', cSign: 'Подтверждение', cName: 'Ваше полное имя', cSrv: 'Как создано произведение?', cOwn: 'Как творческая работа, вне служебных обязанностей', cEmp: 'В рамках служебных обязанностей, разрешение работодателя есть',
    cOk1: 'Я прочитал(а) договор и добровольно согласен(на) со всеми его условиями.', cOk2: 'Я гарантирую, что произведение моё и я вправе передать это право. Понимаю, что отвечаю, если это окажется неверным.', cBtn: 'Подтверждаю договор', cNo: 'Не согласен', cNoT: 'С чем вы не согласны?', cNoP: 'Например: процент, срок или вид права', cNoB: 'Отправить', cNoD: 'Ответ отправлен',
    eSrv: 'Укажите, как создано произведение.', eOk2: 'Чтобы подтвердить, поставьте обе отметки.', done: 'Договор подтверждён', doneS: 'Копия хранится в вашем кабинете. Её можно открыть, напечатать или сохранить в PDF.', pdf: 'Печать или PDF', decl: 'Вы отказались от этого договора. Если передумали, его можно подтвердить ниже.',
    adT: 'Договоры', adS: 'Данные продавца', adSS: 'Эти данные видны в каждом договоре. По закону покупатель должен знать имя, статус и адрес продавца.', adMiss: 'Данные неполные. Для онлайн-продаж нужна регистрация: юридическое лицо, ИП или самозанятый. После регистрации заполните поля ниже.',
    fName: 'Продавец (Ф.И.О. или организация)', fSt: 'Статус', fSt0: 'Выберите', yur: 'Юридическое лицо', yatt: 'Индивидуальный предприниматель', ozb: 'Самозанятый', fReg: 'Номер свидетельства или ИНН', fAddr: 'Адрес', fCon: 'Телефон, Telegram или почта', save: 'Сохранить', saved: 'Сохранено',
    buyT: 'Договор с покупателем', buyS: 'Каждый покупатель читает его до оплаты и ставит две отметки. Подтверждено: {n}. Копия находится в разделе «Платежи» у каждого платежа.', buyV: 'Посмотреть текст',
    auT: 'Договоры с авторами', auS: 'Выберите книгу и укажите процент. Для каждого автора готовится отдельный договор и ссылка. Если указать Gmail, договор сам откроется при входе автора; если нет, отправьте ссылку в Telegram.', book: 'Книга', bookP: 'Выберите книгу', author: 'Автор', gmail: 'Gmail (необязательно)', pct: 'Процент', years: 'Срок, лет', excl: 'Исключительное право: автор не размещает книгу на других сайтах', add: 'Добавить автора', make: 'Подготовить договоры', made: 'Договоры готовы. Теперь отправьте ссылки',
    zero: 'Если процент 0, в договоре указано, что автор не получает вознаграждения.', st: { sent: 'Не отправлен или не открыт', seen: 'Открыл', signed: 'Подтвердил', declined: 'Не согласен' }, link: 'Ссылка', msg: 'Текст сообщения', copied: 'Скопировано', see: 'Просмотр', void: 'Отменить', voidQ: 'Отменить договор? Автор не сможет открыть ссылку.', all: 'Все авторы подтвердили, книгу можно открывать', left: 'Подтвердили {a} из {b}', toBook: 'К книгам', noA: 'Авторских договоров пока нет',
    e_name: 'Укажите полное имя каждого автора.', e_email: 'Проверьте адрес Gmail.', e_pct: 'Процент должен быть от 0 до 100.', e_pct0: 'Укажите процент каждого автора. Если автор не получает вознаграждения, поставьте 0.', e_sum: 'Сумма процентов авторов этой книги превышает 100.', e_book: 'Выберите книгу.', e_authors: 'Отметьте хотя бы одного автора.', declW: 'Причина', exclY: 'исключительное', exclN: 'неисключительное', yrs: 'лет', crt: 'Создан', sgn: 'Подтверждён', seenA: 'Открыт', dcl: 'Отклонён',
    bkNone: 'Нет авторского договора', bkPart: 'Договор: подтвердили {a} из {b}', bkAll: 'Договор: подтвердили все', openQ: 'Авторские договоры по этой книге подтверждены не полностью. Всё равно открыть?', agrOk: 'Договор подтверждён', agrNo: 'Без договора (старая заявка)',
  },
  en: {
    aT: 'Read before you buy', aName: 'Your first and last name', aNameP: 'First Last', aFull: 'Full agreement', aBtn: 'I agree, go to payment', aBack: 'Back', aFree: 'I agree, continue',
    eName: 'Enter your full first and last name for the agreement.', eOk: 'Tick both boxes to continue.', changed: 'The terms have been updated. Please read and confirm again.', load: 'The agreement did not load. Check your connection and try again.',
    nav: 'Agreements', view: 'Agreement', open: 'Open', mineA: 'Author agreements', mineB: 'Purchase agreements', none: 'No agreements yet', noneS: 'Agreements you confirm when buying are kept here.',
    pT: 'You have an agreement to review', pS: 'To open your book on the site, please read and confirm the author agreement.', pBtn: 'Read the agreement', pLater: 'Later',
    cT: 'Author agreement', cKey: 'Key terms', cLogin: 'Sign in to read the agreement', cLoginS: 'This account is recorded as the signer. Use your own.', cLoginB: 'Sign in',
    cWrong: 'This agreement is for another account', cWrongS: 'You are signed in as {a}.', cWrongE: 'It was sent to {e}. Sign out and sign in with that account.', cNone: 'Agreement not found', cNoneS: 'The link has expired or was cancelled. Ask the sender for a new one.',
    cPrev: 'This is a preview. The author sees this page and confirms at the bottom.', cSign: 'Confirmation', cName: 'Your full name', cSrv: 'How was the work created?', cOwn: 'As creative work outside my job duties', cEmp: 'As part of my job duties, with my employer’s permission',
    cOk1: 'I have read the agreement and freely accept all its terms.', cOk2: 'I guarantee that the work is mine and that I may grant this right. I understand I am liable if this is untrue.', cBtn: 'I confirm the agreement', cNo: 'I do not agree', cNoT: 'What do you disagree with?', cNoP: 'For example: percentage, term or type of right', cNoB: 'Send', cNoD: 'Your answer has been sent',
    eSrv: 'Choose how the work was created.', eOk2: 'Tick both boxes to confirm.', done: 'Agreement confirmed', doneS: 'A copy is kept in your account. You can open, print or save it as PDF.', pdf: 'Print or PDF', decl: 'You declined this agreement. If you changed your mind, you can confirm it below.',
    adT: 'Agreements', adS: 'Seller details', adSS: 'These appear in every agreement. By law the buyer must know the seller’s name, status and address.', adMiss: 'Details are incomplete. Selling online requires registration as a legal entity, individual entrepreneur or self-employed person. Fill this in once registered.',
    fName: 'Seller (full name or organization)', fSt: 'Status', fSt0: 'Choose', yur: 'Legal entity', yatt: 'Individual entrepreneur', ozb: 'Self-employed person', fReg: 'Certificate number or tax ID', fAddr: 'Address', fCon: 'Phone, Telegram or email', save: 'Save', saved: 'Saved',
    buyT: 'Buyer agreement', buyS: 'Every buyer reads it before paying and ticks two boxes. Confirmed: {n}. A copy is next to each payment in Payments.', buyV: 'View the text',
    auT: 'Agreements with authors', auS: 'Choose a book and enter the percentage. Each author gets a separate agreement and link. With a Gmail address the agreement opens when the author signs in; without one, send the link on Telegram.', book: 'Book', bookP: 'Choose a book', author: 'Author', gmail: 'Gmail (optional)', pct: 'Percent', years: 'Term, years', excl: 'Exclusive right: the author does not post the book on other sites', add: 'Add author', make: 'Prepare agreements', made: 'Agreements are ready. Now send the links',
    zero: 'With 0 percent, the agreement states that the author receives no fee.', st: { sent: 'Not sent or not opened', seen: 'Opened', signed: 'Confirmed', declined: 'Declined' }, link: 'Link', msg: 'Message text', copied: 'Copied', see: 'View', void: 'Cancel', voidQ: 'Cancel this agreement? The author will no longer be able to open the link.', all: 'All authors confirmed, the book can be opened', left: '{a} of {b} authors confirmed', toBook: 'Go to books', noA: 'No author agreements yet',
    e_name: 'Enter each author’s full name.', e_email: 'Check the Gmail address.', e_pct: 'The percentage must be between 0 and 100.', e_pct0: 'Enter each author’s percentage. Use 0 for an author who receives no fee.', e_sum: 'The authors’ percentages for this book exceed 100.', e_book: 'Choose a book.', e_authors: 'Tick at least one author.', declW: 'Reason', exclY: 'exclusive', exclN: 'non-exclusive', yrs: 'years', crt: 'Created', sgn: 'Confirmed', seenA: 'Opened', dcl: 'Declined',
    bkNone: 'No author agreement', bkPart: 'Agreement: {a} of {b} confirmed', bkAll: 'Agreement: all confirmed', openQ: 'Not all author agreements for this book are confirmed. Open it anyway?', agrOk: 'Agreement confirmed', agrNo: 'No agreement (old request)',
  },
};
export const C = (k, v) => { let s = (TX[state.lang] || TX.uz)[k]; if (s == null) s = TX.uz[k] != null ? TX.uz[k] : k; return v ? Object.entries(v).reduce((a, [x, y]) => a.replaceAll(`{${x}}`, y), s) : s; };
const full = (s) => /\p{L}{2,}\S*\s+\S*\p{L}{2,}/u.test(s);
const tidy = (s) => s.replace(/\s+/g, ' ').trim();
const docUrl = (id) => 'api/contract/doc?id=' + encodeURIComponent(id);
const docLink = (id, label, cls = 'btn btn-sm btn-ghost') => `<a class="${cls}" href="${docUrl(id)}" target="_blank" rel="noopener">${icon('text', 'ico-sm')} ${label}</a>`;
const keyBox = (title, items) => `<div class="ct-key" role="note"><b>${icon('alert')} ${title}</b><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
const tick = (name, text) => `<label class="ct-tick"><input type="checkbox" data-${name}><span>${esc(text)}</span></label>`;
const flag = (box, sel, msg) => { const er = $('[data-cerr]', box), x = sel && $(sel, box); er.textContent = msg; er.hidden = false; if (x) { x.setAttribute('aria-invalid', 'true'); x.focus(); } };
const unflag = (box) => $$('input', box).forEach(x => x.addEventListener('input', () => { $$('[aria-invalid]', box).forEach(y => y.removeAttribute('aria-invalid')); const er = $('[data-cerr]', box); if (er) er.hidden = true; }));

// ================= xaridor: tölovdan oldingi rozilik. Natija: { terms, copy, name, code, lang } yoki null (ortga)
export async function agreeStep(box, { book, offer, promo, name = '', total, note = '' }) {
  box.innerHTML = `<div class="empty"><p class="muted">…</p></div>`;
  let d; try { d = await state.api.contract.buyer(book, offer, promo, state.lang); } catch { toast(C('load'), 'err'); return null; }
  return new Promise((res) => {
    box.innerHTML = `<button class="btn btn-ghost btn-sm" data-back>${icon('left', 'ico-sm')} ${C('aBack')}</button>${note ? `<div class="note warn" style="margin-top:12px">${icon('info')}<span>${note}</span></div>` : ''}
      <div class="stack ct-agree">${keyBox(C('aT'), d.key)}
        <details class="ct-full"><summary>${C('aFull')} ${icon('down', 'ico-sm')}</summary><div class="ct-doc" tabindex="0">${d.html}</div></details>
        <div class="field"><label for="ct-n">${C('aName')}</label><input class="input" id="ct-n" data-cname autocomplete="name" maxlength="100" placeholder="${C('aNameP')}" value="${esc(full(name) ? name : '')}"></div>
        ${tick('ok1', d.ok[0])}${tick('ok2', d.ok[1])}
        <p class="ct-err" data-cerr role="alert" hidden></p>
        <button class="btn btn-primary btn-lg" data-go>${icon('checkc', 'ico-sm')} ${total > 0 ? C('aBtn') : C('aFree')}</button></div>`;
    const nm = $('[data-cname]', box), cn = $('[data-cn]', box); const sync = () => { if (cn) cn.textContent = tidy(nm.value) || '—'; }; nm.addEventListener('input', sync); sync(); unflag(box); bookify($('.ct-doc', box), d.lang);
    const sc = box.closest('.modal'); if (sc) sc.scrollTop = 0;
    $('[data-back]', box).onclick = () => res(null);
    $('[data-go]', box).onclick = () => {
      const a = $('[data-ok1]', box), b = $('[data-ok2]', box), n = tidy(nm.value);
      if (!full(n)) return flag(box, '[data-cname]', C('eName')); if (!a.checked) return flag(box, '[data-ok1]', C('eOk')); if (!b.checked) return flag(box, '[data-ok2]', C('eOk'));
      res({ terms: true, copy: true, name: n, code: d.code, lang: d.lang });
    };
  });
}

// ================= muallif: #/shartnoma/<havola>
export async function contractPage(view, token, { authFlow, route, setTitle }) {
  setTitle(C('cT')); const wrap = (h) => { view.innerHTML = `<div class="wrap page-enter ct-page">${h}</div>`; };
  const msg = (ic, a, b, btn = '') => wrap(`<div class="card empty" style="margin:40px 0">${icon(ic)}<h3>${a}</h3><p>${b}</p>${btn}</div>`);
  if (!state.user) { msg('receipt', C('cLogin'), C('cLoginS'), `<button class="btn btn-primary" style="margin-top:16px" data-in>${C('cLoginB')}</button>`); const go = async () => { const u = await authFlow(); if (u) route(true); }; $('[data-in]', view).onclick = go; return; }
  let d; try { d = await state.api.contract.author(token); } catch (e) { return msg('search', C('cNone'), e.status === 404 ? C('cNoneS') : C('load')); }
  if (d.wrong) { msg('lock', C('cWrong'), `${C('cWrongS', { a: esc(state.user.email || state.user.phone || '') })}${d.account ? ' ' + C('cWrongE', { e: esc(d.account) }) : ''}`, `<button class="btn btn-primary" style="margin-top:16px" data-out>${t('logout')}</button>`); $('[data-out]', view).onclick = () => state.api.signOut(); return; }
  const signed = d.status === 'signed';
  wrap(`<div class="ct-head"><h1>${C('cT')}</h1><p class="muted">${esc(L(d.title))}</p></div>
    ${d.preview && !signed ? `<div class="note" style="margin-bottom:16px">${icon('info')}<span>${C('cPrev')}</span></div>` : ''}
    ${signed ? `<div class="ct-done">${icon('checkc')}<div><b>${C('done')}</b><span>${fmtDT(d.done, true)}. ${C('doneS')}</span></div>${docLink(d.id, C('pdf'), 'btn btn-ghost')}</div>` : `${d.status === 'declined' && !d.preview ? `<div class="note warn" style="margin-bottom:16px">${icon('info')}<span>${C('decl')}</span></div>` : ''}${keyBox(C('cKey'), d.key)}`}
    <article class="card card-pad ct-doc ct-big">${d.html}</article>
    ${signed ? '' : `<section class="card card-pad ct-sign" ${d.preview ? 'inert' : ''}><h2>${C('cSign')}</h2>
      <div class="field"><label for="cs-n">${C('cName')}</label><input class="input" id="cs-n" data-cname maxlength="100" autocomplete="name" value="${esc(d.name)}"></div>
      <fieldset class="ct-srv"><legend>${C('cSrv')}</legend><label class="ct-tick"><input type="radio" name="srv" value="own"><span>${C('cOwn')}</span></label><label class="ct-tick"><input type="radio" name="srv" value="emp"><span>${C('cEmp')}</span></label></fieldset>
      ${tick('ok1', C('cOk1'))}${tick('ok2', C('cOk2'))}<p class="ct-err" data-cerr role="alert" hidden></p>
      <div class="ct-act"><button class="btn btn-primary btn-lg" data-sign>${icon('checkc', 'ico-sm')} ${C('cBtn')}</button>${d.status === 'declined' ? '' : `<button class="btn btn-ghost" data-no>${C('cNo')}</button>`}${docLink(d.id, C('pdf'), 'btn btn-ghost')}</div></section>`}`); bookify($('.ct-doc', view), d.lang);
  if (signed || d.preview) return; unflag(view);
  $('[data-sign]', view).onclick = async (e) => {
    const n = tidy($('[data-cname]', view).value), sv = $('input[name=srv]:checked', view);
    if (!full(n)) return flag(view, '[data-cname]', C('eName')); if (!sv) return flag(view, 'input[name=srv]', C('eSrv'));
    if (!$('[data-ok1]', view).checked) return flag(view, '[data-ok1]', C('eOk2')); if (!$('[data-ok2]', view).checked) return flag(view, '[data-ok2]', C('eOk2'));
    const btn = e.currentTarget; btn.disabled = true;
    try { await state.api.contract.sign({ t: token, name: n, service: sv.value, terms: true, own: true, code: d.code }); toast(C('done')); scrollTo(0, 0); }
    catch (x) { btn.disabled = false; toast(x.code === 'changed' ? C('changed') : t('err.generic'), 'err'); if (x.code !== 'changed') return; }
    contractPage(view, token, { authFlow, route, setTitle });
  };
  const no = $('[data-no]', view); if (no) no.onclick = () => {
    const m = modal(`<h2>${C('cNoT')}</h2><div class="stack" style="margin-top:14px"><textarea class="textarea" rows="4" maxlength="500" data-r placeholder="${C('cNoP')}"></textarea><button class="btn btn-primary" data-s>${C('cNoB')}</button></div>`, { label: C('cNo') });
    $('[data-s]', m.el).onclick = async (e) => { e.currentTarget.disabled = true; try { await state.api.contract.decline(token, $('[data-r]', m.el).value); m.close(); toast(C('cNoD'), 'info'); contractPage(view, token, { authFlow, route, setTitle }); } catch { toast(t('err.generic'), 'err'); } };
  };
}
// tizimga kirganda kutayotgan şartnoma bölsa — bir seansda bir marta oyna oçiladi
let asked = '';
export function askPending(first) {
  const p = state.api.contract && state.user ? state.api.contract.pending() : []; if (!p.length || first === 'shartnoma' || asked === state.user.uid || $('.scrim')) return; asked = state.user.uid;
  const m = modal(`<h2>${C('pT')}</h2><p class="lead">${C('pS')}</p><div class="list ct-pend">${p.map(x => `<a class="row" href="#/shartnoma/${esc(x.token)}" data-close>${icon('receipt')}<div class="t"><b>${esc(L(x.title))}</b><span>${C('pBtn')}</span></div>${icon('right', 'ico-sm')}</a>`).join('')}</div><button class="btn btn-ghost btn-block" style="margin-top:14px" data-close>${C('pLater')}</button>`, { label: C('pT') });
  return m;
}

// ================= kabinet: şartnomalarim
export async function accContracts(box) {
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${C('nav')}</h1>`; let d; try { d = await state.api.contract.mine(); } catch { toast(t('err.generic'), 'err'); return; }
  const au = d.author.map(a => `<div class="row">${icon('edit')}<div class="t"><b>${esc(L(a.title))}</b><span>${C('st')[a.status]}${a.done ? `, ${fmtDT(a.done)}` : ''}</span></div><a class="btn btn-sm ${a.status === 'signed' ? 'btn-ghost' : 'btn-primary'}" href="#/shartnoma/${esc(a.token)}">${a.status === 'signed' ? C('open') : C('pBtn')}</a></div>`);
  const by = d.buyer.map(a => `<div class="row">${icon('receipt')}<div class="t"><b>${esc(L(a.title))}</b><span>${fmtDT(a.ts)}, ${t('offer.' + a.offer)}, ${fmtPrice(a.amount)} ${cur()}</span></div>${docLink(a.id, C('open'))}</div>`);
  box.innerHTML += (au.length ? `<h2 class="ct-h">${C('mineA')}</h2><div class="card list">${au.join('')}</div>` : '') + (by.length ? `<h2 class="ct-h">${C('mineB')}</h2><div class="card list">${by.join('')}</div>` : '') + (au.length || by.length ? '' : `<div class="card empty">${icon('receipt')}<h3>${C('none')}</h3><p>${C('noneS')}</p></div>`);
}

// ================= boşqaruv
const inviteText = (a, url) => `Assalomu alaykum, ${a.name}!\n\n«${typeof a.title === 'string' ? a.title : a.title.uz || L(a.title)}» kitobini Expert platformasida ochish uchun siz bilan mualliflik shartnomasini rasmiylashtirishimiz kerak. Quyidagi havolani ochib, o‘z Google hisobingiz${a.email ? ` (${a.email})` : ''} bilan kiring, shartnomani o‘qing va rozi bo‘lsangiz tasdiqlang. Fikringiz bo‘lsa, «Rozi emasman» tugmasi orqali yozing.\n\n${url}\n\nHavola faqat siz uchun, boshqaga yubormang.`;
const linkOf = (a) => `${location.origin}${location.pathname.replace(/index\.html$/, '')}#/shartnoma/${a.token}`;
const copy = async (s) => { try { await navigator.clipboard.writeText(s); toast(C('copied')); } catch { const m = modal(`<textarea class="textarea" rows="9" readonly>${esc(s)}</textarea>`, { label: C('link') }); $('textarea', m.el).select(); } };
export async function adminContracts(box, books) {
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${C('adT')}</h1>`; let d; try { d = await state.api.contract.adminList(); } catch { toast(t('err.generic'), 'err'); return; }
  const s = d.seller || {}, by = {}; d.authors.forEach(a => (by[a.book] = by[a.book] || []).push(a));
  const card = (a) => `<div class="ct-a" data-id="${esc(a.id)}"><div class="ct-a-w"><b>${esc(a.name)}</b><span class="small muted">${a.pct > 0 ? `${String(a.pct).replace('.', ',')} %` : '0 %'}, ${a.excl ? C('exclY') : C('exclN')}, ${a.years} ${C('yrs')}${a.email ? `, ${esc(a.email)}` : ''}</span>${a.account && a.account !== a.email ? `<span class="small muted">${esc(a.account)}</span>` : ''}</div>
    <dl class="ord-t"><div><dt>${C('crt')}</dt><dd>${fmtDT(a.created)}</dd></div>${a.seen ? `<div><dt>${C('seenA')}</dt><dd>${fmtDT(a.seen)}</dd></div>` : ''}${a.done ? `<div><dt>${C(a.status === 'signed' ? 'sgn' : 'dcl')}</dt><dd>${fmtDT(a.done, true)}</dd></div>` : ''}</dl>
    <span class="badge ${a.status === 'signed' ? 'badge-free' : a.status === 'declined' ? 'badge-lock' : 'badge-acc'}">${C('st')[a.status]}</span>
    ${a.reason ? `<p class="ct-why"><b>${C('declW')}:</b> ${esc(a.reason)}</p>` : ''}
    <div class="ct-act">${a.status === 'signed' ? '' : `<button class="btn btn-sm btn-primary" data-msg>${icon('send', 'ico-sm')} ${C('msg')}</button><button class="btn btn-sm btn-ghost" data-link>${icon('copy', 'ico-sm')} ${C('link')}</button>`}${docLink(a.id, C('see'))}${a.status === 'signed' ? '' : `<button class="btn btn-sm btn-ghost" data-void>${C('void')}</button>`}</div></div>`;
  box.innerHTML += `
    <section class="card card-pad"><h2 class="ct-h2">${C('auT')}</h2><p class="muted small ct-p">${C('auS')}</p>
      <div class="field"><label for="cn-b">${C('book')}</label><select class="select" id="cn-b" data-bk><option value="">${C('bookP')}</option>${books.map(b => `<option value="${esc(b.id)}">${esc(L(b.title))}</option>`).join('')}</select></div>
      <div data-new hidden><div class="ct-rows" data-rows></div><button class="btn btn-sm btn-ghost" data-add>${icon('plus', 'ico-sm')} ${C('add')}</button>
        <div class="ct-opt"><div class="field"><label for="cn-y">${C('years')}</label><input class="input" id="cn-y" type="number" min="1" max="50" value="5" data-years></div><label class="ct-tick"><input type="checkbox" data-excl checked><span>${C('excl')}</span></label></div>
        <p class="small muted">${C('zero')}</p><p class="ct-err" data-cerr role="alert" hidden></p><button class="btn btn-primary" data-make>${C('make')}</button></div></section>
    ${Object.keys(by).length ? Object.entries(by).map(([id, as]) => { const n = as.filter(a => a.status === 'signed').length, ok = n === as.length; return `<section class="card ct-bk"><header><h3>${esc(L(as[0].title))}</h3><span class="small ${ok ? 'ct-okc' : 'muted'}">${ok ? `${icon('checkc', 'ico-sm')} ${C('all')}` : C('left', { a: n, b: as.length })}</span>${ok ? `<a class="btn btn-sm btn-ghost" href="#/admin/kitoblar">${C('toBook')}</a>` : ''}</header>${as.map(card).join('')}</section>`; }).join('') : ''}
    <section class="card card-pad ct-sec"><h2 class="ct-h2">${C('buyT')}</h2><p class="muted small ct-p">${C('buyS', { n: d.buyers })}</p><a class="btn btn-sm btn-ghost" href="#/shartlar">${icon('text', 'ico-sm')} ${C('buyV')}</a></section>
    <section class="card card-pad ct-sec"><h2 class="ct-h2">${C('adS')}</h2><p class="muted small ct-p">${C('adSS')}</p>${d.sellerOk ? '' : `<div class="note warn" style="margin-bottom:14px">${icon('alert')}<span>${C('adMiss')}</span></div>`}
      <div class="form-grid" data-sel><div class="field full"><label>${C('fName')}</label><input class="input" data-k="name" value="${esc(s.name || '')}"></div>
        <div class="field"><label>${C('fSt')}</label><select class="select" data-k="status"><option value="">${C('fSt0')}</option>${['ozb', 'yatt', 'yur'].map(k => `<option value="${k}" ${s.status === k ? 'selected' : ''}>${C(k)}</option>`).join('')}</select></div>
        <div class="field"><label>${C('fReg')}</label><input class="input" data-k="reg" value="${esc(s.reg || '')}"></div>
        <div class="field full"><label>${C('fAddr')}</label><input class="input" data-k="addr" value="${esc(s.addr || '')}"></div>
        <div class="field full"><label>${C('fCon')}</label><input class="input" data-k="contact" value="${esc(s.contact || '')}"></div></div>
      <button class="btn btn-primary" style="margin-top:14px" data-ssave>${C('save')}</button></section>`;
  // platforma egasining özi hammuallif bölsa, u özi bilan şartnoma tuzmaydi: belgisi oldindan olib qöyiladi
  const rows = $('[data-rows]', box), own = (s.name || '').toLowerCase().split(' ').sort((a, b) => b.length - a.length)[0]; let k = 0;
  const row = (n = '') => { k++; rows.insertAdjacentHTML('beforeend', `<div class="ct-r"><label class="ct-on"><input type="checkbox" data-on checked aria-label="${C('author')}"></label><div class="field"><label for="r-n${k}">${C('author')}</label><input class="input" id="r-n${k}" data-n value="${esc(n)}"></div><div class="field"><label for="r-e${k}">${C('gmail')}</label><input class="input" id="r-e${k}" data-e type="email" autocomplete="off"></div><div class="field"><label for="r-p${k}">${C('pct')}</label><input class="input" id="r-p${k}" data-p type="number" min="0" max="100" step="0.5"></div></div>`); const r = rows.lastElementChild; const o = $('[data-on]', r); o.onchange = () => r.classList.toggle('off', !o.checked); if (n && own && n.toLowerCase().includes(own)) { o.checked = false; o.onchange(); } };
  $('[data-bk]', box).onchange = (e) => { const b = books.find(x => x.id === e.target.value), nw = $('[data-new]', box); nw.hidden = !b; rows.innerHTML = ''; if (!b) return; const have = (by[b.id] || []).map(a => a.name); (b.authors || []).filter(a => !have.includes(a)).forEach(row); if (!rows.children.length) row(); unflag(nw); };
  $('[data-add]', box).onclick = () => row();
  $('[data-make]', box).onclick = async (e) => {
    const nw = $('[data-new]', box), btn = e.currentTarget, on = $$('.ct-r', rows).filter(r => $('[data-on]', r).checked), as = on.map(r => ({ name: tidy($('[data-n]', r).value), email: $('[data-e]', r).value.trim(), pct: Number($('[data-p]', r).value || 0) }));
    if (on.some(r => $('[data-p]', r).value === '')) return flag(nw, null, C('e_pct0'));
    btn.disabled = true; try { await state.api.contract.create({ book: $('[data-bk]', box).value, authors: as, years: Number($('[data-years]', box).value), excl: $('[data-excl]', box).checked }); toast(C('made')); adminContracts(box, books); }
    catch (x) { btn.disabled = false; const m = C('e_' + x.code); flag(nw, null, m === 'e_' + x.code ? t('err.generic') : m); }
  };
  $$('.ct-a', box).forEach(el => { const a = d.authors.find(x => x.id === el.dataset.id), on = (q, f) => { const x = $(q, el); if (x) x.onclick = f; }; on('[data-msg]', () => copy(inviteText(a, linkOf(a)))); on('[data-link]', () => copy(linkOf(a))); on('[data-void]', async () => { if (!await confirmBox(C('voidQ'), C('void'))) return; try { await state.api.contract.void(a.id); } catch { toast(t('err.generic'), 'err'); } adminContracts(box, books); }); });
  $('[data-ssave]', box).onclick = async (e) => { const o = {}; $$('[data-sel] [data-k]', box).forEach(x => { o[x.dataset.k] = x.value; }); e.currentTarget.disabled = true; try { await state.api.contract.saveSeller(o); toast(C('saved')); } catch { toast(t('err.generic'), 'err'); } adminContracts(box, books); };
}

// Boşqaruv paneli: statistika, kitoblar va mavzular, videolar, foydalanuvçilar, tölovlar, promokodlar.
import { fpDecode } from './protect.js';
import { state, t, L, LANGS, esc, icon, fmtNum, fmtPrice, cur, fmtDate, fmtAgo, fmtDur, $, $$, toast, modal, confirmBox, go } from './core.js';

const AD = {
  uz: { card: 'Kartaga ötkazma', payer: 'Tölovçi kartasi', confirm: 'Tasdiqlaş', reject: 'Rad etiş', waiting: 'Tasdiq kutmoqda', confirmQ: 'Pul kartangizga tuşganini bank ilovasida tekşirdingizmi? Tasdiqlasangiz, kitob foydalanuvçiga oçiladi.', rejectQ: 'Sörov rad etilsinmi? Kitob oçilmaydi.', confirmed: 'Tasdiqlandi, kitob oçildi', sec: 'Xavfsizlik', secS: 'Nusxalaş, çop etiş, ekran surati va boşqa urinişlar jurnali. Har bir foydalanuvçi uçun daqiqasiga bitta yozuv saqlanadi.', secType: 'Voqea', secWhere: 'Sahifa', secNone: 'Urinişlar qayd etilmagan', traceT: 'Sizgan matn kimniki?', traceS: 'Internetda tarqalgan matn parçasini şu yerga qöying. Matn içidagi körinmas iz foydalanuvçini körsatadi. Skrinşotlarda esa rasm ustidagi şaxsiy belgi (telefon yoki poçta va ID) körinib turadi.', traceBtn: 'Tekşiriş', traceNo: 'Bu matnda iz topilmadi. Matn qayta terilgan yoki bepul mavzudan olingan böliși mumkin.', traceCode: 'Topilgan iz', traceWho: 'Foydalanuvçi', traceUnknown: 'bu iz egasi topilmadi', ev_copy: 'Nusxalaş', ev_menu: 'Kontekst menyu', ev_print: 'Çop etiş', ev_save: 'Sahifani saqlaş', ev_devtools: 'Işlab çiquvçi asboblari', ev_screenshot: 'Ekran surati', ev_pip: 'Rasm içida rasm', ev_ratelimit: 'Ommaviy yuklab oliş', name: 'Nomi', title: 'Boşqaruv paneli', dash: 'Umumiy', books: 'Kitoblar', videos: 'Videolar', users: 'Foydalanuvçilar', orders: 'Tölovlar', promos: 'Promokodlar', settings: 'Sozlamalar',
    users_: 'foydalanuvçi', views: 'köriş', likes: 'yoqtiriş', shares: 'ulaşiş', revenue: 'tuşum', orders_: 'buyurtma', daily: 'Kunlik körişlar, oxirgi 30 kun', top: 'Eng köp körilgan materiallar',
    demoStats: 'Sinov rejimida statistika faqat şu brauzerdagi faollikdan hisoblanadi. Server ulangaç barça foydalanuvçilar böyiça yiğiladi.',
    addBook: 'Yangi kitob', addUnit: 'Yangi mavzu', addVideo: 'Yangi video', units: 'Mavzular', free: 'Bepul', price: 'Narx', kind: 'Turi', authors: 'Mualliflar (vergul bilan)', about: 'Qisqa tavsif', cover: 'Muqova rasmi (URL)', accent: 'Rang',
    content: 'Matn (HTML yoki Markdown)', upload: 'Fayldan yuklaş (.html, .md)', lab: 'Laboratoriya havolasi', labT: 'Laboratoriya nomi', idea: 'Asosiy ğoya', minutes: 'Öqiş vaqti, daq', saved: 'Saqlandi', grant: 'Kiriş beriş', revoke: 'Kirişni olib taşlaş',
    code: 'Kod', pct: 'Çegirma, %', limit: 'Limit (0 — çeksiz)', until: 'Amal qiliş muddati', anyBook: 'Hamma kitoblar', used: 'işlatilgan', none: 'Hozirça böş', src: 'Video fayl (URL)', poster: 'Muqova kadri (URL)', lesson: 'Dars', part: 'Qism', unit: 'Mavzu', duration: 'Davomiyligi, s',
    mode: 'Işlaş rejimi', modeDemo: 'Sinov rejimi (localStorage)', modeFb: 'Firebase server', reset: 'Sinov maʼlumotlarini tozalaş', resetQ: 'Şu brauzerdagi barça sinov maʼlumotlari öçiriladi. Davom etasizmi?', setupT: 'Serverni ulaş', setupS: 'Haqiqiy hisoblar, Payme/Click tölovlari, himoyalangan videolar va umumiy statistika uçun Firebase loyihasini ulang. Qadamlar ombordagi platforma/server/README.md faylida.',
    contentNote: 'Pullik mavzular matni serverda (Firestore) saqlanadi va faqat kirişi bor foydalanuvçiga beriladi. Sinov rejimida bu yerga kiritilgan matn faqat şu brauzerda saqlanadi.', deleteQ: 'Öçirilsinmi?', newId: 'Identifikator (lotin harflari, masalan: vr-asoslari)' },
  ru: { card: 'Перевод на карту', payer: 'Карта плательщика', confirm: 'Подтвердить', reject: 'Отклонить', waiting: 'Ждут подтверждения', confirmQ: 'Вы проверили в банковском приложении, что деньги поступили на карту? После подтверждения книга откроется пользователю.', rejectQ: 'Отклонить заявку? Книга не откроется.', confirmed: 'Подтверждено, книга открыта', sec: 'Безопасность', secS: 'Журнал попыток копирования, печати, снимков экрана и других действий. По каждому пользователю сохраняется одна запись в минуту.', secType: 'Событие', secWhere: 'Страница', secNone: 'Попыток не зафиксировано', traceT: 'Чей текст утёк?', traceS: 'Вставьте сюда фрагмент текста, появившийся в интернете. Невидимая метка внутри текста укажет пользователя. На скриншотах виден личный знак поверх изображения (телефон или почта и ID).', traceBtn: 'Проверить', traceNo: 'Метка в тексте не найдена. Возможно, текст перепечатан или взят из бесплатной темы.', traceCode: 'Найденная метка', traceWho: 'Пользователь', traceUnknown: 'владелец метки не найден', ev_copy: 'Копирование', ev_menu: 'Контекстное меню', ev_print: 'Печать', ev_save: 'Сохранение страницы', ev_devtools: 'Инструменты разработчика', ev_screenshot: 'Снимок экрана', ev_pip: 'Картинка в картинке', ev_ratelimit: 'Массовая выгрузка', name: 'Название', title: 'Панель управления', dash: 'Обзор', books: 'Книги', videos: 'Видео', users: 'Пользователи', orders: 'Платежи', promos: 'Промокоды', settings: 'Настройки',
    users_: 'пользователей', views: 'просмотров', likes: 'лайков', shares: 'репостов', revenue: 'выручка', orders_: 'заказов', daily: 'Просмотры по дням, последние 30 дней', top: 'Самые просматриваемые материалы',
    demoStats: 'В тестовом режиме статистика считается только по активности в этом браузере. После подключения сервера она собирается по всем пользователям.',
    addBook: 'Новая книга', addUnit: 'Новая тема', addVideo: 'Новое видео', units: 'Темы', free: 'Бесплатно', price: 'Цена', kind: 'Тип', authors: 'Авторы (через запятую)', about: 'Краткое описание', cover: 'Обложка (URL)', accent: 'Цвет',
    content: 'Текст (HTML или Markdown)', upload: 'Загрузить из файла (.html, .md)', lab: 'Ссылка на лабораторию', labT: 'Название лаборатории', idea: 'Главная идея', minutes: 'Время чтения, мин', saved: 'Сохранено', grant: 'Выдать доступ', revoke: 'Забрать доступ',
    code: 'Код', pct: 'Скидка, %', limit: 'Лимит (0 — без ограничений)', until: 'Действует до', anyBook: 'Все книги', used: 'использовано', none: 'Пока пусто', src: 'Видеофайл (URL)', poster: 'Обложка (URL)', lesson: 'Урок', part: 'Часть', unit: 'Тема', duration: 'Длительность, с',
    mode: 'Режим работы', modeDemo: 'Тестовый режим (localStorage)', modeFb: 'Сервер Firebase', reset: 'Очистить тестовые данные', resetQ: 'Все тестовые данные в этом браузере будут удалены. Продолжить?', setupT: 'Подключить сервер', setupS: 'Для настоящих аккаунтов, оплаты Payme/Click, защищённых видео и общей статистики подключите проект Firebase. Шаги — в файле platforma/server/README.md.',
    contentNote: 'Текст платных тем хранится на сервере (Firestore) и выдаётся только пользователям с доступом. В тестовом режиме текст сохраняется только в этом браузере.', deleteQ: 'Удалить?', newId: 'Идентификатор (латиница, например: vr-osnovy)' },
  en: { card: 'Card transfer', payer: 'Payer card', confirm: 'Confirm', reject: 'Reject', waiting: 'Awaiting confirmation', confirmQ: 'Have you checked in your banking app that the money arrived? Confirming opens the book for the user.', rejectQ: 'Reject this request? The book stays locked.', confirmed: 'Confirmed, book unlocked', sec: 'Security', secS: 'Log of copy, print, screenshot and similar attempts. One entry per minute is kept for each user.', secType: 'Event', secWhere: 'Page', secNone: 'No attempts recorded', traceT: 'Whose copy leaked?', traceS: 'Paste a piece of text found online. The invisible mark inside it points to the user. Screenshots show the personal mark over the image (phone or email and ID).', traceBtn: 'Check', traceNo: 'No mark found. The text may have been retyped or taken from a free topic.', traceCode: 'Mark found', traceWho: 'User', traceUnknown: 'no owner found for this mark', ev_copy: 'Copy', ev_menu: 'Context menu', ev_print: 'Print', ev_save: 'Save page', ev_devtools: 'Developer tools', ev_screenshot: 'Screenshot', ev_pip: 'Picture-in-picture', ev_ratelimit: 'Bulk download', name: 'Title', title: 'Admin panel', dash: 'Overview', books: 'Books', videos: 'Videos', users: 'Users', orders: 'Payments', promos: 'Promo codes', settings: 'Settings',
    users_: 'users', views: 'views', likes: 'likes', shares: 'shares', revenue: 'revenue', orders_: 'orders', daily: 'Daily views, last 30 days', top: 'Most viewed materials',
    demoStats: 'In test mode, statistics are counted from activity in this browser only. Once the server is connected they cover all users.',
    addBook: 'New book', addUnit: 'New topic', addVideo: 'New video', units: 'Topics', free: 'Free', price: 'Price', kind: 'Type', authors: 'Authors (comma-separated)', about: 'Short description', cover: 'Cover image (URL)', accent: 'Colour',
    content: 'Text (HTML or Markdown)', upload: 'Upload from file (.html, .md)', lab: 'Lab link', labT: 'Lab title', idea: 'Key idea', minutes: 'Reading time, min', saved: 'Saved', grant: 'Grant access', revoke: 'Revoke access',
    code: 'Code', pct: 'Discount, %', limit: 'Limit (0 = unlimited)', until: 'Valid until', anyBook: 'All books', used: 'used', none: 'Nothing yet', src: 'Video file (URL)', poster: 'Poster (URL)', lesson: 'Lesson', part: 'Part', unit: 'Topic', duration: 'Duration, s',
    mode: 'Mode', modeDemo: 'Test mode (localStorage)', modeFb: 'Firebase server', reset: 'Clear test data', resetQ: 'All test data in this browser will be deleted. Continue?', setupT: 'Connect the server', setupS: 'Connect a Firebase project for real accounts, Payme/Click payments, protected videos and shared statistics. Steps are in platforma/server/README.md.',
    contentNote: 'Paid topic text is stored on the server (Firestore) and served only to users with access. In test mode, text entered here is kept in this browser only.', deleteQ: 'Delete?', newId: 'Identifier (Latin letters, e.g. vr-basics)' },
};
const A = (k) => (AD[state.lang] || AD.uz)[k] || AD.uz[k] || k;
let H; // yordamçilar (app.js dan)

export function renderAdmin(view, sub, helpers) {
  H = helpers;
  const nav = [['', 'chart', 'dash'], ['kitoblar', 'library', 'books'], ['videolar', 'screen', 'videos'], ['foydalanuvchilar', 'users', 'users'], ['tolovlar', 'receipt', 'orders'], ['promokodlar', 'gift', 'promos'], ['xavfsizlik', 'shield', 'sec'], ['sozlamalar', 'settings', 'settings']];
  document.title = A('title') + ' — Expert';
  view.innerHTML = `<div class="wrap page-enter"><div class="acc-grid">
    <nav class="acc-nav"><div class="acc-user"><span class="avatar">${icon('settings')}</span><div><b>${A('title')}</b><span>${state.api.mode === 'demo' ? A('modeDemo') : A('modeFb')}</span></div></div>
      ${nav.map(([k, ic, lab]) => `<a href="#/admin${k ? '/' + k : ''}" aria-current="${k === sub ? 'page' : 'false'}">${icon(ic)} ${A(lab)}</a>`).join('')}
      <a href="#/kabinet">${icon('left')} ${t('nav.account')}</a></nav>
    <div data-adm></div></div></div>`;
  const box = $('[data-adm]', view);
  ({ '': dash, kitoblar: books, videolar: videos, foydalanuvchilar: users, tolovlar: orders, promokodlar: promos, xavfsizlik: security, sozlamalar: settings }[sub] || dash)(box);
}

// ---------- umumiy
async function dash(box) {
  const s = await state.api.admin.stats(30);
  const days = Object.entries(s.daily);
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${A('dash')}</h1>
    ${state.api.mode === 'demo' ? `<div class="note warn" style="margin-bottom:16px">${icon('info')}<span>${A('demoStats')}</span></div>` : ''}
    <div class="kpis">
      <div class="card kpi">${icon('users')}<b>${fmtNum(s.totals.users)}</b><span>${A('users_')}</span></div>
      <div class="card kpi">${icon('eye')}<b>${fmtNum(s.totals.views)}</b><span>${A('views')}</span></div>
      <div class="card kpi">${icon('heart')}<b>${fmtNum(s.totals.likes)}</b><span>${A('likes')}</span></div>
      <div class="card kpi">${icon('card')}<b>${fmtPrice(s.totals.revenue)}</b><span>${A('revenue')}, ${cur()} (${fmtNum(s.totals.orders)} ${A('orders_')})</span></div>
    </div>
    <div class="card card-pad" style="margin-top:16px"><h3 style="font-size:16px;margin-bottom:12px">${A('daily')}</h3>${lineChart(days.map(([d, v]) => [d, v.views]))}</div>
    <div class="card card-pad" style="margin-top:16px"><h3 style="font-size:16px;margin-bottom:12px">${A('top')}</h3>${s.top.length ? `<div class="bars">${(() => { const mx = Math.max(...s.top.map(x => x[1])); return s.top.map(([k, v]) => `<div class="br"><span>${esc(labelFor(k))}</span><span><i style="width:${Math.max(2, v / mx * 100)}%"></i></span><span class="v">${fmtNum(v)}</span></div>`).join(''); })()}</div>` : `<p class="muted">${A('none')}</p>`}</div>`;
}
function labelFor(key) {
  const [kind, ...r] = key.split(':'); const id = r.join(':');
  if (kind === 'unit' || kind === 'lab' || kind === 'audio') { const [bid, n] = id.split('/'); const b = H.book(bid); const u = b && H.unitOf(b, n); return u ? `${n}. ${L(u.title)}${kind !== 'unit' ? ` (${t('unit.' + kind)})` : ''}` : id; }
  if (kind === 'video') { const v = state.catalog.videos.find(x => x.id === id); return v ? `▶ ${v.title}` : id; }
  if (kind === 'book') { const b = H.book(id); return b ? L(b.title) : id; }
  return key;
}
function lineChart(points) {
  const W = 720, Hh = 180, P = { l: 34, r: 10, t: 12, b: 26 };
  const mx = Math.max(4, ...points.map(p => p[1])); const step = Math.pow(10, Math.floor(Math.log10(mx))); const top = Math.ceil(mx / step) * step;
  const x = (i) => P.l + i * (W - P.l - P.r) / Math.max(1, points.length - 1), y = (v) => P.t + (1 - v / top) * (Hh - P.t - P.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(' ');
  const area = d + ` L${x(points.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const ticks = [0, top / 2, top];
  const peak = points.reduce((m, p, i) => (p[1] > points[m][1] ? i : m), 0);
  return `<svg class="spark" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${A('daily')}">
    ${ticks.map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" /><text x="${P.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--text-3)">${fmtNum(v)}</text>`).join('')}
    <path d="${area}" fill="var(--cyan)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--cyan)" stroke-width="2" stroke-linejoin="round"/>
    ${points.map((p, i) => ((i % 7 === 0 && points.length - 1 - i > 3) || i === points.length - 1) ? `<text x="${x(i)}" y="${Hh - 6}" text-anchor="middle" font-size="11" fill="var(--text-3)">${p[0].slice(5).replace('-', '.')}</text>` : '').join('')}
    ${points[peak][1] ? `<circle cx="${x(peak)}" cy="${y(points[peak][1])}" r="4" fill="var(--cyan)" stroke="var(--surface)" stroke-width="2"/><text x="${x(peak)}" y="${y(points[peak][1]) - 9}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--text)">${points[peak][1]}</text>` : ''}
  </svg>`;
}

// ---------- kitoblar va mavzular
function ov() { return state.api.admin.overrides(); }
async function saveOv(o) { await state.api.admin.saveOverrides(o); await H.reloadCatalog(); }
async function books(box) {
  const bs = state.catalog.books;
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('books')}</h1><button class="btn btn-primary btn-sm" data-new>${icon('plus', 'ico-sm')} ${A('addBook')}</button></div>
    <div class="card list">${bs.map(b => `<div class="row" style="grid-template-columns:56px 1fr auto"><div style="width:56px">${H.coverHtml(b)}</div><div class="t"><b>${esc(L(b.title))}</b><span>${esc(L(b.kindLabel))}, ${b.units.length} ${A('units').toLowerCase()}, ${b.units.filter(u => u.free).length} ${A('free').toLowerCase()}</span></div><div style="display:flex;gap:6px"><button class="btn btn-sm btn-ghost" data-edit="${esc(b.id)}">${icon('edit', 'ico-sm')} ${t('edit')}</button></div></div>`).join('')}</div>
    <div data-ed style="margin-top:20px"></div>`;
  $('[data-new]', box).onclick = () => editBook(box, null);
  $$('[data-edit]', box).forEach(x => x.onclick = () => editBook(box, H.book(x.dataset.edit)));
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
      ${langInputs('about', b && b.about, 'textarea')}
      <div class="field"><label>${A('cover')}</label><input class="input" data-f="cover" value="${esc(b ? b.cover || '' : '')}" placeholder="https://… yoki assets/img/…"></div>
      <div class="field"><label>${t('book.pages')}</label><input class="input" type="number" data-f="pages" value="${esc(b ? b.pages || '' : '')}"></div>
      <div class="field"><label>${t('offer.ebook')}, ${cur()}</label><input class="input" type="number" step="1000" data-f="p_ebook" value="${off('ebook')}"></div>
      <div class="field"><label>${t('offer.full')}, ${cur()}</label><input class="input" type="number" step="1000" data-f="p_full" value="${off('full')}"></div>
    </div>
    <div style="display:flex;gap:10px;margin-top:18px"><button class="btn btn-primary" data-sv>${t('save')}</button>${!isNew && b._new ? `<button class="btn btn-danger" data-rm>${t('delete')}</button>` : ''}</div>
    ${isNew ? '' : `<h3 style="font-size:18px;margin:28px 0 12px">${A('units')}</h3><div class="card list" data-units></div><button class="btn btn-ghost btn-sm" style="margin-top:12px" data-nu>${icon('plus', 'ico-sm')} ${A('addUnit')}</button>`}</div>`;
  ed.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const paintUnits = () => {
    const bb = H.book(b.id); const list = $('[data-units]', ed); if (!list) return;
    list.innerHTML = bb.units.map(u => `<div class="row" style="grid-template-columns:40px 1fr auto auto"><b class="mono">${u.n}</b><div class="t"><b>${esc(L(u.title))}</b><span>${u.minutes || 0} ${t('unit.min', { n: '' }).trim()}${u.lab ? ', ' + t('unit.lab') : ''}</span></div>
      <label class="switch" title="${A('free')}"><input type="checkbox" data-free="${u.n}" ${u.free ? 'checked' : ''}><span></span></label>
      <button class="btn btn-sm btn-ghost" data-eu="${u.n}">${icon('edit', 'ico-sm')}</button></div>`).join('');
    $$('[data-free]', list).forEach(x => x.onchange = async () => { const o = ov(); o.books[b.id] = o.books[b.id] || {}; o.books[b.id].units = o.books[b.id].units || {}; o.books[b.id].units[x.dataset.free] = { ...(o.books[b.id].units[x.dataset.free] || {}), free: x.checked }; await saveOv(o); toast(A('saved')); });
    $$('[data-eu]', list).forEach(x => x.onclick = () => editUnit(H.book(b.id), H.unitOf(H.book(b.id), x.dataset.eu), paintUnits));
  };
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
function videos(box) {
  const vs = state.catalog.videos;
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('videos')}</h1><button class="btn btn-primary btn-sm" data-new>${icon('plus', 'ico-sm')} ${A('addVideo')}</button></div>
    <div class="card tbl-wrap"><table class="tbl"><thead><tr><th></th><th>${A('name')}</th><th>${A('lesson')}</th><th class="num">${A('duration')}</th><th>${A('free')}</th><th></th></tr></thead><tbody>
    ${vs.map(v => `<tr><td style="width:92px"><img src="${esc(v.poster)}" alt="" style="width:80px;border-radius:6px;display:block"></td><td><b>${esc(v.title)}</b><div class="small muted">${esc(v.id)}</div></td><td>${v.lesson ? `${v.lesson}.${v.part}` : '—'}</td><td class="num">${fmtDur(v.duration)}</td>
      <td><label class="switch"><input type="checkbox" data-free="${esc(v.id)}" ${v.free ? 'checked' : ''}><span></span></label></td><td><button class="btn btn-sm btn-ghost" data-edit="${esc(v.id)}">${icon('edit', 'ico-sm')}</button></td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-free]', box).forEach(x => x.onchange = async () => { const o = ov(); o.videos = o.videos || {}; o.videos[x.dataset.free] = { ...(o.videos[x.dataset.free] || {}), free: x.checked }; await saveOv(o); toast(A('saved')); });
  $('[data-new]', box).onclick = () => editVideo(box, null);
  $$('[data-edit]', box).forEach(x => x.onclick = () => editVideo(box, state.catalog.videos.find(v => v.id === x.dataset.edit)));
}
function editVideo(box, v) {
  const isNew = !v;
  const m = modal(`<h2>${isNew ? A('addVideo') : esc(v.title)}</h2><div class="form-grid" style="margin-top:12px">
    <div class="field full"><label>${A('name')}</label><input class="input" data-f="title" value="${esc(v ? v.title : '')}"></div>
    <div class="field"><label>${A('books')}</label><select class="select" data-f="book">${state.catalog.books.map(b => `<option value="${esc(b.id)}" ${v && v.book === b.id ? 'selected' : ''}>${esc(L(b.title))}</option>`).join('')}</select></div>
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
    o.videos[id] = { ...(o.videos[id] || {}), id, title: f.title, book: f.book, unit: Number(f.unit) || 0, lesson: Number(f.lesson) || 0, part: Number(f.part) || 1, duration: Number(f.duration) || 0, free: !!f.free, src: f.src || null, poster: f.poster || 'media/v/promo.webp', ...(isNew ? { _new: true } : {}) };
    await saveOv(o); m.close(); toast(A('saved')); videos(box);
  };
}

// ---------- foydalanuvçilar
async function users(box) {
  const us = await state.api.admin.users();
  box.innerHTML = `<h1 style="font-size:28px;margin-bottom:18px">${A('users')} <span class="muted" style="font-size:18px">${us.length}</span></h1>
    ${us.length ? `<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>${t('acc.name')}</th><th>${t('acc.providers')}</th><th>${A('books')}</th><th>${t('acc.lastSeen', { t: '' }).replace(':', '').trim()}</th><th></th></tr></thead><tbody>
    ${us.map(u => `<tr><td><b>${esc(u.name || '—')}</b><div class="small muted">${esc(u.email || u.phone || '')}</div></td><td>${esc((u.providers || []).join(', '))}</td><td>${(u.books || []).map(b => `<span class="chip">${esc(b)}</span>`).join(' ') || '—'}</td><td class="small">${u.lastSeen ? fmtAgo(u.lastSeen) : '—'}</td><td><button class="btn btn-sm btn-ghost" data-g="${esc(u.uid)}">${icon('key', 'ico-sm')} ${A('grant')}</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="card empty">${icon('users')}<h3>${A('none')}</h3></div>`}`;
  $$('[data-g]', box).forEach(x => x.onclick = () => {
    const m = modal(`<h2>${A('grant')}</h2><div class="stack" style="display:grid;gap:12px;margin-top:12px"><select class="select" data-b>${state.catalog.books.map(b => `<option value="${esc(b.id)}">${esc(L(b.title))}</option>`).join('')}</select><select class="select" data-o><option value="full">${t('offer.full')}</option><option value="ebook">${t('offer.ebook')}</option></select><div style="display:flex;gap:10px"><button class="btn btn-primary" data-ok>${A('grant')}</button><button class="btn btn-danger" data-rv>${A('revoke')}</button></div></div>`);
    $('[data-ok]', m.el).onclick = async () => { await state.api.admin.grant(x.dataset.g, $('[data-b]', m.el).value, $('[data-o]', m.el).value); m.close(); toast(A('saved')); users(box); };
    $('[data-rv]', m.el).onclick = async () => { await state.api.admin.revoke(x.dataset.g, $('[data-b]', m.el).value); m.close(); toast(A('saved')); users(box); };
  });
}

// ---------- tölovlar
async function orders(box) {
  const os = (await state.api.admin.orders()).sort((a, b) => (b.status === 'pending' && b.method === 'card') - (a.status === 'pending' && a.method === 'card'));
  const wait = os.filter(o => o.status === 'pending' && o.method === 'card').length;
  const total = os.filter(o => o.status === 'paid').reduce((s, o) => s + (o.amount || 0), 0);
  box.innerHTML = `<div class="toolbar"><h1 style="font-size:28px">${A('orders')}</h1><span class="price">${fmtPrice(total)}<small>${cur()}</small></span></div>
    ${os.length ? `<div class="card tbl-wrap"><table class="tbl"><thead><tr><th>ID</th><th></th><th>${A('books')}</th><th></th><th class="num">${t('buy.total')}</th><th></th></tr></thead><tbody>
    ${os.map(o => { const b = H.book(o.bookId); return `<tr><td class="mono">${esc(o.id)}</td><td class="small">${fmtDate(o.ts)}</td><td>${esc(b ? L(b.title) : o.bookId)}<div class="small muted">${t('offer.' + o.offer)}</div></td><td>${o.method === 'card' ? A('card') : o.method === 'click' ? 'Click' : 'Payme'}${o.promo ? ` <span class="chip">${esc(o.promo)}</span>` : ''}${o.who ? `<div class="small">${esc(o.who)}</div>` : ''}${o.payer ? `<div class="small muted">${A('payer')}: <b class="mono">*${esc(o.payer)}</b></div>` : ''}</td><td class="num">${fmtPrice(o.amount)}</td><td>${o.status === 'paid' ? `<span class="badge badge-free">${t('acc.paid')}</span>` : o.method === 'card' && o.status === 'pending' ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-ok="${esc(o.id)}">${icon('check', 'ico-sm')} ${A('confirm')}</button><button class="btn btn-ghost btn-sm" data-no="${esc(o.id)}">${A('reject')}</button></div>` : `<span class="badge badge-lock">${esc(o.status === 'rejected' ? t('acc.rejected') : o.status)}</span>`}${o.test ? ' <span class="badge badge-acc">test</span>' : ''}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="card empty">${icon('receipt')}<h3>${A('none')}</h3></div>`}`;
  if (wait) $('h1', box).insertAdjacentHTML('afterend', `<span class="badge badge-acc">${A('waiting')}: ${wait}</span>`);
  $$('[data-ok]', box).forEach(x => x.onclick = async () => { if (!(await confirmBox(A('confirmQ'), A('confirm'), false))) return; x.disabled = true; try { await state.api.admin.confirmOrder(x.dataset.ok); toast(A('confirmed')); } catch { toast(t('err.generic'), 'err'); } orders(box); });
  $$('[data-no]', box).forEach(x => x.onclick = async () => { if (!(await confirmBox(A('rejectQ'), A('reject')))) return; try { await state.api.admin.rejectOrder(x.dataset.no); } catch { toast(t('err.generic'), 'err'); } orders(box); });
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
    const codes = fpDecode($('[data-leak]', box).value); const res = $('[data-res]', box);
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
      <div class="field full"><label>${A('books')}</label><select class="select" data-f="book"><option value="">${A('anyBook')}</option>${state.catalog.books.map(b => `<option value="${esc(b.id)}">${esc(L(b.title))}</option>`).join('')}</select></div>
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
      ${state.api.mode === 'demo' ? `<div class="note">${icon('info')}<span><b>${A('setupT')}.</b> ${A('setupS')}</span></div><button class="btn btn-danger" style="margin-top:16px" data-reset>${icon('trash', 'ico-sm')} ${A('reset')}</button>` : ''}</div>`;
  const r = $('[data-reset]', box); if (r) r.onclick = async () => { if (await confirmBox(A('resetQ'))) { await state.api.admin.reset(); location.hash = '#/'; location.reload(); } };
}

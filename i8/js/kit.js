/* KG — C++ / OpenGL laboratoriyalari uçun umumiy yordamçilar. Manzil: ?k=kg|ogl (kurs), n (iş raqami), til=uz|ru. */
(function (g) {
  "use strict";
  var q = new URLSearchParams(location.search), src = document.currentScript.src, BASE = src.replace(/js\/kit\.js.*$/, "");
  var kurs = q.get("k") === "ogl" ? "ogl" : "kg", n = Math.max(1, +q.get("n") || 1), embed = g.self !== g.top || q.has("embed");
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("i8:" + kurs + ":" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("i8:" + kurs + ":" + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("i8:" + kurs + ":" + k); } catch (e) {} }
  };
  var lang = kurs === "ogl" || q.get("til") === "ru" ? "ru" : "uz";
  document.documentElement.lang = lang; if (embed) document.documentElement.classList.add("emb");
  g.I = { getLang: function () { return lang; }, t: function (k) { return k; } };
  function el(tag, attrs) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k]; if (v == null || v === false) continue;
      if (k === "class") e.className = v; else if (k === "html") e.innerHTML = v; else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i]; if (c == null || c === false) continue;
      (Array.isArray(c) ? c : [c]).forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === "object" ? x : document.createTextNode(String(x))); });
    }
    return e;
  }
  function tr(msg) {   // dvigatel xabari → özbekça
    msg = String(msg == null ? "" : msg); if (lang === "ru" || !/[А-Яа-я]/.test(msg)) return msg;
    msg = msg.replace(/Возможно, пропущена точка с запятой «;» в конце строки (\d+)/, "Balki $1-qator oxirida nuqtali vergul «;» tuşib qolgandir");
    (g.KG_UZ || []).forEach(function (p) { if (msg.indexOf(p[0]) >= 0) msg = msg.split(p[0]).join(p[1]); });
    return msg;
  }
  function toast(m, kind) { var t = el("div", { class: "toast " + (kind || ""), role: "status" }, m); document.body.appendChild(t); requestAnimationFrame(function () { t.classList.add("in"); }); setTimeout(function () { t.classList.remove("in"); setTimeout(function () { t.remove(); }, 300); }, 3200); }
  function loadScript(p) { return new Promise(function (res, rej) { var s = el("script", { src: BASE + p }); s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  // platformaga: bajarilgan vazifalar soni va sahifa balandligi
  var last = { expertLab: 1, done: 0, total: 0 };
  function report(done, total) {
    if (done != null) { last.done = done; last.total = total; }
    var m = document.querySelector("main"); if (!m || g.self === g.top) return;
    last.h = Math.ceil(m.getBoundingClientRect().height); parent.postMessage(last, "*");
  }
  function watch(m) { if (g.self !== g.top) new ResizeObserver(function () { report(); }).observe(m); }
  var NAMES = {"kg": [["Poligonal törlardan foydalanib 3 ölçovli obyekt yaratiş va almaştirişlarni amalga oşiriş", "Полигональные сетки, геометрические преобразования в пространстве"],
    ["Splayn egri çiziqlardan foydalanib tasvirlar yaratiş va rastr algoritmlari yordamida böyaş", "Сплайновые кривые и растровое закрашивание"],
    ["Splayn sirtlardan foydalanib 3 ölçovli obyekt yaratiş", "Сплайновые поверхности и построение 3D-объектов"],
    ["Kesma, aylana va ellipsni Brezenxeym algoritmi yordamida hosil qiliş", "Алгоритмы Брезенхейма: отрезок, окружность, эллипс"],
    ["3 ölçovli obyektlarni tasvirlaşda körinmas çiziq va sirtlarni olib taşlaş", "Удаление невидимых линий и поверхностей"],
    ["Böyaş usullaridan foydalanib uç ölçovli obyektlarni böyaş", "Методы закраски 3D-объектов: плоская, Гуро, Фонг"],
    ["OpenGL yordamida geometrik obyektlarni çiziş", "OpenGL: рисование геометрических объектов"],
    ["OpenGL yordamida geometrik obyektlarga materiallar va yoruğlik beriş", "OpenGL: материалы и освещение"],
    ["OpenGL yordamida obyektlarni yaratiş usullari va optimallaştiriş", "OpenGL: оптимизация и организация приложения"],
    ["Fraktal grafikasi asosida tasvir şakllarini yaratiş", "Фракталы: Мандельброта, Жюлиа, Серпинского"],
    ["Fazoda harakatlarni vizuallaştiriş", "Визуализация движения в пространстве"],
    ["Maşina detallari dizaynini yaratiş", "Дизайн машиностроительных деталей"],
    ["Binolar dizaynini modellaştiriş", "Моделирование зданий"],
    ["Landşaft dizaynini yaratiş. Obyektlar harakati", "Ландшафт и анимация объектов"],
    ["Fraktal grafikasi asosida murakkab tasvirlar va L-tizimlari", "Сложные фракталы и L-системы"]], "ogl": [["Рисование и преобразование геометрических объектов в OpenGL", "Рисование и преобразование геометрических объектов в OpenGL"],
    ["Модельно-видовые преобразования. Проекции. Описание источников света", "Модельно-видовые преобразования. Проекции. Описание источников света"],
    ["Наложение текстуры на объекты. Управление растеризацией", "Наложение текстуры на объекты. Управление растеризацией"],
    ["Устранение ступенчатости. Построение теней. Зеркальные отражения", "Устранение ступенчатости. Построение теней. Зеркальные отражения"],
    ["Организация приложения. Оптимизация вызовов OpenGL", "Организация приложения. Оптимизация вызовов OpenGL"]]};
  g.KG = { BASE: BASE, kurs: kurs, n: n, lang: lang, embed: embed, q: q, el: el, store: store, tr: tr, toast: toast, loadScript: loadScript, report: report, watch: watch,
    names: NAMES[kurs].map(function (x) { return x[lang === "ru" ? 1 : 0]; }), $: function (s, r) { return (r || document).querySelector(s); }, $$: function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } };
})(window);

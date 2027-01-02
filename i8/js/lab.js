/* LAB — bosqiçma-bosqiç laboratoriya: misol, keyin topşiriqlar. Dastur kadri etalon bilan soliştiriladi. */
(function () {
  "use strict";
  var O = KG, el = O.el, ru = O.lang === "ru", n = O.n;
  var L = ru ? { ex: "Пример", task: "Задание", done: "Выполнено: {d} из {n}", expected: "Ожидаемый кадр", yours: "Ваш кадр", diff: "Отличия", hint: "Подсказка", building: "Строится…", checking: "Проверяю…",
    prev: "Назад", next: "Следующий шаг", first: "К первому заданию", line: "К строке ", sol: "Показать решение", solNote: "Решение загружено в редактор. Ваш код сохранён.", back: "Вернуть мой код",
    how: "Измените код и нажмите «Проверить»: кадр программы сравнивается с ожидаемым.", howCalls: "Измените код и нажмите «Проверить»: программа проверяет вызовы функций OpenGL.", exNote: "Это готовый пример: запустите, измените числа и посмотрите, что произойдёт.", all: "Все задания этой работы выполнены.", fail: "Лабораторная не загрузилась. Обновите страницу.",
    tabs: [["task", "Задание"], ["code", "Код"], ["out", "Окно"]] }
    : { ex: "Misol", task: "Topşiriq", done: "Bajarildi: {d} / {n}", expected: "Kutilgan kadr", yours: "Sizning kadringiz", diff: "Farqi", hint: "Maslahat", building: "Qurilmoqda…", checking: "Tekşirilyapti…",
    prev: "Orqaga", next: "Keyingi qadam", first: "Birinçi topşiriqqa", line: "Qatorga ötiş: ", sol: "Yeçimni körsatiş", solNote: "Yeçim muharrirga yuklandi. Sizning kodingiz saqlab qöyildi.", back: "Kodimni qaytariş",
    how: "Kodni özgartirib, «Tekşiriş»ni bosing: dastur kadri kutilgan kadr bilan soliştiriladi.", howCalls: "Kodni özgartirib, «Tekşiriş»ni bosing: OpenGL funksiyalari çaqiriği tekşiriladi.", exNote: "Bu tayyor misol: işga tuşiring, sonlarni özgartiring va nima bölişini köring.", all: "Bu işning hamma topşiriği bajarildi.", fail: "Laboratoriya yuklanmadi. Sahifani yangilang.",
    tabs: [["task", "Topşiriq"], ["code", "Kod"], ["out", "Oyna"]] };
  document.title = (ru ? "Работа " : "") + n + (ru ? ". " : "-amaliy iş. ") + O.names[n - 1];
  var main = el("main", { class: "labp" }); document.body.appendChild(main);
  main.appendChild(el("h1", null, O.names[n - 1]));
  O.loadScript(O.kurs + "/" + n + ".js").then(start, function () { main.appendChild(el("p", { class: "msg bad" }, L.fail)); });

  function cap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }
  function title(s) { return cap(String(LAB.tr(s.title) || "").replace(/^(Пример|Misol|Задание|Topşiriq)\s*\d*\s*[:.—-]?\s*/i, "")); }
  // qizil — farq qilgan piksellar
  function diffURL(a, b, tol) {
    if (!a || !b || a.w !== b.w || a.h !== b.h) return null;
    var d = new Uint8ClampedArray(a.data.length), t = tol || 48;
    for (var o = 0; o < d.length; o += 4) {
      var bad = Math.abs(a.data[o] - b.data[o]) > t || Math.abs(a.data[o + 1] - b.data[o + 1]) > t || Math.abs(a.data[o + 2] - b.data[o + 2]) > t, g = (b.data[o] + b.data[o + 1] + b.data[o + 2]) / 12;
      d[o] = bad ? 255 : g; d[o + 1] = bad ? 92 : g + 8; d[o + 2] = bad ? 80 : g + 20; d[o + 3] = 255;
    }
    return Runner.toDataURL({ w: a.w, h: a.h, data: d }, 300);
  }
  function start() {
    var steps = LAB.data.steps, key = "lab" + n, tasks = steps.filter(function (s) { return s.kind === "task"; });
    var done = new Set(O.store.get(key + ":done", []).filter(function (id) { return tasks.some(function (s) { return s.id === id; }); }));
    var cur = Math.min(O.store.get(key + ":cur", 0), steps.length - 1), fails = 0;
    function no(i) { return steps.slice(0, i + 1).filter(function (s) { return s.kind === "task"; }).length; }

    var dots = el("ol", { class: "dots" }), prog = el("span", { class: "prog" }), card = el("section", { class: "task" }), tabs = el("div", { class: "mtabs", role: "tablist" }), host = el("div");
    var wrap = el("div", { class: "lab" }, card, host);
    main.appendChild(el("nav", { class: "steps", "aria-label": L.task }, dots, prog)); main.appendChild(tabs); main.appendChild(wrap);
    L.tabs.forEach(function (t) { tabs.appendChild(el("button", { type: "button", role: "tab", "data-tab": t[0], onclick: function () { tab(t[0]); } }, t[1])); });
    function tab(t) { wrap.setAttribute("data-tab", t); O.$$("button", tabs).forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-tab") === t ? "true" : "false"); }); }
    tab("task"); O.watch(main);

    var ide = new IDE(host, { fileName: "ish" + n,
      onCheck: check,
      onReset: function () { var s = steps[cur]; O.store.del(key + ":" + s.id); ide.editor.set(s.starter || s.code); note(); ide.run(); },
      onSave: function (code) { var s = steps[cur]; if (code !== (s.starter || s.code) && code !== s.solution) O.store.set(key + ":" + s.id, code); },
      onRun: function (h, manual) { if (manual && matchMedia("(max-width: 900px)").matches) tab("out"); } });
    window.IDE_NOW = ide;
    function note(cls) { ide.note.className = "ide-note" + (cls ? " " + cls : ""); ide.note.innerHTML = ""; return ide.note; }

    function paint() {
      dots.innerHTML = "";
      steps.forEach(function (s, i) {
        var ex = s.kind === "example", ok = done.has(s.id);
        dots.appendChild(el("li", { class: (i === cur ? "cur " : "") + (ok ? "ok" : "") + (ex ? " ex" : "") },
          el("button", { type: "button", title: title(s), "aria-current": i === cur ? "step" : null, "aria-label": (ex ? L.ex : L.task + " " + no(i)) + ": " + title(s), onclick: function () { go(i); } }, ex ? L.ex : ok ? "✓" : String(no(i)))));
      });
      prog.textContent = L.done.replace("{d}", done.size).replace("{n}", tasks.length); prog.classList.toggle("all", done.size === tasks.length);
      O.report(done.size, tasks.length);
    }
    function go(i) {
      cur = i; fails = 0; O.store.set(key + ":cur", i); var s = steps[i], c = s.check || { type: "image" }, pic = s.kind === "task" && c.type !== "free" && c.type !== "calls";
      paint(); note(); card.innerHTML = "";
      var tx = el("div", { class: "tx" }, el("h2", null, el("span", { class: "tag" + (s.kind === "task" ? " t" : "") }, s.kind === "example" ? L.ex : L.task + " " + no(i)), " ", title(s)), el("div", { class: "body", html: LAB.tr(s.text) || "" }));
      if (s.hint) tx.appendChild(el("details", { class: "hint" }, el("summary", null, L.hint), el("p", { html: LAB.tr(s.hint) })));
      tx.appendChild(el("p", { class: "how" }, s.kind === "example" ? L.exNote : pic ? L.how : L.howCalls));
      tx.appendChild(el("div", { class: "nav" }, i > 0 ? el("button", { class: "btn", type: "button", onclick: function () { go(i - 1); } }, L.prev) : null,
        i < steps.length - 1 ? el("button", { class: "btn", type: "button", onclick: function () { go(i + 1); } }, s.kind === "example" ? L.first : L.next) : null));
      card.appendChild(tx);
      if (pic) {
        var ph = el("div", { class: "ph" }, L.building), fig = el("figure", null, ph, el("figcaption", null, L.expected)); card.appendChild(fig);
        LAB.reference(s).then(function (r) { if (r.pixels) fig.replaceChild(el("img", { src: Runner.toDataURL(r.pixels, 480), alt: L.expected }), ph); else ph.textContent = "—"; });
      }
      ide.opts.fileName = "ish" + n + "_" + (s.kind === "example" ? "misol" : no(i));
      ide.editor.set(O.store.get(key + ":" + s.id, null) || s.starter || s.code);
      O.$(".check", host).hidden = s.kind !== "task";
      ide.run();
    }
    function check(code) {
      var s = steps[cur]; if (s.kind !== "task") return;
      note("wait").textContent = L.checking; if (code !== (s.starter || s.code) && code !== s.solution) O.store.set(key + ":" + s.id, code);
      return LAB.check(s, code).then(function (r) {
        if (steps[cur] !== s) return r;
        var b = note(r.ok ? "good" : "bad"), t = el("div", { class: "nt" }, el("b", null, O.tr(r.msg))); b.appendChild(t);
        if (r.details && r.details.length) t.appendChild(el("ul", null, r.details.map(function (d) { d = O.tr(d); return el("li", null, d.charAt(0).toUpperCase() + d.slice(1) + "."); })));
        var act = el("div", { class: "act" }); t.appendChild(act);
        if (r.line) act.appendChild(el("button", { class: "btn", type: "button", onclick: function () { tab("code"); ide.editor.goto(r.line); } }, L.line + r.line));
        if (r.ok) {
          done.add(s.id); O.store.set(key + ":done", Array.from(done)); paint();
          if (done.size === tasks.length) t.insertBefore(el("p", null, L.all), act);
          if (cur < steps.length - 1) act.appendChild(el("button", { class: "btn run", type: "button", onclick: function () { go(cur + 1); } }, L.next));
        } else {
          fails++;
          if (r.ref && r.stu && r.stu.pixels) {
            var d = diffURL(r.stu.pixels, r.ref.pixels, (s.check || {}).tol);
            b.appendChild(el("div", { class: "cmp" }, [[L.expected, Runner.toDataURL(r.ref.pixels, 300)], [L.yours, Runner.toDataURL(r.stu.pixels, 300)], d ? [L.diff, d] : null].filter(Boolean).map(function (x) { return el("figure", null, el("img", { src: x[1], alt: x[0] }), el("figcaption", null, x[0])); })));
          }
          if (fails >= 3 && s.solution) act.appendChild(el("button", { class: "btn", type: "button", onclick: function () {
            var mine = ide.editor.get(); ide.editor.set(s.solution); ide.run(); var z = note("wait"); z.appendChild(el("div", { class: "nt" }, el("span", null, L.solNote + " "), el("button", { class: "btn", type: "button", onclick: function () { ide.editor.set(mine); note(); ide.run(); } }, L.back)));
          } }, L.sol));
        }
        if (matchMedia("(max-width: 900px)").matches) tab("code");
        return r;
      });
    }
    window.LAB_UI = { go: go, check: check, steps: steps, done: done };
    go(cur);
  }
})();

/* Izoh — qisqa ovozli tuşuntiriş: pley, tezlik, matn ovozga mos yoritiladi, abzasni bossangiz şu yerdan öqiydi. */
(function () {
  "use strict";
  var O = KG, el = O.el, ru = O.lang === "ru", n = O.n;
  var L = ru ? { play: "Слушать", pause: "Пауза", err: "Аудио не загрузилось. Обновите страницу.", tip: "Нажмите на абзац, чтобы слушать с этого места." } : { play: "Tinglaş", pause: "Töxtatiş", err: "Audio yuklanmadi. Sahifani yangilang.", tip: "Şu joydan tinglaş uçun abzasni bosing." };
  document.title = O.names[n - 1];
  var main = el("main", { class: "labp izoh" }); document.body.appendChild(main); main.appendChild(el("h1", null, O.names[n - 1])); O.watch(main);
  function mm(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  var nom = O.kurs === "ogl" ? n + ".ru" : n + "." + O.lang;
  fetch(O.BASE + O.kurs + "/izoh/" + nom + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(render, function () { main.appendChild(el("p", { class: "msg bad" }, L.err)); });
  function render(D) {
    var a = new Audio(); a.preload = "metadata"; a.src = O.BASE + O.kurs + "/izoh/" + nom + ".mp3"; window.IZOH = a;
    var btn = el("button", { class: "play", type: "button", "aria-label": L.play }, el("i")), bar = el("input", { type: "range", min: 0, max: Math.ceil(D.duration), step: 1, value: 0, "aria-label": D.title }), tc = el("span", { class: "tc" }, "0:00 / " + mm(D.duration)), sp = el("div", { class: "spd" });
    [0.75, 1, 1.25, 1.5].forEach(function (s) { var b = el("button", { type: "button", class: s === 1 ? "on" : null, onclick: function () { a.playbackRate = s; O.$$("button", sp).forEach(function (x) { x.classList.toggle("on", x === b); }); } }, String(s).replace(".", ",") + "×"); sp.appendChild(b); });
    main.appendChild(el("section", { class: "player" }, btn, el("div", null, el("b", null, D.title), bar, el("div", { class: "prow" }, tc, sp))));
    var P = D.paragraphs || [], E = P.map(function (p) { return el("p", { tabindex: 0, role: "button", onclick: function () { a.currentTime = p.start + 0.01; a.play(); }, onkeydown: function (e) { if (e.key === "Enter") this.click(); } }, p.text); });
    main.appendChild(el("section", { class: "tr" }, el("span", { class: "how" }, L.tip), E));
    btn.onclick = function () { if (a.paused) a.play(); else a.pause(); };
    bar.addEventListener("input", function () { a.currentTime = +bar.value; });
    a.onplay = function () { btn.classList.add("on"); btn.setAttribute("aria-label", L.pause); }; a.onpause = function () { btn.classList.remove("on"); btn.setAttribute("aria-label", L.play); };
    a.onerror = function () { O.toast(L.err, "bad"); };
    a.ontimeupdate = function () { var c = a.currentTime, d = D.duration, k = -1; bar.value = c; bar.style.setProperty("--p", 100 * c / d + "%"); tc.textContent = mm(c) + " / " + mm(d); P.forEach(function (p, i) { if (c + 0.05 >= p.start) k = i; }); E.forEach(function (e, i) { e.classList.toggle("now", i === k && c > 0); }); };
  }
})();

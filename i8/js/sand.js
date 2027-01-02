/* Ustaxona — erkin C++ / OpenGL muharriri: şablonlar va avtomatik saqlaş. */
(function () {
  "use strict";
  var O = KG, el = O.el, ru = O.lang === "ru";
  var L = ru ? { h: "Песочница OpenGL", ph: "Открыть шаблон…", b2: "Пустая 2D-программа", b3: "3D-сцена с освещением", ex: "Пример работы ", swapped: "Шаблон открыт.", back: "Вернуть мой код", draw: "рисуйте здесь", t2: "Моя программа", t3: "3D-сцена", auto: "Код сохраняется в этом браузере автоматически." }
    : { h: "OpenGL ustaxonasi", ph: "Şablonni oçiş…", b2: "Boş 2D dastur", b3: "Yoritilgan 3D sahna", ex: "Namuna: iş ", swapped: "Şablon oçildi.", back: "Kodimni qaytariş", draw: "şu yerda çizing", t2: "Mening dasturim", t3: "3D sahna", auto: "Kod şu brauzerda avtomatik saqlanadi." };
  document.title = L.h;
  var D2 = ["#include <GL/glut.h>", "", "void display() {", "    glClear(GL_COLOR_BUFFER_BIT);", "", "    // " + L.draw, "    glColor3f(1.0f, 0.65f, 0.1f);", "    glBegin(GL_TRIANGLES);", "        glVertex2f(-0.6f, -0.5f);", "        glVertex2f( 0.6f, -0.5f);", "        glVertex2f( 0.0f,  0.6f);", "    glEnd();", "", "    glFlush();", "}", "",
    "int main(int argc, char** argv) {", "    glutInit(&argc, argv);", "    glutInitDisplayMode(GLUT_SINGLE | GLUT_RGB);", "    glutInitWindowSize(480, 360);", "    glutCreateWindow(\"" + L.t2 + "\");", "    glClearColor(0.05f, 0.1f, 0.2f, 1.0f);", "    glutDisplayFunc(display);", "    glutMainLoop();", "    return 0;", "}", ""].join("\n");
  var D3 = ["#include <GL/glut.h>", "", "float angle = 0;", "", "void display() {", "    glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);", "    glLoadIdentity();", "    gluLookAt(0, 2, 6, 0, 0, 0, 0, 1, 0);", "    glRotatef(angle, 0, 1, 0);", "    glutSolidTeapot(1.0);", "    glutSwapBuffers();", "}", "",
    "void reshape(int w, int h) {", "    glViewport(0, 0, w, h);", "    glMatrixMode(GL_PROJECTION);", "    glLoadIdentity();", "    gluPerspective(45, (double)w / h, 0.5, 100);", "    glMatrixMode(GL_MODELVIEW);", "}", "",
    "void idle() {", "    angle = glutGet(GLUT_ELAPSED_TIME) * 0.05f;", "    glutPostRedisplay();", "}", "",
    "int main(int argc, char** argv) {", "    glutInit(&argc, argv);", "    glutInitDisplayMode(GLUT_DOUBLE | GLUT_RGB | GLUT_DEPTH);", "    glutInitWindowSize(480, 360);", "    glutCreateWindow(\"" + L.t3 + "\");", "    glClearColor(0.05f, 0.1f, 0.2f, 1.0f);", "    glEnable(GL_DEPTH_TEST);", "    glEnable(GL_LIGHTING);", "    glEnable(GL_LIGHT0);", "    glutDisplayFunc(display);", "    glutReshapeFunc(reshape);", "    glutIdleFunc(idle);", "    glutMainLoop();", "    return 0;", "}", ""].join("\n");
  var main = el("main", { class: "labp" }); document.body.appendChild(main);
  var sel = el("select", { "aria-label": L.ph }, el("option", { value: "" }, L.ph), el("option", { value: "2" }, L.b2), el("option", { value: "3" }, L.b3), O.names.map(function (t, i) { return el("option", { value: "l" + (i + 1) }, L.ex + (i + 1) + ". " + t); }));
  var host = el("div"); main.appendChild(el("h1", null, L.h)); main.appendChild(el("div", { class: "sandbar" }, sel, el("span", { class: "how" }, L.auto))); main.appendChild(host); O.watch(main); O.report(0, 0);
  var first = O.q.get("d") === "2" ? D2 : D3;
  var ide = new IDE(host, { fileName: "dastur", onSave: function (c) { O.store.set("sand", c); }, onReset: function () { swap(first); } }); window.IDE_NOW = ide;
  function swap(code) {
    var mine = ide.editor.get(); ide.editor.set(code); ide.run({ manual: true }); ide.note.innerHTML = ""; if (!mine.trim() || mine === code) { ide.note.className = "ide-note"; return; }
    ide.note.className = "ide-note wait"; ide.note.appendChild(el("div", { class: "nt" }, el("span", null, L.swapped + " "), el("button", { class: "btn", type: "button", onclick: function () { ide.note.className = "ide-note"; ide.note.innerHTML = ""; ide.editor.set(mine); ide.run(); } }, L.back)));
  }
  sel.addEventListener("change", function () {
    var v = sel.value; sel.value = ""; if (!v) return; if (v === "2") return swap(D2); if (v === "3") return swap(D3);
    O.loadScript(O.kurs + "/" + v.slice(1) + ".js").then(function () { var s = LAB.data.steps.filter(function (x) { return x.kind === "example"; })[0] || LAB.data.steps[0]; swap(s.code || s.starter); });
  });
  ide.editor.set(O.store.get("sand", null) || first); ide.run();
})();

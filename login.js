/* Вхід за кодом (зона архітектора) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var P = window.P, email = "";
  function msg(t, err) { $("lmsg").textContent = t || ""; $("lmsg").className = "lmsg" + (err ? " err" : ""); }
  function busy(form, on) { Array.prototype.forEach.call(form.querySelectorAll("button"), function (b) { b.disabled = on; }); }
  function why(e) {
    var m = String((e && e.message) || e || "");
    if (/доступ до пульта не відкрито|signup|not allowed|403/i.test(m)) return "Для цієї пошти доступ до пульта не відкрито. Зверніться до Ігоря.";
    if (/rate|seconds|security purposes/i.test(m)) return "Лист щойно надіслано. Повторити можна за хвилину.";
    if (/expired|invalid|token/i.test(m)) return "Код невірний або застарів. Надішліть новий.";
    return "Не вдалося: " + m;
  }
  function send() {
    busy($("fEmail"), true); msg("Надсилаємо код…");
    return P.sendCode(email).then(function () {
      $("fEmail").hidden = true; $("fCode").hidden = false; $("code").focus();
      msg("Код надіслано на " + email + ". Діє 10 хвилин.");
    }, function (e) { msg(why(e), true); }).finally(function () { busy($("fEmail"), false); });
  }
  $("fEmail").addEventListener("submit", function (e) { e.preventDefault(); email = $("email").value.trim().toLowerCase(); send(); });
  $("fCode").addEventListener("submit", function (e) {
    e.preventDefault(); busy($("fCode"), true); msg("Перевіряємо…");
    P.checkCode(email, $("code").value).catch(function (er) { msg(why(er), true); }).finally(function () { busy($("fCode"), false); });
  });
  $("again").addEventListener("click", function () { P.sendCode(email).then(function () { msg("Новий код надіслано."); }, function (e) { msg(why(e), true); }); });
  $("other").addEventListener("click", function () { $("fCode").hidden = true; $("fEmail").hidden = false; msg(""); });
  $("out").addEventListener("click", function () { P.signOut(); });

  P.on("signin", function () { $("login").hidden = false; $("app").hidden = true; });
  P.on("noaccess", function () { $("login").hidden = false; $("app").hidden = true; msg("Для цієї пошти доступ до пульта не відкрито. Зверніться до Ігоря.", true); P.sb.auth.signOut(); });
  P.on("me", function () { $("login").hidden = true; $("app").hidden = false; $("hello").textContent = "Ви увійшли як " + P.me.name + "."; });
  function stat() {
    if (!P.snap) return;
    var nf = P.feed.filter(function (f) { return f.state === "new"; }).length;
    $("stat").textContent = "Задач: " + P.snap.tasks.length + ", ініціатив: " + P.snap.initiatives.length + ", напрямів: " + P.snap.directions.length + ". Нових подій: " + nf + ". Екран пульта з’явиться тут найближчим часом.";
  }
  P.on("snapshot", stat); P.on("feed", stat);
})();

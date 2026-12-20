/* Вхід за кодом (зона архітектора) */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var A = window.pultAuth, email = "";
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
    return A.sendCode(email).then(function () {
      $("fEmail").hidden = true; $("fCode").hidden = false; $("code").value = ""; $("code").focus();
      msg("Код надіслано на " + email + ". Діє 10 хвилин.");
    }, function (e) { msg(why(e), true); }).finally(function () { busy($("fEmail"), false); });
  }
  $("fEmail").addEventListener("submit", function (e) { e.preventDefault(); email = $("email").value.trim().toLowerCase(); send(); });
  $("fCode").addEventListener("submit", function (e) {
    e.preventDefault(); busy($("fCode"), true); msg("Перевіряємо…");
    A.checkCode(email, $("code").value).catch(function (er) { msg(why(er), true); }).finally(function () { busy($("fCode"), false); });
  });
  $("again").addEventListener("click", function () { A.sendCode(email).then(function () { msg("Новий код надіслано."); }, function (e) { msg(why(e), true); }); });
  $("other").addEventListener("click", function () { $("fCode").hidden = true; $("fEmail").hidden = false; msg(""); });

  A.on("signin", function () { $("login").hidden = false; $("app").hidden = true; });
  A.on("noaccess", function () { $("login").hidden = false; $("app").hidden = true; msg("Для цієї пошти доступ до пульта не відкрито. Зверніться до Ігоря.", true); A.sb.auth.signOut(); });
  A.on("me", function () { $("login").hidden = true; $("app").hidden = false; });
  A.boot();
})();

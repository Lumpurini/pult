/* Пульт v2 — слой данных (зона архитектора). Экран (screen.js) работает только через window.P.
   Формат данных: data-format.md. Supabase «Pult». */
(function () {
  "use strict";
  var SB_URL = "https://nppggtjbnengzyhgumfu.supabase.co";
  var SB_KEY = "sb_publishable_l-bNL9KmvjyR_-HC3Ey9oQ_kOmMUdR3";
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  var subs = {};
  var P = window.P = {
    sb: sb, me: null, snap: null, feed: [], cmds: [], runs: [], advice: [], day: { handled: 0 },
    on: function (ev, fn) { (subs[ev] = subs[ev] || []).push(fn); },
  };
  function emit(ev) { (subs[ev] || []).forEach(function (f) { try { f(P); } catch (e) { console.error(e); } }); }
  function today() { return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Nicosia" }); }
  function fail(e) { console.error(e); emit("error"); throw e; }

  /* ---------- Вхід ---------- */
  P.sendCode = function (email) {
    return sb.auth.signInWithOtp({ email: String(email || "").trim().toLowerCase(), options: { shouldCreateUser: true } })
      .then(function (r) { if (r.error) throw r.error; return true; });
  };
  P.checkCode = function (email, code) {
    return sb.auth.verifyOtp({ email: String(email || "").trim().toLowerCase(), token: String(code || "").trim(), type: "email" })
      .then(function (r) { if (r.error) throw r.error; return start(); });
  };
  P.signOut = function () { return sb.auth.signOut().then(function () { location.reload(); }); };

  /* ---------- Завантаження ---------- */
  function loadSnap() {
    return sb.from("nrec").select("kind,data").eq("active", true).then(function (r) {
      if (r.error) fail(r.error);
      var s = { tasks: [], directions: [], initiatives: [], contours: [], nodes: [], autos: [], people: [], names: {}, pids: {} };
      var key = { task: "tasks", direction: "directions", initiative: "initiatives", contour: "contours", node: "nodes", auto: "autos", person: "people" };
      r.data.forEach(function (x) { s[key[x.kind]].push(x.data); });
      s.syncedAt = Date.now();
      P.snap = s; emit("snapshot");
    });
  }
  function loadFeed() {
    return sb.from("feed_view").select("*").order("last_at", { ascending: false }).then(function (r) {
      if (r.error) fail(r.error); P.feed = r.data; emit("feed");
    });
  }
  function loadDay() {
    return sb.from("feed_day").select("handled").eq("day", today()).maybeSingle().then(function (r) {
      P.day = { handled: (r.data && r.data.handled) || 0 }; emit("feed");
    });
  }
  function loadCmds() {
    return sb.from("command").select("*").order("created_at", { ascending: true }).then(function (r) {
      if (r.error) fail(r.error); P.cmds = r.data; emit("commands");
    });
  }
  function loadRuns() {
    return Promise.all([
      sb.from("agent_run").select("*").order("asked_at", { ascending: false }).limit(20),
      sb.from("advice").select("*").order("created_at", { ascending: false }).limit(100),
    ]).then(function (r) { P.runs = r[0].data || []; P.advice = r[1].data || []; emit("runs"); emit("advice"); });
  }

  var timers = {};
  function soon(name, fn) { clearTimeout(timers[name]); timers[name] = setTimeout(fn, 300); }
  function live() {
    sb.channel("pult")
      .on("postgres_changes", { event: "*", schema: "public", table: "nrec" }, function () { soon("snap", loadSnap); })
      .on("postgres_changes", { event: "*", schema: "public", table: "feed_item" }, function () { soon("feed", loadFeed); })
      .on("postgres_changes", { event: "*", schema: "public", table: "feed_day" }, function () { soon("day", loadDay); })
      .on("postgres_changes", { event: "*", schema: "public", table: "command" }, function () { soon("cmd", loadCmds); })
      .on("postgres_changes", { event: "*", schema: "public", table: "agent_run" }, function () { soon("run", loadRuns); })
      .on("postgres_changes", { event: "*", schema: "public", table: "advice" }, function () { soon("run", loadRuns); })
      .subscribe();
  }

  function start() {
    return sb.rpc("me").then(function (r) {
      if (!r.data) { P.me = null; emit("noaccess"); return; }
      return sb.from("app_user").select("person_id,name,email").eq("person_id", r.data).single().then(function (u) {
        P.me = { id: u.data.person_id, name: u.data.name, email: u.data.email };
        emit("me");
        return Promise.all([loadSnap(), loadFeed(), loadDay(), loadCmds(), loadRuns()]).then(live);
      });
    });
  }
  P.refresh = function () { return Promise.all([loadSnap(), loadFeed(), loadDay(), loadCmds(), loadRuns()]); };

  /* ---------- Стрічка ---------- */
  function upd(id, patch) { return sb.from("feed_item").update(patch).eq("id", id).then(function (r) { if (r.error) fail(r.error); }); }
  P.feedDone = function (id) { P.feed = P.feed.filter(function (f) { return f.id !== id; }); emit("feed"); return sb.from("feed_item").delete().eq("id", id); };
  P.feedTrash = function (id) { return upd(id, { state: "trash", state_at: new Date().toISOString() }); };
  P.feedLater = function (id) { return upd(id, { state: "later", state_at: new Date().toISOString() }); };
  P.feedBack = function (id) { return upd(id, { state: "new", state_at: new Date().toISOString() }); };
  P.feedOpened = function (id) { return upd(id, { opened_at: new Date().toISOString() }); };
  P.notionUrl = function (pageId) { return "https://app.notion.com/p/" + pageId; };

  /* ---------- Черга вказівок ---------- */
  P.addCmd = function (text, opt) {
    opt = opt || {};
    return sb.from("command").insert({ person_id: P.me.id, text: text, task_ids: opt.task_ids || [], feed_id: opt.feed_id || null, source: opt.source || "voice" })
      .select("id").single().then(function (r) { if (r.error) fail(r.error); return r.data.id; });
  };
  P.editCmd = function (id, text) { return sb.from("command").update({ text: text }).eq("id", id); };
  P.dropCmd = function (id) { return sb.from("command").delete().eq("id", id); };

  /* ---------- Агенти ---------- */
  function wake(body) {
    return sb.auth.getSession().then(function (s) {
      return fetch(SB_URL + "/functions/v1/agent-wake", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.data.session.access_token, apikey: SB_KEY },
        body: JSON.stringify(body),
      }).then(function (r) { return r.json(); });
    });
  }
  P.agentRun = function (want, opt) { return wake({ role: "queue", want: want === "go" ? "go" : "plan", only_ids: (opt && opt.only) || [] }); };
  P.advise = function (feedId) { return wake({ role: "advisor", only_ids: [feedId] }); };

  /* ---------- Старт ---------- */
  sb.auth.getSession().then(function (s) { if (s.data.session) start(); else emit("signin"); });
})();

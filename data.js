/* Пульт v2 — шар даних (зона архітектора). Екран працює лише через window.pult.
   Формат: data-format.md і README гілки дизайну. Supabase «Pult». */
(function () {
  "use strict";
  var SB_URL = "https://nppggtjbnengzyhgumfu.supabase.co";
  var SB_KEY = "sb_publishable_l-bNL9KmvjyR_-HC3Ey9oQ_kOmMUdR3";
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

  var D = { feedReady: false, me: null, snap: null, feed: [], day: 0, cmds: [], runs: [], advice: [], ftext: [], flink: [], analysis: [] };
  var fns = [];
  function emit(what) { fns.forEach(function (f) { try { f(what); } catch (e) { console.error(e); } }); }
  var auth = { on: {} };
  function aemit(ev) { (auth.on[ev] || []).forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
  function today() { return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Nicosia" }); }
  function id32(s) { var m = /([0-9a-f]{32})/i.exec(String(s || "").replace(/-/g, "")); return m ? m[1].toLowerCase() : null; }
  function ms(t) { return t ? Date.parse(t) : null; }
  function chk(r) { if (r.error) throw r.error; return r.data; }

  /* ---------- Завантаження ---------- */
  function loadSnap() {
    return sb.from("nrec").select("kind,data,props").eq("active", true).then(function (r) {
      var s = { tasks: [], directions: [], initiatives: [], contours: [], nodes: [], autos: [], people: [], names: {}, pids: {} };
      var key = { task: "tasks", direction: "directions", initiative: "initiatives", contour: "contours", node: "nodes", auto: "autos", person: "people" };
      chk(r).forEach(function (x) {
        s[key[x.kind]].push(x.data);
        if (x.kind === "person") ((x.props && x.props["Користувач Notion"]) || []).forEach(function (u) { s.names["user://" + u] = x.data.name; s.pids["user://" + u] = x.data.id; });
      });
      // не з команди Lumpurini — у пульті не показуємо (рішення Ігоря 23.12.2026); у Notion лишається
      var HIDE = { "https://app.notion.com/p/3fbfc4eece9e819699ffcb81596b5d48": 1 };
      s.people = s.people.filter(function (p) { return (p.typ === "Співробітник" || p.typ === "Засновник") && !HIDE[p.id]; });
      s.syncedAt = Date.now();
      D.snap = s; emit("snapshot");
    });
  }
  function loadFeed() { return sb.from("feed_view").select("*").order("last_at", { ascending: false }).then(function (r) { D.feed = chk(r); D.feedReady = true; emit("feed"); }); }
  function loadDay() { return sb.from("feed_day").select("handled").eq("day", today()).maybeSingle().then(function (r) { D.day = (r.data && r.data.handled) || 0; emit("feed"); }); }
  function loadCmds() {
    return sb.from("command").select("*").in("state", ["new", "plan", "confirmed"]).order("created_at").then(function (r) { D.cmds = chk(r); emit("commands"); emit("focus"); });
  }
  // журнал вказівок за 24 години (старші сервер видаляє сам)
  var JST = { "new": "queued", plan: "queued", confirmed: "working", done: "done", error: "failed", rejected: "cancelled" };
  function loadJournal() {
    return sb.from("command").select("*").gte("created_at", new Date(Date.now() - 864e5).toISOString()).order("created_at", { ascending: false }).then(function (r) {
      D.journal = chk(r).map(function (c) {
        return { id: c.id, text: c.text, kind: c.kind === "voice" ? "voice" : "text", target: c.target || null, created_at: c.created_at, state: JST[c.state] || "queued",
          result: c.result || null, page_id: c.result_url || null, done_at: c.done_at || null };
      });
      emit("journal");
    });
  }
  function loadRuns() {
    return Promise.all([
      sb.from("agent_run").select("*").eq("role", "queue").order("asked_at", { ascending: false }).limit(1),
      sb.from("advice").select("*").order("created_at", { ascending: false }).limit(200),
    ]).then(function (r) { D.runs = chk(r[0]); D.advice = chk(r[1]); emit("agent"); emit("advice"); });
  }
  function loadFocus() {
    return Promise.all([sb.from("focus_text").select("*"), sb.from("focus_link").select("*")])
      .then(function (r) { D.ftext = chk(r[0]); D.flink = chk(r[1]); emit("focus"); });
  }
  function loadAnalysis() {
    return sb.from("analysis").select("*").order("created_at", { ascending: false }).limit(50)
      .then(function (r) { D.analysis = chk(r); emit("analysis"); });
  }
  // шар аналізу: "company", адреса контуру/напряму або { type, id }
  function scopeOf(x) {
    if (x && typeof x === "object") return { type: x.type || "company", id: x.id || "company" };
    if (!x || x === "company") return { type: "company", id: "company" };
    var isC = D.snap && D.snap.contours.some(function (c) { return c.id === x; });
    return { type: isC ? "contour" : "direction", id: x };
  }
  function loadAgents() {
    return call("agent-connect", { op: "list" }).then(function (j) { D.agents = (j.agents || []).map(function (a) { return a.role; }); emit("agents"); }).catch(function () { D.agents = []; });
  }
  function loadAll() { return Promise.all([loadAgents(), loadSnap(), loadFeed(), loadDay(), loadCmds(), loadJournal(), loadRuns(), loadFocus(), loadAnalysis()]); }

  var timers = {};
  function soon(name, fn) { clearTimeout(timers[name]); timers[name] = setTimeout(fn, 300); }
  function live() {
    var on = function (t, name, fn) { ch.on("postgres_changes", { event: "*", schema: "public", table: t }, function () { soon(name, fn); }); };
    var ch = sb.channel("pult");
    on("nrec", "snap", loadSnap); on("feed_item", "feed", loadFeed); on("feed_day", "day", loadDay); on("command", "cmd", function () { loadCmds(); loadJournal(); });
    on("agent_run", "run", loadRuns); on("advice", "run", loadRuns); on("focus_text", "foc", loadFocus); on("focus_link", "foc", loadFocus); on("analysis", "an", loadAnalysis);
    ch.subscribe();
  }

  function start() {
    return sb.rpc("me").then(function (r) {
      if (!r.data) { D.me = null; aemit("noaccess"); return; }
      return sb.from("app_user").select("person_id,name,email").eq("person_id", r.data).single().then(function (u) {
        D.me = { id: u.data.person_id, name: u.data.name, email: u.data.email };
        aemit("me");
        return loadAll().then(live);
      });
    });
  }

  function call(fn, body) {
    return sb.auth.getSession().then(function (s) {
      return fetch(SB_URL + "/functions/v1/" + fn, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.data.session.access_token, apikey: SB_KEY },
        body: JSON.stringify(body || {}),
      }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok === false) throw { code: j.why, message: j.why }; return j; });
    });
  }

  /* ---------- Голос (Web Speech API, Chrome/Edge) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  function dictate(area, opt) {
    opt = opt || {};
    return new Promise(function (ok, bad) {
      if (!SR) return bad({ code: "no_dictation", message: "Голос не підтримується цим браузером" });
      rec = new SR(); rec.lang = "uk-UA"; rec.continuous = true; rec.interimResults = true;
      var base = area.value ? area.value.replace(/\s*$/, " ") : "";
      rec.onresult = function (e) {
        var fin = "", tmp = "";
        for (var i = 0; i < e.results.length; i++) { (e.results[i].isFinal ? (fin += e.results[i][0].transcript) : (tmp += e.results[i][0].transcript)); }
        area.value = base + fin + tmp; area.dispatchEvent(new Event("input", { bubbles: true }));
      };
      rec.onstart = function () { if (opt.onState) opt.onState({ state: "listening" }); emit("dictation"); ok(); };
      rec.onend = function () { rec = null; if (opt.onState) opt.onState({ state: "idle" }); emit("dictation"); };
      rec.onerror = function (e) { if (e.error === "not-allowed") bad({ code: "denied", message: "Немає дозволу на мікрофон" }); };
      rec.start();
    });
  }

  /* ---------- Фокус ---------- */
  function fid(l, o) { return l + "#" + o; }
  function recById(id) {
    var s = D.snap; if (!s) return null;
    var all = [].concat(s.tasks, s.directions, s.initiatives, s.nodes, s.autos, s.contours);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function markCmd(id, on, focusText) {
    var r = recById(id), name = r ? (r.title || r.name || "") : "";
    var text = (on ? "Постав позначку «Фокус»" : "Зніми позначку «Фокус»") + (name ? ": " + name : "") + (focusText ? "\nФокус: " + focusText : "");
    var type = (D.snap && D.snap.tasks.some(function (t) { return t.id === id; })) ? "task" : "item";
    return sb.from("command").insert({ person_id: D.me.id, text: text, target: { type: type, id: id }, kind: "mark", source: "mark", task_ids: type === "task" ? [id32(id)] : [] }).then(chk);
  }

  /* ---------- Публічний інтерфейс ---------- */
  window.pult = {
    /* дані */
    snapshot: function () { return D.snap; },
    onChange: function (fn) { fns.push(fn); },
    me: function () { return D.me ? { id: D.me.id, name: D.me.name } : null; },
    details: function (taskId) { return call("details", { id: taskId }); },
    refresh: function () { return loadAll(); },

    /* черга */
    journal: function () { return D.journal || []; },
    commands: function () {
      return D.cmds.map(function (c) { return { id: c.id, text: c.text, kind: c.kind, target: c.target || "air", at: ms(c.created_at), state: c.state }; });
    },
    say: function (target, text, opt) {
      var t = target && target !== "air" ? target : null, kind = (opt && opt.kind) || "text";
      return sb.from("command").insert({ person_id: D.me.id, text: text, target: t, kind: kind, source: kind === "voice" ? "voice" : (kind === "drag" ? "drag" : "text"),
        task_ids: t && t.type === "task" ? [id32(t.id)] : [] }).select("id").single().then(function (r) { var d = chk(r); loadCmds(); return d.id; });
    },
    cancel: function (id) { return sb.from("command").update({ state: "rejected" }).eq("id", id).then(function (r) { chk(r); return loadCmds(); }); }, // лишається в журналі на добу
    toQueue: function (o) {
      return sb.from("command").insert({ person_id: D.me.id, text: o.text, task_ids: (o.task_ids || []).map(id32).filter(Boolean), feed_id: o.feed_id || null, source: o.source || "advice", kind: "text", context: o.context ? String(o.context).slice(0, 500) : null })
        .select("id").single().then(function (r) { var d = chk(r); loadCmds(); return d.id; });
    },

    /* агент черги */
    agentRun: function (want, arg) {
      var body = { role: "queue", want: want === "go" ? "go" : "plan" };
      if (want === "go") body.skip_ids = Array.isArray(arg) ? arg : []; else body.only_ids = (arg && arg.only) || [];
      return call("agent-wake", body).then(function (j) { loadRuns(); return j; });
    },
    agentState: function () {
      var r = D.runs[0]; if (!r) return null;
      return { state: r.state, at: ms(r.asked_at), items: r.items || [], report: r.report || [], note: r.note || null };
    },

    /* голос */
    canDictate: function () { return !!SR; },
    dictate: dictate,
    stopDictation: function () { if (rec) rec.stop(); return Promise.resolve(); },

    /* фокус */
    inFocus: function (id) { var r = recById(id); return !!(r && r.focus); },
    markPending: function (id) { return D.cmds.some(function (c) { return c.kind === "mark" && c.target && c.target.id === id; }); },
    focuses: function (layer) {
      return D.ftext.filter(function (f) { return f.layer === layer; }).sort(function (a, b) { return a.ord - b.ord; })
        .map(function (f) { return { id: fid(f.layer, f.ord), layer: f.layer, order: f.ord, text: f.text }; });
    },
    setFocus: function (layer, order, text) {
      var q = text ? sb.from("focus_text").upsert({ layer: layer, ord: order, text: text, by_person: D.me.id, updated_at: new Date().toISOString() })
                   : sb.from("focus_text").delete().eq("layer", layer).eq("ord", order);
      return q.then(function (r) { chk(r); return loadFocus(); });
    },
    linkFocus: function (id, focusId, on) {
      var p = String(focusId).lastIndexOf("#"), layer = focusId.slice(0, p), ord = Number(focusId.slice(p + 1));
      var f = D.ftext.filter(function (x) { return x.layer === layer && x.ord === ord; })[0];
      var q = on ? sb.from("focus_link").upsert({ item_id: id, focus_layer: layer, focus_ord: ord, by_person: D.me.id })
                 : sb.from("focus_link").delete().eq("item_id", id).eq("focus_layer", layer).eq("focus_ord", ord);
      return q.then(function (r) {
        chk(r);
        var still = D.flink.filter(function (l) { return l.item_id === id && !(l.focus_layer === layer && l.focus_ord === ord); }).length;
        var r2 = recById(id), now = !!(r2 && r2.focus);
        var need = on ? !now : (now && !still);  // позначку в Notion міняє агент через вказівку
        return (need ? markCmd(id, on, f && f.text) : Promise.resolve()).then(function () { return Promise.all([loadFocus(), loadCmds()]); });
      });
    },
    taskFocus: function (id) { return D.flink.filter(function (l) { return l.item_id === id; }).map(function (l) { return fid(l.focus_layer, l.focus_ord); }); },
    focusItems: function (focusId) { return D.flink.filter(function (l) { return fid(l.focus_layer, l.focus_ord) === focusId; }).map(function (l) { return l.item_id; }); },
    mark: function (id, on) { return markCmd(id, !!on).then(loadCmds); },
    move: function () { return Promise.reject({ code: "not_ready", message: "Перетягування ще не підключене" }); },

    /* аналіз фокусів: mode "summary" (зведення) або "agenda" (порядок денний) */
    focusAnalysis: function (scope, mode, opts) {
      var sc = scopeOf(scope), m = ["summary_focus", "summary_all", "agenda", "meeting"].indexOf(mode) >= 0 ? mode : "summary_focus";
      var body = { role: "analyst", scope: sc, mode: m };
      if (m === "meeting") body.people = ((opts && opts.people) || []).slice(0, 3);
      return call("agent-wake", body).then(function (j) { loadAnalysis(); return j; });
    },
    hasAgent: function (role) { return (D.agents || []).indexOf(role) >= 0; }, // "queue" | "advisor" | "analyst"
    // останній результат для шару; з opts.mode — для цього режиму, для meeting ще й для цього набору людей
    focusAnalysisState: function (scope, opts) {
      var sc = scopeOf(scope), m = opts && opts.mode, ppl = ((opts && opts.people) || []).slice().sort().join("|");
      var a = (D.analysis || []).filter(function (x) {
        if (x.scope_type !== sc.type || x.scope_id !== sc.id) return false;
        var xm = x.mode === "summary" ? "summary_focus" : x.mode;
        if (m && xm !== m) return false;
        if (m === "meeting" && (x.people || []).slice().sort().join("|") !== ppl) return false;
        return true;
      })[0];
      return a ? { state: a.state, mode: a.mode === "summary" ? "summary_focus" : a.mode, people: a.people || [], text: a.text, proposals: a.proposals || [], at: ms(a.ready_at || a.created_at), error: a.error || null } : null;
    },


    /* стрічка */
    feed: function () { return D.feed; },
    feedReady: function () { return D.feedReady; },
    feedDay: function () { return D.day; },
    feedDone: function (id) { D.feed = D.feed.filter(function (f) { return f.id !== id; }); emit("feed"); return sb.from("feed_item").delete().eq("id", id).then(chk); },
    feedTrash: function (id) { return sb.from("feed_item").update({ state: "trash", state_at: new Date().toISOString() }).eq("id", id).then(function (r) { chk(r); return loadFeed(); }); },
    feedLater: function (id) { return sb.from("feed_item").update({ state: "later", state_at: new Date().toISOString() }).eq("id", id).then(function (r) { chk(r); return loadFeed(); }); },
    feedBack: function (id) { return sb.from("feed_item").update({ state: "new", state_at: new Date().toISOString() }).eq("id", id).then(function (r) { chk(r); return loadFeed(); }); },
    feedOpened: function (id) { return sb.from("feed_item").update({ opened_at: new Date().toISOString() }).eq("id", id).then(function (r) { chk(r); return loadFeed(); }); },
    advise: function (id) { return call("agent-wake", { role: "advisor", only_ids: [id] }).then(function (j) { loadRuns(); return j; }); },
    advice: function (feedId) {
      var a = D.advice.filter(function (x) { return x.feed_id === feedId; })[0];
      return a ? { state: a.state, text: a.text, proposals: a.proposals || [] } : null;
    },

    /* вхід */
    signOut: function () { return sb.auth.signOut().then(function () { location.reload(); }); },
  };

  /* ---------- Вхід (для login.js) ---------- */
  window.pultAuth = {
    sb: sb,
    on: function (ev, fn) { (auth.on[ev] = auth.on[ev] || []).push(fn); },
    sendCode: function (email) { return sb.auth.signInWithOtp({ email: String(email || "").trim().toLowerCase(), options: { shouldCreateUser: true } }).then(function (r) { if (r.error) throw r.error; }); },
    checkCode: function (email, code) {
      return sb.auth.verifyOtp({ email: String(email || "").trim().toLowerCase(), token: String(code || "").trim(), type: "email" }).then(function (r) { if (r.error) throw r.error; return start(); });
    },
    boot: function () { return sb.auth.getSession().then(function (s) { if (s.data.session) return start(); aemit("signin"); }); },
  };
})();

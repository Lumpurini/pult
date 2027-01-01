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
      // замовники автоматизацій: для canEdit
      D.setBy = {}; r.data.forEach(function (x) { if (x.kind === "auto") D.setBy[x.data.id] = ((x.props && x.props["Замовник"]) || []).map(function (u) { return s.pids["user://" + u]; }).filter(Boolean); });
      // не з команди Lumpurini — у пульті не показуємо (рішення Ігоря 23.12.2026); у Notion лишається
      var HIDE = { "https://app.notion.com/p/3fbfc4eece9e819699ffcb81596b5d48": 1 };
      s.people = s.people.filter(function (p) { return (p.typ === "Співробітник" || p.typ === "Засновник") && !HIDE[p.id]; });
      s.syncedAt = Date.now();
      D.snap = s; emit("snapshot");
    });
  }
  // документи й рішення: вантажаться, коли людина їх відкрила; далі не частіше ніж раз на 5 хвилин
  var docs = {};
  function loadDocs(kind) {
    var d = docs[kind]; d.busy = true;
    sb.rpc("doc_list", { k: kind }).then(function (r) {
      var url = function (x) { return "https://app.notion.com/p/" + x; };
      d.list = (chk(r) || []).map(function (x) { x.id = url(x.id); x.dirs = (x.dirs || []).map(url); return x; });
    }).then(null, function (e) { console.error(e); if (!d.list) d.list = []; }).then(function () { d.at = Date.now(); d.busy = false; emit("snapshot"); });
  }
  function docList(kind) {
    var d = docs[kind] = docs[kind] || { list: null, at: 0, busy: false };
    if (!d.busy && Date.now() - d.at > 3e5) loadDocs(kind);
    return d.list;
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
    return call("agent-connect", { op: "list" }).then(function (j) { D.agents = (j.agents || []).map(function (a) { return a.role; }); emit("agents"); }).catch(function () {}); // збій: лишаємо, що знали
  }
  // тривоги: бачать лише ті, кому відкрито (Ігор, Тетяна); іншим база нічого не віддає
  function loadAlarms() {
    if (!D.me || !D.me.alarms) { D.alarms = []; return Promise.resolve(); }
    return sb.from("alarm").select("*").is("rating", null).order("day", { ascending: false }).order("id").limit(200)
      .then(function (r) { var seen = {}; D.alarms = chk(r).filter(function (a) { if (seen[a.key]) return false; seen[a.key] = 1; return true; })
        .sort(function (a, b) { return (b.agent_stars || 0) - (a.agent_stars || 0) || a.id - b.id; });
        // назви задач теми, зокрема вже закритих (їх немає серед активних)
        var ids = []; D.alarms.forEach(function (a) { (a.task_ids || []).forEach(function (t) { var i = id32(t); if (i && ids.indexOf(i) < 0) ids.push(i); }); });
        if (!ids.length) { emit("alarms"); return; }
        return sb.from("nrec").select("id,active,data").in("id", ids).then(function (q) {
          var by = {}; (q.data || []).forEach(function (x) { by[x.id] = { id: x.data.id, title: x.data.title || x.data.name || "", closed: !x.active }; });
          D.alarms.forEach(function (a) { a.tasks = (a.task_ids || []).map(function (t) { return by[id32(t)]; }).filter(Boolean); });
          emit("alarms");
        }); });
  }
  function loadAll() { return Promise.all([loadAlarms(), loadAgents(), loadSnap(), loadFeed(), loadDay(), loadCmds(), loadJournal(), loadRuns(), loadFocus(), loadAnalysis()]); }

  var timers = {};
  function soon(name, fn) { clearTimeout(timers[name]); timers[name] = setTimeout(fn, 300); }
  function live() {
    var on = function (t, name, fn) { ch.on("postgres_changes", { event: "*", schema: "public", table: t }, function () { soon(name, fn); }); };
    var ch = sb.channel("pult");
    on("nrec", "snap", loadSnap); on("feed_item", "feed", loadFeed); on("feed_day", "day", loadDay); on("command", "cmd", function () { loadCmds(); loadJournal(); });
    on("agent_run", "run", loadRuns); on("advice", "run", loadRuns); on("focus_text", "foc", loadFocus); on("focus_link", "foc", loadFocus); on("analysis", "an", loadAnalysis); on("alarm", "al", loadAlarms);
    ch.subscribe();
  }

  // керівник компанії може все, керівник контуру усе у своєму контурі (Ігор, 31.12.2026). Остаточно вирішує сервер
  function manages(id) {
    if (!D.me) return false;
    if (D.me.any == null ? D.me.alarms : D.me.any) return true;
    var s = D.snap, L = D.me.leads || [], r = s && L.length ? recById(id) : null; if (!r) return false;
    var src = [r], cs = [];
    if (s.contours.indexOf(r) >= 0) cs.push(r.id);
    if (s.directions.indexOf(r) >= 0) cs.push(r.contour);
    if (r.node) { var n = recById(r.node); if (n) src.push(n); }
    src.forEach(function (x) { cs = cs.concat(x.contours || [], (x.dirs || []).map(function (u) { var d = recById(u); return d && d.contour; })); });
    return cs.some(function (c) { return c && L.indexOf(c) >= 0; });
  }

  // власник напряму змінює задачі свого напряму й ставить на них «Фокус» (Ігор, 31.12.2026); самі фокуси не змінює
  function ownsTask(id) {
    var s = D.snap, r = s && D.me ? recById(id) : null; if (!r || s.tasks.indexOf(r) < 0) return false;
    return (r.dirs || []).some(function (u) { var d = recById(u); return d && (d.ownerIds || []).indexOf(D.me.id) >= 0; });
  }
  function canLink(id, layer) { // чи може людина прив'язати цей запис до фокуса цього рівня й відв'язати
    if (layer === "company" ? D.me.any : manages(layer)) return true;
    if (layer === "company" || !ownsTask(id)) return false;
    var r = recById(id), ds = r.dirs || [];
    return ds.concat(r.contours || [], ds.map(function (u) { var d = recById(u); return d && d.contour; })).indexOf(layer) >= 0;
  }

  /* ---------- Зауваження ---------- */
  var PULT_VER = "2026-12-31";
  function shotsOut(a) { return (a || []).map(function (x) { return { name: x.name || "", mime: x.type || x.mime, data: x.data }; }); }

  /* ---------- Облік користування: лише «людина зараз працює в пульті», раз на хвилину ---------- */
  var acted = Date.now(), pinging = false;
  function ping() {
    if (document.hidden || Date.now() - acted > 120e3) return; // вкладка схована або 2 хвилини без дій
    sb.rpc("visit", { phone: innerWidth < 760 }).then(function () {}, function () {});
  }
  function countVisits() {
    if (pinging) return; pinging = true;
    ["pointerdown", "keydown", "wheel", "touchstart", "scroll"].forEach(function (e) { addEventListener(e, function () { acted = Date.now(); }, { passive: true, capture: true }); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { acted = Date.now(); ping(); } });
    ping(); setInterval(ping, 60e3);
  }

  function start() {
    return sb.rpc("me").then(function (r) {
      if (!r.data) { D.me = null; aemit("noaccess"); return; }
      return sb.from("app_user").select("person_id,name,email,alarms").eq("person_id", r.data).single().then(function (u) {
        D.me = { id: u.data.person_id, name: u.data.name, email: u.data.email, alarms: !!u.data.alarms, scope: "company", hasClaude: true };
        return sb.rpc("my_role").then(function (q) { // не прочиталося: показуємо як раніше, права все одно тримає сервер
          if (q.data) { D.me.scope = q.data.scope || "none"; D.me.preset = q.data.preset || []; D.me.canChoose = !!q.data.can_choose; D.me.contours = q.data.contours || []; D.me.leads = q.data.leads || []; D.me.any = !!q.data.edits_any; D.me.hasClaude = !!q.data.has_claude;
            var R = q.data, ks = {}; (R.bases || []).forEach(function (b) { ks[b.kind] = 1; });
            D.rights = { pult_section: R.pult_section, notion_button: R.notion_button, agents: R.agents, can_create: R.can_create, change_scope: R.change_scope, access_admin: R.access_admin, bases: Object.keys(ks) }; D.companies = R.companies || []; }
          aemit("me"); countVisits();
          return loadAll().then(live);
        });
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
  // Chrome сам завершує розпізнавання після паузи: перезапускаємо, доки людина не натисне «стоп» (або 60 с тиші)
  function dictate(area, opt) {
    opt = opt || {};
    return new Promise(function (ok, bad) {
      if (!SR) return bad({ code: "no_dictation", message: "Голос не підтримується цим браузером" });
      var base = area.value ? area.value.replace(/\s*$/, " ") : "", stopped = false, started = false, fails = 0, heard = Date.now(), waiters = [];
      var finish = function () {
        rec = null; if (opt.onState) opt.onState({ state: "idle" }); emit("dictation");
        waiters.forEach(function (f) { f(); }); waiters = [];
      };
      var one = function () {
        var r = new SR(), sess = "", t0 = Date.now(); r.lang = "uk-UA"; r.continuous = true; r.interimResults = true;
        r.__stop = function () { stopped = true; return new Promise(function (f) { waiters.push(f); setTimeout(f, 1500); try { r.stop(); } catch (e) { f(); } }); };
        r.onresult = function (e) {
          var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
          sess = t; heard = Date.now(); fails = 0;
          area.value = base + sess; area.dispatchEvent(new Event("input", { bubbles: true }));
        };
        r.onstart = function () { if (started) return; started = true; if (opt.onState) opt.onState({ state: "listening" }); emit("dictation"); ok(); };
        r.onerror = function (e) {
          if (e.error === "not-allowed" || e.error === "service-not-allowed") { stopped = true; if (!started) bad({ code: "denied", message: "Немає дозволу на мікрофон" }); }
          else if (e.error !== "no-speech") fails++;
        };
        r.onend = function () {
          if (sess) base = (base + sess).replace(/\s*$/, " ");
          if (!sess && Date.now() - t0 < 500) fails++;
          if (stopped || fails >= 3 || Date.now() - heard > 60000) { finish(); return; }
          try { one(); } catch (e) { finish(); }
        };
        rec = r; r.start();
      };
      one();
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
  // позначку «Фокус» у Notion ставить сервер пульта одразу (з 23.12.2026), агент для цього не потрібен
  var pending = {};
  function markNow(items) {
    items = items.filter(function (x) { return x && x.id; });
    if (!items.length) return Promise.resolve({ ok: true, results: [] });
    items.forEach(function (x) { pending[x.id] = 1; }); emit("focus");
    return call("focus-mark", { items: items }).then(function (j) {
      (j.results || []).forEach(function (r) { var rec = recById(r.id); if (rec && r.ok && !r.skipped) rec.focus = r.focus; });
      return j;
    }).finally(function () { items.forEach(function (x) { delete pending[x.id]; }); emit("snapshot"); emit("focus"); });
  }
  function linksOf(id) { return D.flink.filter(function (l) { return l.item_id === id; }); }


  /* ---------- Публічний інтерфейс ---------- */
  window.pult = {
    /* дані */
    snapshot: function () { return D.snap; },
    onChange: function (fn) { fns.push(fn); },
    me: function () { return D.me ? { id: D.me.id, name: D.me.name } : null; },
    rights: function () { return D.rights || null; },
    // дві компанії (Ігор, 01.01.2027): активну тримає сервер, перемикач лише в того, хто працює в обох
    companies: function () { return D.companies || []; },
    switchCompany: function (id) { return sb.rpc("switch_company", { c: id }).then(function (r) { chk(r); location.reload(); }); },
    docs: docList,
    details: function (taskId) { return call("details", { id: taskId }); },
    // статус задачі чи етап автоматизації; result — короткий результат, обов'язковий для «Готово», якщо в задачі його ще немає (code need_result)
    setStatus: function (id, status, result) {
      return call("task-act", { op: "status", id: id, status: status, result: result || null }).then(function (j) { return loadSnap().then(function () { return j; }); }, function (e) {
        var T = { need_result: "Для «Готово» спершу потрібен короткий результат (поле «Результат (коротко)» у задачі).", not_yours: "Змінити статус може виконавець, той, хто поставив, або керівник напряму чи контуру." };
        throw { code: e && e.code, message: T[e && e.code] || "Notion не прийняв зміну." };
      });
    },
    // термін, пріоритет, відповідальний: одразу в Notion, без агента. ch = { due: "РРРР-ММ-ДД"|null, prio, resp: [id людей], note } — лише змінені поля;
    // note піде коментарем зі згадкою нового й попереднього відповідального
    editTask: function (id, ch) {
      var b = { op: "edit", id: id }; ["due", "prio", "resp", "note"].forEach(function (k) { if (ch && ch[k] !== undefined) b[k] = ch[k]; });
      return call("task-act", b).then(function (j) { return loadSnap().then(function () { return j; }); }, function (e) {
        var T = { not_yours: "Змінити може виконавець, той, хто поставив, або керівник напряму чи контуру.", prio_not_yours: "Пріоритет змінює той, хто поставив, або керівник напряму чи контуру.", bad_due: "Такої дати немає.", bad_resp: "Цю людину не знайдено серед користувачів Notion." };
        throw { code: e && e.code, message: T[e && e.code] || "Notion не прийняв зміну." };
      });
    },
    // що з цього людина може змінити в цьому записі (сервер перевіряє те саме)
    canEdit: function (id) {
      var no = { due: false, prio: false, resp: false }, s = D.snap, r = recById(id); if (!r || !D.me || (D.rights && D.rights.change_scope === "none")) return no;
      var auto = s.autos.indexOf(r) >= 0; if (!auto && s.tasks.indexOf(r) < 0) return no;
      var by = auto ? (D.setBy && D.setBy[id]) || [] : r.setByIds || [], ex = (auto ? r.execIds : r.respIds) || [];
      var lead = manages(id) || ownsTask(id) || by.indexOf(D.me.id) >= 0, any = lead || ex.indexOf(D.me.id) >= 0;
      return { due: any, prio: lead, resp: any };
    },
    priorities: function () { return ["Критично", "Терміново", "Важливо", "Планово"]; },
    statuses: function (kind) {
      if (kind === "task") return ["Нова", "В роботі", "Чекає", "На перевірці", "Готово", "Відкладена", "Скасовано"];
      if (kind === "auto") return ["Нова ідея", "Дискавері", "План", "В роботі", "Тест", "Працює", "Відкладено", "Відхилено"];
      return [];
    },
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
      // очевидні рядки (auto) агент уже виконав у запуску «план» — вдруге їх не віддаємо
      var auto = ((D.runs[0] && D.runs[0].items) || []).filter(function (x) { return x.auto; }).map(function (x) { return x.cmd; });
      if (want === "go") body.skip_ids = (Array.isArray(arg) ? arg : []).concat(auto); else body.only_ids = (arg && arg.only) || [];
      return call("agent-wake", body).then(function (j) { loadRuns(); return j; });
    },
    agentState: function () {
      var r = D.runs[0]; if (!r) return null;
      // у відкритому плані лишаємо тільки рядки, чиї вказівки ще в черзі: скасовані інакше тримали б чергу «План готовий» без кнопок
      var live = {}; D.cmds.forEach(function (c) { live[c.id] = 1; });
      return { state: r.state, at: ms(r.asked_at), items: (r.items || []).filter(function (x) { return r.state !== "plan" || (!x.auto && live[x.cmd]); }), report: r.report || [], note: r.note || null };
    },

    /* голос */
    canDictate: function () { return !!SR; },
    dictate: dictate,
    stopDictation: function () { return rec ? Promise.resolve(rec.__stop()) : Promise.resolve(); }, // чекає, доки допишуться останні слова

    /* фокус */
    inFocus: function (id) { var r = recById(id); return !!(r && r.focus); },
    markPending: function (id) { return !!pending[id]; },
    focuses: function (layer) {
      return D.ftext.filter(function (f) { return f.layer === layer; }).sort(function (a, b) { return a.ord - b.ord; })
        .map(function (f) { return { id: fid(f.layer, f.ord), layer: f.layer, order: f.ord, text: f.text }; });
    },
    // текст фокуса; порожній текст знімає фокус і каскадом відв'язує все, що до нього вело.
    // Галочка в Notion знімається лише з того, що більше не веде до жодного фокуса.
    setFocus: function (layer, order, text) {
      if (text) return sb.from("focus_text").upsert({ layer: layer, ord: order, text: text, by_person: D.me.id, updated_at: new Date().toISOString() })
        .then(function (r) { chk(r); return loadFocus(); }).then(function () { return { ok: true, done: true }; });
      var gone = D.flink.filter(function (l) { return l.focus_layer === layer && l.focus_ord === order; }).map(function (l) { return l.item_id; });
      var off = gone.filter(function (id) { return !linksOf(id).some(function (l) { return !(l.focus_layer === layer && l.focus_ord === order); }); });
      return sb.from("focus_link").delete().eq("focus_layer", layer).eq("focus_ord", order).then(chk)
        .then(function () { return sb.from("focus_text").delete().eq("layer", layer).eq("ord", order).then(chk); })
        .then(function () { return markNow(off.filter(function (id) { var r = recById(id); return r && r.focus; }).map(function (id) { return { id: id, on: false }; })); })
        .then(function (j) { return loadFocus().then(function () { return { ok: j.ok !== false, done: true, unlinked: gone.length, unmarked: off.length, why: j.why }; }); });
    },
    // скільки записів відв'яжеться і скільки втратить галочку, якщо зняти цей фокус (для питання «Зняти також з N…»)
    focusUnlinkCount: function (focusId) {
      var p = String(focusId).lastIndexOf("#"), layer = focusId.slice(0, p), ord = Number(focusId.slice(p + 1));
      var gone = D.flink.filter(function (l) { return l.focus_layer === layer && l.focus_ord === ord; }).map(function (l) { return l.item_id; });
      var off = gone.filter(function (id) { return !linksOf(id).some(function (l) { return !(l.focus_layer === layer && l.focus_ord === ord); }); });
      return { links: gone.length, unmark: off.length };
    },
    // до яких фокусів може вести запис: задача — фокус її напряму і фокус контуру цього напряму;
    // напрям, ініціатива, вузол — фокус контуру (і напряму для ініціатив/вузлів/автоматизацій); контур і напрям — фокуси компанії.
    // Рівень без тексту фокуса повертається з missing:true, щоб екран запропонував його задати.
    focusTargets: function (id) {
      var s = D.snap; if (!s) return [];
      var r = recById(id); if (!r) return [];
      var dirOf = function (u) { return s.directions.filter(function (d) { return d.id === u; })[0]; };
      var name = function (u) { var x = recById(u); return x ? (x.name || x.title) : u; };
      var levels = [];
      var kind = s.tasks.indexOf(r) >= 0 ? "task" : s.directions.indexOf(r) >= 0 ? "direction" : s.contours.indexOf(r) >= 0 ? "contour"
        : s.initiatives.indexOf(r) >= 0 ? "initiative" : s.nodes.indexOf(r) >= 0 ? "node" : "auto";
      var dirs = (r.dirs || []).map(dirOf).filter(Boolean);
      if (kind === "task" || kind === "initiative" || kind === "node" || kind === "auto") {
        dirs.forEach(function (d) { levels.push({ layer: d.id, type: "direction" }); });
        if (kind !== "auto") {
          var cs = dirs.map(function (d) { return d.contour; }).concat(r.contours || []).filter(Boolean);
          cs.filter(function (c, i) { return cs.indexOf(c) === i; }).forEach(function (c) { levels.push({ layer: c, type: "contour" }); });
        }
      }
      if (kind === "direction" || kind === "contour") levels.push({ layer: "company", type: "company" });
      if (kind === "direction" && r.contour) levels.unshift({ layer: r.contour, type: "contour" });
      var out = [];
      levels.forEach(function (lv) {
        var fs = D.ftext.filter(function (f) { return f.layer === lv.layer; }).sort(function (a, b) { return a.ord - b.ord; });
        var ln = lv.layer === "company" ? "Компанія" : name(lv.layer);
        if (!fs.length) out.push({ id: null, layer: lv.layer, type: lv.type, layer_name: ln, missing: true });
        fs.forEach(function (f) { out.push({ id: fid(f.layer, f.ord), layer: f.layer, type: lv.type, layer_name: ln, order: f.ord, text: f.text, linked: linksOf(id).some(function (l) { return l.focus_layer === f.layer && l.focus_ord === f.ord; }) }); });
      });
      return out;
    },
    // що можна прив'язати до фокуса (зворотний бік focusTargets): [{ id, name, kind, linked }], лише те, що ця людина може міняти
    focusCandidates: function (focusId) {
      var s = D.snap, p = String(focusId).lastIndexOf("#"), layer = focusId.slice(0, p); if (!s) return [];
      var out = [];
      [["direction", s.directions], ["contour", s.contours], ["initiative", s.initiatives], ["node", s.nodes], ["task", s.tasks], ["auto", s.autos]].forEach(function (k) {
        k[1].forEach(function (r) {
          var t = window.pult.focusTargets(r.id).filter(function (x) { return x.id === focusId; })[0];
          if (t && canLink(r.id, layer) && window.pult.canManage(r.id)) out.push({ id: r.id, name: r.name || r.title, kind: k[0], linked: !!t.linked });
        });
      });
      return out;
    },
    // ланцюжок униз від фокуса: прив'язані напрями й контури, їхні фокуси та задачі у фокусі під ними
    // [{ id, name, kind, focuses: [текст], tasks: [id задач] }]; задачу показано один раз, у першому напрямі
    focusChain: function (focusId) {
      var s = D.snap; if (!s) return [];
      var seen = {}, texts = function (l) { return D.ftext.filter(function (f) { return f.layer === l; }).sort(function (a, b) { return a.ord - b.ord; }).map(function (f) { return f.text; }); };
      var items = window.pult.focusItems(focusId), out = [];
      var add = function (r, kind, dirs, contour) {
        var t = s.tasks.filter(function (x) {
          if (seen[x.id] || !(x.focus || linksOf(x.id).length)) return false;
          var hit = (x.dirs || []).some(function (d) { return dirs.indexOf(d) >= 0; }) || (contour && (x.contours || []).indexOf(contour) >= 0);
          if (hit) seen[x.id] = 1; return hit;
        });
        out.push({ id: r.id, name: r.name, kind: kind, focuses: texts(r.id), tasks: t.map(function (x) { return x.id; }) });
      };
      s.directions.forEach(function (d) { if (items.indexOf(d.id) >= 0) add(d, "direction", [d.id]); });
      s.contours.forEach(function (c) { if (items.indexOf(c.id) >= 0) add(c, "contour", s.directions.filter(function (d) { return d.contour === c.id; }).map(function (d) { return d.id; }), c.id); });
      return out;
    },
    // прив'язати / відв'язати запис від фокуса; галочку в Notion сервер ставить одразу.
    // Відповідь: { ok, done:true, focus: стоїть галочка чи ні, why }
    linkFocus: function (id, focusId, on) {
      var p = String(focusId).lastIndexOf("#"), layer = focusId.slice(0, p), ord = Number(focusId.slice(p + 1));
      var q = on ? sb.from("focus_link").upsert({ item_id: id, focus_layer: layer, focus_ord: ord, by_person: D.me.id })
                 : sb.from("focus_link").delete().eq("item_id", id).eq("focus_layer", layer).eq("focus_ord", ord);
      return q.then(function (r) {
        chk(r);
        var still = linksOf(id).filter(function (l) { return !(l.focus_layer === layer && l.focus_ord === ord); }).length;
        var r2 = recById(id), now = !!(r2 && r2.focus);
        var need = on ? !now : (now && !still);
        return (need ? markNow([{ id: id, on: !!on }]) : Promise.resolve({ ok: true })).then(function (j) {
          return loadFocus().then(function () { var r3 = recById(id); return { ok: j.ok !== false, done: true, focus: !!(r3 && r3.focus), why: j.why }; });
        });
      });
    },
    taskFocus: function (id) { return linksOf(id).map(function (l) { return fid(l.focus_layer, l.focus_ord); }); },
    focusItems: function (focusId) { return D.flink.filter(function (l) { return fid(l.focus_layer, l.focus_ord) === focusId; }).map(function (l) { return l.item_id; }); },
    // поставити / зняти галочку напряму; зняття також відв'язує запис від усіх фокусів, до яких він вів
    mark: function (id, on) {
      // запис веде ще й до чужого рівня: зняти галочку може лише той, хто керує тим рівнем
      if (!on && linksOf(id).some(function (l) { return !canLink(id, l.focus_layer); })) return Promise.reject({ code: "not_yours", message: "Запис веде до фокуса іншого рівня. Зняти позначку може керівник того рівня." });
      var drop = on ? Promise.resolve() : sb.from("focus_link").delete().eq("item_id", id).then(chk);
      return drop.then(function () { return markNow([{ id: id, on: !!on }]); }).then(function (j) {
        return loadFocus().then(function () { var r = recById(id); return { ok: j.ok !== false, done: true, focus: !!(r && r.focus), why: j.why }; });
      });
    },
    move: function () { return Promise.reject({ code: "not_ready", message: "Перетягування ще не підключене" }); },

    /* аналіз фокусів: mode "summary" (зведення) або "agenda" (порядок денний) */
    focusAnalysis: function (scope, mode, opts) {
      var sc = scopeOf(scope), m = ["summary_focus", "summary_all", "agenda", "meeting"].indexOf(mode) >= 0 ? mode : "summary_focus";
      var body = { role: "analyst", scope: sc, mode: m };
      if (m === "meeting") body.people = ((opts && opts.people) || []).slice(0, 3);
      return call("agent-wake", body).then(function (j) { loadAnalysis(); return j; });
    },
    hasAgent: function (role) { return D.agents ? D.agents.indexOf(role) >= 0 : !!(D.me && D.me.hasClaude); }, // список ще не прочитано: судимо за has_claude; // "queue" | "advisor" | "analyst"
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
      return a ? { state: a.state, mode: a.mode === "summary" ? "summary_focus" : a.mode, people: a.people || [], text: a.text, proposals: a.proposals || [], questions: a.questions || [], at: ms(a.ready_at || a.created_at), error: a.error || null } : null;
    },


    /* тривоги: одна оцінка на всіх, без підпису; оцінена тривога зникає зі списку */
    canAlarms: function () { return !!(D.me && D.me.alarms); },
    canManage: function (id) { return manages(id) || ownsTask(id); }, // чи може людина ставити «Фокус» на цей запис: керівник компанії, керівник контуру, а на задачу ще й власник її напряму. Поля задачі: canEdit
    canFocusLayer: function (layer) { return layer === "company" ? !!(D.me && D.me.any) : manages(layer); }, // чи може змінювати фокуси цього рівня
    myContours: function () { return (D.me && D.me.contours) || []; }, // адреси контурів, де людина відповідальний, помічник або власник напряму
    // Зауваження до самого пульта. Список: свої, в адміністратора зауважень усі
    // людина лише надсилає зауваження; журналу й відповідей у пульті немає (рішення Ігоря, 31.12.2026)
    noteCreate: function (o) {
      var c = Object.assign({ version: PULT_VER }, o.context || {});
      return call("remarks", { op: "send", batch: o.key, items: [{ text: o.text, place: o.place || "", context: c, shots: shotsOut(o.shots) }] })
        .then(function (j) { return { ok: true, id: j.ids[0], no: j.ids[0], shots_lost: j.shots_lost || 0 }; });
    },
    // які контури показувати, обирають керівники контурів і напрямів; стандартний набір з Notion (Ігор, 31.12.2026)
    canSetView: function () { return !!(D.me && D.me.canChoose); },
    viewContours: function () { // [{ id, name, on: показується, preset: з Notion }]
      if (!D.snap || !D.me) return [];
      var on = D.me.contours || [], pre = D.me.preset || [];
      return D.snap.contours.map(function (c) { return { id: c.id, name: c.name, on: on.indexOf(c.id) >= 0, preset: pre.indexOf(c.id) >= 0 }; });
    },
    setViewContours: function (ids) { // ids: список увімкнених контурів; null: повернути стандартний набір
      return sb.rpc("set_my_contours", { ids: ids }).then(function (r) {
        var j = chk(r); D.me.scope = j.scope; D.me.contours = j.contours || []; D.me.preset = j.preset || []; emit("snapshot"); return { ok: true };
      });
    },
    myScope: function () { return (D.me && D.me.scope) || "none"; }, // "company" | "contour" | "none": що показувати, плитки чи лише стрічку й задачі
    alarms: function () { return (D.alarms || []).map(function (a) { return { id: a.id, key: a.key, title: a.title, reason: a.reason, task_id: a.task_id, task_ids: a.task_ids || [], tasks: a.tasks || [], agent_stars: a.agent_stars || null, postponed: !!a.postponed, day: a.day }; }); },
    rateAlarm: function (id, rating) { // 0 = не тривога, 1–3 зірки
      var n = Math.max(0, Math.min(3, Number(rating) || 0));
      D.alarms = (D.alarms || []).filter(function (a) { return a.id !== id; }); emit("alarms");
      return sb.from("alarm").update({ rating: n, rated_by: D.me.id, rated_at: new Date().toISOString() }).eq("id", id).then(function (r) { chk(r); return { ok: true }; });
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
  // Коментар одразу в Notion від імені людини; people — id з snapshot().people, кого згадати.
  // opt.replyTo (id коментаря з details) або opt.feed (id картки стрічки): відповідь у те саме обговорення.
  window.pult.addComment = function (id, text, people, opt) {
    return call("task-act", { op: "comment", id: id, text: text, people: people || [], replyTo: (opt && opt.replyTo) || null, feed: (opt && opt.feed) || null });
  };
})();

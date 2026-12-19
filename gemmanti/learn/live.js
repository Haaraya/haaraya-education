/* Gemmanti — live data.
   Reads the signed-in person's real schools, classes, children and worksheet
   records from the Haaraya database, and saves worksheet work back.
   Uses the website's own sign-in (window.HaarayaAuth / window.HaarayaSupabase),
   so a person signed in on the Haaraya site is signed in here too.
   Every read and write goes through the database's access rules. */
(function () {
  "use strict";

  // The invented demo is kept for design review: add ?demo to the address.
  var DEMO = /[?&]demo\b/.test(location.search);
  window.HL_LIVE_ON = !DEMO;

  // School accounts only. Parent accounts are a separate product and never use Gemmanti.
  var ROLE = { teacher: "teacher", school_admin: "school", haaraya_admin: "admin", pupil: "pupil" };
  // Haaraya's own schools: the Haaraya Test School and Haaraya Demo Primary.
  var HAARAYA_OWN_SCHOOLS = ["7e572000-0000-4000-8000-000000000001", "cccc0000-0000-4000-8000-000000000001"];
  var HELP_TO_DB = { M: "modelled", P: "prompted", I: "independent" };
  var HELP_FROM_DB = { modelled: "M", prompted: "P", independent: "I" };

  function sb() { return window.HaarayaSupabase || null; }
  function rows(res, what) {
    if (res.error) { var e = new Error(what + ": " + (res.error.message || res.error)); e.cause = res.error; throw e; }
    return res.data || [];
  }
  function uniq(a) { return Array.from(new Set(a.filter(Boolean))); }
  function nameOf(c) {
    return c.display_name || [c.first_name, c.last_name].filter(Boolean).join(" ") || "Student";
  }
  function day(ts) { return ts ? String(ts).slice(0, 10) : ""; }

  /* ---------- who is signed in ---------- */
  async function whoAmI() {
    if (!window.HaarayaAuth || !sb()) return { error: "offline" };
    var session = null;
    try { session = await window.HaarayaAuth.getSession(); } catch (e) { return { error: "offline" }; }
    if (!session) return { signedOut: true };
    var p = await window.HaarayaAuth.getProfile();
    if (!p) return { noProfile: true };
    return { profile: p, role: ROLE[p.role] || null };
  }

  /* ---------- reads ---------- */
  async function gemmantiSchools(ids) {
    var out = {};
    await Promise.all(uniq(ids).map(async function (id) {
      var r = await sb().rpc("gemmanti_school_enabled", { p_school: id });
      out[id] = !r.error && r.data === true;
    }));
    return out;
  }

  async function childrenByIds(ids) {
    if (!ids.length) return [];
    var res = await sb().from("children")
      .select("id,first_name,last_name,display_name,school_id,parent_user_id,current_level_id")
      .in("id", ids);
    return rows(res, "children");
  }

  async function levelNumbers(levelIds) {
    var ids = uniq(levelIds); if (!ids.length) return {};
    var res = await sb().from("levels").select("id,level_number").in("id", ids);
    if (res.error) return {};
    var m = {}; res.data.forEach(function (l) { m[l.id] = l.level_number; }); return m;
  }

  async function worksheetRecords(childIds, withNotes) {
    var byChild = {};
    if (!childIds.length) return byChild;
    var get = function (t, cols) { return sb().from(t).select(cols).in("child_id", childIds); };
    var all = await Promise.all([
      get("worksheet_responses", "child_id,book_code,responses,reads_done,status,handed_in_at,updated_at"),
      get("worksheet_reviews", "child_id,book_code,ratings,help_level,reviewed_at"),
      withNotes ? get("worksheet_teacher_notes", "child_id,book_code,note") : Promise.resolve({ data: [] })
    ]);
    var put = function (cid, code) {
      var c = byChild[cid] || (byChild[cid] = {});
      return c[code] || (c[code] = { status: "not_started", resp: {}, reads: [] });
    };
    rows(all[0], "worksheet answers").forEach(function (r) {
      var w = put(r.child_id, r.book_code);
      w.resp = r.responses || {}; w.reads = r.reads_done || [];
      w.status = r.status; w.at = day(r.updated_at); if (r.handed_in_at) w.handedAt = day(r.handed_in_at);
    });
    rows(all[1], "worksheet ratings").forEach(function (r) {
      var w = put(r.child_id, r.book_code);
      w.ratings = r.ratings || {}; w.help = HELP_FROM_DB[r.help_level] || null;
      w.status = "reviewed"; w.reviewedAt = day(r.reviewed_at); w.seen = true;
    });
    rows(all[2], "teacher notes").forEach(function (r) { put(r.child_id, r.book_code).note = r.note || ""; });
    return byChild;
  }

  function learnerFrom(c, classId, level, ws) {
    return {
      id: c.id, name: nameOf(c), classId: classId || null, schoolId: c.school_id || null,
      level: level || 1, levelPct: 0, lastActive: 0, weekly: [],
      booksDone: [], reading: {}, lessons: {}, worksheets: ws || {}, achievements: [], skills: null
    };
  }

  async function buildPeople(childIds, classOf, withNotes) {
    var kids = await childrenByIds(childIds);
    var lv = await levelNumbers(kids.map(function (k) { return k.current_level_id; }));
    var ws = await worksheetRecords(kids.map(function (k) { return k.id; }), withNotes);
    var learners = {};
    kids.forEach(function (k) { learners[k.id] = learnerFrom(k, classOf[k.id], lv[k.current_level_id], ws[k.id]); });
    return learners;
  }

  async function classMembers(classIds) {
    if (!classIds.length) return [];
    var res = await sb().from("classroom_children").select("classroom_id,child_id").in("classroom_id", classIds);
    return rows(res, "class lists");
  }

  // ?view=benchmarks (etc.) opens that page, e.g. coming back from the benchmarks.
  function startView() {
    var v = new URLSearchParams(location.search).get("view");
    return ["overview", "teach", "spag", "worksheets", "homework", "pupils", "reports", "benchmarks", "schools"].indexOf(v) >= 0 ? v : "overview";
  }

  function baseState(me, role) {
    return {
      v: 3, live: true, role: role, personaId: null, route: { view: startView() },
      me: me, learners: {}, assignments: [], events: [], requests: [], teachers: [], classes: [], schools: [],
      orgCollections: {}, adminUsers: [], toast: null
    };
  }

  /* show_library arrives with gemmanti_library_switch.sql; until that has run,
     load classes without it so nothing else breaks. */
  async function classRows(q) {
    var r = await q("id,name,school_id,teacher_user_id,show_scores,show_library,spag_week");
    if (r.error && /spag_week/.test(r.error.message || "")) r = await q("id,name,school_id,teacher_user_id,show_scores,show_library");
    if (r.error && /show_library/.test(r.error.message || "")) r = await q("id,name,school_id,teacher_user_id,show_scores");
    return rows(r, "classes");
  }

  async function loadStaff(me, role) {
    var s = baseState(me, role);
    var schools, classes;
    if (role === "teacher") {
      classes = await classRows(function (cols) { return sb().from("classrooms").select(cols).eq("teacher_user_id", me.id).order("name"); });
      var sIds = uniq(classes.map(function (c) { return c.school_id; }));
      schools = sIds.length ? rows(await sb().from("schools").select("id,name,type").in("id", sIds), "schools") : [];
    } else if (role === "admin") {
      // A Haaraya admin looks at Haaraya's own schools only (Test School and Demo), never a real school.
      schools = rows(await sb().from("schools").select("id,name,type").in("id", HAARAYA_OWN_SCHOOLS).order("name"), "schools");
      var oIds = schools.map(function (x) { return x.id; });
      classes = oIds.length ? await classRows(function (cols) { return sb().from("classrooms").select(cols).in("school_id", oIds).order("name"); }) : [];
    } else {
      schools = rows(await sb().from("schools").select("id,name,type").eq("admin_user_id", me.id), "schools");
      var ids = schools.map(function (x) { return x.id; });
      classes = ids.length ? await classRows(function (cols) { return sb().from("classrooms").select(cols).in("school_id", ids).order("name"); }) : [];
    }
    var on = await gemmantiSchools(schools.map(function (x) { return x.id; }));
    s.schools = schools.map(function (x) { return { id: x.id, name: x.name, type: x.type, gemmanti: !!on[x.id] }; });
    var enabled = {}; s.schools.forEach(function (x) { if (x.gemmanti) enabled[x.id] = true; });
    classes = classes.filter(function (c) { return enabled[c.school_id]; });

    var tIds = uniq(classes.map(function (c) { return c.teacher_user_id; }));
    var tUsers = tIds.length ? (await sb().from("users").select("id,full_name,email").in("id", tIds)).data || [] : [];
    var tName = {}; tUsers.forEach(function (u) { tName[u.id] = u.full_name || u.email || "Teacher"; });
    if (role === "teacher") tName[me.id] = me.name;

    var members = await classMembers(classes.map(function (c) { return c.id; }));
    var classOf = {}; members.forEach(function (m) { if (!classOf[m.child_id]) classOf[m.child_id] = m.classroom_id; });
    s.learners = await buildPeople(Object.keys(classOf), classOf, true);
    var kidIds = Object.keys(s.learners);
    if (kidIds.length) {
      await Promise.all([libraryReading(kidIds, s.learners), pupilLogins(kidIds, s.learners), benchmarkResults(kidIds, s.learners), spagPractice(kidIds, s.learners), spagOwnWeeks(kidIds, s.learners), homeworkRecords(kidIds, s.learners)]);
      s.assignments = await bookAssignments(kidIds, s.learners);
      var con = await sb().from("school_pupil_contacts").select("child_id,family_email").in("child_id", kidIds);
      if (!con.error) con.data.forEach(function (c) { if (s.learners[c.child_id]) s.learners[c.child_id].familyEmail = c.family_email || ""; });
    }

    s.classes = classes.map(function (c) {
      return { id: c.id, name: c.name, schoolId: c.school_id, teacherId: c.teacher_user_id, teacherName: tName[c.teacher_user_id] || "No teacher yet",
        expected: null, size: members.filter(function (m) { return m.classroom_id === c.id; }).length,
        showScores: c.show_scores !== false, showLibrary: c.show_library === true, spagWeek: c.spag_week || null };
    });
    s.teachers = tIds.map(function (id) { return { id: id, name: tName[id] || "Teacher", classes: s.classes.filter(function (c) { return c.teacherId === id; }).map(function (c) { return c.id; }) }; });
    return s;
  }

  async function loadAdmin(me) {
    var s = await loadStaff(me, "admin");
    s.ownSchools = s.schools;
    var schools = rows(await sb().from("schools").select("id,name,type,city,country").order("name"), "schools");
    var subs = rows(await sb().from("subscriptions").select("id,school_id,plan_type,status,addons,trial_ends_at").not("school_id", "is", null), "subscriptions");
    s.allSchools = schools.map(function (x) {
      var mine = subs.filter(function (u) { return u.school_id === x.id; });
      var live = mine.find(function (u) { return u.status === "active" || u.status === "trial"; }) || mine[0] || null;
      return { id: x.id, name: x.name, type: x.type, city: x.city, country: x.country,
        sub: live ? { id: live.id, status: live.status, addons: live.addons || [] } : null,
        gemmanti: !!(live && (live.addons || []).indexOf("gemmanti") >= 0) };
    });
    return s;
  }

  async function load() {
    var who = await whoAmI();
    if (!who.profile) return who;
    var p = who.profile;
    var me = { id: p.id, name: p.full_name || [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email || "You", role: p.role };
    if (!who.role) return { unsupported: true, parentAccount: p.role === "parent", me: me };
    var state;
    if (who.role === "admin") state = await loadAdmin(me);
    else if (who.role === "pupil") state = await loadPupil(me);
    else state = await loadStaff(me, who.role);
    return { state: state };
  }

  /* ---------- homework (homework table, gemmanti_homework migration) ---------- */
  function hwFrom(r) {
    return { set: r.set_acts || [], status: r.status, resp: r.responses || {}, marks: r.marks || {}, seen: !!r.seen,
      at: day(r.set_at), handedAt: r.handed_in_at ? day(r.handed_in_at) : null, markedAt: r.marked_at ? day(r.marked_at) : null };
  }
  /* Staff: every homework row for the class. Missing table: no homework shown. */
  async function homeworkRecords(childIds, learners) {
    try {
      var r = await sb().from("homework").select("*").in("child_id", childIds);
      if (r.error) return;
      (r.data || []).forEach(function (x) { var L = learners[x.child_id]; if (!L) return; L.homework = L.homework || {}; L.homework[x.code] = hwFrom(x); });
    } catch (e) { /* no homework */ }
  }
  /* A student signed in with their own login: only their own homework. */
  async function loadPupil(me) {
    var s = baseState(me, "pupil");
    var c = await sb().from("children").select("*").eq("pupil_user_id", me.id).limit(1).maybeSingle();
    if (c.error || !c.data) return Object.assign(s, { learners: {}, route: { view: "hwlist" } });
    var lv = await levelNumbers([c.data.current_level_id]);
    var L = learnerFrom(c.data, null, lv[c.data.current_level_id], {});
    L.homework = {};
    var h = await sb().rpc("homework_my");
    if (!h.error) (h.data || []).forEach(function (x) { L.homework[x.code] = hwFrom(x); });
    s.learners = {}; s.learners[L.id] = L; s.personaId = L.id; s.route = { view: "hwlist" };
    return s;
  }
  /* Teacher sets homework (the activities ticked). Work already started keeps its answers. */
  async function setHomework(childIds, code, acts, meId) {
    var ex = await sb().from("homework").select("child_id,status").eq("code", code).in("child_id", childIds);
    if (ex.error) throw ex.error;
    var started = {}; (ex.data || []).forEach(function (x) { started[x.child_id] = x.status; });
    var fresh = childIds.filter(function (id) { return !started[id] || started[id] === "set"; });
    var going = childIds.filter(function (id) { return started[id] && started[id] !== "set"; });
    if (fresh.length) {
      var r1 = await sb().from("homework").upsert(fresh.map(function (id) { return { child_id: id, code: code, set_acts: acts, status: "set", responses: {}, marks: {}, seen: false, set_by: meId || null, set_at: new Date().toISOString(), updated_at: new Date().toISOString() }; }), { onConflict: "child_id,code" });
      if (r1.error) throw r1.error;
    }
    if (going.length) {
      var r2 = await sb().from("homework").update({ set_acts: acts, updated_at: new Date().toISOString() }).eq("code", code).in("child_id", going);
      if (r2.error) throw r2.error;
    }
  }
  async function markHomework(childId, code, marks, meId) {
    var r = await sb().from("homework").update({ marks: marks || {}, status: "marked", seen: false, marked_at: new Date().toISOString(), marked_by: meId || null, updated_at: new Date().toISOString() })
      .eq("child_id", childId).eq("code", code).select("child_id");
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error("not allowed");
  }
  /* The student saves their answers, or hands in. */
  async function saveHomework(code, resp, handIn) {
    var r = await sb().rpc("homework_save", { p_code: code, p_responses: resp || {}, p_hand_in: !!handIn });
    if (r.error) throw r.error;
    return r.data;
  }
  async function seenHomework(code) { try { await sb().rpc("homework_seen", { p_code: code }); } catch (e) { /* ignore */ } }

  /* Reading done in the main Haaraya library, under the pupil's own login.
     Same tables the website saves to: reading_progress and reading_check_results. */
  async function libraryReading(childIds, learners) {
    try {
      var all = await Promise.all([
        sb().from("reading_progress").select("child_id,status,current_page,completed_at,updated_at,times_read,book:books(book_code,title,level)").in("child_id", childIds),
        sb().from("reading_check_results").select("child_id,book_code,passed,score,total,created_at").in("child_id", childIds).order("created_at", { ascending: false })
      ]);
      var rp = all[0].error ? [] : all[0].data || [], rc = all[1].error ? [] : all[1].data || [];
      childIds.forEach(function (id) { if (learners[id]) learners[id].lib = { done: [], now: null, checks: {}, last: 0 }; });
      rp.forEach(function (r) {
        var L = learners[r.child_id]; if (!L || !r.book) return;
        var lvl = parseInt(String(r.book.level || "").replace(/\D+/g, ""), 10) || 0;
        var b = { code: r.book.book_code, title: r.book.title || r.book.book_code, level: lvl, page: r.current_page || 0,
          when: Date.parse(r.completed_at || r.updated_at || "") || 0, times: r.times_read || 0 };
        L.lib.last = Math.max(L.lib.last, Date.parse(r.updated_at || "") || 0);
        if (r.status === "completed" || r.completed_at) L.lib.done.push(b);
        else if (!L.lib.now || b.when > L.lib.now.when) L.lib.now = b;
      });
      rc.forEach(function (r) {
        var L = learners[r.child_id]; if (!L || L.lib.checks[r.book_code]) return;   // newest first
        L.lib.checks[r.book_code] = { passed: !!r.passed, score: r.score, total: r.total };
      });
      childIds.forEach(function (id) { var L = learners[id]; if (L && L.lib) L.lib.done.sort(function (a, b) { return b.when - a.when; }); });
    } catch (e) { console.warn("[Gemmanti] library reading", e); }
  }

  /* Reading Benchmark results (benchmark_results), newest first. Given on the
     Haaraya Benchmarks page; readable by the pupil's teacher and school admin. */
  async function benchmarkResults(childIds, learners) {
    childIds.forEach(function (id) { if (learners[id]) learners[id].bench = []; });
    var r = await sb().from("benchmark_results").select("*").in("child_id", childIds).order("given_at", { ascending: false });
    if (r.error) return;
    r.data.forEach(function (x) { if (learners[x.child_id]) learners[x.child_id].bench.push(x); });
  }

  /* Pupil logins (username + PIN), readable by the pupil's teacher and school admin. */
  async function pupilLogins(childIds, learners) {
    var r = await sb().from("pupil_logins").select("child_id,username,pin,locked_until").in("child_id", childIds);
    if (r.error) return;
    r.data.forEach(function (x) { if (learners[x.child_id]) learners[x.child_id].login = { username: x.username, pin: x.pin, locked: !!(x.locked_until && Date.parse(x.locked_until) > Date.now()) }; });
  }
  async function pupilAccounts(body) {
    var r = await sb().functions.invoke("pupil-accounts", { body: body });
    if (r.error) {
      var msg = r.error.message;
      try { var j = r.error.context && await r.error.context.json(); if (j && j.error) msg = j.error; } catch (e) {}
      throw new Error(msg);
    }
    return (r.data && r.data.logins) || [];
  }
  function ensureLogins(childIds) { return pupilAccounts({ action: "ensure", child_ids: childIds }); }
  async function resetPin(childId) { var l = await pupilAccounts({ action: "reset", child_id: childId }); return l[0] || null; }

  /* ---------- writes ---------- */
  async function saveWork(childId, code, rec, handingIn) {
    var row = { child_id: childId, book_code: code, responses: rec.resp || {}, reads_done: rec.reads || [],
      status: rec.status === "handed_in" || rec.status === "reviewed" ? "handed_in" : "in_progress" };
    if (handingIn) row.handed_in_at = new Date().toISOString();
    var r = await sb().from("worksheet_responses").upsert(row, { onConflict: "child_id,book_code" });
    if (r.error) throw r.error;
  }

  async function saveReview(childId, code, rec) {
    var r1 = await sb().from("worksheet_reviews").upsert({
      child_id: childId, book_code: code, ratings: rec.ratings || {}, help_level: HELP_TO_DB[rec.help] || null,
      reviewed_at: new Date().toISOString()
    }, { onConflict: "child_id,book_code" });
    if (r1.error) throw r1.error;
    if (rec.note != null) {
      var r2 = await sb().from("worksheet_teacher_notes").upsert({ child_id: childId, book_code: code, note: rec.note || "" }, { onConflict: "child_id,book_code" });
      if (r2.error) throw r2.error;
    }
  }

  async function setGemmanti(sub, on) {
    var addons = (sub.addons || []).filter(function (a) { return a !== "gemmanti"; });
    if (on) addons.push("gemmanti");
    var r = await sb().from("subscriptions").update({ addons: addons }).eq("id", sub.id).select("id,addons");
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error("not allowed");
    return r.data[0].addons;
  }

  async function setShowScores(classId, on) {
    var r = await sb().from("classrooms").update({ show_scores: !!on }).eq("id", classId).select("id,show_scores");
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error("not allowed");
    return r.data[0].show_scores;
  }

  /* SPaG practice: every game a pupil has finished (spag_practice.sql). Missing table: nothing shown. */
  async function spagPractice(childIds, learners) {
    var r = await sb().from("spag_practice").select("child_id,week_id,game,score,total,created_at").in("child_id", childIds).order("created_at", { ascending: false });
    if (r.error) return;
    r.data.forEach(function (x) { var L = learners[x.child_id]; if (!L) return; (L.spag = L.spag || []).push({ week: x.week_id, game: x.game, score: x.score, total: x.total, at: x.created_at }); });
  }
  async function setSpagWeek(classId, week) {
    var r = await sb().rpc("spag_set_class_week", { p_class: classId, p_week: week || "" });
    if (r.error) throw r.error;
    return r.data;
  }
  /* Save one finished game. childId null: the signed-in pupil's own record. */
  async function saveSpag(childId, week, game, score, total) {
    var r = await sb().rpc("spag_save_practice", { p_child: childId || null, p_week: week, p_game: game, p_score: score, p_total: total });
    if (r.error) throw r.error;
    return r.data;
  }

  /* A pupil's own spelling week, when the teacher has given them one (spag_pupil_weeks.sql).
     Missing table: every pupil follows the class week. */
  async function spagOwnWeeks(childIds, learners) {
    var r = await sb().from("spag_pupil_weeks").select("child_id,week_id").in("child_id", childIds);
    if (r.error) return;
    r.data.forEach(function (x) { if (learners[x.child_id]) learners[x.child_id].spagOwn = x.week_id; });
  }
  /* Give pupils their own week (a week id), or put them back on the class week (empty). */
  async function setPupilSpag(childIds, week) {
    var r = await sb().rpc("spag_set_pupil_weeks", { p_children: childIds, p_week: week || "" });
    if (r.error) throw r.error;
    return r.data;
  }

  /* Book assignments: the same "assignments" table the Haaraya website uses for
     "read this next". A book's worksheet comes with the book. One row per pupil. */
  async function bookAssignments(childIds, learners) {
    var r = await sb().from("assignments").select("id,child_id,status,due_date,assigned_at,assignment_type,book:books(book_code,title,level)")
      .in("child_id", childIds).eq("status", "assigned").order("assigned_at", { ascending: false });
    if (r.error) { console.warn("[Gemmanti] assignments", r.error); return []; }
    return (r.data || []).filter(function (x) { return x.book && x.book.book_code && learners[x.child_id]; }).map(function (x) {
      var L = learners[x.child_id];
      return { id: x.id, live: true, classId: L.classId, type: "book", ref: x.book.book_code, title: x.book.title || x.book.book_code,
        level: parseInt(String(x.book.level || "").replace(/\D+/g, ""), 10) || 0,
        due: x.due_date || null, created: day(x.assigned_at), at: Date.parse(x.assigned_at || "") || 0, to: [x.child_id] };
    });
  }
  var bookIds = {};
  async function bookIdByCode(code) {
    if (bookIds[code]) return bookIds[code];
    var r = await sb().from("books").select("id").eq("book_code", code).limit(1).maybeSingle();
    if (r.error || !r.data) throw new Error("That book could not be found.");
    return (bookIds[code] = r.data.id);
  }
  /* Assign a book (and its worksheet) to pupils. An existing row for the same
     pupil and book is refreshed (new due date), never duplicated, as the website does. */
  async function assignBook(childIds, code, due, meId) {
    var bookId = await bookIdByCode(code);
    var nowIso = new Date().toISOString(), out = [];
    for (var i = 0; i < childIds.length; i++) {
      var kid = childIds[i];
      var ex = await sb().from("assignments").select("id").eq("child_id", kid).eq("book_id", bookId).limit(1).maybeSingle();
      if (ex.error) throw ex.error;
      var res;
      if (ex.data && ex.data.id) {
        res = await sb().from("assignments").update({ status: "assigned", assignment_type: "teacher", assigned_at: nowIso, due_date: due || null })
          .eq("id", ex.data.id).select("id").maybeSingle();
      } else {
        res = await sb().from("assignments").insert({ child_id: kid, book_id: bookId, assigned_by_user_id: meId || null,
          assignment_type: "teacher", status: "assigned", assigned_at: nowIso, due_date: due || null }).select("id").maybeSingle();
      }
      if (res.error) throw res.error;
      if (!res.data) throw new Error("not allowed");
      out.push(res.data.id);
    }
    return out;
  }
  async function unassign(ids) {
    var r = await sb().from("assignments").delete().in("id", ids).select("id");
    if (r.error) throw r.error;
    if (!r.data || r.data.length < ids.length) throw new Error("not allowed");
    return r.data.length;
  }
  /* Fresh assignments for a class's pupils, after a change. */
  async function reloadAssignments(learners) { return bookAssignments(Object.keys(learners), learners); }

  async function setShowLibrary(classId, on) {
    var r = await sb().from("classrooms").update({ show_library: !!on }).eq("id", classId).select("id,show_library");
    if (r.error) throw r.error;
    if (!r.data || !r.data.length) throw new Error("not allowed");
    return r.data[0].show_library;
  }

  /* The Haaraya book catalogue, for the pupils' library. Loaded once. */
  var SUPA = "https://laihhrkxnxzohaiiisou.supabase.co";
  function coverOf(p) {
    if (!p) return "";
    var raw = String(p).trim();
    if (/^(https?:|data:)/.test(raw)) return raw;
    if (/^(assets\/|thumbnails\/)/.test(raw)) return "../" + raw;
    if (raw.indexOf("/storage/v1/object/public/") === 0) return SUPA + raw;
    raw = raw.replace(/^\/+/, "").replace(/^book-assets\//, "").replace(/\.png$/i, ".webp");
    var u = SUPA + "/storage/v1/object/public/book-assets/" + encodeURI(raw);
    return window.haarayaArtUrl ? window.haarayaArtUrl(u) : u;
  }
  var bookList = null;
  function books() {
    if (bookList) return bookList;
    bookList = sb().from("books").select("book_code,title,level,strand,cover_image_path").range(0, 4999).then(function (r) {
      if (r.error) throw r.error;
      return (r.data || []).filter(function (b) { return b.book_code; }).map(function (b) {
        var m = String(b.level || "").match(/\d+/);
        return { id: b.book_code, t: b.title || b.book_code, l: m ? +m[0] : 0, s: b.strand || "", img: coverOf(b.cover_image_path) };
      }).sort(function (a, b) { return a.l - b.l || a.t.localeCompare(b.t); });
    }).catch(function (e) { bookList = null; throw e; });
    return bookList;
  }

  async function setFamilyEmail(childId, email) {
    var v = String(email || "").trim() || null;
    var r = await sb().from("school_pupil_contacts").upsert({ child_id: childId, family_email: v }, { onConflict: "child_id" });
    if (r.error) throw r.error;
    return v || "";
  }

  // Emails each family its child's report. The server checks who may send and
  // reads the ratings itself; the catalogue only supplies worksheet titles.
  async function emailReports(classId, childIds) {
    var cat = {};
    (window.HLWS ? HLWS.list() : []).forEach(function (w) { cat[w.code] = { title: w.title, level: w.level, strand: w.strand }; });
    var r = await sb().functions.invoke("gemmanti-report-email", { body: { class_id: classId, child_ids: childIds, catalogue: cat } });
    if (r.error) throw r.error;
    return r.data || {};
  }

  async function signOut() { try { await window.HaarayaAuth.signOut(); } catch (e) {} }

  window.HLLive = { demo: DEMO, load: load, setHomework: setHomework, markHomework: markHomework, saveHomework: saveHomework, seenHomework: seenHomework, saveWork: saveWork, saveReview: saveReview, setGemmanti: setGemmanti, setShowScores: setShowScores, setShowLibrary: setShowLibrary, setSpagWeek: setSpagWeek, saveSpag: saveSpag, setPupilSpag: setPupilSpag, assignBook: assignBook, unassign: unassign, reloadAssignments: reloadAssignments, books: books, setFamilyEmail: setFamilyEmail, emailReports: emailReports, ensureLogins: ensureLogins, resetPin: resetPin, signOut: signOut };
})();

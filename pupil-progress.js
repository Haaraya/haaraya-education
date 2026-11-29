/* ============================================================================
   Haaraya — one pupil's reading progress, for their teacher and school admin.
   Used by the website's teacher and school dashboards and by Gemmanti.

   HaarayaPupilProgress.load(childId) returns:
     books: every book the pupil has opened in the library, newest first, with
            title, level, status, where they stopped, times read, dates, and
            the reading check: tries, best score, passed or not, last try.
     now:   the book they are reading now (not finished), or null.
     bench: Reading Benchmark results, newest first.
   Reads only; every read goes through the database's access rules.

   Where they stopped: the reader saves the screen number. Screens run:
   front cover, About this book, the story pages, back cover, reading check.
   ============================================================================ */
(function () {
  "use strict";
  function sb() { return window.HaarayaSupabase || null; }
  function lvl(v) { var m = String(v || "").match(/\d+/); return m ? +m[0] : 0; }

  function where(screen, pages, done) {
    if (done) return "Finished";
    var s = Number(screen) || 0;
    if (!pages) return s ? "Screen " + s : "Front cover";
    if (s <= 0) return "Front cover";
    if (s === 1) return "About this book";
    if (s <= pages + 1) return "Page " + (s - 1) + " of " + pages;
    if (s === pages + 2) return "Back cover";
    return "Reading check";
  }

  async function load(childId) {
    var c = sb(); if (!c || !childId) return { books: [], now: null, bench: [] };
    var all = await Promise.all([
      c.from("reading_progress").select("status,current_page,started_at,completed_at,times_read,updated_at,book_id,book:books(book_code,title,level,strand)").eq("child_id", childId),
      c.from("reading_check_results").select("book_code,passed,score,total,created_at").eq("child_id", childId).order("created_at", { ascending: true }),
      c.from("benchmark_results").select("*").eq("child_id", childId).order("given_at", { ascending: false })
    ]);
    var rp = all[0].data || [], rc = all[1].data || [], bench = all[2].error ? [] : (all[2].data || []);

    // Pages per book, as the reader shows them (covers, About and the reading check are extra).
    var ids = rp.map(function (r) { return r.book_id; }).filter(Boolean), pages = {};
    if (ids.length) {
      var bp = await c.from("book_pages").select("book_id").in("book_id", ids).range(0, 9999);
      (bp.data || []).forEach(function (p) { pages[p.book_id] = (pages[p.book_id] || 0) + 1; });
    }

    var checks = {};
    rc.forEach(function (r) {
      var k = checks[r.book_code] || (checks[r.book_code] = { tries: 0, best: null, total: r.total, passed: false, passedOnTry: null, last: null });
      k.tries++; k.last = r.created_at; if (r.total) k.total = r.total;
      if (k.best == null || (r.score || 0) > k.best) k.best = r.score || 0;
      if (r.passed && !k.passed) { k.passed = true; k.passedOnTry = k.tries; }
    });

    var seen = {};
    var books = rp.filter(function (r) { return r.book; }).map(function (r) {
      var code = r.book.book_code, done = r.status === "completed" || !!r.completed_at;
      seen[code] = true;
      return {
        code: code, title: r.book.title || code, level: lvl(r.book.level), strand: r.book.strand || "",
        done: done, screen: r.current_page || 0, pages: pages[r.book_id] || 0,
        where: where(r.current_page, pages[r.book_id] || 0, done),
        times: r.times_read || 0, started: r.started_at, finished: r.completed_at,
        last: r.updated_at || r.completed_at || r.started_at, check: checks[code] || null
      };
    });
    // Reading checks for books with no progress row (rare): still show them.
    Object.keys(checks).forEach(function (code) {
      if (!seen[code]) books.push({ code: code, title: code, level: lvl(code.split("-")[1]), done: false, where: "Reading check", times: 0, last: checks[code].last, check: checks[code] });
    });
    books.sort(function (a, b) { return (Date.parse(b.last || "") || 0) - (Date.parse(a.last || "") || 0); });
    var now = books.find(function (b) { return !b.done; }) || null;
    return { books: books, now: now, bench: bench };
  }

  function checkText(k) {
    if (!k) return "Not taken yet";
    var score = k.total ? k.best + "/" + k.total : String(k.best);
    if (k.passed) return "Passed · best " + score + " · " + (k.passedOnTry === 1 ? "first try" : "passed on try " + k.passedOnTry) + (k.tries > k.passedOnTry ? " (" + k.tries + " tries)" : "");
    return "Not passed yet · best " + score + " · " + k.tries + (k.tries === 1 ? " try" : " tries");
  }

  window.HaarayaPupilProgress = { load: load, checkText: checkText };
})();

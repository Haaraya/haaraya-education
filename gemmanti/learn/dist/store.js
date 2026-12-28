/* Gemmanti — local application state (simulated learning record). */
const HL_KEY = "gemmanti-demo-v2";
const D = window.HL_DATA;
function hlSeed() {
  const learners = {};
  D.LEARNERS.forEach(l => {
    learners[l.id] = JSON.parse(JSON.stringify(l));
  });
  return {
    v: 4,
    role: "learner",
    personaId: "amara",
    route: {
      view: "pick"
    },
    learners,
    assignments: D.ASSIGNMENTS.slice(),
    events: D.EVENTS.slice(),
    requests: D.REQUESTS.slice(),
    teachers: D.TEACHERS.slice(),
    classes: D.CLASSES.slice(),
    orgCollections: Object.fromEntries(Object.entries(D.ORG_STATS).map(([k, v]) => [k, v.collections.slice()])),
    adminUsers: D.ADMIN_USERS.slice(),
    toast: null
  };
}
function hlLoad() {
  let s = null;
  try {
    s = JSON.parse(localStorage.getItem(HL_KEY));
  } catch (e) {}
  if (!s || s.v !== 4) s = hlSeed();
  /* The demo has no admin persona. A browser that saved the old admin view goes back to the pupil picker. */
  if (s.role === "admin") {
    s.role = "learner";
    s.personaId = "amara";
    s.route = {
      view: "pick"
    };
  }
  /* ?demo=child opens the demo on the pupil picker; progress already made in this browser is kept. */
  if (/[?&]demo=(child|pupil)\b/.test(location.search)) {
    s.role = "learner";
    s.route = {
      view: "pick"
    };
  }
  /* Demo homework: Amara has her Home Link homework set, so the student side has something to show. */
  if (!s.hwSeed && s.learners && s.learners.amara && window.HLHW && window.HLHW.get("HL-TP-04-01")) {
    s.hwSeed = 1;
    const A = s.learners.amara;
    A.homework = A.homework || {};
    if (!A.homework["HL-TP-04-01"]) A.homework["HL-TP-04-01"] = {
      set: [1, 2, 3, 4],
      status: "set",
      resp: {},
      marks: {},
      at: new Date().toISOString().slice(0, 10)
    };
  }
  /* Demo due dates always count from today, even when this browser saved the demo weeks ago. */
  const fresh = Object.fromEntries(D.ASSIGNMENTS.map(a => [a.id, a]));
  s.assignments = (s.assignments || []).map(a => fresh[a.id] ? {
    ...a,
    due: fresh[a.id].due,
    created: fresh[a.id].created
  } : a);
  /* A teacher always starts on the class overview, not the page they last left. */
  if (s.role === "teacher" && !/[?&]view=/.test(location.search)) s.route = {
    view: "overview"
  };
  /* ?demo=teacher opens the demo class as its teacher; &view=teach opens a page of it. */
  if (/[?&]demo=teacher\b/.test(location.search)) {
    const v = new URLSearchParams(location.search).get("view");
    s.role = "teacher";
    s.route = {
      view: ["overview", "roster", "teach", "spag", "assignments", "worksheets", "reports"].includes(v) ? v : "overview"
    };
  }
  return s;
}
const HLStore = React.createContext(null);
const nowLabel = () => "Just now";
const hlToday = () => new Date().toISOString().slice(0, 10);
function HLProvider({
  children,
  initial
}) {
  const [state, setState] = React.useState(() => initial || hlLoad());
  /* Demo keeps its state in this browser; live state lives in the database. */
  React.useEffect(() => {
    if (state.live) return;
    const {
      toast,
      ...rest
    } = state;
    try {
      localStorage.setItem(HL_KEY, JSON.stringify(rest));
    } catch (e) {}
  }, [state]);
  /* Live saving: queue a save, then read the record from the latest state when it runs. */
  const latest = React.useRef(state);
  latest.current = state;
  const queue = React.useRef({});
  const hwTimers = React.useRef({});
  /* Each save reads the latest record when it runs. A failed save is tried once more,
     and anything waiting is sent at once if the page is hidden or closed, so no tap is lost. */
  const run = (k, retry) => {
    const q = queue.current[k];
    if (!q) return;
    clearTimeout(q.t);
    delete queue.current[k];
    const L = latest.current.learners[q.lid];
    const rec = L && L.worksheets && L.worksheets[q.code];
    if (!rec) return;
    const p = q.kind === "review" ? HLLive.saveReview(q.lid, q.code, rec) : HLLive.saveWork(q.lid, q.code, rec, !!q.handIn);
    p.then(() => {
      if (q.kind === "review") toast("Record saved");else if (q.handIn) toast("Handed in");
    }).catch(e => {
      console.warn("Gemmanti save failed", e);
      if (!retry && !queue.current[k]) {
        queue.current[k] = {
          ...q
        };
        queue.current[k].t = setTimeout(() => run(k, true), 2000);
      } else toast("Couldn’t save. Check your connection and try again.");
    });
  };
  const save = (kind, lid, code, handIn) => {
    if (!latest.current.live || !window.HLLive) return;
    const k = kind + "|" + lid + "|" + code;
    const q = queue.current[k] || (queue.current[k] = {
      kind,
      lid,
      code
    });
    if (handIn) q.handIn = true;
    clearTimeout(q.t);
    q.t = setTimeout(() => run(k), kind === "work" && !handIn ? 300 : 60);
  };
  React.useEffect(() => {
    const flush = () => Object.keys(queue.current).forEach(k => run(k));
    const vis = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  const up = fn => setState(s => {
    const n = JSON.parse(JSON.stringify(s));
    fn(n);
    return n;
  });
  const toast = msg => {
    up(s => {
      s.toast = {
        msg,
        id: Date.now()
      };
    });
    setTimeout(() => setState(s => ({
      ...s,
      toast: null
    })), 2600);
  };
  const first = n => n.split(" ")[0];
  const actions = {
    go: (view, params = {}) => {
      up(s => {
        s.route = {
          view,
          ...params
        };
      });
      window.scrollTo(0, 0);
    },
    setRole: (role, personaId) => up(s => {
      s.role = role;
      if (personaId) s.personaId = personaId;
      s.route = {
        view: role === "learner" ? "home" : "overview"
      };
    }),
    setWorkAhead: (lid, on) => {
      up(s => {
        s.learners[lid].workAhead = !!on;
      });
      toast(on ? "Work ahead is on" : "Work ahead is off");
    },
    lessonSave: (lid, lessonId, patch) => up(s => {
      const L = s.learners[lid];
      const r = L.lessons[lessonId] || (L.lessons[lessonId] = {
        status: "not_started",
        step: 0,
        attempts: []
      });
      if (r.status === "not_started") r.status = "in_progress";
      Object.assign(r, patch);
      L.lastActive = 0;
    }),
    lessonAttempt: (lid, lessonId, score, total, answers) => {
      const pass = score >= D.LESSON.passMark;
      up(s => {
        const L = s.learners[lid];
        const r = L.lessons[lessonId] || (L.lessons[lessonId] = {
          status: "in_progress",
          step: 0,
          attempts: []
        });
        r.attempts.push({
          score,
          total,
          pass,
          date: "2026-10-26",
          answers
        });
        r.step = 5;
        r.status = pass ? "complete" : "in_progress";
        L.lastActive = 0;
        L.weekly[L.weekly.length - 1] += 1;
        L.skills.seq = Math.round((L.skills.seq + Math.round(score / total * 100)) / 2);
        L.skills.comp = Math.min(99, L.skills.comp + (pass ? 3 : 0));
        if (pass && !r.counted) {
          r.counted = true;
          L.levelPct = Math.min(100, L.levelPct + 12);
          if (!L.achievements.includes("order-finder")) L.achievements.push("order-finder");
        }
        s.events.unshift({
          at: nowLabel(),
          who: first(L.name),
          text: `${pass ? "passed" : "attempted"} Steps in Order · ${score}/${total}`,
          classId: L.classId,
          live: true
        });
      });
    },
    readSave: (lid, bookId, page, pages) => up(s => {
      const L = s.learners[lid];
      const prev = L.reading[bookId];
      L.reading[bookId] = {
        page,
        pages,
        done: prev && prev.done || false,
        at: "2026-10-26"
      };
      L.lastActive = 0;
    }),
    readFinish: (lid, book) => up(s => {
      const L = s.learners[lid];
      L.reading[book.id] = {
        page: book.pages,
        pages: book.pages,
        done: true,
        at: "2026-10-26"
      };
      if (!L.booksDone.includes(book.id)) {
        L.booksDone.unshift(book.id);
        L.levelPct = Math.min(100, L.levelPct + 4);
        s.events.unshift({
          at: nowLabel(),
          who: first(L.name),
          text: `finished ${book.t}`,
          classId: L.classId,
          live: true
        });
      }
    }),
    wsResp: (lid, code, id, val) => up(s => {
      const L = s.learners[lid];
      L.worksheets = L.worksheets || {};
      const r = L.worksheets[code] || (L.worksheets[code] = {
        status: "in_progress",
        resp: {},
        reads: [],
        at: hlToday()
      });
      if (r.status === "not_started") r.status = "in_progress";
      r.resp[id] = val;
      L.lastActive = 0;
    }) || save("work", lid, code),
    wsReads: (lid, code, reads) => up(s => {
      const L = s.learners[lid];
      L.worksheets = L.worksheets || {};
      const r = L.worksheets[code] || (L.worksheets[code] = {
        status: "in_progress",
        resp: {},
        reads: [],
        at: hlToday()
      });
      r.reads = reads;
    }) || save("work", lid, code),
    wsHandIn: (lid, code) => {
      up(s => {
        const L = s.learners[lid];
        const r = L.worksheets[code];
        if (!r) return;
        r.status = "handed_in";
        r.handedAt = hlToday();
        if (L.weekly.length) L.weekly[L.weekly.length - 1] += 1;
        s.events.unshift({
          at: nowLabel(),
          who: first(L.name),
          text: `handed in the ${HLWS.get(code).title} worksheet`,
          classId: L.classId,
          live: true
        });
      });
      save("work", lid, code, true);
    },
    wsReview: (lid, code, rec) => {
      up(s => {
        const L = s.learners[lid];
        L.worksheets = L.worksheets || {};
        const r = L.worksheets[code] || (L.worksheets[code] = {
          status: "not_started",
          resp: {},
          reads: []
        });
        Object.assign(r, rec, {
          status: "reviewed",
          reviewedAt: hlToday(),
          seen: false
        });
      });
      if (latest.current.live) save("review", lid, code);else toast("Record saved");
    },
    /* Homework: set, answer, hand in, mark. Stored on the student as L.homework[code].
       Demo: kept in this browser. Live: saved to the homework table (HLLive). */
    hwSet: (lids, code, acts) => {
      up(s => {
        lids.forEach(id => {
          const L = s.learners[id];
          L.homework = L.homework || {};
          const r = L.homework[code];
          L.homework[code] = r && r.status !== "set" ? {
            ...r,
            set: acts
          } : {
            set: acts,
            status: "set",
            resp: {},
            marks: {},
            at: hlToday()
          };
        });
      });
      if (latest.current.live && window.HLLive) HLLive.setHomework(lids, code, acts, latest.current.me && latest.current.me.id).then(() => toast("Homework set")).catch(e => {
        console.warn(e);
        toast("Couldn’t set the homework. Try again.");
      });else toast("Homework set");
    },
    hwResp: (lid, code, id, val) => {
      up(s => {
        const r = s.learners[lid].homework[code];
        if (!r) return;
        if (r.status === "set") r.status = "in_progress";
        r.resp = {
          ...r.resp,
          [id]: val
        };
      });
      if (latest.current.live && window.HLLive) {
        const k = "hw|" + code;
        clearTimeout(hwTimers.current[k]);
        hwTimers.current[k] = setTimeout(() => {
          const r = latest.current.learners[lid].homework[code];
          HLLive.saveHomework(code, r.resp, false).catch(e => {
            console.warn(e);
            toast("Couldn’t save. Check your connection.");
          });
        }, 1200);
      }
    },
    hwHandIn: (lid, code) => {
      up(s => {
        const L = s.learners[lid];
        const r = L.homework[code];
        if (!r) return;
        r.status = "handed_in";
        r.handedAt = hlToday();
        if (s.events) s.events.unshift({
          at: nowLabel(),
          who: first(L.name),
          text: `handed in the ${window.HLHW.get(code).title} homework`,
          classId: L.classId,
          live: true
        });
      });
      if (latest.current.live && window.HLLive) {
        clearTimeout(hwTimers.current["hw|" + code]);
        const r = latest.current.learners[lid].homework[code];
        HLLive.saveHomework(code, r.resp, true).then(() => toast("Homework handed in")).catch(e => {
          console.warn(e);
          up(s => {
            s.learners[lid].homework[code].status = "in_progress";
          });
          toast("Couldn’t hand in. Check your connection and try again.");
        });
      } else toast("Homework handed in");
    },
    hwMark: (lid, code, marks) => {
      up(s => {
        const r = s.learners[lid].homework[code];
        if (!r) return;
        r.marks = marks;
        r.status = "marked";
        r.markedAt = hlToday();
        r.seen = false;
      });
      if (latest.current.live && window.HLLive) HLLive.markHomework(lid, code, marks, latest.current.me && latest.current.me.id).then(() => toast("Marks saved")).catch(e => {
        console.warn(e);
        toast("Couldn’t save the marks. Try again.");
      });else toast("Marks saved");
    },
    hwSeen: (lid, code) => {
      up(s => {
        const r = s.learners[lid].homework[code];
        if (r) r.seen = true;
      });
      if (latest.current.live && window.HLLive) HLLive.seenHomework(code);
    },
    wsSeen: (lid, code) => up(s => {
      const r = s.learners[lid].worksheets[code];
      if (r) r.seen = true;
    }),
    addAssignment: a => {
      up(s => {
        s.assignments.unshift({
          id: "a" + Date.now(),
          created: "2026-10-26",
          ...a
        });
      });
      toast("Assignment sent");
    },
    removeAssignment: id => up(s => {
      s.assignments = s.assignments.filter(a => a.id !== id);
    }),
    addRequest: r => {
      up(s => {
        s.requests.unshift({
          id: "r" + Date.now(),
          status: "Received",
          date: "2026-10-26",
          ...r
        });
      });
      toast("Request sent to the Haaraya content team");
    },
    addTeacher: t => {
      up(s => {
        s.teachers.push({
          id: "t" + Date.now(),
          schoolId: "gf",
          classes: [],
          ...t
        });
      });
      toast("Teacher invited");
    },
    assignTeacher: (classId, teacherId) => up(s => {
      const c = s.classes.find(c => c.id === classId);
      c.teacherId = teacherId;
      s.teachers.forEach(t => {
        t.classes = t.classes.filter(x => x !== classId);
        if (t.id === teacherId) t.classes.push(classId);
      });
    }),
    addClass: c => {
      up(s => {
        const id = "c" + Date.now();
        s.classes.push({
          id,
          size: 0,
          ...c
        });
      });
      toast("Class created");
    },
    enroll: (name, classId) => {
      up(s => {
        const id = "n" + Date.now();
        const c = s.classes.find(c => c.id === classId);
        s.learners[id] = {
          id,
          name,
          classId,
          schoolId: "gf",
          level: c.expected,
          levelPct: 0,
          lastActive: 99,
          weekly: Array(10).fill(0),
          booksDone: [],
          reading: {},
          lessons: {},
          achievements: [],
          skills: {
            phonics: 0,
            sight: 0,
            vocab: 0,
            comp: 0,
            seq: 0
          },
          isNew: true
        };
      });
      toast(`${name} enrolled`);
    },
    setClassLibrary: (classId, on) => {
      const flip = v => up(s => {
        const c = s.classes.find(c => c.id === classId);
        if (c) c.showLibrary = v;
      });
      flip(on);
      if (latest.current.live && window.HLLive) HLLive.setShowLibrary(classId, on).then(() => toast(on ? "Students can open the library" : "The library is closed for this class")).catch(e => {
        console.warn(e);
        flip(!on);
        toast("Couldn’t change it. Try again.");
      });
    },
    setClassSpag: (classId, week) => {
      const c0 = (latest.current.classes || []).find(c => c.id === classId);
      const was = c0 ? c0.spagWeek || null : null;
      const flip = v => up(s => {
        const c = s.classes.find(c => c.id === classId);
        if (c) c.spagWeek = v;
      });
      flip(week);
      if (latest.current.live && window.HLLive) HLLive.setSpagWeek(classId, week).then(() => toast(week ? "This week's spelling is set" : "This week's spelling is cleared")).catch(e => {
        console.warn(e);
        flip(was);
        toast("Couldn’t set it. Try again.");
      });else toast(week ? "This week's spelling is set" : "This week's spelling is cleared");
    },
    /* A pupil's own spelling week (week id), or back to the class week (null). */
    setPupilSpag: (ids, week) => {
      const was = {};
      ids.forEach(id => {
        const L = latest.current.learners[id];
        was[id] = L ? L.spagOwn || null : null;
      });
      const flip = f => up(s => {
        ids.forEach(id => {
          const L = s.learners[id];
          if (L) L.spagOwn = f(id);
        });
      });
      flip(() => week);
      const msg = week ? ids.length === 1 ? "Own spelling list set" : `Own spelling list set for ${ids.length} students` : ids.length === 1 ? "Back on the class spelling list" : `${ids.length} students back on the class spelling list`;
      if (latest.current.live && window.HLLive) HLLive.setPupilSpag(ids, week).then(() => toast(msg)).catch(e => {
        console.warn(e);
        flip(id => was[id]);
        toast("Couldn’t change it. Try again.");
      });else toast(msg);
    },
    /* Assign a book (its worksheet comes with it) to pupils: one assignment per pupil. */
    assignBook: async (classId, ids, code, title, due) => {
      const S = latest.current;
      if (S.live && window.HLLive) {
        try {
          await HLLive.assignBook(ids, code, due, S.me && S.me.id);
          const fresh = await HLLive.reloadAssignments(S.learners);
          up(s => {
            s.assignments = fresh;
          });
          toast(ids.length === 1 ? `${title} assigned` : `${title} assigned to ${ids.length} students`);
          return true;
        } catch (e) {
          console.warn(e);
          toast("Couldn’t assign it. Try again.");
          return false;
        }
      }
      up(s => {
        s.assignments = s.assignments.filter(a => !(a.type === "book" && a.ref === code && Array.isArray(a.to) && a.to.length === 1 && ids.includes(a.to[0])));
        ids.forEach((id, i) => s.assignments.unshift({
          id: "a" + Date.now() + i,
          classId,
          type: "book",
          ref: code,
          title,
          due: due || null,
          created: hlToday(),
          at: Date.now(),
          to: [id]
        }));
      });
      toast(ids.length === 1 ? `${title} assigned` : `${title} assigned to ${ids.length} students`);
      return true;
    },
    unassign: async ids => {
      const S = latest.current;
      if (S.live && window.HLLive) {
        try {
          await HLLive.unassign(ids);
        } catch (e) {
          console.warn(e);
          toast("Couldn’t remove it. Try again.");
          return false;
        }
      }
      up(s => {
        s.assignments = s.assignments.filter(a => !ids.includes(a.id));
      });
      toast("Assignment removed");
      return true;
    },
    addSpag: (lid, rec) => up(s => {
      const L = s.learners[lid];
      if (L) (L.spag = L.spag || []).unshift(rec);
    }),
    setClassScores: (classId, on) => {
      const flip = v => up(s => {
        const c = s.classes.find(c => c.id === classId);
        if (c) c.showScores = v;
      });
      flip(on);
      if (latest.current.live && window.HLLive) HLLive.setShowScores(classId, on).then(() => toast(on ? "Scores are on for this class" : "Scores are off for this class")).catch(e => {
        console.warn(e);
        flip(!on);
        toast("Couldn’t change it. Try again.");
      });
    },
    setFamilyEmail: async (lid, email) => {
      const v = await HLLive.setFamilyEmail(lid, email);
      up(s => {
        if (s.learners[lid]) s.learners[lid].familyEmail = v;
      });
      return v;
    },
    /* Pupil logins: create any missing ones, or give one pupil a new PIN. */
    ensureLogins: async ids => {
      const list = await HLLive.ensureLogins(ids);
      up(s => list.forEach(l => {
        if (l.username && s.learners[l.child_id]) s.learners[l.child_id].login = {
          username: l.username,
          pin: l.pin,
          locked: false
        };
      }));
      return list;
    },
    resetPin: async lid => {
      const l = await HLLive.resetPin(lid);
      if (l) up(s => {
        if (s.learners[lid]) s.learners[lid].login = {
          username: l.username,
          pin: l.pin,
          locked: false
        };
      });
      return l;
    },
    toggleCollection: (orgId, colId) => up(s => {
      const a = s.orgCollections[orgId];
      const i = a.indexOf(colId);
      i >= 0 ? a.splice(i, 1) : a.push(colId);
    }),
    toggleUser: id => up(s => {
      const u = s.adminUsers.find(u => u.id === id);
      u.active = !u.active;
    }),
    setUserRole: (id, role) => up(s => {
      s.adminUsers.find(u => u.id === id).role = role;
    }),
    toast,
    reset: () => {
      try {
        localStorage.removeItem(HL_KEY);
      } catch (e) {}
      setState(hlSeed());
    }
  };
  return /*#__PURE__*/React.createElement(HLStore.Provider, {
    value: {
      state,
      ...actions
    }
  }, children);
}
const useHL = () => React.useContext(HLStore);

/* Worksheet score from the section ratings: Not Yet 0, Developing 1, Secure 2,
   Beyond 2 plus a star. Not observed (–), absent (A) and blank sections are left
   out, so a child is never marked down for something nobody saw. Help is not
   part of the score. Returns null when nothing has been rated. */
const HL_POINTS = {
  NY: 0,
  D: 1,
  S: 2,
  B: 2
};
/* The worksheet score counts answers: right 1, partly right 1/2, not yet 0 (see HLWS.marksScore). */
function hlWsScore(rec, code) {
  const w = code && window.HLWS.get(code);
  const r = rec && rec.ratings || {};
  if (!w || !rec || rec.status === "not_started") return null;
  const m = window.HLWS.marksScore(w, rec.resp || {}, r.marks || {});
  return m.total || m.toMark ? {
    pts: m.got,
    max: m.total,
    pct: m.pct,
    toMark: m.toMark,
    star: Object.values(r).includes("B")
  } : null;
}
const hlHalf = n => (Math.floor(n) || (n % 1 ? "" : "0")) + (n % 1 ? "½" : "");
const hlScoreText = sc => !sc ? "—" : (sc.max ? `${hlHalf(sc.pts)}/${sc.max} · ${sc.pct}%` : "") + (sc.toMark ? `${sc.max ? " · " : ""}${sc.toMark} to mark` : "") + (sc.star ? " ★" : "");

/* Derived selectors */
const hlBook = id => D.BOOKS.find(b => b.id === id);
const hlWsRec = (L, code) => (L.worksheets || {})[code] || {
  status: "not_started",
  resp: {},
  reads: []
};
const hlClassLearners = (state, classId) => Object.values(state.learners).filter(l => l.classId === classId);
function hlLessonRec(L, id = D.LESSON_ID) {
  return L.lessons[id] || {
    status: "not_started",
    step: 0,
    attempts: []
  };
}
function hlBestAttempt(rec) {
  return rec.attempts.reduce((b, a) => !b || a.score > b.score ? a : b, null);
}
function hlLastAttempt(rec) {
  return rec.attempts[rec.attempts.length - 1] || null;
}
function hlAvgScore(L) {
  const all = Object.values(L.lessons).flatMap(r => r.attempts.length ? [hlLastAttempt(r)] : []);
  return all.length ? Math.round(all.reduce((s, a) => s + a.score / a.total, 0) / all.length * 100) : null;
}
function hlFlags(L, cls) {
  const f = [];
  const rec = hlLessonRec(L);
  const last = hlLastAttempt(rec);
  if (last && !last.pass) f.push("Below pass mark");
  if (L.lastActive >= 7 && L.lastActive < 99) f.push(`Inactive ${L.lastActive} days`);
  if (cls && !cls.mixed && L.level < cls.expected - 1) f.push("Below expected level");
  if (L.isNew) f.push("Not started");
  return f;
}
function hlAssignedFor(state, L) {
  return state.assignments.filter(a => a.classId === L.classId && (a.to === "all" || Array.isArray(a.to) && a.to.includes(L.id)));
}
function hlAssignStatus(L, a) {
  if (a.type === "lesson") {
    const r = hlLessonRec(L, a.ref);
    return r.status;
  }
  if (a.type === "worksheet") {
    const r = (L.worksheets || {})[a.ref];
    return !r ? "not_started" : r.status === "reviewed" || r.status === "handed_in" ? "complete" : "in_progress";
  }
  if (a.type === "book") {
    const r = L.reading[a.ref];
    return L.booksDone.includes(a.ref) ? "complete" : r ? "in_progress" : "not_started";
  }
  return "in_progress";
}
Object.assign(window, {
  hlWsScore,
  hlScoreText,
  hlHalf,
  HLProvider,
  useHL,
  hlBook,
  hlWsRec,
  hlClassLearners,
  hlLessonRec,
  hlBestAttempt,
  hlLastAttempt,
  hlAvgScore,
  hlFlags,
  hlAssignedFor,
  hlAssignStatus
});
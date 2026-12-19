function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Gemmanti — Worksheets page by reading group (Kaha, 7 December 2026).
   Pupils are grouped by the book they are on: the book assigned to them (a book's
   worksheet comes with it), else the worksheet they are working on, else the book
   they are reading in the library. Each group has its own downloads; the paper size
   is chosen once for the page. Spelling is set for the class, and any pupil can have
   their own spelling week. */

const WG_DATE = d => d ? new Date(d).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short"
}) : "";
function wgBook(code, title, level) {
  return hlBook(code) || {
    id: code,
    t: title || code,
    l: level || 0,
    s: "",
    img: HLWS.coverUrl(code)
  };
}
function wgSpagLabel(id) {
  const w = id && window.spWeek && spWeek(id);
  return w ? `Year ${w.y} · Week ${w.w}` : id || "";
}

/* Which book each pupil is on, and why. */
function wgPlace(state, L) {
  const asg = hlAssignedFor(state, L).filter(a => a.type === "book" || a.type === "worksheet").sort((a, b) => (b.at || Date.parse(b.created || "") || 0) - (a.at || Date.parse(a.created || "") || 0));
  const a = asg.find(x => hlAssignStatus(L, x) !== "complete") || asg[0];
  if (a) return {
    code: a.ref,
    title: a.title.replace(" · worksheet", ""),
    level: a.level,
    src: "assigned",
    due: a.due,
    asgId: Array.isArray(a.to) && a.to.length === 1 ? a.id : null
  };
  const recs = Object.entries(L.worksheets || {});
  const ws = recs.find(([, r]) => r.status === "in_progress") || recs.find(([, r]) => r.status === "handed_in");
  if (ws) {
    const w = HLWS.get(ws[0]);
    return {
      code: ws[0],
      title: w ? w.title : ws[0],
      level: w && w.level,
      src: "worksheet"
    };
  }
  const now = L.lib && L.lib.now;
  if (now) return {
    code: now.code,
    title: now.title,
    level: now.level,
    src: "library",
    page: now.page
  };
  return null;
}
function wgGroups(state, learners) {
  const g = {},
    none = [];
  learners.forEach(L => {
    const p = wgPlace(state, L);
    if (!p) {
      none.push({
        L
      });
      return;
    }
    const k = p.code;
    if (!g[k]) g[k] = {
      code: k,
      title: p.title,
      level: p.level || HLWS.get(k) && HLWS.get(k).level || 0,
      pupils: []
    };
    g[k].pupils.push({
      L,
      ...p
    });
  });
  const list = Object.values(g).sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));
  list.forEach(x => x.pupils.sort((a, b) => a.L.name.localeCompare(b.L.name)));
  none.sort((a, b) => a.L.name.localeCompare(b.L.name));
  return {
    list,
    none
  };
}
const WG_FILTERS = [["all", "All"], ["handed_in", "To record"], ["in_progress", "Working"], ["reviewed", "Recorded"], ["not_started", "Not started"]];
function TWorksheetGroups({
  cls,
  learners,
  showScores
}) {
  const {
    state
  } = useHL();
  const [f, setF] = React.useState("all");
  const [q, setQ] = React.useState("");
  const [assign, setAssign] = React.useState(null); // { ids, code }
  const [marking, setMarking] = React.useState(() => state.route.mark ? {
    code: state.route.mark,
    ids: [state.route.who]
  } : null); // { code, ids }; the demo tour opens one student's marking
  const [open, setOpen] = React.useState(null); // { id, code }
  const [guide, setGuide] = React.useState(null);
  const [own, setOwn] = React.useState(null);
  const [view, setView] = React.useState(() => {
    try {
      return new URLSearchParams(location.search).get("ws") === "all" ? "all" : "students";
    } catch (e) {
      return "students";
    }
  });
  const {
    list,
    none
  } = wgGroups(state, learners);
  const stOf = p => HLWS.get(p.code) ? hlWsRec(p.L, p.code).status : "not_started";
  const all = list.flatMap(g => g.pupils);
  const cnt = k => k === "all" ? learners.length : all.filter(p => stOf(p) === k).length + (k === "not_started" ? none.length : 0);
  const keep = p => (f === "all" || stOf(p) === f) && (!q.trim() || p.L.name.toLowerCase().includes(q.trim().toLowerCase()));
  React.useEffect(() => {
    if (all.some(p => stOf(p) === "handed_in")) setF("handed_in");
  }, [cls.id]);
  if (marking) return /*#__PURE__*/React.createElement(TWorksheets, {
    cls: cls,
    learners: learners.filter(l => marking.ids.includes(l.id)),
    showScores: showScores,
    initial: marking.code,
    onBack: () => setMarking(null)
  });
  const viewSwitch = /*#__PURE__*/React.createElement("div", {
    className: "seg wg-view",
    role: "group",
    "aria-label": "Show"
  }, [["students", "By student"], ["all", "All worksheets"]].map(([k, l]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: view === k ? "on" : "",
    "aria-pressed": view === k,
    onClick: () => setView(k)
  }, l)));
  if (view === "all") return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "ph-h"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, "Worksheets"), /*#__PURE__*/React.createElement("p", null, "Every worksheet in the programme. Open one to look through it, print it, or assign the book.")), /*#__PURE__*/React.createElement("div", {
    className: "acts"
  }, /*#__PURE__*/React.createElement(PaperPick, null))), viewSwitch, /*#__PURE__*/React.createElement(WsLibrary, {
    onAssign: code => setAssign({
      ids: [],
      code
    }),
    openGuide: setGuide
  }), assign && /*#__PURE__*/React.createElement(AssignBookModal, {
    cls: cls,
    learners: learners,
    preset: assign,
    onClose: () => setAssign(null)
  }), guide && HLWS.get(guide) && /*#__PURE__*/React.createElement(WsGuide, {
    w: HLWS.get(guide),
    onClose: () => setGuide(null)
  }));
  const shownNone = none.filter(p => (f === "all" || f === "not_started") && (!q.trim() || p.L.name.toLowerCase().includes(q.trim().toLowerCase())));
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "ph-h"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, "Worksheets"), /*#__PURE__*/React.createElement("p", null, cls.name, " \xB7 ", learners.length, " student", learners.length === 1 ? "" : "s", " in ", list.length, " reading group", list.length === 1 ? "" : "s", " \xB7 ratings follow the Haaraya teacher guide")), /*#__PURE__*/React.createElement("div", {
    className: "acts"
  }, /*#__PURE__*/React.createElement(PaperPick, null), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: () => setAssign({
      ids: [],
      code: null
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "plus",
    s: 16
  }), "Assign a book"))), viewSwitch, /*#__PURE__*/React.createElement(SpagStrip, {
    cls: cls,
    learners: learners,
    openOwn: () => setOwn({
      ids: []
    })
  }), /*#__PURE__*/React.createElement("div", {
    className: "filters"
  }, /*#__PURE__*/React.createElement("input", {
    className: "hl-input s",
    placeholder: "Search students",
    value: q,
    onChange: e => setQ(e.target.value),
    "aria-label": "Search students"
  }), /*#__PURE__*/React.createElement("div", {
    className: "seg"
  }, WG_FILTERS.map(([k, l]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: f === k ? "on" : "",
    onClick: () => setF(k)
  }, l, " \xB7 ", cnt(k))))), /*#__PURE__*/React.createElement("div", {
    className: "wg-list"
  }, list.map(g => {
    const rows = g.pupils.filter(keep);
    if (!rows.length) return null;
    const w = HLWS.get(g.code);
    const toRec = g.pupils.filter(p => stOf(p) === "handed_in").length;
    return /*#__PURE__*/React.createElement("div", {
      className: "card wg",
      key: g.code
    }, /*#__PURE__*/React.createElement("div", {
      className: "wg-h"
    }, /*#__PURE__*/React.createElement("div", {
      className: "wg-cov"
    }, /*#__PURE__*/React.createElement(Cover, {
      book: wgBook(g.code, g.title, g.level)
    })), /*#__PURE__*/React.createElement("div", {
      className: "wg-t"
    }, /*#__PURE__*/React.createElement("div", {
      className: "eyebrow"
    }, "Level ", g.level || "—", " \xB7 ", g.code), /*#__PURE__*/React.createElement("h3", null, g.title), /*#__PURE__*/React.createElement("p", null, g.pupils.length, " student", g.pupils.length === 1 ? "" : "s", w ? "" : " · no worksheet for this book yet", toRec ? ` · ${toRec} to record` : "")), /*#__PURE__*/React.createElement("div", {
      className: "wg-acts"
    }, w && /*#__PURE__*/React.createElement("button", {
      className: "hl-btn sm " + (toRec ? "" : "ghost"),
      onClick: () => setMarking({
        code: g.code,
        ids: g.pupils.map(p => p.L.id)
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      n: "check",
      s: 15
    }), toRec ? `Record (${toRec})` : "Marking"), /*#__PURE__*/React.createElement(PrintMenu, {
      code: g.code,
      hasWs: !!w,
      openGuide: () => setGuide(g.code)
    }), /*#__PURE__*/React.createElement("button", {
      className: "hl-btn ghost sm",
      onClick: () => setAssign({
        ids: g.pupils.map(p => p.L.id),
        code: null
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      n: "plus",
      s: 15
    }), "Assign next book"))), /*#__PURE__*/React.createElement("div", {
      className: "tbl-wrap"
    }, /*#__PURE__*/React.createElement("table", {
      className: "tbl wg-tbl"
    }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Student"), /*#__PURE__*/React.createElement("th", null, "On this book because"), w && /*#__PURE__*/React.createElement("th", null, "Worksheet"), /*#__PURE__*/React.createElement("th", null, "Spelling"), /*#__PURE__*/React.createElement("th", null))), /*#__PURE__*/React.createElement("tbody", null, rows.map(p => /*#__PURE__*/React.createElement("tr", {
      key: p.L.id
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "who"
    }, /*#__PURE__*/React.createElement(Avatar, {
      name: p.L.name,
      size: "sm"
    }), p.L.name)), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(WgWhy, {
      p: p
    })), w && /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(WsStatus, {
      s: stOf(p)
    })), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(WgSpell, {
      L: p.L,
      cls: cls
    })), /*#__PURE__*/React.createElement("td", {
      className: "c wg-row-acts"
    }, w && /*#__PURE__*/React.createElement("button", {
      className: "hl-btn sm " + (stOf(p) === "handed_in" ? "" : "ghost"),
      onClick: () => setOpen({
        id: p.L.id,
        code: g.code
      })
    }, stOf(p) === "reviewed" ? "Open" : "Record"), /*#__PURE__*/React.createElement("button", {
      className: "hl-btn quiet sm",
      onClick: () => setAssign({
        ids: [p.L.id],
        code: null
      })
    }, "Change book"))))))));
  }), shownNone.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "card wg wg-none"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wg-h"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wg-t"
  }, /*#__PURE__*/React.createElement("h3", null, "Not on a book yet"), /*#__PURE__*/React.createElement("p", null, "No book assigned, no worksheet started and nothing being read in the library.")), /*#__PURE__*/React.createElement("div", {
    className: "wg-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn sm",
    onClick: () => setAssign({
      ids: shownNone.map(p => p.L.id),
      code: null
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "plus",
    s: 15
  }), "Assign a book"))), /*#__PURE__*/React.createElement("div", {
    className: "wg-chips"
  }, shownNone.map(p => /*#__PURE__*/React.createElement("button", {
    key: p.L.id,
    className: "wg-chip",
    onClick: () => setAssign({
      ids: [p.L.id],
      code: null
    })
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: p.L.name,
    size: "sm"
  }), p.L.name)))), !list.some(g => g.pupils.some(keep)) && !shownNone.length && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No students here.")), /*#__PURE__*/React.createElement("p", {
    className: "ws-legend"
  }, "A student is grouped by the book assigned to them; if none, by the worksheet they are working on; if none, by the book they are reading in the library. A book's worksheet comes with the book."), assign && /*#__PURE__*/React.createElement(AssignBookModal, {
    cls: cls,
    learners: learners,
    preset: assign,
    onClose: () => setAssign(null)
  }), open && state.learners[open.id] && /*#__PURE__*/React.createElement(WsReview, {
    L: state.learners[open.id],
    code: open.code,
    onClose: () => setOpen(null)
  }), guide && HLWS.get(guide) && /*#__PURE__*/React.createElement(WsGuide, {
    w: HLWS.get(guide),
    onClose: () => setGuide(null)
  }), own && /*#__PURE__*/React.createElement(OwnSpellingModal, {
    cls: cls,
    learners: learners,
    preset: own,
    onClose: () => setOwn(null)
  }));
}
function WgWhy({
  p
}) {
  if (p.src === "assigned") return /*#__PURE__*/React.createElement("span", {
    className: "lib-line"
  }, /*#__PURE__*/React.createElement("b", null, "Assigned"), p.due ? /*#__PURE__*/React.createElement("span", null, "Due ", WG_DATE(p.due)) : /*#__PURE__*/React.createElement("span", {
    className: "lib-none"
  }, "No due date"));
  if (p.src === "worksheet") return /*#__PURE__*/React.createElement("span", {
    className: "lib-line"
  }, /*#__PURE__*/React.createElement("b", null, "Worksheet started"), /*#__PURE__*/React.createElement("span", {
    className: "lib-none"
  }, "Not assigned"));
  return /*#__PURE__*/React.createElement("span", {
    className: "lib-line"
  }, /*#__PURE__*/React.createElement("b", null, "Reading in the library"), p.page ? /*#__PURE__*/React.createElement("span", null, "Page ", p.page) : null);
}
function WgSpell({
  L,
  cls
}) {
  if (L.spagOwn) return /*#__PURE__*/React.createElement("span", {
    className: "wg-own",
    title: "This student has their own spelling list"
  }, "Own list \xB7 ", wgSpagLabel(L.spagOwn));
  return /*#__PURE__*/React.createElement("span", {
    className: "lib-none"
  }, cls.spagWeek ? "Class list" : "No week set");
}

/* All worksheets: every book that has a worksheet, to look through, print or assign. */
const WL_KINDS = [["worksheet", "Student Worksheet"], ["homelink", "Home Link Sheet"], ["materials", "Lesson Materials"], ["guide", "Teacher’s Lesson Guide"]];
function WsLibrary({
  onAssign,
  openGuide
}) {
  const {
    books,
    err
  } = useTgBooks();
  const [q, setQ] = React.useState("");
  const [lvl, setLvl] = React.useState("all");
  const [strand, setStrand] = React.useState("all");
  const [show, setShow] = React.useState(null); // { code, kind, title }
  if (err) return /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "The worksheets couldn\u2019t load. Check the connection and try again.");
  if (!books) return /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Loading worksheets\u2026");
  const has = b => b.wsPdf || !!HLWS.get(b.id);
  const all = books.filter(has);
  if (!all.length) return /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Worksheets are part of Gemmanti. Ask your school admin to switch it on for your school.");
  const levels = [...new Set(all.map(b => b.l))].sort((a, b) => a - b);
  const strands = [...new Set(all.map(b => b.s).filter(Boolean))].sort();
  const n = x => String(x || "").toLowerCase(),
    t = n(q.trim());
  const shown = all.filter(b => (lvl === "all" || String(b.l) === lvl) && (strand === "all" || b.s === strand) && (!t || n(b.t).includes(t) || n(b.id).includes(t) || n(b.k).includes(t))).sort((a, b) => a.l - b.l || a.id.localeCompare(b.id, "en", {
    numeric: true
  }));
  const byLevel = levels.map(l => [l, shown.filter(b => b.l === l)]).filter(([, bs]) => bs.length);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "filters"
  }, /*#__PURE__*/React.createElement("input", {
    className: "hl-input s",
    placeholder: "Search titles, codes or sounds",
    value: q,
    onChange: e => setQ(e.target.value),
    "aria-label": "Search worksheets"
  }), /*#__PURE__*/React.createElement("select", {
    className: "hl-select",
    value: lvl,
    onChange: e => setLvl(e.target.value),
    "aria-label": "Level"
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "All levels"), levels.map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: String(l)
  }, "Level ", l, " (", all.filter(b => b.l === l).length, ")"))), /*#__PURE__*/React.createElement("select", {
    className: "hl-select",
    value: strand,
    onChange: e => setStrand(e.target.value),
    "aria-label": "Strand"
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "All strands"), strands.map(x => /*#__PURE__*/React.createElement("option", {
    key: x,
    value: x
  }, x))), /*#__PURE__*/React.createElement("span", {
    className: "wl-count"
  }, shown.length, " worksheet", shown.length === 1 ? "" : "s")), !shown.length && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No worksheets match."), byLevel.map(([l, bs]) => /*#__PURE__*/React.createElement("section", {
    key: l,
    className: "wl-level"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "tg-h2"
  }, "Level ", l, " ", /*#__PURE__*/React.createElement("span", null, bs.length, " worksheet", bs.length === 1 ? "" : "s")), /*#__PURE__*/React.createElement("div", {
    className: "wl-list"
  }, bs.map(b => /*#__PURE__*/React.createElement("div", {
    className: "card wl-row",
    key: b.id
  }, /*#__PURE__*/React.createElement("div", {
    className: "wg-cov"
  }, /*#__PURE__*/React.createElement(Cover, {
    book: b
  })), /*#__PURE__*/React.createElement("div", {
    className: "wl-t"
  }, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow"
  }, b.id, b.s ? " · " + b.s : ""), /*#__PURE__*/React.createElement("h3", null, b.t), b.k && /*#__PURE__*/React.createElement("p", null, b.k)), /*#__PURE__*/React.createElement("div", {
    className: "wg-acts"
  }, b.wsPdf && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn sm",
    onClick: () => setShow({
      code: b.id,
      kind: "worksheet",
      title: b.t
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "sheet",
    s: 15
  }), "Look through"), !b.wsPdf && HLWS.get(b.id) && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn sm",
    onClick: () => openGuide(b.id)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "sheet",
    s: 15
  }), "Answers and guidance"), b.wsPdf && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => setShow({
      code: b.id,
      kind: "homelink",
      title: b.t
    })
  }, "Home Link Sheet"), b.wsPdf && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => setShow({
      code: b.id,
      kind: "materials",
      title: b.t
    })
  }, "Lesson Materials"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => onAssign(b.id)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "plus",
    s: 15
  }), "Assign"))))))), show && /*#__PURE__*/React.createElement(WsPdfViewer, _extends({}, show, {
    onKind: kind => setShow({
      ...show,
      kind
    }),
    hasAnswers: !!HLWS.get(show.code),
    openGuide: () => {
      const c = show.code;
      setShow(null);
      openGuide(c);
    },
    onClose: () => setShow(null)
  })));
}

/* Shows a book's PDF on the page, one picture per page, so it can be read on any phone. */
let WL_PDFJS = null;
function wlPdfjs() {
  if (!WL_PDFJS) WL_PDFJS = import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs").then(m => {
    m.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs";
    return m;
  }).catch(e => {
    WL_PDFJS = null;
    throw e;
  });
  return WL_PDFJS;
}
async function wlFetchPdf(code, kind) {
  const sb = window.HaarayaSupabase;
  const s = sb && (await sb.auth.getSession()).data.session;
  if (!s) throw new Error("Sign in on Haaraya as a teacher to see this.");
  const r = await sb.functions.invoke("teacher-material", {
    body: {
      book: code,
      kind,
      paper: readPaper(),
      view: true
    }
  });
  if (r.error) {
    let m = r.error.message;
    try {
      const j = r.error.context && (await r.error.context.json());
      if (j && j.error) m = j.error;
    } catch (e) {}
    throw new Error(m);
  }
  const blob = r.data instanceof Blob ? r.data : new Blob([r.data], {
    type: "application/pdf"
  });
  return new Uint8Array(await blob.arrayBuffer());
}
function WsPdfViewer({
  code,
  kind,
  title,
  hasAnswers,
  onKind,
  openGuide,
  onClose
}) {
  const box = React.useRef(null);
  const [st, setSt] = React.useState({
    busy: true,
    err: "",
    pages: 0
  });
  React.useEffect(() => {
    let on = true;
    const el = box.current;
    if (el) el.innerHTML = "";
    setSt({
      busy: true,
      err: "",
      pages: 0
    });
    (async () => {
      try {
        const [lib, data] = await Promise.all([wlPdfjs(), wlFetchPdf(code, kind)]);
        const pdf = await lib.getDocument({
          data
        }).promise;
        if (!on) return;
        setSt({
          busy: false,
          err: "",
          pages: pdf.numPages
        });
        const width = Math.min(900, el && el.clientWidth || 800);
        for (let i = 1; i <= pdf.numPages && on; i++) {
          const page = await pdf.getPage(i);
          const base = page.getViewport({
            scale: 1
          });
          const scale = width / base.width,
            ratio = window.devicePixelRatio || 1;
          const vp = page.getViewport({
            scale: scale * ratio
          });
          const c = document.createElement("canvas");
          c.width = vp.width;
          c.height = vp.height;
          c.style.width = "100%";
          c.className = "wl-page";
          c.setAttribute("aria-label", `Page ${i}`);
          await page.render({
            canvasContext: c.getContext("2d"),
            viewport: vp
          }).promise;
          if (on && el) el.appendChild(c);
        }
      } catch (e) {
        if (on) setSt({
          busy: false,
          err: e && e.message || "This couldn’t open just now.",
          pages: 0
        });
      }
    })();
    return () => {
      on = false;
    };
  }, [code, kind]);
  return /*#__PURE__*/React.createElement(Modal, {
    title: `${title} · ${code}`,
    onClose: onClose,
    wide: true,
    foot: /*#__PURE__*/React.createElement(React.Fragment, null, hasAnswers && /*#__PURE__*/React.createElement("button", {
      className: "hl-btn ghost",
      onClick: openGuide
    }, "Answers and guidance"), /*#__PURE__*/React.createElement(MaterialDownload, {
      code: code,
      kind: kind
    }), /*#__PURE__*/React.createElement("button", {
      className: "hl-btn",
      onClick: onClose
    }, "Close"))
  }, /*#__PURE__*/React.createElement("div", {
    className: "seg wl-kinds",
    role: "group",
    "aria-label": "Which sheet"
  }, WL_KINDS.map(([k, l]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: kind === k ? "on" : "",
    "aria-pressed": kind === k,
    onClick: () => onKind(k)
  }, l))), st.busy && /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      border: 0
    }
  }, "Opening\u2026"), st.err && /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      border: 0
    }
  }, st.err), /*#__PURE__*/React.createElement("div", {
    className: "wl-pages",
    ref: box
  }));
}

/* One menu of printing and guides for a book. */
function PrintMenu({
  code,
  hasWs,
  openGuide
}) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const off = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = e => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return /*#__PURE__*/React.createElement("div", {
    className: "wg-menu",
    ref: ref
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    "aria-expanded": open,
    onClick: () => setOpen(o => !o)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "dl",
    s: 15
  }), "Print and guides"), open && /*#__PURE__*/React.createElement("div", {
    className: "wg-pop"
  }, /*#__PURE__*/React.createElement("a", {
    className: "hl-btn ghost sm",
    href: "../Haaraya%20Print.html?book=" + encodeURIComponent(code),
    target: "_blank",
    rel: "noopener"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "book",
    s: 15
  }), "Print book"), hasWs ? /*#__PURE__*/React.createElement(React.Fragment, null, ["worksheet", "guide", "materials", "homelink"].map(k => /*#__PURE__*/React.createElement(MaterialDownload, {
    key: k,
    code: code,
    kind: k,
    small: true
  })), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => {
      setOpen(false);
      openGuide();
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "sheet",
    s: 15
  }), "Teacher\u2019s Answers and Progress Guidance")) : /*#__PURE__*/React.createElement("p", {
    className: "wg-note"
  }, "The worksheet and guides for this book are not ready yet."), /*#__PURE__*/React.createElement("p", {
    className: "wg-note"
  }, "Paper size is set at the top of the page.")));
}

/* Assign a book to pupils. Its worksheet comes with it. */
function AssignBookModal({
  cls,
  learners,
  preset,
  onClose
}) {
  const {
    assignBook
  } = useHL();
  const [books, setBooks] = React.useState(null);
  const [err, setErr] = React.useState(false);
  const levels0 = learners.filter(l => preset.ids.includes(l.id)).map(l => l.level || 0);
  const [lvl, setLvl] = React.useState(levels0.length ? Math.min(...levels0) : 0);
  const [q, setQ] = React.useState("");
  const [wsOnly, setWsOnly] = React.useState(false);
  const [sel, setSel] = React.useState(preset.code || null);
  const [to, setTo] = React.useState(preset.ids || []);
  const [due, setDue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => {
    if (window.HL_LIVE_ON && window.HLLive) HLLive.books().then(setBooks).catch(() => setErr(true));else setBooks(window.HL_DATA && HL_DATA.BOOKS || []);
  }, []);
  const levels = books ? Array.from(new Set(books.map(b => b.l).filter(Boolean))).sort((a, b) => a - b) : [];
  const shown = (books || []).filter(b => (!lvl || b.l === lvl) && (!wsOnly || HLWS.get(b.id)) && (!q || b.t.toLowerCase().includes(q.toLowerCase()) || b.id.toLowerCase().includes(q.toLowerCase()))).slice(0, 120);
  const book = (books || []).find(b => b.id === sel);
  const ok = book && to.length && !busy;
  const go = async () => {
    setBusy(true);
    const done = await assignBook(cls.id, to, book.id, book.t, due || null);
    setBusy(false);
    if (done) onClose();
  };
  const sorted = learners.slice().sort((a, b) => a.name.localeCompare(b.name));
  return /*#__PURE__*/React.createElement(Modal, {
    title: "Assign a book",
    onClose: onClose,
    wide: true,
    foot: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      className: "hl-btn ghost",
      onClick: onClose
    }, "Cancel"), /*#__PURE__*/React.createElement("button", {
      className: "hl-btn",
      disabled: !ok,
      onClick: go
    }, busy ? "Assigning…" : `Assign${book ? " " + book.t : ""}${to.length ? ` to ${to.length === learners.length ? "the whole class" : to.length + " student" + (to.length > 1 ? "s" : "")}` : ""}`))
  }, /*#__PURE__*/React.createElement("p", {
    className: "note"
  }, "The book's worksheet comes with it. Students also see the book as \"read this next\" on their Haaraya page."), /*#__PURE__*/React.createElement("div", {
    className: "filters",
    style: {
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("input", {
    className: "hl-input s",
    placeholder: "Search titles or codes",
    value: q,
    onChange: e => setQ(e.target.value),
    "aria-label": "Search books"
  }), /*#__PURE__*/React.createElement("select", {
    className: "hl-select",
    value: lvl,
    onChange: e => setLvl(+e.target.value),
    "aria-label": "Level"
  }, /*#__PURE__*/React.createElement("option", {
    value: 0
  }, "All levels"), levels.map(n => /*#__PURE__*/React.createElement("option", {
    key: n,
    value: n
  }, "Level ", n))), /*#__PURE__*/React.createElement("label", {
    className: "wg-check"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: wsOnly,
    onChange: e => setWsOnly(e.target.checked)
  }), "Only books with a worksheet")), /*#__PURE__*/React.createElement("div", {
    className: "pick-list"
  }, err ? /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      border: 0
    }
  }, "The books couldn\u2019t load. Check the connection and try again.") : !books ? /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      border: 0
    }
  }, "Loading books\u2026") : shown.map(b => /*#__PURE__*/React.createElement("button", {
    key: b.id,
    className: sel === b.id ? "on" : "",
    onClick: () => setSel(b.id)
  }, /*#__PURE__*/React.createElement("div", {
    className: "th"
  }, /*#__PURE__*/React.createElement(Cover, {
    book: b
  })), /*#__PURE__*/React.createElement("span", null, b.t, /*#__PURE__*/React.createElement("div", {
    className: "wg-sub"
  }, "Level ", b.l, " \xB7 ", b.id, HLWS.get(b.id) ? " · Worksheet" : "")), sel === b.id ? /*#__PURE__*/React.createElement(Icon, {
    n: "check"
  }) : /*#__PURE__*/React.createElement("span", null))), books && !err && !shown.length && /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      border: 0
    }
  }, "No books match.")), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("span", null, "Students"), /*#__PURE__*/React.createElement("div", {
    className: "filters",
    style: {
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => setTo(learners.map(l => l.id))
  }, "Whole class (", learners.length, ")"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn quiet sm",
    onClick: () => setTo([])
  }, "Clear")), /*#__PURE__*/React.createElement("div", {
    className: "checkgrid"
  }, sorted.map(l => /*#__PURE__*/React.createElement("label", {
    key: l.id
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: to.includes(l.id),
    onChange: e => setTo(e.target.checked ? [...to, l.id] : to.filter(x => x !== l.id))
  }), l.name, " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--ink-soft)"
    }
  }, "L", l.level))))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      maxWidth: 220
    }
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "wg-due"
  }, "Due date (optional)"), /*#__PURE__*/React.createElement("input", {
    id: "wg-due",
    className: "hl-input",
    type: "date",
    value: due,
    onChange: e => setDue(e.target.value)
  })));
}

/* Class spelling, with pupils on their own list. */
function SpagStrip({
  cls,
  learners,
  openOwn
}) {
  const {
    go
  } = useHL();
  const own = learners.filter(l => l.spagOwn);
  return /*#__PURE__*/React.createElement("div", {
    className: "card wg-spag"
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logo-spag.png",
    alt: "SPaG"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wg-spag-t"
  }, /*#__PURE__*/React.createElement("b", null, "This week's spelling: ", cls.spagWeek ? wgSpagLabel(cls.spagWeek) : "not set"), /*#__PURE__*/React.createElement("span", null, own.length ? `${own.length} student${own.length === 1 ? " is" : "s are"} on their own list` : "Every student is on the class list")), /*#__PURE__*/React.createElement("div", {
    className: "wg-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => go("spag")
  }, cls.spagWeek ? "Change class week" : "Set class week"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: openOwn
  }, "Own lists", own.length ? ` (${own.length})` : "")));
}

/* Give pupils their own spelling week, from any Year, or put them back on the class list. */
function OwnSpellingModal({
  cls,
  learners,
  preset,
  onClose
}) {
  const {
    setPupilSpag
  } = useHL();
  const weeks = window.HL_SPAG && HL_SPAG.weeks || [];
  const [week, setWeek] = React.useState(preset.week || (learners.find(l => preset.ids.includes(l.id) && l.spagOwn) || {}).spagOwn || cls.spagWeek || weeks[0] && weeks[0].id || "");
  const [to, setTo] = React.useState(preset.ids || []);
  const sorted = learners.slice().sort((a, b) => a.name.localeCompare(b.name));
  const years = [...new Set(weeks.map(w => w.y))];
  const w = window.spWeek && spWeek(week);
  return /*#__PURE__*/React.createElement(Modal, {
    title: "Own spelling lists",
    onClose: onClose,
    wide: true,
    foot: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
      className: "hl-btn ghost",
      onClick: onClose
    }, "Close"), /*#__PURE__*/React.createElement("button", {
      className: "hl-btn",
      disabled: !to.length || !week,
      onClick: () => {
        setPupilSpag(to, week);
        setTo([]);
      }
    }, "Give ", to.length || "", " student", to.length === 1 ? "" : "s", " this week"))
  }, /*#__PURE__*/React.createElement("p", {
    className: "note"
  }, "The class week stays the default. A student on their own list sees their own week instead, on their Haaraya page and in Gemmanti, and prints their own sheets from that week."), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "own-week"
  }, "Week"), /*#__PURE__*/React.createElement("select", {
    id: "own-week",
    className: "hl-select",
    value: week,
    onChange: e => setWeek(e.target.value)
  }, years.map(y => /*#__PURE__*/React.createElement("optgroup", {
    key: y,
    label: `Year ${y}`
  }, weeks.filter(x => x.y === y).map(x => /*#__PURE__*/React.createElement("option", {
    key: x.id,
    value: x.id
  }, "Year ", x.y, " \xB7 Week ", x.w, " \xB7 ", String(x.f || "").replace(/\s*\/[^/]+\//g, "")))))), w && /*#__PURE__*/React.createElement("p", {
    className: "wg-sub"
  }, w.words.slice(0, 10).join(", "), w.words.length > 10 ? "…" : "")), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("span", null, "Students"), /*#__PURE__*/React.createElement("div", {
    className: "wg-ownlist"
  }, sorted.map(l => /*#__PURE__*/React.createElement("div", {
    className: "wg-ownrow",
    key: l.id
  }, /*#__PURE__*/React.createElement("label", {
    className: "who"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    "aria-label": "Choose " + l.name,
    checked: to.includes(l.id),
    onChange: e => setTo(e.target.checked ? [...to, l.id] : to.filter(x => x !== l.id))
  }), /*#__PURE__*/React.createElement(Avatar, {
    name: l.name,
    size: "sm"
  }), l.name), /*#__PURE__*/React.createElement("span", null, l.spagOwn ? /*#__PURE__*/React.createElement("span", {
    className: "wg-own"
  }, "Own list \xB7 ", wgSpagLabel(l.spagOwn)) : /*#__PURE__*/React.createElement("span", {
    className: "lib-none"
  }, "Class list", cls.spagWeek ? " · " + wgSpagLabel(cls.spagWeek) : "")), /*#__PURE__*/React.createElement("span", null, l.spagOwn && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn quiet sm",
    onClick: () => setPupilSpag([l.id], null)
  }, "Back to class list")))))));
}
Object.assign(window, {
  wgSpagLabel,
  TWorksheetGroups,
  AssignBookModal,
  OwnSpellingModal,
  PrintMenu,
  wgPlace
});
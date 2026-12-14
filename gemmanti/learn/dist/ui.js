const UD = window.HL_DATA;
const ICONS = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7",
  path: "M5 19c0-4 4-4 7-7s7-3 7-7M5 19h0M19 5h0M5 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  back: "M15 18l-6-6 6-6",
  next: "M9 6l6 6-6 6",
  x: "M6 6l12 12M18 6L6 18",
  check: "M5 12l5 5 9-10",
  play: "M8 5v14l11-7z",
  users: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  clip: "M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5",
  flag: "M5 21V4h11l-2 4 2 4H5",
  send: "M4 12l16-8-6 16-3-7z",
  school: "M3 9l9-5 9 5-9 5zM7 11v5c0 1 2 3 5 3s5-2 5-3v-5",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  key: "M15 7a4 4 0 1 1-3.9 5H3v3h3v3h3v-3h2.1A4 4 0 0 1 15 7z",
  plug: "M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3",
  dl: "M12 4v11M7 10l5 5 5-5M4 20h16",
  plus: "M12 5v14M5 12h14",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
  sheet: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  stop: "M7 7h10v10H7z",
  heart: "M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"
};
function Icon({
  n,
  s = 18,
  w = 2
}) {
  return /*#__PURE__*/React.createElement("svg", {
    width: s,
    height: s,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: w,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: ICONS[n]
  }));
}
const strandOf = id => UD.STRANDS.find(s => s.id === id) || {
  color: "#3D5C3D",
  bg: "#F3F1EC"
};
function Cover({
  book,
  progress,
  done
}) {
  if (!book) return null;
  const st = strandOf(book.s);
  const inner = book.img ? /*#__PURE__*/React.createElement("img", {
    src: book.img,
    alt: book.t,
    loading: "lazy"
  }) : null;
  return /*#__PURE__*/React.createElement("div", {
    className: "hl-cover" + (book.img ? "" : " type"),
    style: book.img ? null : {
      background: book.l >= 13 ? "#3F2E05" : st.color
    }
  }, inner || /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("small", null, book.l >= 13 ? "Odyssey" : book.s, " \xB7 L", book.l), /*#__PURE__*/React.createElement("b", null, book.t)), progress != null && !done && progress > 0 && /*#__PURE__*/React.createElement("div", {
    className: "prog"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: Math.round(progress * 100) + "%"
    }
  })), done && /*#__PURE__*/React.createElement("span", {
    className: "done"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "check",
    s: 14,
    w: 3
  })));
}
function LevelTag({
  l
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "hl-tag hl-lvl" + (l >= 13 ? " ody" : "")
  }, "L", l);
}
function StrandTag({
  s
}) {
  const st = strandOf(s);
  return /*#__PURE__*/React.createElement("span", {
    className: "hl-tag",
    style: {
      background: st.bg,
      color: st.color
    }
  }, s);
}
const STATUS_LABEL = {
  complete: "Complete",
  in_progress: "In progress",
  not_started: "Not started",
  fail: "Below pass"
};
function Status({
  s,
  label
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "hl-status " + s
  }, label || STATUS_LABEL[s]);
}
/* Overdue: past the due date (end of that day, local time) and not finished. */
function hlIsOverdue(due, done) {
  if (done || !due) return false;
  const d = new Date(due);
  if (isNaN(d)) return false;
  d.setHours(23, 59, 59, 999);
  return d < new Date();
}
function Overdue() {
  return /*#__PURE__*/React.createElement("span", {
    className: "hl-overdue"
  }, "Overdue");
}
function Bar({
  v,
  cls = ""
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "hl-bar " + cls
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: Math.max(0, Math.min(100, v)) + "%"
    }
  }));
}
const AV_COLORS = ["#1A6E1A", "#1565C0", "#C24400", "#6A3FA0", "#00737D", "#8A5A00", "#3D5C3D"];
function Avatar({
  name,
  size = ""
}) {
  const ini = name.replace(/^(Mrs?|Ms|Dr)\.\s*/, "").split(" ").map(p => p[0]).slice(0, 2).join("");
  const c = AV_COLORS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV_COLORS.length];
  return /*#__PURE__*/React.createElement("span", {
    className: "hl-av " + size,
    style: {
      background: c
    }
  }, ini);
}
function Modal({
  title,
  onClose,
  children,
  foot,
  wide
}) {
  React.useEffect(() => {
    const k = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return /*#__PURE__*/React.createElement("div", {
    className: "scrim center",
    onMouseDown: e => e.target === e.currentTarget && onClose()
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    style: wide ? {
      width: "min(900px,100%)"
    } : null,
    role: "dialog",
    "aria-label": title
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-h"
  }, /*#__PURE__*/React.createElement("h3", null, title), /*#__PURE__*/React.createElement("button", {
    className: "x-btn",
    onClick: onClose,
    "aria-label": "Close"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "x"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "modal-b"
  }, children), foot && /*#__PURE__*/React.createElement("div", {
    className: "modal-f"
  }, foot)));
}
function Drawer({
  onClose,
  children
}) {
  React.useEffect(() => {
    const k = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return /*#__PURE__*/React.createElement("div", {
    className: "scrim",
    onMouseDown: e => e.target === e.currentTarget && onClose()
  }, /*#__PURE__*/React.createElement("div", {
    className: "drawer"
  }, children));
}
function Kpi({
  label,
  value,
  note,
  dir
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("span", null, label), /*#__PURE__*/React.createElement("b", null, value), note && /*#__PURE__*/React.createElement("em", {
    className: dir || ""
  }, note));
}

/* Line chart: series = [{name,color,data:[]}] */
function LineChart({
  series,
  labels,
  h = 180,
  max,
  unit = ""
}) {
  const W = 600,
    P = {
      l: 34,
      r: 10,
      t: 10,
      b: 24
    };
  const all = series.flatMap(s => s.data);
  const top = max || Math.ceil(Math.max(...all) * 1.1 / 10) * 10 || 10;
  const x = i => P.l + i * (W - P.l - P.r) / (labels.length - 1);
  const y = v => P.t + (h - P.t - P.b) * (1 - v / top);
  const ticks = [0, top / 2, top];
  return /*#__PURE__*/React.createElement("svg", {
    className: "chart",
    viewBox: `0 0 ${W} ${h}`,
    preserveAspectRatio: "none",
    style: {
      height: h
    }
  }, ticks.map(t => /*#__PURE__*/React.createElement("g", {
    key: t
  }, /*#__PURE__*/React.createElement("line", {
    x1: P.l,
    x2: W - P.r,
    y1: y(t),
    y2: y(t),
    stroke: "#E4E0D6"
  }), /*#__PURE__*/React.createElement("text", {
    x: P.l - 6,
    y: y(t) + 4,
    textAnchor: "end"
  }, Math.round(t), unit))), labels.map((l, i) => /*#__PURE__*/React.createElement("text", {
    key: l,
    x: x(i),
    y: h - 6,
    textAnchor: "middle"
  }, l)), series.map(s => /*#__PURE__*/React.createElement("g", {
    key: s.name
  }, /*#__PURE__*/React.createElement("polyline", {
    fill: "none",
    stroke: s.color,
    strokeWidth: "2.5",
    strokeLinejoin: "round",
    points: s.data.map((v, i) => `${x(i)},${y(v)}`).join(" "),
    vectorEffect: "non-scaling-stroke"
  }), s.data.map((v, i) => /*#__PURE__*/React.createElement("circle", {
    key: i,
    cx: x(i),
    cy: y(v),
    r: "3",
    fill: "#fff",
    stroke: s.color,
    strokeWidth: "2",
    vectorEffect: "non-scaling-stroke"
  })))));
}
/* Vertical bars */
function Bars({
  data,
  labels,
  h = 160,
  color = "#228B22",
  highlight
}) {
  const top = Math.max(1, ...data);
  return /*#__PURE__*/React.createElement("div", {
    className: "dist",
    style: {
      height: h
    }
  }, data.map((v, i) => /*#__PURE__*/React.createElement("div", {
    className: "c",
    key: i
  }, /*#__PURE__*/React.createElement("b", null, v), /*#__PURE__*/React.createElement("i", {
    className: highlight && highlight(i) ? "exp" : "",
    style: {
      height: v / top * (h - 44) + "px",
      background: highlight && highlight(i) ? undefined : color
    }
  }), /*#__PURE__*/React.createElement("span", null, labels[i]))));
}
function csvDownload(name, rows) {
  const csv = rows.map(r => r.map(c => {
    const s = String(c == null ? "" : c);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], {
    type: "text/csv"
  }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
const PERSONAS = [...window.HL_DATA.LEARNERS.filter(l => l.classId === "p3i").sort((a, b) => a.level - b.level).map(l => ({
  role: "learner",
  id: l.id,
  label: l.name,
  sub: `Student · Level ${l.level} · Haaraya Demo Class`,
  group: "Students (Haaraya Demo Class)"
})), {
  role: "parent",
  label: "Mrs Ngozi Obi",
  sub: "Parent of Amara and Emeka",
  group: "Parent / Guardian"
}, {
  role: "teacher",
  label: "Mrs Adaeze Adekunle",
  sub: "Teacher · Haaraya Demo Class, Levels 1–12",
  group: "Teacher"
}, {
  role: "school",
  label: "Mr Chinedu Okoye",
  sub: "Head · Greenfield Primary School",
  group: "School administrator"
}
/* No Haaraya-admin persona: platform administration is never offered in the
   public demo. Admin access comes only from a real sign-in (live mode). */];
function RoleSwitcher() {
  const {
    state
  } = useHL();
  if (state.live) return /*#__PURE__*/React.createElement(LiveAccount, null);
  return /*#__PURE__*/React.createElement(DemoRoleSwitcher, null);
}
function DemoRoleSwitcher() {
  const {
    state,
    setRole,
    reset
  } = useHL();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef();
  React.useEffect(() => {
    const c = e => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", c);
    return () => document.removeEventListener("mousedown", c);
  }, []);
  const cur = PERSONAS.find(p => p.role === state.role && (p.role !== "learner" || p.id === state.personaId)) || PERSONAS[0];
  let lastG = null;
  return /*#__PURE__*/React.createElement("div", {
    className: "hl-role",
    ref: ref
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setOpen(!open),
    "aria-expanded": open
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: cur.label,
    size: "sm"
  }), /*#__PURE__*/React.createElement("span", {
    className: "nm",
    style: {
      textAlign: "left"
    }
  }, /*#__PURE__*/React.createElement("small", null, "Viewing as"), cur.label)), open && /*#__PURE__*/React.createElement("div", {
    className: "hl-role-menu"
  }, PERSONAS.map(p => {
    const g = p.group !== lastG;
    lastG = p.group;
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.label
    }, g && /*#__PURE__*/React.createElement("h6", null, p.group), /*#__PURE__*/React.createElement("button", {
      className: "item" + (p === cur ? " on" : ""),
      onClick: () => {
        setRole(p.role, p.id);
        setOpen(false);
      }
    }, /*#__PURE__*/React.createElement(Avatar, {
      name: p.label,
      size: "sm"
    }), /*#__PURE__*/React.createElement("div", null, p.label, /*#__PURE__*/React.createElement("span", null, p.sub))));
  }), /*#__PURE__*/React.createElement("div", {
    className: "foot"
  }, /*#__PURE__*/React.createElement("span", null, "Demo data \xB7 saved in this browser"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn quiet sm",
    onClick: () => {
      if (confirm("Reset all demo progress?")) {
        reset();
        setOpen(false);
      }
    }
  }, "Reset demo"))));
}
function Toast() {
  const {
    state
  } = useHL();
  return state.toast ? /*#__PURE__*/React.createElement("div", {
    className: "toast",
    key: state.toast.id
  }, state.toast.msg) : null;
}

/* Download a showcase teacher material as a PDF: the Student Worksheet, the Teacher's Lesson Guide, the Lesson
   Materials, the Home Link Sheet or a spelling or grammar sheet. The teacher-material
   service checks the person is a teacher or school admin, stamps the school
   code and a download code on every page, and logs the download. */
/* Paper size for downloads: A4 or US Letter. Shares the saved choice with the
   book-printing page (haaraya:print-paper), so one pick holds everywhere. */
const PAPER_KEY = "haaraya:print-paper";
function readPaper() {
  try {
    return localStorage.getItem(PAPER_KEY) === "letter" ? "letter" : "a4";
  } catch (e) {
    return "a4";
  }
}
function PaperPick() {
  const [paper, setPaper] = React.useState(readPaper);
  const pick = p => {
    setPaper(p);
    try {
      localStorage.setItem(PAPER_KEY, p);
    } catch (e) {/* ignore */}
  };
  return /*#__PURE__*/React.createElement("span", {
    className: "paper-pick",
    role: "group",
    "aria-label": "Paper size"
  }, /*#__PURE__*/React.createElement("span", {
    className: "paper-pick-l"
  }, "Paper"), [["a4", "A4"], ["letter", "US Letter"]].map(([v, l]) => /*#__PURE__*/React.createElement("button", {
    key: v,
    type: "button",
    className: "hl-btn sm " + (paper === v ? "" : "ghost"),
    "aria-pressed": paper === v,
    onClick: () => pick(v)
  }, l)));
}
const MAT_LABELS = {
  worksheet: "Student Worksheet",
  guide: "Teacher’s Lesson Guide",
  materials: "Lesson Materials",
  homelink: "Home Link Sheet",
  spelling: "Spelling Week",
  "spelling-homework": "Spelling Homework",
  grammar: "Grammar Week",
  "grammar-homework": "Grammar Homework",
  "spag-guide": "SPaG Teacher’s Guide"
};
function MaterialDownload({
  code,
  kind,
  small
}) {
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState("");
  const label = (MAT_LABELS[kind] || "Teacher material") + " (PDF)";
  const go = async () => {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const sb = window.HaarayaSupabase;
      const s = sb && (await sb.auth.getSession()).data.session;
      if (!s) throw new Error("Sign in on Haaraya as a teacher to download.");
      const paper = readPaper();
      const r = await sb.functions.invoke("teacher-material", {
        body: {
          book: code,
          kind,
          paper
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
      let name = `Haaraya_${(MAT_LABELS[kind] || "Teacher_material").replace(/[’']/g, "").replace(/ /g, "_")}_${code}_${paper === "letter" ? "Letter" : "A4"}.pdf`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([blob], {
        type: "application/pdf"
      }));
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (e) {
      setMsg(e && e.message || "Couldn’t download just now.");
    }
    setBusy(false);
  };
  return /*#__PURE__*/React.createElement("span", {
    className: "md-wrap"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "hl-btn ghost" + (small ? " sm" : ""),
    onClick: go,
    disabled: busy,
    title: "Download, stamped with your school\u2019s code"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "dl",
    s: 16
  }), busy ? "Preparing…" : label), msg && /*#__PURE__*/React.createElement("span", {
    className: "md-msg",
    role: "alert"
  }, msg));
}
Object.assign(window, {
  MaterialDownload,
  PaperPick,
  Icon,
  Cover,
  LevelTag,
  StrandTag,
  Status,
  Bar,
  Avatar,
  Modal,
  Drawer,
  Kpi,
  LineChart,
  Bars,
  csvDownload,
  RoleSwitcher,
  Toast,
  strandOf,
  PERSONAS
});
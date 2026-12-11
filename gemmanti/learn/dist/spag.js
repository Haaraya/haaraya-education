/* SPaG: spelling, punctuation and grammar, its own module. Planned by school year (Year 1 to 6), term and
   week. It follows the same phonics order as the books, so it supports them, but either can be used alone.
   Data: window.HL_SPAG (learn/spag-data.js), built from the SPaG master plan v0.1 (DRAFT). Printed sheets and
   the pupil practice use the same items. */
Object.assign(ICONS, {
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  vol: "M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"
});
const SPAG = () => window.HL_SPAG || {
  weeks: [],
  book2block: {}
};
const spWeek = id => SPAG().weeks.find(w => w.id === id);
const ACT_NAME = a => (a || "").replace(/^ACT-\d+ /, "");
const actId = a => (a || "").slice(0, 7);
const spDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const spGFocus = w => w.g.f.replace(/^Showcase week \(([^)]*)\): /, "").replace(/\b[GPV]\d{3} /g, "").replace(/\bP6-\d\d /g, "");
const spBook = code => {
  try {
    const b = window.HLWS && window.HLWS.list().find(x => x.code === code);
    return b ? b.title : "";
  } catch (e) {
    return "";
  }
};
const spShow = w => {
  const m = /^Showcase week \(([^)]*)\)/.exec(w.g.f);
  return m ? m[1] : "";
};
const spLabel = f => f.replace(/\s*\/[^/]*\//g, "").replace(/\s+/g, " ").trim();

/* Say a word or sentence aloud in British English, where the device can. */
function spSay(text) {
  if (window.HaarayaTTS) {
    window.HaarayaTTS.say(text);
    return true;
  }
  try {
    const s = window.speechSynthesis;
    if (!s) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.85;
    const v = s.getVoices().find(x => /en[-_]GB/i.test(x.lang));
    if (v) u.voice = v;
    s.speak(u);
    return true;
  } catch (e) {
    return false;
  }
}
const spCanSay = () => "speechSynthesis" in window;

/* ---------- the module ---------- */
function SpagModule({
  block,
  cls
}) {
  const all = SPAG().weeks;
  const first = block ? all.find(w => w.b === block && w.ty !== "Review and assessment") : null;
  const [year, setYear] = React.useState(first ? first.y : 1);
  const [term, setTerm] = React.useState(first ? first.t : 0);
  const [open, setOpen] = React.useState(first ? first.id : null);
  const [q, setQ] = React.useState("");
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [open]);
  if (!all.length) return /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "SPaG could not load. Check the connection and try again.");
  if (open) return /*#__PURE__*/React.createElement(SpagWeek, {
    w: spWeek(open),
    cls: cls,
    onBack: () => setOpen(null),
    onOpen: setOpen
  });
  const cur = cls && cls.spagWeek ? spWeek(cls.spagWeek) : null;
  const n = s => String(s || "").toLowerCase();
  const found = q.trim() ? all.filter(w => w.words.some(x => n(x) === n(q.trim())) || n(w.f).includes(n(q.trim()))) : null;
  const list = found || all.filter(w => w.y === year && (!term || w.t === term));
  const levels = [...new Set(all.filter(w => w.y === year).map(w => w.lv))];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "ph-h"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "sp-logo-h"
  }, /*#__PURE__*/React.createElement("img", {
    className: "sp-logo",
    src: "assets/logo-spag.png",
    alt: "SPaG"
  })), /*#__PURE__*/React.createElement("p", null, "Spelling, punctuation and grammar, week by week. It follows the same phonics order as the books, so it works with them or on its own."))), /*#__PURE__*/React.createElement("div", {
    className: "sp-years",
    role: "tablist",
    "aria-label": "School year"
  }, [1, 2, 3, 4, 5, 6].map(y => /*#__PURE__*/React.createElement("button", {
    key: y,
    role: "tab",
    "aria-selected": !found && y === year,
    className: !found && y === year ? "on" : "",
    onClick: () => {
      setYear(y);
      setTerm(0);
      setQ("");
    }
  }, "Year ", y))), /*#__PURE__*/React.createElement("div", {
    className: "filters"
  }, /*#__PURE__*/React.createElement("select", {
    className: "hl-select",
    value: term,
    onChange: e => setTerm(+e.target.value),
    "aria-label": "Term",
    disabled: !!found
  }, /*#__PURE__*/React.createElement("option", {
    value: 0
  }, "All terms"), /*#__PURE__*/React.createElement("option", {
    value: 1
  }, "Term 1"), /*#__PURE__*/React.createElement("option", {
    value: 2
  }, "Term 2"), /*#__PURE__*/React.createElement("option", {
    value: 3
  }, "Term 3")), /*#__PURE__*/React.createElement("input", {
    className: "hl-input s",
    placeholder: "Find a word or a pattern",
    value: q,
    onChange: e => setQ(e.target.value),
    "aria-label": "Find a word or a pattern"
  }), q && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => setQ("")
  }, "Clear"), !found && /*#__PURE__*/React.createElement("span", {
    className: "sp-lv"
  }, year === 6 ? "Odyssey terms: Ganowa, Hikima, Nasara" : "Levels " + levels.map(l => l.replace("L0", "").replace("L", "")).join(", "))), cls && /*#__PURE__*/React.createElement("div", {
    className: "sp-now card"
  }, cur ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, "This week's spelling for ", cls.name, ":"), " Year ", cur.y, ", week ", cur.w, " \xB7 ", cur.ty === "Review and assessment" ? "Review" : spLabel(cur.f)), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn sm",
    onClick: () => setOpen(cur.id)
  }, "Open")) : /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, "No spelling week set for ", cls.name, "."), " Open a week and press Set as this week's spelling. Pupils then see it on their own page.")), block && first && /*#__PURE__*/React.createElement("div", {
    className: "sp-note"
  }, "Showing the weeks for block ", block, ", which supports the book you came from."), found && /*#__PURE__*/React.createElement("h2", {
    className: "tg-h2"
  }, "Found ", /*#__PURE__*/React.createElement("span", null, found.length, " week", found.length === 1 ? "" : "s")), list.length ? /*#__PURE__*/React.createElement("div", {
    className: "card sp-list"
  }, list.map(w => /*#__PURE__*/React.createElement("button", {
    key: w.id,
    className: "sp-row" + (block && w.b === block ? " hi" : ""),
    onClick: () => setOpen(w.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: "sp-row-w"
  }, /*#__PURE__*/React.createElement("b", null, "Week ", w.w), /*#__PURE__*/React.createElement("span", null, found ? "Year " + w.y + " · " : "", "Term ", w.t)), /*#__PURE__*/React.createElement("span", {
    className: "sp-row-t"
  }, /*#__PURE__*/React.createElement("b", null, w.ty === "Review and assessment" ? "Review and assessment" : spLabel(w.f)), /*#__PURE__*/React.createElement("span", null, w.words.slice(0, 8).join(", "), w.words.length > 8 ? "…" : "")), /*#__PURE__*/React.createElement("span", {
    className: "sp-row-m"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sp-pill"
  }, w.lv), /*#__PURE__*/React.createElement("span", {
    className: "tg-code"
  }, w.b), w.sc && /*#__PURE__*/React.createElement("span", {
    className: "sp-pill show"
  }, "Demo")), /*#__PURE__*/React.createElement(Icon, {
    n: "next",
    s: 16
  })))) : /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No weeks match. Try another word."), /*#__PURE__*/React.createElement("p", {
    className: "sp-draft"
  }, "Draft plan v0.1, for review. Words checked against the phonics children have reached by each week."));
}
function SpagWeek({
  w,
  cls,
  onBack,
  onOpen
}) {
  const hl = React.useContext(HLStore);
  const [print, setPrint] = React.useState(null);
  const [own, setOwn] = React.useState(false);
  const [paper, setPaper] = React.useState(() => {
    try {
      return localStorage.getItem("haaraya:print-paper") === "letter" ? "letter" : "a4";
    } catch (e) {
      return "a4";
    }
  });
  React.useEffect(() => {
    if (!print) return;
    const t = setTimeout(() => {
      window.print();
    }, 250);
    const done = () => setPrint(null);
    window.addEventListener("afterprint", done);
    return () => {
      clearTimeout(t);
      window.removeEventListener("afterprint", done);
    };
  }, [print]);
  if (!w) return /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "This week could not be found.");
  const all = SPAG().weeks;
  const i = all.indexOf(w);
  const prev = all[i - 1] && all[i - 1].y === w.y ? all[i - 1] : null,
    next = all[i + 1] && all[i + 1].y === w.y ? all[i + 1] : null;
  const review = w.ty === "Review and assessment";
  const practice = () => window.open("Gemmanti.html?spag=" + encodeURIComponent(w.id), "gemmanti-spag", "width=1100,height=820");
  const showcase = spShow(w);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("style", null, `@page{size:${paper === "letter" ? "letter" : "A4"};margin:14mm}`), /*#__PURE__*/React.createElement("div", {
    className: "no-print"
  }, own && cls && hl && /*#__PURE__*/React.createElement(OwnSpellingModal, {
    cls: cls,
    learners: hlClassLearners(hl.state, cls.id),
    preset: {
      ids: [],
      week: w.id
    },
    onClose: () => setOwn(false)
  }), /*#__PURE__*/React.createElement("div", {
    className: "ph-h"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
    className: "back",
    onClick: onBack
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back"
  }), "All weeks"), /*#__PURE__*/React.createElement("h1", null, "Year ", w.y, ", week ", w.w), /*#__PURE__*/React.createElement("p", null, "Term ", w.t, " \xB7 ", w.lv, " \xB7 block ", w.b, " \xB7 ", w.ty === "Showcase week" ? "Demo week" : w.ty, w.od ? " · " + w.od : "")), /*#__PURE__*/React.createElement("div", {
    className: "acts"
  }, cls && hl && (cls.spagWeek === w.id ? /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => hl.setClassSpag(cls.id, null),
    title: "Press to clear"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "check",
    s: 16
  }), "This week's spelling for ", cls.name) : /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => hl.setClassSpag(cls.id, w.id)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "flag",
    s: 16
  }), "Set as this week's spelling")), cls && hl && window.OwnSpellingModal && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => setOwn(true)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "users",
    s: 16
  }), "Set for pupils"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: practice
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "play",
    s: 16
  }), "Pupil practice"))), /*#__PURE__*/React.createElement("div", {
    className: "sp-print card"
  }, /*#__PURE__*/React.createElement("span", {
    className: "tg-unit-l"
  }, "Print for the children"), /*#__PURE__*/React.createElement("span", {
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
    onClick: () => {
      setPaper(v);
      try {
        localStorage.setItem("haaraya:print-paper", v);
      } catch (e) {}
    }
  }, l))), [["sw", "Spelling sheet"], ["shw", "Spelling homework"], ["gw", "Grammar sheet"], ["ghw", "Grammar homework"]].map(([k, l]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: "hl-btn ghost sm",
    onClick: () => setPrint(k)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "dl",
    s: 15
  }), l)), w.sc && /*#__PURE__*/React.createElement("div", {
    className: "sp-sc"
  }, /*#__PURE__*/React.createElement("span", {
    className: "tg-unit-l"
  }, "Demo sheets"), /*#__PURE__*/React.createElement("span", {
    className: "sp-dim sp-sup",
    style: {
      display: "block",
      margin: "2px 0 6px"
    }
  }, "Supports block ", w.b, spBook(w.sc) ? /*#__PURE__*/React.createElement(React.Fragment, null, " (", /*#__PURE__*/React.createElement("i", null, spBook(w.sc)), ")") : null), ["spag-guide", "spelling", "spelling-homework", "grammar", "grammar-homework"].map(k => /*#__PURE__*/React.createElement(MaterialDownload, {
    key: k,
    code: w.sc,
    kind: k,
    small: true
  })))), /*#__PURE__*/React.createElement("div", {
    className: "sp-grid"
  }, /*#__PURE__*/React.createElement("section", {
    className: "card sp-card"
  }, /*#__PURE__*/React.createElement("h2", null, "Spelling"), /*#__PURE__*/React.createElement("p", {
    className: "sp-focus"
  }, review ? w.f : spLabel(w.f)), w.rv && /*#__PURE__*/React.createElement("p", {
    className: "sp-dim"
  }, "Also revisits: ", spLabel(w.rv)), /*#__PURE__*/React.createElement("h3", null, "Words (", w.words.length, ")"), /*#__PURE__*/React.createElement("div", {
    className: "sp-words"
  }, w.words.map(x => /*#__PURE__*/React.createElement("button", {
    key: x,
    className: "sp-word" + (w.ob.includes(x) ? " ob" : w.tw.includes(x) ? " tw" : ""),
    onClick: () => spSay(x),
    title: "Say it"
  }, x))), !review && w.y < 6 && /*#__PURE__*/React.createElement("p", {
    className: "sp-key"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sp-word ob"
  }, "word"), " in our books ", /*#__PURE__*/React.createElement("span", {
    className: "sp-word"
  }, "word"), " new vocabulary"), w.y === 6 && w.tw.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "sp-key"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sp-word tw"
  }, "word"), " topic word from ", w.od), /*#__PURE__*/React.createElement("h3", null, "The week"), /*#__PURE__*/React.createElement("ol", {
    className: "sp-days"
  }, w.acts.map((a, j) => /*#__PURE__*/React.createElement("li", {
    key: j
  }, /*#__PURE__*/React.createElement("b", null, j === 0 ? "Monday" : j === 4 ? "Friday" : spDays[j]), j === 0 ? "Pre-test, then " + ACT_NAME(a) + ": look, say, cover, write, check" : j === 4 ? ACT_NAME(a) + ": this week's words and review words" : ACT_NAME(a)))), w.dic.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h3", null, "Dictation sentences"), /*#__PURE__*/React.createElement("ol", {
    className: "sp-dic"
  }, w.dic.map((s, j) => /*#__PURE__*/React.createElement("li", {
    key: j
  }, /*#__PURE__*/React.createElement("span", null, s), spCanSay() && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => spSay(s),
    "aria-label": "Read aloud"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "vol",
    s: 15
  })))))), /*#__PURE__*/React.createElement("p", {
    className: "sp-dim"
  }, "Every word is checked against the phonics reached by this week", w.seq && /^\d+$/.test(w.seq) ? ` (programme position ${w.seq})` : "", ".")), /*#__PURE__*/React.createElement("section", {
    className: "card sp-card"
  }, /*#__PURE__*/React.createElement("h2", null, "Grammar, punctuation and vocabulary"), showcase && /*#__PURE__*/React.createElement("p", {
    className: "sp-dim"
  }, "Demo week: ", showcase), /*#__PURE__*/React.createElement("p", {
    className: "sp-focus"
  }, review ? "Cumulative check" : spGFocus(w)), /*#__PURE__*/React.createElement("dl", {
    className: "sp-dl"
  }, /*#__PURE__*/React.createElement("dt", null, "Codes"), /*#__PURE__*/React.createElement("dd", null, w.g.c), /*#__PURE__*/React.createElement("dt", null, "How"), /*#__PURE__*/React.createElement("dd", null, w.g.m === "oral" ? "Oral, with the teacher" : w.g.m === "teacher-supported" ? "With the teacher" : "On their own"), /*#__PURE__*/React.createElement("dt", null, "Practice"), /*#__PURE__*/React.createElement("dd", null, w.g.p.map(ACT_NAME).join(", then ")), /*#__PURE__*/React.createElement("dt", null, "Friday check"), /*#__PURE__*/React.createElement("dd", null, ACT_NAME(w.g.k))), w.g.ex && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h3", null, "Example"), /*#__PURE__*/React.createElement("p", {
    className: "sp-ex"
  }, w.g.ex.replace(/ \([^)]*\)$/, ""), /*#__PURE__*/React.createElement("span", null, /\(([^)]*)\)$/.test(w.g.ex) ? /\(([^)]*)\)$/.exec(w.g.ex)[1] : ""))), w.g.items.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h3", null, "Sentences from the readers"), /*#__PURE__*/React.createElement("ul", {
    className: "sp-items"
  }, w.g.items.map((s, j) => /*#__PURE__*/React.createElement("li", {
    key: j
  }, s)))))), /*#__PURE__*/React.createElement("div", {
    className: "tg-foot"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    disabled: !prev,
    onClick: () => prev && onOpen(prev.id)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back",
    s: 16
  }), prev ? "Week " + prev.w : "Back"), next && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: () => onOpen(next.id)
  }, "Week ", next.w, /*#__PURE__*/React.createElement(Icon, {
    n: "next",
    s: 16
  })))), print && /*#__PURE__*/React.createElement("div", {
    className: "sp-sheet-wrap"
  }, /*#__PURE__*/React.createElement(SpagSheet, {
    w: w,
    kind: print
  })));
}

/* ---------- printed sheets: black and white, Andika, ruled lines, activities numbered, no weekdays ---------- */
function Lines({
  n = 1
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "sh-lines"
  }, Array.from({
    length: n
  }, (_, i) => /*#__PURE__*/React.createElement("i", {
    key: i
  })));
}
function Gap({
  g
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "sh-gapw"
  }, g[1], /*#__PURE__*/React.createElement("span", {
    className: "sh-gap",
    style: {
      minWidth: Math.max(1.6, g[2].length * 0.85) + "em"
    }
  }), g[3]);
}
function SpellAct({
  w,
  a,
  n
}) {
  const it = w.it;
  const id = actId(a);
  const words = w.words;
  const H = ({
    t,
    i
  }) => /*#__PURE__*/React.createElement("h3", {
    className: "sh-h"
  }, "Activity ", n, ": ", t, /*#__PURE__*/React.createElement("span", null, i));
  if (id === "ACT-005") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Look, say, cover, write, check",
    i: "Look at each word and say it. Cover it, write it, then check."
  }), /*#__PURE__*/React.createElement("table", {
    className: "sh-lscwc"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Look and say"), /*#__PURE__*/React.createElement("th", null, "Cover and write"), /*#__PURE__*/React.createElement("th", null, "Check"), /*#__PURE__*/React.createElement("th", null, "Write again"))), /*#__PURE__*/React.createElement("tbody", null, words.map(x => /*#__PURE__*/React.createElement("tr", {
    key: x
  }, /*#__PURE__*/React.createElement("td", null, x), /*#__PURE__*/React.createElement("td", null), /*#__PURE__*/React.createElement("td", {
    className: "c"
  }, "\u2610"), /*#__PURE__*/React.createElement("td", null))))));
  if (id === "ACT-006") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Dictation",
    i: "Listen to your teacher. Write each sentence."
  }), (w.dic.length ? w.dic : [0, 1]).map((_, j) => /*#__PURE__*/React.createElement("div", {
    key: j,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, j + 1), /*#__PURE__*/React.createElement(Lines, {
    n: w.y <= 1 ? 1 : 2
  }))));
  if (id === "ACT-001" && Object.keys(it.groups).length) {
    const g = it.groups;
    const bank = Object.values(g).flat().sort();
    return /*#__PURE__*/React.createElement("div", {
      className: "sh-act"
    }, /*#__PURE__*/React.createElement(H, {
      t: "Sort it",
      i: "Write each word under its spelling pattern."
    }), /*#__PURE__*/React.createElement("p", {
      className: "sh-bank"
    }, bank.join("    ")), /*#__PURE__*/React.createElement("div", {
      className: "sh-cols"
    }, Object.keys(g).map(k => /*#__PURE__*/React.createElement("div", {
      key: k
    }, /*#__PURE__*/React.createElement("b", null, k.replace("-e", "_e")), /*#__PURE__*/React.createElement(Lines, {
      n: g[k].length
    })))));
  }
  if (id === "ACT-008" && it.choose.length) return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Choose it",
    i: "Tick the right spelling."
  }), /*#__PURE__*/React.createElement("div", {
    className: "sh-choose"
  }, it.choose.slice(0, 6).map(([x, o]) => /*#__PURE__*/React.createElement("div", {
    key: x
  }, o.map(y => /*#__PURE__*/React.createElement("span", {
    key: y
  }, "\u2610 ", y))))));
  if (id === "ACT-009" && it.cloze.length) return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Complete it",
    i: "Write the missing word from the box."
  }), /*#__PURE__*/React.createElement("p", {
    className: "sh-bank"
  }, it.cloze.map(c => c[2].toLowerCase()).sort().join("    ")), it.cloze.map((c, j) => /*#__PURE__*/React.createElement("p", {
    key: j,
    className: "sh-cloze"
  }, j + 1, ". ", c[0], /*#__PURE__*/React.createElement("span", {
    className: "sh-gap",
    style: {
      minWidth: "6em"
    }
  }), c[1])));
  if (id === "ACT-012" && it.build.length) return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Build it",
    i: "Put the parts together and write the word."
  }), it.build.slice(0, 6).map(([x, p, r, s]) => /*#__PURE__*/React.createElement("p", {
    key: x,
    className: "sh-build"
  }, [p, r, s].filter(Boolean).join(" + "), " = ", /*#__PURE__*/React.createElement("span", {
    className: "sh-gap",
    style: {
      minWidth: "8em"
    }
  }))));
  if ((id === "ACT-004" || id === "ACT-014") && it.halves.length) {
    const h = it.halves.slice(0, 6);
    const right = h.map(x => x[1]).slice().sort();
    return /*#__PURE__*/React.createElement("div", {
      className: "sh-act"
    }, /*#__PURE__*/React.createElement(H, {
      t: id === "ACT-004" ? "Match it" : "Connect it",
      i: "Join the two halves to make a word. Write the word."
    }), /*#__PURE__*/React.createElement("div", {
      className: "sh-match"
    }, h.map((x, j) => /*#__PURE__*/React.createElement("div", {
      key: j
    }, /*#__PURE__*/React.createElement("span", null, x[0]), /*#__PURE__*/React.createElement("span", null, right[j]), /*#__PURE__*/React.createElement("span", {
      className: "sh-gap",
      style: {
        minWidth: "7em"
      }
    })))));
  }
  if (id === "ACT-018") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Investigate it",
    i: "Find each word in a dictionary. Write what it means."
  }), words.slice().sort((a, b) => b.length - a.length).slice(0, 4).map(x => /*#__PURE__*/React.createElement("div", {
    key: x,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, x), /*#__PURE__*/React.createElement(Lines, null))));
  if (id === "ACT-020") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "My word log",
    i: "Choose three words you find tricky. Write each one, then use it in a sentence."
  }), [1, 2, 3].map(j => /*#__PURE__*/React.createElement("div", {
    key: j,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, j), /*#__PURE__*/React.createElement(Lines, {
    n: 2
  }))));
  if (id === "ACT-003") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Change one letter",
    i: "Change one letter to make a new word. Write it."
  }), /*#__PURE__*/React.createElement("div", {
    className: "sh-match"
  }, words.filter(x => x.length <= 5 && !/'/.test(x)).slice(0, 5).map(x => /*#__PURE__*/React.createElement("div", {
    key: x
  }, /*#__PURE__*/React.createElement("span", null, x), /*#__PURE__*/React.createElement("span", null, "\u2192"), /*#__PURE__*/React.createElement("span", {
    className: "sh-gap",
    style: {
      minWidth: "6em"
    }
  })))));
  /* Fill the gap, and the fallback for any activity without items */
  return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Fill the gap",
    i: "Write the missing letters."
  }), /*#__PURE__*/React.createElement("div", {
    className: "sh-gaps"
  }, it.gaps.slice(0, 8).map(g => /*#__PURE__*/React.createElement("span", {
    key: g[0]
  }, /*#__PURE__*/React.createElement(Gap, {
    g: g
  })))));
}

/* Grammar activities. The bank ID decides the kind; the last activity on the sheet is always Write it (independent
   use), and no kind appears twice. */
const G_KIND = {
  "ACT-007": "spot",
  "ACT-001": "spot",
  "ACT-008": "spot",
  "ACT-010": "arrange",
  "ACT-013": "fix",
  "ACT-016": "fix",
  "ACT-017": "combine",
  "ACT-015": "explain",
  "ACT-009": "arrange",
  "ACT-011": "fix",
  "ACT-019": "spot",
  "ACT-014": "spot",
  "ACT-004": "spot",
  "ACT-018": "explain",
  "ACT-020": "spot"
};
function gKinds(w, items) {
  const order = ["spot", "arrange", "fix", "combine", "explain"];
  const can = k => k === "spot" || k === "fix" ? items.length > 0 : k === "arrange" ? w.g.arr.length > 0 : true;
  const out = [];
  w.g.p.forEach(a => {
    let k = G_KIND[actId(a)] || "spot";
    if (!can(k) || out.includes(k)) k = order.find(x => can(x) && !out.includes(x));
    out.push(k);
  });
  return out;
}
function GramAct({
  w,
  kind,
  n,
  items
}) {
  const look = w.g.look[0];
  const H = ({
    t,
    i
  }) => /*#__PURE__*/React.createElement("h3", {
    className: "sh-h"
  }, "Activity ", n, ": ", t, /*#__PURE__*/React.createElement("span", null, i));
  const list = items.slice(0, 3);
  if (kind === "spot") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Spot it",
    i: look ? `Underline ${look}.` : "Read each sentence. Underline the part your teacher shows you."
  }), list.map((s, j) => /*#__PURE__*/React.createElement("p", {
    key: j,
    className: "sh-sent"
  }, j + 1, ". ", s)));
  if (kind === "arrange") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Arrange it",
    i: "Put the words in order to make a sentence. Write it."
  }), w.g.arr.filter(t => t.length <= 10).slice(0, 2).map((t, j) => /*#__PURE__*/React.createElement("div", {
    key: j,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, j + 1), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "sh-bank"
  }, t.join("  /  ")), /*#__PURE__*/React.createElement(Lines, null)))));
  if (kind === "fix") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Fix it",
    i: "Write each sentence correctly, with a capital letter and the right punctuation."
  }), list.slice(0, 2).map((s, j) => /*#__PURE__*/React.createElement("div", {
    key: j,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, j + 1), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "sh-sent"
  }, s.charAt(0).toLowerCase() + s.slice(1).replace(/[.!?]["”]?$/, "")), /*#__PURE__*/React.createElement(Lines, null)))));
  if (kind === "combine") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Combine it",
    i: "Write two short sentences. Then join them into one with and, but, so or because."
  }), [1, 2].map(j => /*#__PURE__*/React.createElement("div", {
    key: j,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, j), /*#__PURE__*/React.createElement(Lines, {
    n: 2
  }))));
  if (kind === "explain") return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Explain it",
    i: "Say what this week's rule is, in your own words. Give one example."
  }), /*#__PURE__*/React.createElement(Lines, {
    n: 4
  }));
  return /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement(H, {
    t: "Write it",
    i: "Write two sentences of your own" + (look ? ` that use ${look}.` : " like the example.")
  }), [1, 2].map(j => /*#__PURE__*/React.createElement("div", {
    key: j,
    className: "sh-num"
  }, /*#__PURE__*/React.createElement("b", null, j), /*#__PURE__*/React.createElement(Lines, {
    n: 2
  }))));
}
function SpagSheet({
  w,
  kind
}) {
  const head = t => /*#__PURE__*/React.createElement("div", {
    className: "sh-top"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh-t"
  }, t), /*#__PURE__*/React.createElement("div", {
    className: "sh-meta"
  }, /*#__PURE__*/React.createElement("img", {
    className: "sh-logo",
    src: "assets/logo-spag.png",
    alt: "SPaG"
  }), /*#__PURE__*/React.createElement("span", null, "Year ", w.y, " \xB7 Week ", w.w)), /*#__PURE__*/React.createElement("div", {
    className: "sh-nd"
  }, /*#__PURE__*/React.createElement("span", null, "Name"), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("span", null, "Date"), /*#__PURE__*/React.createElement("i", {
    className: "d"
  })));
  const foot = /*#__PURE__*/React.createElement("div", {
    className: "sh-foot"
  }, "Haaraya \xB7 SPaG \xB7 ", w.id);
  const items = w.g.items.length ? w.g.items : w.dic;
  const review = w.ty === "Review and assessment";
  if (kind === "sw") {
    const acts = w.acts;
    return /*#__PURE__*/React.createElement("div", {
      className: "sh-page"
    }, head("Spelling"), /*#__PURE__*/React.createElement("p", {
      className: "sh-focus"
    }, review ? "Review words" : "This week: " + spLabel(w.f).replace(/\([^)]*\)/g, "").replace(/\s+;/g, ";").trim()), acts.map((a, j) => /*#__PURE__*/React.createElement(SpellAct, {
      key: j,
      w: w,
      a: a,
      n: j + 1
    })), foot);
  }
  if (kind === "shw") {
    const extra = ["ACT-008", "ACT-002", "ACT-009", "ACT-004"].find(x => !w.acts.some(a => actId(a) === x)) || "ACT-002";
    return /*#__PURE__*/React.createElement("div", {
      className: "sh-page"
    }, head("Spelling homework"), /*#__PURE__*/React.createElement("p", {
      className: "sh-tick"
    }, "Do the activities your teacher has ticked."), /*#__PURE__*/React.createElement("div", {
      className: "sh-hw"
    }, /*#__PURE__*/React.createElement("span", {
      className: "sh-box"
    }), /*#__PURE__*/React.createElement(SpellAct, {
      w: w,
      a: "ACT-005 Study It",
      n: 1
    })), /*#__PURE__*/React.createElement("div", {
      className: "sh-hw"
    }, /*#__PURE__*/React.createElement("span", {
      className: "sh-box"
    }), /*#__PURE__*/React.createElement(SpellAct, {
      w: w,
      a: extra,
      n: 2
    })), /*#__PURE__*/React.createElement("div", {
      className: "sh-hw"
    }, /*#__PURE__*/React.createElement("span", {
      className: "sh-box"
    }), /*#__PURE__*/React.createElement("div", {
      className: "sh-act"
    }, /*#__PURE__*/React.createElement("h3", {
      className: "sh-h"
    }, "Activity 3: Use your words", /*#__PURE__*/React.createElement("span", null, "Write a sentence for three of this week's words.")), [1, 2, 3].map(j => /*#__PURE__*/React.createElement("div", {
      key: j,
      className: "sh-num"
    }, /*#__PURE__*/React.createElement("b", null, j), /*#__PURE__*/React.createElement(Lines, {
      n: w.y <= 1 ? 1 : 2
    }))))), /*#__PURE__*/React.createElement("div", {
      className: "sh-hw"
    }, /*#__PURE__*/React.createElement("span", {
      className: "sh-box"
    }), /*#__PURE__*/React.createElement(SpellAct, {
      w: w,
      a: "ACT-020 My Word Log",
      n: 4
    })), foot);
  }
  if (kind === "gw") {
    return /*#__PURE__*/React.createElement("div", {
      className: "sh-page"
    }, head("Grammar and punctuation"), /*#__PURE__*/React.createElement("p", {
      className: "sh-focus"
    }, review ? "Review" : spGFocus(w).replace(/; /g, ". ")), w.g.ex && /*#__PURE__*/React.createElement("div", {
      className: "sh-ex"
    }, /*#__PURE__*/React.createElement("b", null, "Look"), /*#__PURE__*/React.createElement("p", null, w.g.ex.replace(/ \([^)]*\)$/, ""))), gKinds(w, items).map((k, j) => /*#__PURE__*/React.createElement(GramAct, {
      key: j,
      w: w,
      kind: k,
      n: j + 1,
      items: j === 0 ? items : items.slice(1).concat(items.slice(0, 1))
    })), /*#__PURE__*/React.createElement(GramAct, {
      w: w,
      kind: "write",
      n: 3,
      items: items
    }), foot);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "sh-page"
  }, head("Grammar homework"), /*#__PURE__*/React.createElement("p", {
    className: "sh-tick"
  }, "Do the activities your teacher has ticked."), w.g.ex && /*#__PURE__*/React.createElement("div", {
    className: "sh-ex"
  }, /*#__PURE__*/React.createElement("b", null, "Look"), /*#__PURE__*/React.createElement("p", null, w.g.ex.replace(/ \([^)]*\)$/, ""))), /*#__PURE__*/React.createElement("div", {
    className: "sh-hw"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sh-box"
  }), /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "sh-h"
  }, "Activity 1: Copy it", /*#__PURE__*/React.createElement("span", null, "Copy the sentence in the box. ", w.g.look[0] ? `Underline ${w.g.look[0]}.` : "")), /*#__PURE__*/React.createElement(Lines, {
    n: 2
  }))), /*#__PURE__*/React.createElement("div", {
    className: "sh-hw"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sh-box"
  }), /*#__PURE__*/React.createElement(GramAct, {
    w: w,
    kind: "write",
    n: 2,
    items: items
  })), /*#__PURE__*/React.createElement("div", {
    className: "sh-hw"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sh-box"
  }), /*#__PURE__*/React.createElement("div", {
    className: "sh-act"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "sh-h"
  }, "Activity 3: Find it", /*#__PURE__*/React.createElement("span", null, "Find one sentence like this in a book you are reading. Copy it.")), /*#__PURE__*/React.createElement(Lines, {
    n: 2
  }))), foot);
}

/* ---------- pupil practice: Gemmanti.html?spag=<week id>, full screen, no sign-in needed ---------- */
/* Pupil practice. In the pupil's own window (Gemmanti.html?spag=<week>), a signed-in pupil's games are saved
   to their own record. Opened by the teacher as a pupil (childId), games are saved to that pupil. */
function SpagPractice({
  id,
  childId,
  onExit,
  onSaved,
  local
}) {
  const w = spWeek(id);
  const [mode, setMode] = React.useState(null);
  const [saved, setSaved] = React.useState(null);
  React.useEffect(() => {
    if (w) document.title = "Spelling practice · Gemmanti";
  }, [w]);
  const save = async (game, score, total) => {
    if (local) {
      setSaved("saved");
      if (onSaved) onSaved({
        week: id,
        game,
        score,
        total,
        at: new Date().toISOString()
      });
      return;
    }
    setSaved("saving");
    try {
      if (!window.HLLive || !window.HaarayaSupabase) throw new Error("offline");
      if (!childId) {
        const s = (await window.HaarayaSupabase.auth.getSession()).data.session;
        if (!s) {
          setSaved(null);
          return;
        }
      }
      await HLLive.saveSpag(childId || null, id, game, score, total);
      setSaved("saved");
      if (onSaved) onSaved({
        week: id,
        game,
        score,
        total,
        at: new Date().toISOString()
      });
    } catch (e) {
      console.warn("SPaG practice not saved", e);
      setSaved(childId ? "failed" : null);
    }
  };
  const exitBtn = onExit ? /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: onExit
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back",
    s: 15
  }), "Finish") : window.opener ? /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: () => window.close()
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back",
    s: 15
  }), "Close") : /*#__PURE__*/React.createElement("a", {
    className: "hl-btn ghost sm",
    href: "../Haaraya%20Home.html"
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back",
    s: 15
  }), "My books");
  if (!w) return /*#__PURE__*/React.createElement("div", {
    className: "spp"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spp-card"
  }, /*#__PURE__*/React.createElement("h1", null, "Practice not found"), /*#__PURE__*/React.createElement("p", null, "Ask your teacher to open it again.")));
  const modes = [["lscwc", "Look, say, cover, write", "Learn each word"], ["listen", "Listen and spell", "Hear a word, then spell it"], w.it.gaps.length && ["gap", "Fill the gap", "Write the missing letters"], w.it.choose.length && ["choose", "Choose the spelling", "Pick the right one"], w.dic.length && w.y > 1 && ["dict", "Sentence dictation", "Hear a sentence, then write it"]].filter(Boolean);
  if (!mode) return /*#__PURE__*/React.createElement("div", {
    className: "spp"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spp-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spp-top"
  }, exitBtn, /*#__PURE__*/React.createElement("span", null)), /*#__PURE__*/React.createElement("img", {
    className: "spp-logo",
    src: "assets/logo-spag.png",
    alt: "SPaG"
  }), /*#__PURE__*/React.createElement("p", {
    className: "spp-eyebrow"
  }, "Spelling practice \xB7 Year ", w.y, " \xB7 Week ", w.w), /*#__PURE__*/React.createElement("h1", null, "Choose a game"), /*#__PURE__*/React.createElement("div", {
    className: "spp-modes"
  }, modes.map(([k, t, d]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    onClick: () => {
      setSaved(null);
      setMode(k);
    }
  }, /*#__PURE__*/React.createElement("b", null, t), /*#__PURE__*/React.createElement("span", null, d)))), !spCanSay() && /*#__PURE__*/React.createElement("p", {
    className: "spp-note"
  }, "This device cannot read words aloud. Ask your teacher to say them.")));
  return /*#__PURE__*/React.createElement(SpagGame, {
    w: w,
    mode: mode,
    onDone: () => setMode(null),
    onFinish: (sc, tot) => save(mode, sc, tot),
    saved: saved
  });
}
function SpagGame({
  w,
  mode,
  onDone,
  onFinish,
  saved
}) {
  const items = React.useMemo(() => {
    if (mode === "gap") return w.it.gaps.map(g => ({
      word: g[0],
      g
    }));
    if (mode === "choose") return w.it.choose.map(([word, o]) => ({
      word,
      o
    }));
    if (mode === "dict") return w.dic.map(s => ({
      word: s
    }));
    return w.words.map(word => ({
      word
    }));
  }, [w, mode]);
  const [i, setI] = React.useState(0);
  const [val, setVal] = React.useState("");
  const [phase, setPhase] = React.useState(mode === "lscwc" ? "look" : "ask");
  const [tries, setTries] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [fb, setFb] = React.useState(null);
  const inp = React.useRef(null);
  const it = items[i];
  const sent = React.useRef(false);
  React.useEffect(() => {
    if (!it && items.length && !sent.current) {
      sent.current = true;
      if (onFinish) onFinish(score, items.length);
    }
  }, [it]);
  const norm = s => String(s || "").trim().replace(/[’]/g, "'").replace(/\s+/g, " ").replace(/[.!?]$/, "").toLowerCase();
  React.useEffect(() => {
    if (it && (mode === "listen" || mode === "dict")) spSay(it.word);
  }, [i, mode]);
  React.useEffect(() => {
    if (inp.current) inp.current.focus();
  }, [i, phase]);
  if (!it) return /*#__PURE__*/React.createElement("div", {
    className: "spp"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spp-card"
  }, /*#__PURE__*/React.createElement("h1", null, score * 2 >= items.length ? "Well done!" : "Good try!"), /*#__PURE__*/React.createElement("p", {
    className: "spp-big"
  }, score, " of ", items.length, " right first time"), saved === "saved" && /*#__PURE__*/React.createElement("p", {
    className: "spp-note"
  }, "Saved. Your teacher can see it."), saved === "failed" && /*#__PURE__*/React.createElement("p", {
    className: "spp-note"
  }, "This score could not be saved."), /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: onDone
  }, "Choose another game"))));
  const answer = mode === "gap" ? it.g[2] : it.word;
  const nextItem = () => {
    setI(i + 1);
    setVal("");
    setTries(0);
    setFb(null);
    setPhase(mode === "lscwc" ? "look" : "ask");
  };
  const check = v => {
    const ok = norm(v) === norm(answer);
    if (ok) {
      if (tries === 0) setScore(score + 1);
      setFb({
        ok: true,
        t: "Yes! That's right."
      });
      setTimeout(nextItem, 900);
    } else {
      const t = tries + 1;
      setTries(t);
      setFb({
        ok: false,
        t: t >= 2 ? `It is spelt: ${it.word}` : "Not yet. Try again."
      });
      if (t >= 2) setTimeout(nextItem, 2200);
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "spp"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spp-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "spp-top"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost sm",
    onClick: onDone
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back",
    s: 15
  }), "Games"), /*#__PURE__*/React.createElement("span", null, i + 1, " of ", items.length)), mode === "lscwc" && phase === "look" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "spp-ins"
  }, "Look at the word. Say it. Then cover it."), /*#__PURE__*/React.createElement("p", {
    className: "spp-word"
  }, it.word), /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, spCanSay() && /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => spSay(it.word)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "vol",
    s: 18
  }), "Hear it"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: () => setPhase("ask")
  }, "Cover it"))), (mode === "listen" || mode === "dict" || mode === "lscwc" && phase === "ask") && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "spp-ins"
  }, mode === "lscwc" ? "Now write the word." : mode === "dict" ? "Listen. Write the sentence." : "Listen. Spell the word."), mode !== "lscwc" && spCanSay() && /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => spSay(it.word)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "vol",
    s: 18
  }), "Hear it again")), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      if (val.trim()) check(val);
    }
  }, /*#__PURE__*/React.createElement("input", {
    ref: inp,
    className: "spp-in" + (mode === "dict" ? " long" : ""),
    value: val,
    onChange: e => setVal(e.target.value),
    autoComplete: "off",
    autoCapitalize: "off",
    spellCheck: "false",
    "aria-label": "Your answer"
  }), /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    type: "submit"
  }, "Check")))), mode === "gap" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "spp-ins"
  }, "Write the missing letters."), spCanSay() && /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => spSay(it.word)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "vol",
    s: 18
  }), "Hear the word")), /*#__PURE__*/React.createElement("form", {
    className: "spp-gapf",
    onSubmit: e => {
      e.preventDefault();
      if (val.trim()) check(val);
    }
  }, /*#__PURE__*/React.createElement("span", null, it.g[1]), /*#__PURE__*/React.createElement("input", {
    ref: inp,
    className: "spp-in gap",
    style: {
      width: Math.max(2, it.g[2].length + 1) + "ch"
    },
    value: val,
    onChange: e => setVal(e.target.value),
    autoComplete: "off",
    autoCapitalize: "off",
    spellCheck: "false",
    "aria-label": "Missing letters"
  }), /*#__PURE__*/React.createElement("span", null, it.g[3]), /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    type: "submit"
  }, "Check")))), mode === "choose" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "spp-ins"
  }, "Which is the right spelling?"), spCanSay() && /*#__PURE__*/React.createElement("div", {
    className: "spp-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: () => spSay(it.word)
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "vol",
    s: 18
  }), "Hear the word")), /*#__PURE__*/React.createElement("div", {
    className: "spp-opts"
  }, it.o.map(o => /*#__PURE__*/React.createElement("button", {
    key: o,
    disabled: fb && fb.ok,
    onClick: () => check(o)
  }, o)))), fb && /*#__PURE__*/React.createElement("p", {
    className: "spp-fb " + (fb.ok ? "ok" : "no"),
    role: "status"
  }, fb.t)));
}
Object.assign(window, {
  SpagModule,
  SpagWeek,
  SpagPractice,
  spWeek
});
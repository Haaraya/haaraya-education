function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Gemmanti — homework on screen (demo). The teacher sets a book's Home Link
   homework (all of it, or the activities she ticks); the student does it alone on
   a tablet and hands it in; the teacher marks it Right, Partly or Not yet; the
   student sees the marks on their own page. Paper stays: Print is always there.
   Scores follow the sheet: each activity has its marks; a stretch only adds. */
const HWX = window.HLHW;
const hwRec = (L, code) => (L.homework || {})[code] || null;
const hwText = (sc, sh) => !sc ? "" : `${hlHalf(sc.got)}/${sc.max}${sc.bonus ? ` + ${hlHalf(sc.bonus)} bonus` : ""}${sc.toMark && !sh ? ` · ${sc.toMark} to mark` : ""}`;
const HW_STATUS = {
  set: "Not started",
  in_progress: "Started",
  handed_in: "Handed in",
  marked: "Marked"
};

/* The student's card on their home page. */
function HwCard({
  L
}) {
  const {
    go
  } = useHL();
  const list = Object.entries(L.homework || {}).filter(([c]) => HWX.get(c));
  if (!list.length) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "hw-cards"
  }, list.map(([c, r]) => {
    const h = HWX.get(c);
    const sc = HWX.score(h, r.set, r.resp, r.marks);
    return /*#__PURE__*/React.createElement("button", {
      key: c,
      className: "hw-card " + r.status,
      onClick: () => go("homework", {
        code: c
      })
    }, /*#__PURE__*/React.createElement("span", {
      className: "hw-ic"
    }, /*#__PURE__*/React.createElement(Icon, {
      n: "sheet",
      s: 22
    })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "eyebrow"
    }, h.kind, " \xB7 ", r.status === "marked" ? r.seen ? "marked" : "your teacher has marked it" : r.status === "handed_in" ? "handed in" : "to do"), /*#__PURE__*/React.createElement("b", null, h.title), /*#__PURE__*/React.createElement("span", {
      className: "sub"
    }, r.status === "marked" ? `Your mark: ${hwText(sc, true)}` : `${r.set.length} ${r.set.length === 1 ? "activity" : "activities"} to do`)), /*#__PURE__*/React.createElement("span", {
      className: "hl-btn go " + (r.status === "set" || r.status === "in_progress" ? "yellow" : "ghost")
    }, r.status === "set" ? "Start" : r.status === "in_progress" ? "Resume" : "Open"));
  }));
}

/* The student does the homework. */
function HomeworkPlayer({
  L,
  code
}) {
  const {
    state,
    go,
    hwResp,
    hwHandIn,
    hwSeen
  } = useHL();
  const h = HWX.get(code);
  const r = hwRec(L, code);
  const [need, setNeed] = React.useState([]);
  React.useEffect(() => {
    if (r && r.status === "marked" && !r.seen) hwSeen(L.id, code);
  }, []);
  if (!h || !r) return /*#__PURE__*/React.createElement("div", {
    className: "kid-wrap"
  }, /*#__PURE__*/React.createElement("p", null, "This homework is not set for you."), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: () => go(state.role === "pupil" ? "hwlist" : "home")
  }, "Back"));
  const done = r.status === "handed_in" || r.status === "marked";
  const marked = r.status === "marked";
  const sc = HWX.score(h, r.set, r.resp, r.marks);
  const acts = h.acts.filter(a => r.set.includes(a.n));
  const handIn = () => {
    const m = HWX.missing(h, r.set, r.resp);
    if (m.length) {
      setNeed(m);
      const el = document.getElementById("ws-" + m[0]);
      if (el) el.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
      return;
    }
    hwHandIn(L.id, code);
    window.scrollTo(0, 0);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "kid-wrap hw-play"
  }, /*#__PURE__*/React.createElement(WsCodeCtx.Provider, {
    value: code
  }, /*#__PURE__*/React.createElement(WsMarkCtx.Provider, {
    value: {
      marks: r.marks || {},
      edit: false
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "back",
    onClick: () => go(state.role === "pupil" ? "hwlist" : "home")
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "back"
  }), state.role === "pupil" ? "My homework" : "Home"), /*#__PURE__*/React.createElement("div", {
    className: "hw-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow"
  }, h.kind, " \xB7 Level ", h.level), /*#__PURE__*/React.createElement("h1", null, h.title), /*#__PURE__*/React.createElement("p", null, done ? marked ? "Your teacher has marked it. Look at your marks below." : "Handed in. Your teacher will mark it." : "Do the activities on your own. Number the stretch only if you want more.")), marked && /*#__PURE__*/React.createElement("div", {
    className: "hw-score"
  }, /*#__PURE__*/React.createElement("span", null, "Your mark"), /*#__PURE__*/React.createElement("b", null, hlHalf(sc.got), "/", sc.max), sc.bonus > 0 && /*#__PURE__*/React.createElement("em", null, "+ ", hlHalf(sc.bonus), " bonus"))), acts.map(a => /*#__PURE__*/React.createElement("section", {
    key: a.n,
    className: "card hw-act" + (a.stretch ? " stretch" : "")
  }, /*#__PURE__*/React.createElement("div", {
    className: "hw-act-h"
  }, /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement("span", {
    className: "hw-n"
  }, a.n), a.q), /*#__PURE__*/React.createElement("span", {
    className: "hw-marks"
  }, a.stretch ? "Bonus" : `${a.marks} ${a.marks === 1 ? "mark" : "marks"}`, marked && ` · you got ${hlHalf(HWX.actScore(a, r.resp, r.marks).pts)}`)), a.items.map(it => /*#__PURE__*/React.createElement(WsItem, {
    key: it.id,
    it: it,
    v: (r.resp || {})[it.id],
    set: done ? null : v => {
      hwResp(L.id, code, it.id, v);
      setNeed(n => n.filter(x => x !== it.id));
    },
    ro: done,
    fb: marked ? wsKeyedHw(it, r.resp) : null,
    need: need.includes(it.id)
  })))), !done && /*#__PURE__*/React.createElement("div", {
    className: "hw-foot"
  }, need.length > 0 && /*#__PURE__*/React.createElement("p", {
    className: "hw-need"
  }, "Some answers are empty. Fill them in, then hand in."), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn yellow",
    onClick: handIn
  }, "Hand in my homework", /*#__PURE__*/React.createElement(Icon, {
    n: "next",
    s: 18
  }))))));
}
function wsKeyedHw(it, resp) {
  const fb = HLWS.check(it, (resp || {})[it.id]);
  fb.units = fb.units.map((u, i) => ({
    ...u,
    key: it.id + ":" + i,
    written: !!HLWS.WRITTEN[it.t]
  }));
  return fb;
}

/* Teacher: homework for the class. */
function THomework({
  cls,
  learners
}) {
  const {
    state
  } = useHL();
  const [setFor, setSetFor] = React.useState(null); // { ids, code }
  const [mark, setMark] = React.useState(null); // { id, code }
  /* Each student: the Home Link for their book, and the spelling and grammar homework for its SPaG week. */
  const rows = learners.slice().sort((a, b) => a.level - b.level).flatMap(L => {
    const asg = state.live ? (state.assignments || []).filter(a => a.to && a.to.includes(L.id)).map(a => a.ref) : [(hlAssignedFor(state, L).find(a => a.type === "worksheet") || {}).ref];
    const b = asg.find(x => x && HWX.allFor(x).length) || (LD.BOOKS.find(x => x.l === L.level) || {}).id;
    const all = b ? HWX.allFor(b) : [];
    return all.length ? all.map((h, i) => ({
      L,
      code: h.code,
      first: i === 0
    })) : [{
      L,
      code: null,
      first: true
    }];
  });
  const toMark = rows.filter(x => x.code && (hwRec(x.L, x.code) || {}).status === "handed_in").length;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "ph-h"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, "Homework"), /*#__PURE__*/React.createElement("p", null, cls.name, " \xB7 for each student: the Home Link for their book, and the spelling and grammar homework for its week. ", toMark ? `${toMark} handed in, waiting for you.` : ""))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tbl-wrap"
  }, /*#__PURE__*/React.createElement("table", {
    className: "tbl"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Student"), /*#__PURE__*/React.createElement("th", null, "Homework"), /*#__PURE__*/React.createElement("th", null, "Status"), /*#__PURE__*/React.createElement("th", null, "Mark"), /*#__PURE__*/React.createElement("th", null))), /*#__PURE__*/React.createElement("tbody", null, rows.map(({
    L,
    code,
    first
  }) => {
    const h = code && HWX.get(code);
    const r = code && hwRec(L, code);
    const sc = r && HWX.score(h, r.set, r.resp, r.marks);
    return /*#__PURE__*/React.createElement("tr", {
      key: L.id + (code || ""),
      className: first ? "hw-first" : "hw-more"
    }, /*#__PURE__*/React.createElement("td", null, first && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("b", null, L.name), " ", /*#__PURE__*/React.createElement(LevelTag, {
      l: L.level
    }))), /*#__PURE__*/React.createElement("td", null, h ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
      className: "hw-kind"
    }, h.kind), " ", h.title) : /*#__PURE__*/React.createElement("span", {
      className: "hw-dim"
    }, "No homework for this book yet")), /*#__PURE__*/React.createElement("td", null, r ? /*#__PURE__*/React.createElement("span", {
      className: "hw-st " + r.status
    }, HW_STATUS[r.status]) : h ? /*#__PURE__*/React.createElement("span", {
      className: "hw-dim"
    }, "Not set") : ""), /*#__PURE__*/React.createElement("td", null, r && (r.status === "handed_in" || r.status === "marked") ? hwText(sc) : ""), /*#__PURE__*/React.createElement("td", {
      className: "hw-acts"
    }, h && /*#__PURE__*/React.createElement(React.Fragment, null, (!r || r.status === "set") && /*#__PURE__*/React.createElement("button", {
      className: "hl-btn sm",
      onClick: () => setSetFor({
        ids: [L.id],
        code
      })
    }, r ? "Change" : "Set"), r && r.status === "handed_in" && /*#__PURE__*/React.createElement("button", {
      className: "hl-btn sm yellow",
      onClick: () => setMark({
        id: L.id,
        code
      })
    }, "Mark"), r && r.status === "marked" && /*#__PURE__*/React.createElement("button", {
      className: "hl-btn ghost sm",
      onClick: () => setMark({
        id: L.id,
        code
      })
    }, "Open"), h.kind === "Home Link" ? /*#__PURE__*/React.createElement(MaterialDownload, {
      code: h.book,
      kind: "homelink",
      small: true
    }) : /*#__PURE__*/React.createElement(MaterialDownload, {
      code: h.book,
      kind: h.kind === "Spelling homework" ? "spelling-homework" : "grammar-homework",
      small: true
    }))));
  }))))), /*#__PURE__*/React.createElement("p", {
    className: "hw-dim",
    style: {
      marginTop: 12
    }
  }, "Students do homework on their own, on a tablet or on paper. Print is always there for paper."), setFor && /*#__PURE__*/React.createElement(HwSetModal, _extends({}, setFor, {
    onClose: () => setSetFor(null)
  })), mark && /*#__PURE__*/React.createElement(HwMarkDrawer, {
    L: state.learners[mark.id],
    code: mark.code,
    onClose: () => setMark(null)
  }));
}
function HwSetModal({
  ids,
  code,
  onClose
}) {
  const {
    state,
    hwSet
  } = useHL();
  const h = HWX.get(code);
  const prev = hwRec(state.learners[ids[0]], code);
  const [on, setOn] = React.useState(() => prev ? prev.set : h.acts.map(a => a.n));
  const tog = n => setOn(s => s.includes(n) ? s.filter(x => x !== n) : s.concat(n).sort());
  return /*#__PURE__*/React.createElement("div", {
    className: "assign-ov",
    onMouseDown: e => {
      if (e.target === e.currentTarget) onClose();
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "assign-modal hw-modal",
    role: "dialog",
    "aria-label": "Set homework"
  }, /*#__PURE__*/React.createElement("div", {
    className: "assign-head"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", null, "Set homework: ", h.title), /*#__PURE__*/React.createElement("div", {
    className: "sub"
  }, ids.map(i => state.learners[i].name).join(", "), " \xB7 tick the activities to do")), /*#__PURE__*/React.createElement("button", {
    className: "assign-x",
    onClick: onClose,
    "aria-label": "Close"
  }, "\xD7")), /*#__PURE__*/React.createElement("div", {
    className: "hw-set"
  }, h.acts.map(a => /*#__PURE__*/React.createElement("label", {
    key: a.n,
    className: on.includes(a.n) ? "on" : ""
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: on.includes(a.n),
    onChange: () => tog(a.n)
  }), /*#__PURE__*/React.createElement("span", {
    className: "hw-n"
  }, a.n), /*#__PURE__*/React.createElement("span", null, a.q), /*#__PURE__*/React.createElement("em", null, a.stretch ? "bonus" : `${a.marks} ${a.marks === 1 ? "mark" : "marks"}`)))), /*#__PURE__*/React.createElement("div", {
    className: "assign-foot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "assign-picked"
  }, on.length, " of ", h.acts.length, " activities"), /*#__PURE__*/React.createElement("div", {
    className: "assign-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-ghost-dark btn-sm hl-btn ghost sm",
    onClick: onClose
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn sm",
    disabled: !on.length,
    onClick: () => {
      hwSet(ids, code, on);
      onClose();
    }
  }, "Set homework")))));
}
function HwMarkDrawer({
  L,
  code,
  onClose
}) {
  const {
    hwMark
  } = useHL();
  const h = HWX.get(code);
  const r = hwRec(L, code);
  const [marks, setMarks] = React.useState(() => ({
    ...(r.marks || {})
  }));
  const sc = HWX.score(h, r.set, r.resp, marks);
  const acts = h.acts.filter(a => r.set.includes(a.n));
  return /*#__PURE__*/React.createElement(Drawer, {
    onClose: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "ws-rev hw-rev"
  }, /*#__PURE__*/React.createElement(WsCodeCtx.Provider, {
    value: code
  }, /*#__PURE__*/React.createElement(WsMarkCtx.Provider, {
    value: {
      marks,
      edit: true,
      setMark: (k, v) => setMarks(m => {
        const n = {
          ...m
        };
        if (v == null) delete n[k];else n[k] = v;
        return n;
      })
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "ws-rev-h"
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: L.name,
    size: "lg"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, L.name), /*#__PURE__*/React.createElement("p", null, h.title, " \xB7 ", h.kind, " \xB7 ", HW_STATUS[r.status]))), /*#__PURE__*/React.createElement("div", {
    className: "hw-score wide"
  }, /*#__PURE__*/React.createElement("span", null, "Mark"), /*#__PURE__*/React.createElement("b", null, hlHalf(sc.got), "/", sc.max), sc.bonus > 0 && /*#__PURE__*/React.createElement("em", null, "+ ", hlHalf(sc.bonus), " bonus"), sc.toMark > 0 && /*#__PURE__*/React.createElement("em", null, sc.toMark, " written ", sc.toMark === 1 ? "answer" : "answers", " to mark")), /*#__PURE__*/React.createElement("p", {
    className: "hw-dim"
  }, "Ticks and crosses are a first check. Mark each written answer Right, Partly or Not yet; your mark decides. A blank is never marked wrong: it just earns no marks."), acts.map(a => /*#__PURE__*/React.createElement("section", {
    key: a.n,
    className: "card hw-act" + (a.stretch ? " stretch" : "")
  }, /*#__PURE__*/React.createElement("div", {
    className: "hw-act-h"
  }, /*#__PURE__*/React.createElement("h2", null, /*#__PURE__*/React.createElement("span", {
    className: "hw-n"
  }, a.n), a.q), /*#__PURE__*/React.createElement("span", {
    className: "hw-marks"
  }, a.stretch ? "Bonus" : `${a.marks} ${a.marks === 1 ? "mark" : "marks"}`, " \xB7 ", hlHalf(HWX.actScore(a, r.resp, marks).pts))), a.items.map(it => /*#__PURE__*/React.createElement(WsItem, {
    key: it.id,
    it: it,
    v: (r.resp || {})[it.id],
    ro: true,
    fb: wsKeyedHw(it, r.resp),
    teacher: true,
    showKey: true
  })))), /*#__PURE__*/React.createElement("div", {
    className: "hw-foot"
  }, /*#__PURE__*/React.createElement("button", {
    className: "hl-btn ghost",
    onClick: onClose
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    className: "hl-btn",
    onClick: () => {
      hwMark(L.id, code, marks);
      onClose();
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    n: "check",
    s: 16
  }), "Save marks"))))));
}
Object.assign(window, {
  HwCard,
  HomeworkPlayer,
  THomework
});
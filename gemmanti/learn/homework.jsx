/* Gemmanti — homework on screen (demo). The teacher sets a book's Home Link
   homework (all of it, or the activities she ticks); the student does it alone on
   a tablet and hands it in; the teacher marks it Right, Partly or Not yet; the
   student sees the marks on their own page. Paper stays: Print is always there.
   Scores follow the sheet: each activity has its marks; a stretch only adds. */
const HWX = window.HLHW;
const hwRec = (L, code) => (L.homework || {})[code] || null;
const hwText = (sc, sh) => !sc ? "" : `${hlHalf(sc.got)}/${sc.max}${sc.bonus ? ` + ${hlHalf(sc.bonus)} bonus` : ""}${sc.toMark && !sh ? ` · ${sc.toMark} to mark` : ""}`;
const HW_STATUS = { set: "Not started", in_progress: "Started", handed_in: "Handed in", marked: "Marked" };

/* The student's card on their home page. */
function HwCard({ L }) {
  const { go } = useHL();
  const list = Object.entries(L.homework || {}).filter(([c]) => HWX.get(c));
  if (!list.length) return null;
  return <div className="hw-cards">{list.map(([c, r]) => { const h = HWX.get(c); const sc = HWX.score(h, r.set, r.resp, r.marks);
    return <button key={c} className={"hw-card " + r.status} onClick={() => go("homework", { code: c })}>
      <span className="hw-ic"><Icon n="sheet" s={22} /></span>
      <div><div className="eyebrow">{h.kind} · {r.status === "marked" ? (r.seen ? "marked" : "your teacher has marked it") : r.status === "handed_in" ? "handed in" : "to do"}</div>
        <b>{h.title}</b>
        <span className="sub">{r.status === "marked" ? `Your mark: ${hwText(sc, true)}` : `${r.set.length} ${r.set.length === 1 ? "activity" : "activities"} to do`}</span></div>
      <span className={"hl-btn go " + (r.status === "set" || r.status === "in_progress" ? "yellow" : "ghost")}>{r.status === "set" ? "Start" : r.status === "in_progress" ? "Resume" : "Open"}</span>
    </button>; })}</div>;
}

/* The student does the homework. */
function HomeworkPlayer({ L, code }) {
  const { state, go, hwResp, hwHandIn, hwSeen } = useHL();
  const h = HWX.get(code); const r = hwRec(L, code);
  const [need, setNeed] = React.useState([]);
  React.useEffect(() => { if (r && r.status === "marked" && !r.seen) hwSeen(L.id, code); }, []);
  if (!h || !r) return <div className="kid-wrap"><p>This homework is not set for you.</p><button className="hl-btn" onClick={() => go(state.role === "pupil" ? "hwlist" : "home")}>Back</button></div>;
  const done = r.status === "handed_in" || r.status === "marked";
  const marked = r.status === "marked";
  const sc = HWX.score(h, r.set, r.resp, r.marks);
  const acts = h.acts.filter(a => r.set.includes(a.n));
  const handIn = () => { const m = HWX.missing(h, r.set, r.resp); if (m.length) { setNeed(m); const el = document.getElementById("ws-" + m[0]); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); return; } hwHandIn(L.id, code); window.scrollTo(0, 0); };
  return <div className="kid-wrap hw-play"><WsCodeCtx.Provider value={code}><WsMarkCtx.Provider value={{ marks: r.marks || {}, edit: false }}>
    <button className="back" onClick={() => go(state.role === "pupil" ? "hwlist" : "home")}><Icon n="back" />{state.role === "pupil" ? "My homework" : "Home"}</button>
    <div className="hw-head"><div><div className="eyebrow">{h.kind} · Level {h.level}</div><h1>{h.title}</h1>
      <p>{done ? (marked ? "Your teacher has marked it. Look at your marks below." : "Handed in. Your teacher will mark it.") : "Do the activities on your own. Number the stretch only if you want more."}</p></div>
      {marked && <div className="hw-score"><span>Your mark</span><b>{hlHalf(sc.got)}/{sc.max}</b>{sc.bonus > 0 && <em>+ {hlHalf(sc.bonus)} bonus</em>}</div>}</div>
    {acts.map(a => <section key={a.n} className={"card hw-act" + (a.stretch ? " stretch" : "")}>
      <div className="hw-act-h"><h2><span className="hw-n">{a.n}</span>{a.q}</h2><span className="hw-marks">{a.stretch ? "Bonus" : `${a.marks} ${a.marks === 1 ? "mark" : "marks"}`}{marked && ` · you got ${hlHalf(HWX.actScore(a, r.resp, r.marks).pts)}`}</span></div>
      {a.items.map(it => <WsItem key={it.id} it={it} v={(r.resp || {})[it.id]} set={done ? null : v => { hwResp(L.id, code, it.id, v); setNeed(n => n.filter(x => x !== it.id)); }} ro={done}
        fb={marked ? wsKeyedHw(it, r.resp) : null} need={need.includes(it.id)} />)}
    </section>)}
    {!done && <div className="hw-foot">{need.length > 0 && <p className="hw-need">Some answers are empty. Fill them in, then hand in.</p>}
      <button className="hl-btn yellow" onClick={handIn}>Hand in my homework<Icon n="next" s={18} /></button></div>}
  </WsMarkCtx.Provider></WsCodeCtx.Provider></div>;
}
function wsKeyedHw(it, resp) { const fb = HLWS.check(it, (resp || {})[it.id]); fb.units = fb.units.map((u, i) => ({ ...u, key: it.id + ":" + i, written: !!HLWS.WRITTEN[it.t] })); return fb; }

/* Teacher: homework for the class. */
function THomework({ cls, learners }) {
  const { state } = useHL();
  const [setFor, setSetFor] = React.useState(null);   // { ids, code }
  const [mark, setMark] = React.useState(null);       // { id, code }
  /* Each student: the Home Link for their book, and the spelling and grammar homework for its SPaG week. */
  const rows = learners.slice().sort((a, b) => a.level - b.level).flatMap(L => { const asg = state.live ? (state.assignments || []).filter(a => a.to && a.to.includes(L.id)).map(a => a.ref) : [(hlAssignedFor(state, L).find(a => a.type === "worksheet") || {}).ref];
    const b = asg.find(x => x && HWX.allFor(x).length) || (LD.BOOKS.find(x => x.l === L.level) || {}).id;
    const all = b ? HWX.allFor(b) : []; return all.length ? all.map((h, i) => ({ L, code: h.code, first: i === 0 })) : [{ L, code: null, first: true }]; });
  const toMark = rows.filter(x => x.code && (hwRec(x.L, x.code) || {}).status === "handed_in").length;
  return <>
    <div className="ph-h"><div><h1>Homework</h1><p>{cls.name} · for each student: the Home Link for their book, and the spelling and grammar homework for its week. {toMark ? `${toMark} handed in, waiting for you.` : ""}</p></div></div>
    <div className="card" style={{ padding: 0 }}><div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Student</th><th>Homework</th><th>Status</th><th>Mark</th><th></th></tr></thead>
      <tbody>{rows.map(({ L, code, first }) => { const h = code && HWX.get(code); const r = code && hwRec(L, code); const sc = r && HWX.score(h, r.set, r.resp, r.marks);
        return <tr key={L.id + (code || "")} className={first ? "hw-first" : "hw-more"}><td>{first && <><b>{L.name}</b> <LevelTag l={L.level} /></>}</td><td>{h ? <><span className="hw-kind">{h.kind}</span> {h.title}</> : <span className="hw-dim">No homework for this book yet</span>}</td>
          <td>{r ? <span className={"hw-st " + r.status}>{HW_STATUS[r.status]}</span> : h ? <span className="hw-dim">Not set</span> : ""}</td>
          <td>{r && (r.status === "handed_in" || r.status === "marked") ? hwText(sc) : ""}</td>
          <td className="hw-acts">{h && <>
            {(!r || r.status === "set") && <button className="hl-btn sm" onClick={() => setSetFor({ ids: [L.id], code })}>{r ? "Change" : "Set"}</button>}
            {r && r.status === "handed_in" && <button className="hl-btn sm yellow" onClick={() => setMark({ id: L.id, code })}>Mark</button>}
            {r && r.status === "marked" && <button className="hl-btn ghost sm" onClick={() => setMark({ id: L.id, code })}>Open</button>}
            {h.kind === "Home Link" ? <MaterialDownload code={h.book} kind="homelink" small /> : <MaterialDownload code={h.book} kind={h.kind === "Spelling homework" ? "spelling-homework" : "grammar-homework"} small />}</>}</td></tr>; })}</tbody></table></div></div>
    <p className="hw-dim" style={{ marginTop: 12 }}>Students do homework on their own, on a tablet or on paper. Print is always there for paper.</p>
    {setFor && <HwSetModal {...setFor} onClose={() => setSetFor(null)} />}
    {mark && <HwMarkDrawer L={state.learners[mark.id]} code={mark.code} onClose={() => setMark(null)} />}
  </>;
}

function HwSetModal({ ids, code, onClose }) {
  const { state, hwSet } = useHL();
  const h = HWX.get(code); const prev = hwRec(state.learners[ids[0]], code);
  const [on, setOn] = React.useState(() => prev ? prev.set : h.acts.map(a => a.n));
  const tog = n => setOn(s => s.includes(n) ? s.filter(x => x !== n) : s.concat(n).sort());
  return <div className="assign-ov" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div className="assign-modal hw-modal" role="dialog" aria-label="Set homework">
    <div className="assign-head"><div><h4>Set homework: {h.title}</h4><div className="sub">{ids.map(i => state.learners[i].name).join(", ")} · tick the activities to do</div></div><button className="assign-x" onClick={onClose} aria-label="Close">×</button></div>
    <div className="hw-set">{h.acts.map(a => <label key={a.n} className={on.includes(a.n) ? "on" : ""}><input type="checkbox" checked={on.includes(a.n)} onChange={() => tog(a.n)} />
      <span className="hw-n">{a.n}</span><span>{a.q}</span><em>{a.stretch ? "bonus" : `${a.marks} ${a.marks === 1 ? "mark" : "marks"}`}</em></label>)}</div>
    <div className="assign-foot"><div className="assign-picked">{on.length} of {h.acts.length} activities</div><div className="assign-actions">
      <button className="btn btn-ghost-dark btn-sm hl-btn ghost sm" onClick={onClose}>Cancel</button>
      <button className="hl-btn sm" disabled={!on.length} onClick={() => { hwSet(ids, code, on); onClose(); }}>Set homework</button></div></div>
  </div></div>;
}

function HwMarkDrawer({ L, code, onClose }) {
  const { hwMark } = useHL();
  const h = HWX.get(code); const r = hwRec(L, code);
  const [marks, setMarks] = React.useState(() => ({ ...(r.marks || {}) }));
  const sc = HWX.score(h, r.set, r.resp, marks);
  const acts = h.acts.filter(a => r.set.includes(a.n));
  return <Drawer onClose={onClose}><div className="ws-rev hw-rev"><WsCodeCtx.Provider value={code}><WsMarkCtx.Provider value={{ marks, edit: true, setMark: (k, v) => setMarks(m => { const n = { ...m }; if (v == null) delete n[k]; else n[k] = v; return n; }) }}>
    <div className="ws-rev-h"><Avatar name={L.name} size="lg" /><div><h2>{L.name}</h2><p>{h.title} · {h.kind} · {HW_STATUS[r.status]}</p></div></div>
    <div className="hw-score wide"><span>Mark</span><b>{hlHalf(sc.got)}/{sc.max}</b>{sc.bonus > 0 && <em>+ {hlHalf(sc.bonus)} bonus</em>}{sc.toMark > 0 && <em>{sc.toMark} written {sc.toMark === 1 ? "answer" : "answers"} to mark</em>}</div>
    <p className="hw-dim">Ticks and crosses are a first check. Mark each written answer Right, Partly or Not yet; your mark decides. A blank is never marked wrong: it just earns no marks.</p>
    {acts.map(a => <section key={a.n} className={"card hw-act" + (a.stretch ? " stretch" : "")}>
      <div className="hw-act-h"><h2><span className="hw-n">{a.n}</span>{a.q}</h2><span className="hw-marks">{a.stretch ? "Bonus" : `${a.marks} ${a.marks === 1 ? "mark" : "marks"}`} · {hlHalf(HWX.actScore(a, r.resp, marks).pts)}</span></div>
      {a.items.map(it => <WsItem key={it.id} it={it} v={(r.resp || {})[it.id]} ro fb={wsKeyedHw(it, r.resp)} teacher showKey />)}
    </section>)}
    <div className="hw-foot"><button className="hl-btn ghost" onClick={onClose}>Cancel</button><button className="hl-btn" onClick={() => { hwMark(L.id, code, marks); onClose(); }}><Icon n="check" s={16} />Save marks</button></div>
  </WsMarkCtx.Provider></WsCodeCtx.Provider></div></Drawer>;
}

Object.assign(window, { HwCard, HomeworkPlayer, THomework });

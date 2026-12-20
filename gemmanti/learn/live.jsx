/* Gemmanti — live screens: sign-in gate, teacher and school admin, reports, pupil and Haaraya admin.
   They reuse the worksheet screens; anything without real data behind it yet
   (lessons, journeys, reports, requests) is left out. */
const LIVE_HOME = "../Haaraya%20Home.html";
const LIVE_LOGIN = "../Haaraya%20Home.html?signin=1&next=" + encodeURIComponent("gemmanti/Gemmanti.html");
const LIVE_ROLE_NAME = { teacher: "Teacher", school: "School admin", admin: "Haaraya admin" };

/* ---------- before anything loads ---------- */
function LiveFrame({ children }) {
  return <>
    <header className="hl-top">
      <a className="hl-brand" href={LIVE_HOME}><img className="hl-logo" src="assets/logo-gemmanti.png" alt="Gemmanti" /></a>
      <div className="hl-spacer"></div>
    </header>
    <main className="live-gate">{children}</main>
  </>;
}
function LiveGate({ busy, res, retry }) {
  if (busy) return <LiveFrame><p className="live-wait">Loading…</p></LiveFrame>;
  const r = res || {};
  let title, body, actions;
  if (r.signedOut || r.noProfile) {
    title = "Sign in to Gemmanti";
    body = "Use your Haaraya school account. Teachers and school admins can sign in here.";
    actions = <><a className="hl-btn big" href={LIVE_LOGIN}>Sign in</a><a className="hl-btn ghost big" href="Gemmanti.html?demo=child">Try it as a student</a></>;
  } else if (r.unsupported && r.parentAccount) {
    title = "Gemmanti is for schools";
    body = "Your family’s reading and progress are on your Haaraya dashboard.";
    actions = <><a className="hl-btn" href={LIVE_HOME}>Go to Haaraya</a><button className="hl-btn ghost" onClick={async () => { await HLLive.signOut(); location.reload(); }}>Sign out</button></>;
  } else if (r.unsupported) {
    title = "Gemmanti is for schools";
    body = "This account can’t use Gemmanti. Sign in with a teacher or school admin account.";
    actions = <><a className="hl-btn" href={LIVE_HOME}>Back to Haaraya</a><button className="hl-btn ghost" onClick={async () => { await HLLive.signOut(); location.reload(); }}>Sign out</button></>;
  } else {
    title = "Gemmanti couldn’t load";
    body = "Check your internet connection and try again.";
    actions = <button className="hl-btn" onClick={retry}>Try again</button>;
  }
  return <LiveFrame><div className="live-card"><h1>{title}</h1><p>{body}</p><div className="live-acts">{actions}</div></div></LiveFrame>;
}

/* ---------- account menu (replaces the demo's role switcher) ---------- */
function LiveAccount() {
  const { state } = useHL();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef();
  React.useEffect(() => { const c = e => ref.current && !ref.current.contains(e.target) && setOpen(false); document.addEventListener("mousedown", c); return () => document.removeEventListener("mousedown", c); }, []);
  return <div className="hl-role" ref={ref}>
    <button onClick={() => setOpen(!open)} aria-expanded={open}><Avatar name={state.me.name} size="sm" /><span className="nm" style={{ textAlign: "left" }}><small>{LIVE_ROLE_NAME[state.role]}</small>{state.me.name}</span></button>
    {open && <div className="hl-role-menu">
      <a className="item" href={LIVE_HOME}><Icon n="home" s={17} /><div>Haaraya home</div></a>
      <button className="item" onClick={async () => { await HLLive.signOut(); location.reload(); }}><Icon n="back" s={17} /><div>Sign out</div></button>
    </div>}
  </div>;
}

/* ---------- which app ---------- */
function LiveApp() {
  const { state } = useHL();
  const [pupil, setPupil] = React.useState(null);
  if (pupil && state.learners[pupil]) return <LivePupil L={state.learners[pupil]} onExit={() => setPupil(null)} />;
  if (state.role === "pupil") return <LiveHomeworkApp />;
  return <LiveStaff openPupil={setPupil} />;
}

function LiveEmpty({ title, body }) {
  return <><TopNav items={null} /><main className="live-gate"><div className="live-card"><h1>{title}</h1><p>{body}</p><div className="live-acts"><a className="hl-btn" href={LIVE_HOME}>Back to Haaraya</a></div></div></main></>;
}

/* ---------- a student signed in with their own login: their homework ---------- */
function LiveHomeworkApp() {
  const { state, go } = useHL();
  const L = state.learners[state.personaId];
  const v = state.route.view;
  return <>
    <header className="hl-top">
      <span className="hl-brand"><img className="hl-logo" src="assets/logo-gemmanti.png" alt="Gemmanti" /></span>
      <div className="hl-spacer"></div>
      <a className="hl-btn ghost sm" href={LIVE_HOME}><Icon n="back" s={16} />Back to Haaraya</a>
    </header>
    <main className="kid">
      {!L ? <div className="kid-wrap"><h1>Homework</h1><p>We couldn’t find your class. Ask your teacher.</p></div>
        : v === "homework" ? <HomeworkPlayer L={L} code={state.route.code} />
        : <div className="kid-wrap"><h1>My homework</h1>
            {Object.keys(L.homework || {}).length ? <HwCard L={L} /> : <p className="hw-dim">No homework yet. When your teacher sets some, it will be here.</p>}</div>}
    </main>
  </>;
}

/* ---------- class overview: the teacher's first page ---------- */
function LiveOverview({ cls, learners, openRecords }) {
  const { state, go } = useHL();
  const handed = learners.filter(l => Object.values(l.worksheets || {}).some(r => r.status === "handed_in"));
  const asg = (state.assignments || []).filter(a => a.classId === cls.id);
  const reading = new Set(asg.flatMap(a => a.to || [])).size;
  const dist = TD.LEVELS.slice(0, 12).map(lv => learners.filter(l => l.level === lv.n).length);
  const used = dist.map((n, i) => n ? i : -1).filter(i => i >= 0);
  const lo = used.length ? Math.max(0, used[0] - 1) : 0, hi = used.length ? Math.min(12, used[used.length - 1] + 2) : 12;
  const links = [["teach", "Teach a lesson", "Step-by-step guides for each book, with Show to class."], ["worksheets", "Mark worksheets", "Work your students have handed in."], ["pupils", "Students", "Each student’s reading, spelling and records."], ["reports", "Reports", "Progress for the class, ready to download."]];
  return <>
    <div className="ph-h"><div><h1>{cls.name}</h1><p>{learners.length} {learners.length === 1 ? "student" : "students"}</p></div></div>
    <div className="kpis">
      <Kpi label="Students" value={learners.length} note={cls.name} />
      <Kpi label="Worksheets to mark" value={handed.length} note="handed in, waiting for you" />
      <Kpi label="Reading a set book" value={`${reading}/${learners.length}`} note="students with a book assigned" />
      <Kpi label="Reading levels" value={used.length} note={used.length ? `L${used[0] + 1} to L${used[used.length - 1] + 1}` : "not set"} />
    </div>
    <div className="grid2">
      <div className="card"><div className="card-h"><div><h3>Worksheets to mark</h3><p>Handed in and waiting for you</p></div></div>
        <div className="attn">{handed.slice(0, 7).map(l => <button key={l.id} onClick={() => go("worksheets")}><Avatar name={l.name} size="sm" /><div><b>{l.name}</b></div><LevelTag l={l.level} /></button>)}
          {!handed.length && <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>Nothing to mark yet.</p>}
          {handed.length > 7 && <button onClick={() => go("worksheets")} style={{ gridTemplateColumns: "1fr", color: "var(--forest-dk)", fontWeight: 800 }}>View all {handed.length}</button>}</div>
      </div>
      <div className="card"><div className="card-h"><div><h3>Reading levels</h3><p>Students per level</p></div></div>
        <Bars data={dist.slice(lo, hi)} labels={TD.LEVELS.slice(lo, hi).map(l => "L" + l.n)} />
      </div>
    </div>
    <div className="grid2" style={{ marginTop: 16 }}>
      {links.map(([view, t, d]) => <button key={view} className="card live-go" onClick={() => go(view)}><h3>{t} →</h3><p>{d}</p></button>)}
    </div>
  </>;
}

/* ---------- teacher and school admin ---------- */
function LiveStaff({ openPupil }) {
  const { state, setClassScores, setClassLibrary } = useHL();
  const [classId, setClassId] = React.useState(() => { const q = new URLSearchParams(location.search).get("class"); return state.classes.some(c => c.id === q) ? q : state.classes[0] && state.classes[0].id; });
  const [drawer, setDrawer] = React.useState(null);
  const admin = state.role === "admin";
  if (admin && (state.route.view === "schools" || !state.classes.length)) return <AdultShell nav={[["overview", "Classes", "home"], ["schools", "Schools", "school"]]} ctx={<div><b>{state.me.name}</b><span>Haaraya admin</span></div>}><LiveAdmin /></AdultShell>;
  if (!state.schools.some(s => s.gemmanti)) return <LiveEmpty title="Gemmanti isn’t part of your school’s plan yet" body="Ask your school to add Gemmanti, or contact Haaraya." />;
  if (!state.classes.length) return <LiveEmpty title="No classes yet" body={state.role === "teacher" ? "You’ll see your class here once your school puts you in charge of one." : "Create a class and add students on your Haaraya school page, then come back."} />;
  const cls = state.classes.find(c => c.id === classId) || state.classes[0];
  const learners = hlClassLearners(state, cls.id);
  const school = state.schools.find(s => s.id === cls.schoolId);
  const toRecord = learners.filter(l => Object.values(l.worksheets || {}).some(r => r.status === "handed_in")).length;
  const v = state.route.view;
  const hwToMark = learners.filter(l => Object.values(l.homework || {}).some(r => r.status === "handed_in")).length;
  const nav = [["overview", "Class overview", "home"], ["teach", "Teach", "book"], ["spag", "SPaG", "pen"], ["worksheets", "Worksheets", "sheet", toRecord], ["homework", "Homework", "clip", hwToMark], ["benchmarks", "Benchmarks", "chart"], ["pupils", "Students", "users"], ["reports", "Reports", "dl"]];
  if (admin) nav.push(["schools", "Schools", "school"]);
  const ctx = <><div><b>{state.me.name}</b><span>{school ? school.name : ""}</span></div>
    {state.classes.length > 1
      ? <select value={cls.id} onChange={e => setClassId(e.target.value)} aria-label="Class">{state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      : <div className="live-cls">{cls.name}</div>}
    {state.role === "teacher" && cls.teacherId === state.me.id && <label className="live-scores">
      <button className={"live-switch" + (cls.showScores ? " on" : "")} role="switch" aria-checked={cls.showScores} onClick={() => setClassScores(cls.id, !cls.showScores)}><i></i></button>
      <span>Show scores</span></label>}
    {state.role === "teacher" && cls.teacherId === state.me.id && <label className="live-scores">
      <button className={"live-switch" + (cls.showLibrary ? " on" : "")} role="switch" aria-checked={!!cls.showLibrary} onClick={() => setClassLibrary(cls.id, !cls.showLibrary)}><i></i></button>
      <span>Library for students</span></label>}</>;
  return <AdultShell nav={nav} ctx={ctx}>
    {admin && <div className="live-look">You are looking as Haaraya admin, so nothing you do here is saved. To mark work or set homework, use the Test School button at the bottom left and choose Teacher.</div>}
    {v === "teach" && <TTeach cls={cls} />}
    {v === "spag" && <SpagModule key={(state.route.block || "spag") + cls.id} block={state.route.block} cls={cls} />}
    {v === "benchmarks" && <LiveBenchmarks key={cls.id} cls={cls} learners={learners} openRecords={setDrawer} />}
    {(v === "overview" || !nav.find(n => n[0] === v)) && <LiveOverview key={cls.id} cls={cls} learners={learners} openRecords={setDrawer} />}
    {v === "worksheets" && <TWorksheetGroups key={cls.id} cls={cls} learners={learners} showScores={cls.showScores} />}
    {v === "homework" && <THomework key={cls.id} cls={cls} learners={learners} />}
    {v === "reports" && <LiveReports key={cls.id} cls={cls} school={school} learners={learners} />}
    {v === "pupils" && <LivePupils cls={cls} learners={learners} openPupil={openPupil} openRecords={setDrawer} />}
    {drawer && state.learners[drawer] && <Drawer onClose={() => setDrawer(null)}><div className="live-drawer">
      <div className="ws-rev-h"><Avatar name={state.learners[drawer].name} size="lg" /><div><h2>{state.learners[drawer].name}</h2><p>{cls.name}</p></div></div>
      <LibReading L={state.learners[drawer]} />
      <SpagRecord L={state.learners[drawer]} cls={cls} />
      <BenchRecord L={state.learners[drawer]} cls={cls} />
      <PupilLogin L={state.learners[drawer]} />
      <WsRecordList L={state.learners[drawer]} />
    </div></Drawer>}
  </AdultShell>;
}

function LivePupils({ cls, learners, openPupil, openRecords }) {
  const [cards, setCards] = React.useState(false);
  const list = learners.slice().sort((a, b) => a.name.localeCompare(b.name));
  if (cards) return <LoginCards cls={cls} list={list} back={() => setCards(false)} />;
  return <>
    <div className="ph-h"><div><h1>Students</h1><p>{cls.name} · {list.length} student{list.length === 1 ? "" : "s"}</p></div>
      {list.length > 0 && <div className="acts"><button className="hl-btn" onClick={() => setCards(true)}><Icon n="key" s={16} />Login cards</button></div>}</div>
    {!list.length ? <div className="empty">No students in this class yet. Add them on your Haaraya school page.</div> :
    <div className="card" style={{ padding: 0 }}><div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Student</th><th>Working on</th><th>Library reading</th><th>Spelling this week</th><th>Family email</th><th></th></tr></thead>
      <tbody>{list.map(l => <tr key={l.id}>
        <td><button className="who linkish" onClick={() => openRecords(l.id)}><Avatar name={l.name} size="sm" />{l.name}</button></td>
        <td><WorkLine L={l} /></td>
        <td><LibLine L={l} /></td>
        <td><SpagLine L={l} cls={cls} /></td>
        <td><FamilyEmail L={l} /></td>
        <td className="c"><button className="hl-btn sm" onClick={() => openPupil(l.id)}>Open as student</button></td></tr>)}</tbody>
    </table></div></div>}
  </>;
}

/* SPaG practice for the class's current week: games finished and the best score. */
function spagBest(L, week) {
  const g = (L.spag || []).filter(x => x.week === week);
  if (!g.length) return null;
  const best = g.reduce((a, x) => x.score / x.total > a.score / a.total ? x : a, g[0]);
  return { n: g.length, best };
}
function SpagLine({ L, cls }) {
  const wk = L.spagOwn || cls.spagWeek;
  const own = L.spagOwn ? <span className="wg-own">Own list · {window.wgSpagLabel ? wgSpagLabel(L.spagOwn) : L.spagOwn}</span> : null;
  if (!wk) return <span className="lib-none">No week set</span>;
  const b = spagBest(L, wk);
  if (!b) return <span className="lib-line">{own}<span className="lib-none">Not practised yet</span></span>;
  return <span className="lib-line">{own}<b>{b.n} game{b.n === 1 ? "" : "s"}</b>{cls.showScores && <span>Best {b.best.score} of {b.best.total}</span>}</span>;
}
const SPAG_GAMES = { lscwc: "Look, say, cover, write", listen: "Listen and spell", gap: "Fill the gap", choose: "Choose the spelling", dict: "Sentence dictation" };
/* Every SPaG week the pupil has practised, newest first. */
function SpagRecord({ L, cls, report }) {
  const weeks = [...new Set((L.spag || []).map(x => x.week))];
  if (!weeks.length) return report ? null : <section className="lib-rec"><h3>Spelling practice</h3><p className="lib-none">No spelling practice yet.</p></section>;
  const wk = id => { const w = window.spWeek && spWeek(id); return w ? `Year ${w.y}, week ${w.w}` : id; };
  const show = !cls || cls.showScores;
  return <section className={report ? "rep-spag" : "lib-rec"}>
    <h3>Spelling practice</h3>
    <table className="rep-tbl"><thead><tr><th>Week</th><th>Games</th>{show && <th>Best score</th>}</tr></thead>
      <tbody>{weeks.map(id => { const b = spagBest(L, id); return <tr key={id}><td><b>{wk(id)}</b></td>
        <td>{[...new Set(L.spag.filter(x => x.week === id).map(x => SPAG_GAMES[x.game] || x.game))].join(", ")}</td>
        {show && <td className="num">{b.best.score} of {b.best.total}</td>}</tr>; })}</tbody></table>
  </section>;
}

/* What the pupil is working on now: their level and their worksheet.
   A worksheet in progress comes first, then one handed in and waiting to be
   recorded; otherwise the last one recorded. */
const WS_STATE = { in_progress: "Working on it", handed_in: "Handed in · ready to record", reviewed: "Recorded" };
function WorkLine({ L }) {
  const recs = Object.entries(L.worksheets || {});
  const pick = ["in_progress", "handed_in", "reviewed"].map(st => recs.find(([, r]) => r.status === st)).find(Boolean);
  const waiting = recs.filter(([, r]) => r.status === "handed_in").length;
  const w = pick && window.HLWS && HLWS.get(pick[0]);
  return <span className="lib-line"><b>Level {L.level || 1}</b>
    {pick ? <span>Worksheet: <i>{w ? w.title : pick[0]}</i> · {WS_STATE[pick[1].status] || pick[1].status}{waiting > 1 ? ` (${waiting} to record)` : ""}</span>
      : <span className="lib-none">No worksheet started</span>}</span>;
}

/* One line of main-library reading for the pupils table. */
function LibLine({ L }) {
  const b = L.lib || { done: [], now: null };
  if (!b.done.length && !b.now) return <span className="lib-none">Not started</span>;
  return <span className="lib-line"><b>{b.done.length} finished</b>{b.now && <span>Reading <i>{b.now.title}</i>{b.now.page ? `, page ${b.now.page}` : ""}</span>}</span>;
}

/* Reading in the main Haaraya library, for the pupil's record drawer:
   the book they are reading now and where they stopped, and every book they
   have opened with times read and each reading check (tries, best score,
   passed or not). Loaded fresh from the database when the drawer opens. */
function LibReading({ L }) {
  const [d, setD] = React.useState(null);
  React.useEffect(() => { if (window.HaarayaPupilProgress) HaarayaPupilProgress.load(L.id).then(setD).catch(() => setD({ books: [], now: null, bench: [] })); }, [L.id]);
  const P = window.HaarayaPupilProgress;
  const date = t => t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
  const first = L.name.split(" ")[0];
  return <section className="lib-rec">
    <h3>Library reading</h3>
    {!d && <p className="lib-none">Loading…</p>}
    {d && !d.books.length && <p className="ws-hint">No books read in the Haaraya library yet. Reading shows here once {first} signs in with their own login.</p>}
    {d && d.now && <div className="lib-now">Reading now: <b>{d.now.title}</b> · Level {d.now.level || "—"} · stopped at <b>{d.now.where}</b>{d.now.last ? ` · ${date(d.now.last)}` : ""}
      <div className="lib-none">Reading check: <PpCheck k={d.now.check} /></div></div>}
    {d && d.books.length > 0 && <div className="tbl-wrap"><table className="tbl lib-tbl"><thead><tr><th>Book</th><th>Where</th><th>Reading check</th><th className="c">Last opened</th></tr></thead>
      <tbody>{d.books.map(x => <tr key={x.code}>
        <td><b>{x.title}</b><div className="lib-none">{x.code} · Level {x.level || "—"}</div></td>
        <td>{x.done ? "Finished" : x.where}{x.times > 1 ? <div className="lib-none">Read {x.times} times</div> : null}</td>
        <td><PpCheck k={x.check} cls={x.check ? (x.check.passed ? "lib-pass" : "lib-notyet") : "lib-none"} /></td>
        <td className="c">{date(x.last)}</td></tr>)}</tbody></table></div>}
  </section>;
}

/* A book's reading check, with the newest check's answers underneath. */
function PpCheck({ k, cls }) {
  const P = window.HaarayaPupilProgress;
  const d = P.checkDetail(k);
  if (!d) return <span className={cls}>{P.checkText(k)}</span>;
  return <details className="pp-check">
    <summary className={cls}>{P.checkText(k)}</summary>
    <ol className="pp-answers">{d.questions.map((x, i) => <li key={i}>
      <div className="pp-q">{x.q}</div>
      {x.firstRight ? <div className="pp-ok">✓ Right first time: {x.answer}</div>
        : <div className="pp-miss">✗ First chose {x.wrong.map(w => "“" + w + "”").join(", then ")}, then {x.answer} ✓</div>}
    </li>)}</ol>
    {d.write && <div className="pp-write"><b>Writing:</b> {d.write.prompt}<br />
      {d.write.typed ? <>Wrote “{d.write.typed}” · {d.write.correct === true ? <span className="pp-ok">spelled correctly</span> : d.write.correct === false ? <span className="pp-miss">not yet: “{d.write.answer}”</span> : null}</> : <span className="pp-none">Left blank (optional)</span>}
    </div>}
  </details>;
}

/* The pupil's own login, with Reset PIN. */
function PupilLogin({ L }) {
  const { ensureLogins, resetPin, toast } = useHL();
  const [busy, setBusy] = React.useState(false);
  const run = async fn => { setBusy(true); try { await fn(); } catch (e) { console.warn(e); toast(e.message || "Couldn’t do that. Try again."); } setBusy(false); };
  const lg = L.login;
  return <section className="lib-rec">
    <h3>Student login</h3>
    {lg ? <>
      <p className="login-line">Username <b>{lg.username}</b> · PIN <b>{lg.pin}</b>{lg.locked && <span className="login-locked"> · locked after too many tries</span>}</p>
      <button className="hl-btn ghost sm" disabled={busy} onClick={() => run(async () => { await resetPin(L.id); toast("New PIN made. Give " + L.name.split(" ")[0] + " a new login card."); })}>{busy ? "Working…" : "Reset PIN"}</button>
    </> : <>
      <p className="ws-hint">No login yet.</p>
      <button className="hl-btn sm" disabled={busy} onClick={() => run(async () => { await ensureLogins([L.id]); toast("Login made"); })}>{busy ? "Working…" : "Make login"}</button>
    </>}
  </section>;
}

/* Printable login cards: 8 per A4 sheet. The QR code opens the pupil sign-in
   with the username filled in; the pupil (or a grown-up) types the PIN. */
function LoginCards({ cls, list, back }) {
  const { ensureLogins, toast } = useHL();
  const [busy, setBusy] = React.useState(false);
  const missing = list.filter(l => !l.login);
  const make = async () => {
    setBusy(true);
    try {
      const res = await ensureLogins(missing.map(l => l.id));
      const bad = res.filter(r => r.error).length;
      toast(bad ? `Made ${res.length - bad} logins. ${bad} couldn’t be made.` : `Made ${res.length} login${res.length === 1 ? "" : "s"}`);
    } catch (e) { console.warn(e); toast(e.message || "Couldn’t make logins. Try again."); }
    setBusy(false);
  };
  const ready = list.filter(l => l.login);
  return <>
    <div className="ph-h no-print"><div><h1>Login cards</h1><p>{cls.name} · cut out one card for each student</p></div>
      <div className="acts">
        <button className="hl-btn ghost" onClick={back}><Icon n="back" s={16} />Students</button>
        {ready.length > 0 && <button className="hl-btn" onClick={() => window.print()}><Icon n="dl" s={16} />Print cards</button>}</div></div>
    {missing.length > 0 && <div className="card mail-panel no-print">
      <p><b>{missing.length === list.length ? "No student in this class has a login yet." : `${missing.map(l => l.name.split(" ")[0]).join(", ")} ${missing.length === 1 ? "has" : "have"} no login yet.`}</b> Each student gets a username and a 4-number PIN.</p>
      <div className="live-acts"><button className="hl-btn" disabled={busy} onClick={make}>{busy ? "Making logins…" : `Make ${missing.length} login${missing.length === 1 ? "" : "s"}`}</button></div>
    </div>}
    <p className="ws-hint no-print">Keep the cards safe: anyone with a card can read as that student. If a card is lost, open the student and choose Reset PIN.</p>
    <div className="lc-grid">{ready.map(l => <LoginCard key={l.id} L={l} cls={cls} />)}</div>
  </>;
}
function lcLink(username) {
  try { return new URL("../Haaraya%20Home.html?pupil=" + encodeURIComponent(username), location.href).href; } catch (e) { return ""; }
}
function LoginCard({ L, cls }) {
  const qr = React.useMemo(() => {
    try { const q = qrcode(0, "M"); q.addData(lcLink(L.login.username)); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); } catch (e) { return ""; }
  }, [L.login.username]);
  return <div className="lc-card">
    <div className="lc-top"><img src="../assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" /><span>Student login</span></div>
    <div className="lc-body">
      <div className="lc-who"><b>{L.name}</b><span>{cls.name}</span>
        <dl><dt>Username</dt><dd>{L.login.username}</dd><dt>PIN</dt><dd className="lc-pin">{L.login.pin}</dd></dl></div>
      {qr && <div className="lc-qr" dangerouslySetInnerHTML={{ __html: qr }} />}
    </div>
    <p className="lc-how">Scan the code, or go to Haaraya and tap <b>Sign in</b>, then <b>I’m a student</b>. Type your username and PIN.</p>
  </div>;
}

/* One family email per school pupil, used to send reports. */
function FamilyEmail({ L }) {
  const { setFamilyEmail, toast } = useHL();
  const [edit, setEdit] = React.useState(false);
  const [v, setV] = React.useState(L.familyEmail || "");
  const [busy, setBusy] = React.useState(false);
  const save = async () => {
    const t = v.trim();
    if (t && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)) { toast("That email address doesn’t look right."); return; }
    setBusy(true);
    try { await setFamilyEmail(L.id, t); setEdit(false); toast(t ? "Family email saved" : "Family email removed"); }
    catch (e) { console.warn(e); toast("Couldn’t save. Try again."); }
    setBusy(false);
  };
  if (!edit) return <button className="fam-email linkish" onClick={() => { setV(L.familyEmail || ""); setEdit(true); }}>
    {L.familyEmail ? L.familyEmail : <span className="ws-hint">Add email</span>}</button>;
  return <form className="fam-edit" onSubmit={e => { e.preventDefault(); save(); }}>
    <input className="hl-input" type="email" value={v} onChange={e => setV(e.target.value)} placeholder="family@example.com" aria-label={`Family email for ${L.name}`} autoFocus disabled={busy} />
    <button className="hl-btn sm" type="submit" disabled={busy}>Save</button>
    <button className="hl-btn ghost sm" type="button" onClick={() => setEdit(false)} disabled={busy}>Cancel</button>
  </form>;
}

/* ---------- reports for families: print, save as PDF, or email ---------- */
const REP_SECS = [["wf", "Word Focus"], ["ra", "Read It Again"], ["ta", "Think About It"], ["sw", "Show What You Know"]];
function LiveReports({ cls, school, learners }) {
  const list = learners.slice().sort((a, b) => a.name.localeCompare(b.name));
  const [who, setWho] = React.useState("all");
  const shown = who === "all" ? list : list.filter(l => l.id === who);
  const [mail, setMail] = React.useState(null); // null | "confirm" | "sending" | {result}
  const recorded = l => Object.values(l.worksheets || {}).some(r => r.status === "reviewed");
  const ready = shown.filter(recorded);
  const withEmail = ready.filter(l => l.familyEmail), without = ready.filter(l => !l.familyEmail);
  const nothing = shown.filter(l => !recorded(l));
  const first = n => n.split(" ")[0];
  const send = async () => {
    setMail("sending");
    try { setMail({ result: await HLLive.emailReports(cls.id, withEmail.map(l => l.id)) }); }
    catch (e) { console.warn("Email reports failed", e); setMail({ error: true }); }
  };
  return <>
    <div className="ph-h no-print"><div><h1>Reports</h1><p>{cls.name}</p></div>
      <div className="acts">
        <button className="hl-btn ghost" onClick={() => setMail("confirm")} disabled={!shown.length}><Icon n="send" s={16} />Email to {shown.length === 1 ? "family" : "families"}</button>
        <button className="hl-btn" onClick={() => window.print()}><Icon n="dl" s={16} />Print or save as PDF</button></div></div>
    {mail && <div className="card mail-panel no-print">
      {mail === "confirm" && <>
        {withEmail.length
          ? <p><b>Send {withEmail.length === 1 ? `${first(withEmail[0].name)}’s report to their family` : `${withEmail.length} reports, one to each family`}?</b>{cls.showScores ? " Scores are included." : " Scores are not included."}</p>
          : <p><b>{ready.length ? "No family emails for these students yet." : "No worksheets recorded yet."}</b>{ready.length ? " Add them on the Students page." : " Reports go out once a worksheet has been recorded."}</p>}
        {without.length > 0 && withEmail.length > 0 && <p className="ws-hint">No family email for {without.map(l => first(l.name)).join(", ")}. Add it on the Students page.</p>}
        {nothing.length > 0 && ready.length > 0 && <p className="ws-hint">Nothing recorded yet for {nothing.map(l => first(l.name)).join(", ")}, so no report for them.</p>}
        <div className="live-acts">{withEmail.length > 0 && <button className="hl-btn" onClick={send}>Send</button>}<button className="hl-btn ghost" onClick={() => setMail(null)}>{withEmail.length ? "Cancel" : "Close"}</button></div>
      </>}
      {mail === "sending" && <p>Sending…</p>}
      {mail && mail.result && <>
        <p><b>{mail.result.sent ? `Sent to ${mail.result.sent} ${mail.result.sent === 1 ? "family" : "families"}.` : "Nothing was sent."}</b></p>
        {mail.result.failed && mail.result.failed.length > 0 && <p className="ws-hint">Couldn’t send for {mail.result.failed.map(first).join(", ")}. Check the address and try again.</p>}
        <div className="live-acts"><button className="hl-btn ghost" onClick={() => setMail(null)}>Done</button></div>
      </>}
      {mail && mail.error && <>
        <p><b>Couldn’t send the reports.</b> Check your connection and try again.</p>
        <div className="live-acts"><button className="hl-btn ghost" onClick={() => setMail(null)}>Close</button></div>
      </>}
    </div>}
    <div className="filters no-print">
      <select className="hl-select" value={who} onChange={e => setWho(e.target.value)} aria-label="Report for">
        <option value="all">Whole class ({list.length})</option>
        {list.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
      </select>
    </div>
    {!list.length && <div className="empty">No students in this class yet.</div>}
    <div className="rep-stack">{shown.map(l => <LiveReport key={l.id} L={l} cls={cls} school={school} />)}</div>
  </>;
}
function LiveReport({ L, cls, school }) {
  const recs = Object.entries(L.worksheets || {}).filter(([c, r]) => HLWS.get(c) && r.status === "reviewed")
    .sort(([a], [b]) => HLWS.get(a).level - HLWS.get(b).level || a.localeCompare(b));
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return <article className="rep-page">
    <header className="rep-h">
      <div><div className="rep-eyebrow">Haaraya Literacy · Worksheet report</div><h2>{L.name}</h2>
        <p>{[cls.name, school && school.name].filter(Boolean).join(" · ")}</p></div>
      <div className="rep-date">{today}</div>
    </header>
    {recs.length ? <table className="rep-tbl">
      <thead><tr><th>Worksheet</th>{REP_SECS.map(([k, n]) => <th key={k}>{n}</th>)}<th>Help</th>{cls.showScores && <th>Score</th>}</tr></thead>
      <tbody>{recs.map(([c, r]) => { const w = HLWS.get(c); return <tr key={c}>
        <td><b>{w.title}</b><span>Level {w.level} · {w.strand}</span></td>
        {REP_SECS.map(([k]) => <td key={k}>{r.ratings && r.ratings[k] ? HLWS.RATINGS[r.ratings[k]] : "—"}</td>)}
        <td>{r.help ? HLWS.HELP[r.help] : "—"}</td>
        {cls.showScores && <td className="num">{hlScoreText(hlWsScore(r, c))}</td>}
      </tr>; })}</tbody>
    </table> : <p className="rep-none">No worksheets recorded yet.</p>}
    <SpagRecord L={L} cls={cls} report />
    <footer className="rep-f">
      <p><b>What the words mean.</b> Not Yet: cannot do it yet. Developing: partly right, or not yet reliable. Secure: does it accurately. Beyond: uses it in something new. Not observed: the teacher did not see enough of this part to judge.</p>
      <p><b>Help</b> shows the most help your child needed: Modelled (the teacher showed how), Prompted (a hint), or Independent (no help).{cls.showScores ? " The score counts every answer: right 1, partly right ½, not yet 0. ★ marks work beyond the book." : ""}</p>
    </footer>
  </article>;
}

/* ---------- pupil (on a teacher's device) ---------- */
function LivePupil({ L, onExit }) {
  const { state, go, addSpag } = useHL();
  const r = state.route; const v = r.view;
  const cls = state.classes.find(c => c.id === L.classId);
  const lib = !!(cls && cls.showLibrary);
  const inWs = v === "worksheet" && r.code;
  return <>
    <header className="hl-top">
      <span className="hl-brand"><img className="hl-logo" src="assets/logo-gemmanti.png" alt="Gemmanti" /></span>
      <div className="hl-spacer"></div>
      {lib && v !== "library" && <button className="hl-btn ghost sm live-libbtn" onClick={() => go("library", { from: inWs ? r.code : null })}><Icon n="book" s={16} />Library</button>}
      <button className="hl-btn ghost sm" onClick={() => { go("worksheets"); onExit(); }}><Icon n="back" s={16} />Finish</button>
    </header>
    <main className="kid">
      {v === "spagp" && cls && (L.spagOwn || cls.spagWeek) ? <SpagPractice id={L.spagOwn || cls.spagWeek} childId={L.id} onExit={() => go("worksheets")} onSaved={rec => addSpag(L.id, rec)} />
        : inWs ? <WorksheetPlayer key={r.code} L={L} code={r.code} />
        : v === "library" && lib ? <LiveLibrary L={L} from={r.from} />
        : <LiveShelf L={L} />}
    </main>
    {v === "library" && lib && r.read && <LiveReader code={r.read} title={r.title} close={() => go("library", { from: r.from })}
      toWorksheet={HLWS.get(r.from || r.read) ? () => go("worksheet", { code: r.from || r.read }) : null} back={!!r.from} />}
  </>;
}

/* The Haaraya library, opened from a worksheet when the teacher allows it. */
function LiveLibrary({ L, from }) {
  const { go } = useHL();
  const [list, setList] = React.useState(null);
  const [err, setErr] = React.useState(false);
  const [lvl, setLvl] = React.useState(() => { const w = from && HLWS.get(from); return (w && w.level) || L.level || 0; });
  const [q, setQ] = React.useState("");
  React.useEffect(() => { HLLive.books().then(setList).catch(() => setErr(true)); }, []);
  const levels = list ? Array.from(new Set(list.map(b => b.l).filter(Boolean))).sort((a, b) => a - b) : [];
  const shown = (list || []).filter(b => (!lvl || b.l === lvl) && (!q || b.t.toLowerCase().includes(q.toLowerCase())));
  const back = from && HLWS.get(from);
  return <div className="kid-wrap">
    {back && <button className="back" onClick={() => go("worksheet", { code: from })}><Icon n="back" />Back to my worksheet</button>}
    <h1>Library</h1>
    {err ? <div className="empty">The library couldn’t load. Check the connection and try again.</div>
      : !list ? <div className="empty">Loading books…</div>
      : <>
        <div className="lib-bar">
          <label className="search"><Icon n="search" s={20} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by title" aria-label="Search books" /></label>
        </div>
        <div className="lvl-strip">
          <button className={"chip" + (!lvl ? " on" : "")} onClick={() => setLvl(0)}>All levels</button>
          {levels.map(n => <button key={n} className={"chip" + (lvl === n ? " on" : "")} onClick={() => setLvl(n)}>Level {n}</button>)}
        </div>
        {shown.length ? <div className="live-shelf">{shown.map(b =>
          <button key={b.id} className="live-book" onClick={() => go("library", { from, read: b.id, title: b.t })}>
            <Cover book={b} /><b>{b.t}</b><span>Level {b.l}{HLWS.get(b.id) ? " · Worksheet" : ""}</span>
          </button>)}</div>
          : <div className="empty">No books match. Try another level or clear the search.</div>}
      </>}
  </div>;
}

function LiveReader({ code, title, close, toWorksheet, back }) {
  const [pg, setPg] = React.useState(null); const [err, setErr] = React.useState(false);
  const [p, setP] = React.useState(0);
  React.useEffect(() => { HLWS.pages(code).then(setPg).catch(() => setErr(true)); }, [code]);
  const n = pg ? pg.length : 0;
  React.useEffect(() => {
    const k = e => { if (e.key === "ArrowRight") setP(x => Math.min(n - 1, x + 1)); if (e.key === "ArrowLeft") setP(x => Math.max(0, x - 1)); if (e.key === "Escape") close(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [n]);
  const cur = pg && pg[p];
  return <div className="reader" role="dialog" aria-label={title}>
    <div className="reader-top"><button className="hl-btn ghost sm" onClick={close}><Icon n="x" s={16} />Close</button><b>{title}</b>{toWorksheet && <button className="hl-btn sm" style={{ marginLeft: "auto" }} onClick={toWorksheet}><Icon n="sheet" s={16} />{back ? "Back to my worksheet" : "Do the worksheet"}</button>}</div>
    <div className="reader-stage">
      <button className="reader-nav p" disabled={p === 0} onClick={() => setP(p - 1)} aria-label="Previous page"><Icon n="back" s={26} /></button>
      <div className="reader-page">{cur ? <div className="rd-live"><img src={cur.img} alt={`Page ${p + 1}`} /><p>{cur.text}</p></div>
        : <div className="ph">{err || (pg && !n) ? "This book couldn’t open. Try another book." : "Loading…"}</div>}</div>
      <button className="reader-nav n" disabled={!n || p >= n - 1} onClick={() => setP(p + 1)} aria-label="Next page"><Icon n="next" s={26} /></button>
    </div>
    <div className="reader-foot"><span>{n ? `Page ${p + 1} of ${n}` : ""}</span><Bar v={n ? (p + 1) / n * 100 : 0} /></div>
  </div>;
}
function LiveShelf({ L }) {
  const { go, state } = useHL();
  const cls = state.classes.find(c => c.id === L.classId);
  const wkId = L.spagOwn || (cls && cls.spagWeek);
  const sw = wkId && window.spWeek ? spWeek(wkId) : null;
  const label = { not_started: "", in_progress: "Not finished yet", handed_in: "Handed in", reviewed: "Your teacher has looked at it" };
  const set = hlAssignedFor(state, L).filter(a => (a.type === "book" || a.type === "worksheet") && HLWS.get(a.ref));
  const setCodes = [...new Set(set.map(a => a.ref))];
  const due = c => { const a = set.find(x => x.ref === c && x.due); return a ? " · by " + new Date(a.due).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""; };
  const card = (w, from) => { const r = hlWsRec(L, w.code);
      return <button key={w.code} className="live-book" onClick={() => go("worksheet", { code: w.code })}>
        <Cover book={hlBook(w.code)} done={r.status === "reviewed" || r.status === "handed_in"} />
        <b>{w.title}</b><span>Level {w.level}{label[r.status] ? " · " + label[r.status] : from ? due(w.code) : ""}</span>
      </button>; };
  return <>
    <div className="kid-h"><h1>Hello, {L.name.split(" ")[0]}!</h1><p>Pick a worksheet{sw ? ", or practise " + (L.spagOwn ? "your own spelling" : "this week's spelling") : ""}.</p></div>
    {sw && <button className="sp-kid card" onClick={() => go("spagp")}><img src="assets/logo-spag.png" alt="SPaG" /><span><b>{L.spagOwn ? "Your spelling" : "This week's spelling"}</b><span>{sw.words.slice(0, 6).join(", ")}{sw.words.length > 6 ? "…" : ""}</span></span><Icon n="next" s={20} /></button>}
    {setCodes.length > 0 && <><h2 className="kid-sub">From your teacher</h2><div className="live-shelf">{setCodes.map(c => card(HLWS.get(c), true))}</div><h2 className="kid-sub">More worksheets</h2></>}
    <div className="live-shelf">{HLWS.list().filter(w => !setCodes.includes(w.code)).map(w => { const r = hlWsRec(L, w.code);
      return <button key={w.code} className="live-book" onClick={() => go("worksheet", { code: w.code })}>
        <Cover book={hlBook(w.code)} done={r.status === "reviewed" || r.status === "handed_in"} />
        <b>{w.title}</b><span>Level {w.level}{label[r.status] ? " · " + label[r.status] : ""}</span>
      </button>; })}</div>
  </>;
}

/* ---------- Haaraya admin: who has Gemmanti ---------- */
function LiveAdmin() {
  const { state, toast } = useHL();
  const [schools, setSchools] = React.useState(state.allSchools || []);
  const [busy, setBusy] = React.useState(null);
  const [q, setQ] = React.useState("");
  const flip = async s => {
    setBusy(s.id);
    try {
      const addons = await HLLive.setGemmanti(s.sub, !s.gemmanti);
      setSchools(list => list.map(x => x.id === s.id ? { ...x, gemmanti: addons.includes("gemmanti"), sub: { ...x.sub, addons } } : x));
      toast(!s.gemmanti ? `Gemmanti is on for ${s.name}` : `Gemmanti is off for ${s.name}`);
    } catch (e) { console.warn(e); toast("Couldn’t change it. Try again."); }
    setBusy(null);
  };
  const shown = schools.filter(s => !q || s.name.toLowerCase().includes(q.toLowerCase()));
  const on = schools.filter(s => s.gemmanti).length;
  return <>
      <div className="ph-h"><div><h1>Schools</h1><p>{on} of {schools.length} have Gemmanti. Turn Gemmanti on or off for each school.</p></div></div>
      <div className="filters"><input className="hl-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Search schools" aria-label="Search schools" /></div>
      <div className="card" style={{ padding: 0 }}><div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>School</th><th>Type</th><th>Place</th><th>Plan</th><th className="c">Gemmanti</th></tr></thead>
        <tbody>{shown.map(s => <tr key={s.id}>
          <td><b>{s.name}</b></td><td style={{ textTransform: "capitalize" }}>{(s.type || "").replace(/_/g, " ")}</td>
          <td>{[s.city, s.country].filter(Boolean).join(", ")}</td>
          <td>{s.sub ? s.sub.status : "No plan"}</td>
          <td className="c">{s.sub
            ? <button className={"live-switch" + (s.gemmanti ? " on" : "")} role="switch" aria-checked={s.gemmanti} aria-label={`Gemmanti for ${s.name}`} disabled={busy === s.id} onClick={() => flip(s)}><i></i></button>
            : <span className="ws-hint">Needs a plan</span>}</td>
        </tr>)}
        {!shown.length && <tr><td colSpan={5}><div className="empty" style={{ border: 0 }}>No schools found.</div></td></tr>}</tbody>
      </table></div></div>
  </>;
}

Object.assign(window, { LiveGate, LiveApp, LiveAccount });

/* ---------- Reading Benchmarks ---------- */
/* Benchmarks are given on the Haaraya Benchmarks page (printed, shown to the
   child, or marked on screen) and saved to benchmark_results. Here the teacher
   sees the class at a glance, each pupil's history, a suggested next step, and
   where each pupil's reading path goes next. The level only changes when the
   teacher confirms it on the benchmarks page. */
const BM_PAGE = "../Haaraya%20Benchmarks.html";
const bmLink = (cls, L, id) => `${BM_PAGE}?from=gemmanti&class=${encodeURIComponent(cls.id)}${L ? "&child=" + encodeURIComponent(L.id) : ""}${id ? "&bm=" + id : ""}`;
const bmDay = t => t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";
const BM_BAND = { secure: "Secure", instructional: "Instructional", too_hard: "Too hard" };
function bmStepOf(r) {
  const B = window.HaarayaBenchmarks, b = B && B.get(r.benchmark_id);
  if (!b) return null;
  const comp = r.comprehension == null ? null : Number(r.comprehension);
  return B.nextStep(b, { band: r.band, compSecure: comp == null ? null : comp >= 2 });
}
/* The benchmark to give next: the first one at the pupil's level not yet given. */
function bmSuggest(L) {
  const B = window.HaarayaBenchmarks; if (!B) return null;
  const lvl = Math.min(12, Math.max(1, L.level || 1)), used = new Set((L.bench || []).map(r => r.benchmark_id));
  const order = ["MID-A", "END-A", "MID-B", "END-B"].map(k => B.get(`BM-L${String(lvl).padStart(2, "0")}-${k}`));
  return order.find(b => b && !used.has(b.id)) || order[1];
}
function BmBandPill({ band }) { return band ? <span className={"bm-pill " + band}>{BM_BAND[band]}</span> : <span className="bm-pill none">Not yet</span>; }

function LiveBenchmarks({ cls, learners, openRecords }) {
  const list = learners.slice().sort((a, b) => a.name.localeCompare(b.name));
  const latest = l => (l.bench || [])[0] || null;
  const count = k => list.filter(l => { const r = latest(l); return k === "none" ? !r : r && r.band === k; }).length;
  const retestDue = r => r && (r.band === "too_hard" || Number(r.comprehension) < 2) && (Date.now() - Date.parse(r.given_at)) > 14 * 864e5;
  return <>
    <div className="ph-h"><div><h1>Benchmarks</h1><p>{cls.name} · each student’s latest Reading Benchmark</p></div>
      <div className="acts"><a className="hl-btn" href={bmLink(cls)}><Icon n="chart" s={16} />Open benchmarks</a></div></div>
    <div className="bm-sum">
      <div><b>{count("secure")}</b><BmBandPill band="secure" /></div>
      <div><b>{count("instructional")}</b><BmBandPill band="instructional" /></div>
      <div><b>{count("too_hard")}</b><BmBandPill band="too_hard" /></div>
      <div><b>{count("none")}</b><span className="bm-pill none">Not yet benchmarked</span></div>
    </div>
    {!list.length ? <div className="empty">No students in this class yet.</div> :
    <div className="card" style={{ padding: 0 }}><div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Student</th><th className="c">Level</th><th>Latest benchmark</th><th className="c">Accuracy</th><th>Band</th><th className="c">Questions</th><th>Suggested next step</th><th></th></tr></thead>
      <tbody>{list.map(l => { const r = latest(l), st = r && bmStepOf(r), nx = bmSuggest(l), B = window.HaarayaBenchmarks, b = r && B && B.get(r.benchmark_id);
        return <tr key={l.id}>
          <td><button className="who linkish" onClick={() => openRecords(l.id)}><Avatar name={l.name} size="sm" />{l.name}</button></td>
          <td className="c">L{l.level || "—"}</td>
          <td>{r ? <span className="lib-line"><b>{r.benchmark_id}</b><span>{b ? b.title : ""} · {bmDay(r.given_at)}</span></span> : <span className="lib-none">None yet</span>}</td>
          <td className="c">{r ? `${Number(r.accuracy)}%` : "—"}</td>
          <td><BmBandPill band={r && r.band} /></td>
          <td className="c">{r && r.comprehension != null ? `${Number(r.comprehension)}/3` : "—"}</td>
          <td className="bm-step">{!r ? "Give a first benchmark to find where to start."
            : r.level_confirmed ? `Level ${r.level_confirmed} confirmed ${bmDay(r.level_confirmed_at)}.`
            : st ? st.text : ""}{retestDue(r) && <span className="bm-due">Retest due</span>}</td>
          <td className="c"><a className="hl-btn sm" href={bmLink(cls, l, nx && nx.id)} title={nx ? `${nx.id} · ${nx.title}` : ""}>Give benchmark</a></td>
        </tr>; })}</tbody>
    </table></div></div>}
    <p className="bm-foot">A benchmark never changes a student’s level by itself. After a benchmark, confirm a new level on the benchmarks page.</p>
  </>;
}

/* In the pupil's record drawer: benchmark history and the reading path from their level. */
function BenchRecord({ L, cls }) {
  const rs = L.bench || [], B = window.HaarayaBenchmarks;
  const nx = bmSuggest(L);
  return <section className="lib-rec bm-rec">
    <h3>Reading Benchmarks</h3>
    {!rs.length ? <p className="lib-none">No benchmarks given yet.</p> :
    <table className="tbl"><thead><tr><th>Date</th><th>Benchmark</th><th className="c">Accuracy</th><th>Band</th><th className="c">Questions</th><th className="c">Level set</th></tr></thead>
      <tbody>{rs.map(r => <tr key={r.id}><td>{bmDay(r.given_at)}</td><td><b>{r.benchmark_id}</b><div className="lib-none">{B && B.get(r.benchmark_id) ? B.get(r.benchmark_id).title : ""}</div></td>
        <td className="c">{Number(r.accuracy)}%</td><td><BmBandPill band={r.band} /></td>
        <td className="c">{r.comprehension != null ? `${Number(r.comprehension)}/3` : "—"}</td><td className="c">{r.level_confirmed ? `L${r.level_confirmed}` : "—"}</td></tr>)}</tbody></table>}
    <div className="bm-acts"><a className="hl-btn sm" href={bmLink(cls, L, nx && nx.id)}>Give {nx ? `${nx.title} (${nx.id})` : "a benchmark"}</a><a className="hl-btn sm ghost" href={bmLink(cls, L)}>Choose another</a></div>
    <ReadingPath L={L} />
  </section>;
}

/* The next books on this pupil's reading path, in programme order, from the
   start of their level, skipping books already finished in the library. */
function ReadingPath({ L }) {
  const [books, setBooks] = React.useState(null);
  React.useEffect(() => { HLLive.books().then(setBooks).catch(() => setBooks([])); }, []);
  const P = window.HAARAYA_PROGRESSION || {};
  const lvl = L.level || 1;
  const done = new Set(((L.lib || {}).done || []).map(b => b.code));
  if (!books) return null;
  const title = {}; books.forEach(b => { title[b.id] = b.t; });
  const path = Object.keys(P).filter(c => { const m = c.match(/-(\d\d)-/); return m && +m[1] >= lvl && !done.has(c); })
    .sort((a, b) => P[a] - P[b]).slice(0, 6);
  if (!path.length) return null;
  return <div className="bm-path">
    <h4>Reading path from Level {lvl}</h4>
    <ol>{path.map(c => <li key={c}><b>{c}</b> {title[c] || ""}</li>)}</ol>
  </div>;
}

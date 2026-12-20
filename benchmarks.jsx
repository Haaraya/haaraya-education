/* ============================================================================
   Haaraya — Reading Benchmarks (teachers and school admins).
   Opened from the library, the teacher and school dashboards, and Gemmanti.

   For every benchmark the teacher can:
     * print it: the full pack, the child's page only or the teacher pages only;
       for one pupil, a whole class with names filled in, or blank;
       US Letter or A4;
     * show the child's page on screen, in large type, for the child to read;
     * mark it on screen, by tapping words as the child reads (with a timer)
       or by typing in totals from a paper record;
     * save the result to the pupil's record, see the band and a suggested
       next step, and confirm a level change. A result never changes a
       child's level by itself.
   "Find a pupil's level" runs placement: start at the expected level and
   move up while the child reads securely.

   Address options: ?child=<id> ?class=<id> ?bm=<BM-...> ?from=gemmanti
   ============================================================================ */
const { useState: useStateBM, useEffect: useEffectBM, useMemo: useMemoBM, useRef: useRefBM } = React;
const BMD = window.HaarayaBenchmarks;
const bmSb = () => window.HaarayaSupabase;
const bmQS = new URLSearchParams(location.search);
const BM_FROM_GEM = bmQS.get("from") === "gemmanti";
const BM_LOGIN = "Haaraya%20Home.html?signin=1&next=" + encodeURIComponent("Haaraya Benchmarks.html" + location.search);
const BM_LEVEL_NAMES = ["", "Tashi", "Mataki", "Hanya", "Tafiya", "Kwararo", "Gada", "Kwari", "Tudun", "Kololuwa", "Fage", "Sarari", "Isa"];
const BM_WINDOW = { mid: "Mid-level", end: "End of level" };
const bmToday = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const bmDate = t => t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
const bmName = c => c.display_name || [c.first_name, c.last_name].filter(Boolean).join(" ") || "Student";
const bmMMSS = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const bmOther = b => BMD.get(b.id.slice(0, -1) + (b.form === "A" ? "B" : "A"));
const bmEnd = (n, used) => { const a = BMD.get(`BM-L${String(n).padStart(2, "0")}-END-A`), b = BMD.get(`BM-L${String(n).padStart(2, "0")}-END-B`); return used && used.has(a.id) && !used.has(b.id) ? b : a; };

/* ---------------------------------------------------------------- data ---- */
async function bmLoad() {
  const sb = bmSb();
  if (!window.HaarayaAuth || !sb) return { error: true };
  let session = null;
  try { session = await window.HaarayaAuth.getSession(); } catch (e) { return { error: true }; }
  if (!session) return { signedOut: true };
  const p = await window.HaarayaAuth.getProfile();
  if (!p) return { signedOut: true };
  if (!["teacher", "school_admin", "haaraya_admin"].includes(p.role)) return { notStaff: true, parent: p.role === "parent" };
  const me = { id: p.id, role: p.role, name: p.full_name || p.email || "You" };

  let classes = [], schools = [];
  if (p.role === "teacher") {
    classes = (await sb.from("classrooms").select("id,name,school_id,teacher_user_id").eq("teacher_user_id", p.id).order("name")).data || [];
    const ids = [...new Set(classes.map(c => c.school_id).filter(Boolean))];
    schools = ids.length ? (await sb.from("schools").select("id,name").in("id", ids)).data || [] : [];
  } else if (p.role === "school_admin") {
    schools = (await sb.from("schools").select("id,name").eq("admin_user_id", p.id)).data || [];
    const ids = schools.map(s => s.id);
    classes = ids.length ? (await sb.from("classrooms").select("id,name,school_id,teacher_user_id").in("school_id", ids).order("name")).data || [] : [];
  }
  const members = classes.length ? (await sb.from("classroom_children").select("classroom_id,child_id").in("classroom_id", classes.map(c => c.id))).data || [] : [];
  const kidIds = [...new Set(members.map(m => m.child_id))];
  const kids = kidIds.length ? (await sb.from("children").select("id,first_name,last_name,display_name,current_level_id").in("id", kidIds)).data || [] : [];
  const lv = {};
  const lvIds = [...new Set(kids.map(k => k.current_level_id).filter(Boolean))];
  if (lvIds.length) ((await sb.from("levels").select("id,level_number").in("id", lvIds)).data || []).forEach(l => { lv[l.id] = l.level_number; });
  const pupils = {};
  kids.forEach(k => { pupils[k.id] = { id: k.id, name: bmName(k), level: lv[k.current_level_id] || null, classIds: members.filter(m => m.child_id === k.id).map(m => m.classroom_id) }; });
  const results = await bmResults(kidIds);
  return { me, classes, schools, pupils, results, demo: /@haaraya-demo\.com$/i.test(p.email || "") };
}
async function bmResults(kidIds) {
  if (!kidIds.length) return {};
  const r = await bmSb().from("benchmark_results").select("*").in("child_id", kidIds).order("given_at", { ascending: false });
  const by = {};
  (r.data || []).forEach(x => { (by[x.child_id] = by[x.child_id] || []).push(x); });
  return by;
}

/* ---------------------------------------------------------- small parts ---- */
function BmBand({ band }) {
  if (!band) return <span className="bm-band none">—</span>;
  return <span className={"bm-band " + band}>{BMD.BAND_NAME[band]}</span>;
}
function BmSeg({ value, options, onChange, small }) {
  return <div className={"bm-seg" + (small ? " sm" : "")} role="radiogroup">
    {options.map(([v, label]) => <button key={v} type="button" role="radio" aria-checked={value === v}
      className={value === v ? "on" : ""} onClick={() => onChange(v)}>{label}</button>)}
  </div>;
}

function BmTop({ ctx }) {
  const home = ctx.me && ctx.me.role === "school_admin" ? "Haaraya%20Home.html#school" : "Haaraya%20Home.html#teacher";
  return <header className="bm-top bm-noprint">
    <a href="Haaraya%20Home.html"><img className="bm-logo" src="assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" /></a>
    <div className="bm-top-t">Reading Benchmarks</div>
    <div className="bm-spacer" />
    <a className="bm-link" href="Haaraya%20Home.html#library">Library</a>
    {BM_FROM_GEM
      ? <a className="bm-btn ghost" href={"gemmanti/Gemmanti.html?view=benchmarks" + (bmQS.get("class") ? "&class=" + encodeURIComponent(bmQS.get("class")) : "")}>Back to Gemmanti</a>
      : <a className="bm-btn ghost" href={home}>My dashboard</a>}
  </header>;
}

/* ------------------------------------------------------------- the page ---- */
function BenchmarksApp() {
  const [ctx, setCtx] = useStateBM(null);
  const [tick, setTick] = useStateBM(0);
  useEffectBM(() => { bmLoad().then(setCtx).catch(() => setCtx({ error: true })); }, [tick]);

  const [classId, setClassId] = useStateBM(bmQS.get("class") || "");
  const [childId, setChildId] = useStateBM(bmQS.get("child") || "");
  const [bmId, setBmId] = useStateBM(bmQS.get("bm") || "");
  const [purpose, setPurpose] = useStateBM("check");
  const [placement, setPlacement] = useStateBM([]);   // results given in this placement run

  useEffectBM(() => {
    if (!ctx || !ctx.classes) return;
    if (!classId || !ctx.classes.some(c => c.id === classId)) {
      const fromChild = childId && ctx.pupils[childId] && ctx.pupils[childId].classIds[0];
      setClassId(fromChild || (ctx.classes[0] && ctx.classes[0].id) || "");
    }
  }, [ctx]);

  if (!ctx) return <><BmTop ctx={{}} /><main className="bm-gate"><p>Loading…</p></main></>;
  if (ctx.signedOut) return <><BmTop ctx={{}} /><main className="bm-gate"><div className="bm-card"><h1>Sign in to use the benchmarks</h1><p>Reading Benchmarks are for teachers and school admins.</p><a className="bm-btn big" href={BM_LOGIN}>Sign in</a></div></main></>;
  if (ctx.notStaff) return <><BmTop ctx={{}} /><main className="bm-gate"><div className="bm-card"><h1>Reading Benchmarks are for schools</h1><p>{ctx.parent ? "Your child’s reading and progress are on your Haaraya dashboard." : "Sign in with a teacher or school admin account to use them."}</p><a className="bm-btn" href="Haaraya%20Home.html">Back to Haaraya</a></div></main></>;
  if (ctx.error) return <><BmTop ctx={{}} /><main className="bm-gate"><div className="bm-card"><h1>The benchmarks couldn’t load</h1><p>Check your internet connection and try again.</p><button className="bm-btn" onClick={() => setTick(t => t + 1)}>Try again</button></div></main></>;

  const cls = ctx.classes.find(c => c.id === classId) || null;
  const school = cls ? ctx.schools.find(s => s.id === cls.school_id) : ctx.schools[0];
  const classPupils = cls ? Object.values(ctx.pupils).filter(p => p.classIds.includes(cls.id)).sort((a, b) => a.name.localeCompare(b.name)) : [];
  const pupil = childId ? ctx.pupils[childId] || null : null;
  const bm = bmId ? BMD.get(bmId) : null;
  const refresh = async () => { const r = await bmResults(Object.keys(ctx.pupils)); setCtx(Object.assign({}, ctx, { results: r })); };
  const setLevel = (id, n) => { const pp = Object.assign({}, ctx.pupils); if (pp[id]) pp[id] = Object.assign({}, pp[id], { level: n }); setCtx(Object.assign({}, ctx, { pupils: pp })); };
  const open = (id) => { setBmId(id); window.scrollTo(0, 0); };

  return <>
    <BmTop ctx={ctx} />
    {!bm
      ? <BmHome ctx={ctx} cls={cls} classPupils={classPupils} pupil={pupil} setClassId={id => { setClassId(id); setChildId(""); }}
          setChildId={setChildId} purpose={purpose} setPurpose={p => { setPurpose(p); setPlacement([]); }} open={open} />
      : <BmRun key={bm.id + (childId || "")} ctx={ctx} bm={bm} cls={cls} school={school} classPupils={classPupils} pupil={pupil}
          setChildId={setChildId} purpose={purpose} placement={placement} setPlacement={setPlacement}
          back={() => { setBmId(""); window.scrollTo(0, 0); }} open={open} refresh={refresh} setLevel={setLevel} />}
  </>;
}

/* ------------------------------------------------------------ home ---------- */
function BmHome({ ctx, cls, classPupils, pupil, setClassId, setChildId, purpose, setPurpose, open }) {
  const hist = pupil ? ctx.results[pupil.id] || [] : [];
  const used = new Set(hist.map(r => r.benchmark_id));
  const usedOn = id => { const r = hist.find(x => x.benchmark_id === id); return r ? bmDate(r.given_at) : ""; };
  const start = pupil && pupil.level ? pupil.level : null;
  return <main className="bm-wrap">
    <section className="bm-hero">
      <h1>Reading Benchmarks</h1>
      <p>Check a student’s reading at any level from 1 to 12. Each benchmark has a short passage for the child to read aloud, a running record and three questions. There are two benchmarks at each level, at mid-level and at the end, and each comes in form A and form B, so a child never re-reads a passage they remember.</p>
    </section>

    <section className="bm-panel">
      <div className="bm-pick">
        {ctx.classes.length > 0 && <label><span>Class</span>
          <select value={cls ? cls.id : ""} onChange={e => setClassId(e.target.value)}>
            {ctx.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>}
        <label><span>Student</span>
          <select value={pupil ? pupil.id : ""} onChange={e => setChildId(e.target.value)}>
            <option value="">No student chosen (print or practise)</option>
            {classPupils.map(p => <option key={p.id} value={p.id}>{p.name}{p.level ? ` · Level ${p.level}` : ""}</option>)}
          </select></label>
        <div className="bm-pick-p"><span>What for</span>
          <BmSeg value={purpose} onChange={setPurpose} options={[["check", "Check progress"], ["placement", "Find a student’s level"]]} /></div>
      </div>
      {purpose === "placement" && <div className="bm-note">
        <b>Finding a student’s level.</b> Start at the level you expect, or one below. Give the end-of-level benchmark. If the child reads it securely and understands it, try the next level up. Keep going until a passage is too hard. The last level the child read securely is the level to teach at.
        {start && <div className="bm-acts"><button className="bm-btn" onClick={() => open(bmEnd(start, used).id)}>Start at Level {start}</button>
          {start > 1 && <button className="bm-btn ghost" onClick={() => open(bmEnd(start - 1, used).id)}>Start one below (Level {start - 1})</button>}</div>}
      </div>}
      {pupil && <BmHistory pupil={pupil} hist={hist} />}
    </section>

    <section className="bm-levels">
      {Array.from({ length: 12 }, (_, i) => i + 1).map(n => {
        const set = BMD.forLevel(n);
        return <div key={n} className={"bm-level" + (pupil && pupil.level === n ? " here" : "")}>
          <div className="bm-level-h"><b>Level {n}</b><span>{BM_LEVEL_NAMES[n]}</span>{pupil && pupil.level === n && <em>Current level</em>}</div>
          {["mid", "end"].map(w => <div key={w} className="bm-level-row">
            <div className="bm-level-w">{BM_WINDOW[w]}</div>
            {set.filter(b => b.window === w).map(b => <button key={b.id} className="bm-pick-b" onClick={() => open(b.id)}>
              <span className="f">Form {b.form}</span><span className="t">{b.title}</span>
              <span className="m">{b.words} words{usedOn(b.id) ? ` · given ${usedOn(b.id)}` : ""}</span>
            </button>)}
          </div>)}
        </div>;
      })}
    </section>
  </main>;
}

function BmHistory({ pupil, hist }) {
  return <div className="bm-hist">
    <h2>{pupil.name}’s benchmarks</h2>
    {!hist.length ? <p className="bm-muted">No benchmarks given yet.</p> :
    <div className="bm-tbl-wrap"><table className="bm-tbl">
      <thead><tr><th>Date</th><th>Benchmark</th><th>Accuracy</th><th>Band</th><th>Questions</th><th>Words a minute</th><th>Level confirmed</th></tr></thead>
      <tbody>{hist.map(r => { const b = BMD.get(r.benchmark_id) || {}; return <tr key={r.id}>
        <td>{bmDate(r.given_at)}</td>
        <td><b>{r.benchmark_id}</b><div className="bm-muted">{b.title}{r.purpose === "placement" ? " · finding level" : ""}</div></td>
        <td>{Number(r.accuracy)}%</td><td><BmBand band={r.band} /></td>
        <td>{r.comprehension != null ? `${Number(r.comprehension)} / 3` : "—"}</td>
        <td>{r.cwpm != null ? r.cwpm : "—"}</td>
        <td>{r.level_confirmed ? `Level ${r.level_confirmed}` : "—"}</td>
      </tr>; })}</tbody>
    </table></div>}
  </div>;
}

/* ------------------------------------------------------------ one benchmark - */
function BmRun({ ctx, bm, cls, school, classPupils, pupil, setChildId, purpose, placement, setPlacement, back, open, refresh, setLevel }) {
  const [tab, setTab] = useStateBM(bmQS.get("tab") || "mark");
  const words = useMemoBM(() => BMD.tokens(bm), [bm]);
  const [method, setMethod] = useStateBM("tap");
  const [marks, setMarks] = useStateBM({});
  const [secs, setSecs] = useStateBM("");
  const [totErr, setTotErr] = useStateBM("");
  const [totSC, setTotSC] = useStateBM("");
  const [q, setQ] = useStateBM([null, null, null]);
  const [support, setSupport] = useStateBM("");
  const [obs, setObs] = useStateBM({ patterns: "", fluency: "", understanding: "", action: "" });
  const [saved, setSaved] = useStateBM(null);
  const [busy, setBusy] = useStateBM(false);
  const [err, setErr] = useStateBM("");

  const tapErr = Object.values(marks).filter(m => BMD.MARKS[m] && BMD.MARKS[m].error).length;
  const tapSC = Object.values(marks).filter(m => m === "SC").length;
  const errors = method === "tap" ? tapErr : Number(totErr) || 0;
  const sc = method === "tap" ? tapSC : Number(totSC) || 0;
  const started = method === "tap" ? Object.keys(marks).length > 0 || Number(secs) > 0 : totErr !== "" || secs !== "";
  const s = BMD.score(bm, { errors, seconds: Number(secs) || 0, q });
  const step = BMD.nextStep(bm, s);
  const other = bmOther(bm);

  async function save() {
    if (!pupil) { setErr("Choose the student first."); return; }
    if (s.compAnswered < 3) { setErr("Score all three questions before saving."); return; }
    setBusy(true); setErr("");
    const row = {
      child_id: pupil.id, benchmark_id: bm.id, level: bm.level, purpose, method,
      words: bm.words, seconds: Number(secs) > 0 ? Math.round(Number(secs)) : null,
      errors: s.errors, self_corrections: sc, accuracy: s.accuracy, cwpm: s.cwpm, band: s.band,
      q_scores: q, comprehension: s.comprehension, word_marks: method === "tap" ? marks : {},
      support: support.trim() || null, observations: obs, next_step: step.text
    };
    const r = await bmSb().from("benchmark_results").insert(row).select("*").single();
    setBusy(false);
    if (r.error) { setErr("The result couldn’t be saved. Check your connection and try again."); return; }
    setSaved(r.data);
    if (purpose === "placement") setPlacement(placement.concat([{ level: bm.level, pass: s.accuracy >= 90 && s.comprehension >= 2 }]));
    refresh();
  }

  return <main className="bm-wrap">
    <div className="bm-run-h bm-noprint">
      <button className="bm-back" onClick={back}>‹ All benchmarks</button>
      <div className="bm-run-t">
        <h1>{bm.title}</h1>
        <p>{bm.id} · Level {bm.level} {BM_LEVEL_NAMES[bm.level]} · {BM_WINDOW[bm.window]} · Form {bm.form} · {bm.words} words</p>
      </div>
      <label className="bm-run-p"><span>Student</span>
        <select value={pupil ? pupil.id : ""} onChange={e => setChildId(e.target.value)} disabled={!!saved}>
          <option value="">No student chosen</option>
          {classPupils.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select></label>
    </div>
    <nav className="bm-tabs bm-noprint">
      {[["mark", "Mark on screen"], ["child", "Show to child"], ["print", "Print"]].map(([k, l]) =>
        <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}
    </nav>

    {tab === "child" && <BmChildScreen bm={bm} done={() => setTab("mark")} />}
    {tab === "print" && <BmPrint ctx={ctx} bm={bm} cls={cls} school={school} classPupils={classPupils} pupil={pupil}
      marked={started ? { words, marks: method === "tap" ? marks : {}, secs, s, sc, q, support, obs } : null} />}
    {tab === "mark" && <div className="bm-mark">
      <div className="bm-mark-main">
        <section className="bm-box">
          <div className="bm-box-h"><h2>Running record</h2>
            <BmSeg small value={method} onChange={setMethod} options={[["tap", "Tap as they read"], ["totals", "Enter totals"]]} /></div>
          <p className="bm-muted">Mark the child’s first, unpractised reading.{method === "tap" ? " Start the timer when the child starts. Tap a word to mark it." : " Type the totals from your paper record."}</p>
          <BmTimer secs={secs} setSecs={setSecs} />
          {method === "tap"
            ? <BmTapPassage words={words} marks={marks} setMarks={setMarks} />
            : <div className="bm-totals">
                <label><span>Reading errors</span><input type="number" min="0" max={bm.words} value={totErr} onChange={e => setTotErr(e.target.value)} /></label>
                <label><span>Self-corrections</span><input type="number" min="0" value={totSC} onChange={e => setTotSC(e.target.value)} /></label>
                <div className="bm-passage-read">{bm.passage.replace(/\n/g, " ")}</div>
              </div>}
          <div className="bm-key">Errors: <b>E</b> wrong word · <b>O</b> missed out · <b>A</b> word told. Not errors: <b>SC</b> self-corrected · <b>R</b> repeated.</div>
        </section>

        <section className="bm-box">
          <h2>Questions</h2>
          <p className="bm-muted">Ask after reading. Accept answers that mean the same. Comprehension is secure at 2 or more out of 3.</p>
          {bm.questions.map((x, i) => <div key={i} className="bm-q">
            <div className="bm-q-t"><b>{i + 1}.</b> {x.q}</div>
            <div className="bm-q-a">Expected answer: {x.a}</div>
            <BmSeg small value={q[i]} onChange={v => setQ(q.map((o, j) => j === i ? v : o))} options={[["full", "Full"], ["partial", "Partial"], ["none", "None"]]} />
          </div>)}
        </section>

        <section className="bm-box">
          <h2>Teacher observation</h2>
          <label className="bm-field"><span>Support or prompts given</span><input value={support} onChange={e => setSupport(e.target.value)} /></label>
          {[["patterns", "Word-reading patterns to revisit"], ["fluency", "Fluency"], ["understanding", "Understanding"], ["action", "Next teaching action"]].map(([k, l]) =>
            <label key={k} className="bm-field"><span>{l}</span><textarea rows="2" value={obs[k]} onChange={e => setObs(Object.assign({}, obs, { [k]: e.target.value }))} /></label>)}
          <div className="bm-focus"><div><b>Intended focus:</b> {bm.focus}</div><div><b>Target words:</b> {bm.targets}</div></div>
        </section>
      </div>

      <aside className="bm-result">
        <h2>Result</h2>
        <div className="bm-res-grid">
          <div><span>Accuracy</span><b>{started ? `${s.accuracy}%` : "—"}</b></div>
          <div><span>Band</span><b>{started ? <BmBand band={s.band} /> : "—"}</b></div>
          <div><span>Errors</span><b>{errors}</b></div>
          <div><span>Self-corrections</span><b>{sc}</b></div>
          <div><span>Time</span><b>{Number(secs) > 0 ? bmMMSS(Number(secs)) : "—"}</b></div>
          <div><span>Words a minute</span><b>{s.cwpm != null ? s.cwpm : "—"}</b></div>
          <div className="wide"><span>Questions</span><b>{s.compAnswered ? `${s.comprehension} / 3` : "—"}{s.compSecure === true ? " · secure" : s.compSecure === false ? " · not yet secure" : ""}</b></div>
        </div>
        <p className="bm-muted sm">95% and above: secure. 90 to 94%: instructional. Under 90%: too hard. The teacher decides.</p>
        {started && <div className={"bm-next " + step.key}><b>Suggested next step</b><p>{step.text}</p></div>}
        {!saved && <>
          {!pupil && <p className="bm-warn">Choose the student above to save this result.</p>}
          {err && <p className="bm-warn">{err}</p>}
          <button className="bm-btn big full" disabled={busy || !pupil || !started} onClick={save}>{busy ? "Saving…" : "Save to student’s record"}</button>
        </>}
        {saved && <BmAfterSave ctx={ctx} bm={bm} pupil={pupil} saved={saved} s={s} step={step} purpose={purpose} placement={placement} open={open} setLevel={setLevel} refresh={refresh} other={other} back={back} />}
      </aside>
    </div>}
  </main>;
}

function BmTimer({ secs, setSecs }) {
  const [run, setRun] = useStateBM(false);
  const t0 = useRefBM(0);
  useEffectBM(() => {
    if (!run) return;
    t0.current = Date.now() - (Number(secs) || 0) * 1000;
    const id = setInterval(() => setSecs(String(Math.round((Date.now() - t0.current) / 1000))), 250);
    return () => clearInterval(id);
  }, [run]);
  return <div className="bm-timer">
    <span className="bm-clock">{bmMMSS(Number(secs) || 0)}</span>
    {!run ? <button className="bm-btn sm" onClick={() => setRun(true)}>{Number(secs) > 0 ? "Carry on" : "Start timer"}</button>
          : <button className="bm-btn sm stop" onClick={() => setRun(false)}>Stop</button>}
    {!run && Number(secs) > 0 && <button className="bm-btn sm ghost" onClick={() => setSecs("")}>Reset</button>}
    <label className="bm-secs"><span>or type seconds</span><input type="number" min="0" value={secs} disabled={run} onChange={e => setSecs(e.target.value)} /></label>
  </div>;
}

function BmTapPassage({ words, marks, setMarks }) {
  const [at, setAt] = useStateBM(null);
  const set = (i, m) => { const n = Object.assign({}, marks); if (m) n[i] = m; else delete n[i]; setMarks(n); setAt(null); };
  return <div className="bm-tap">
    {words.map((w, i) => <span key={i} className="bm-w-wrap">
      <button type="button" className={"bm-w" + (marks[i] ? " m-" + marks[i] : "") + (at === i ? " at" : "")} onClick={() => setAt(at === i ? null : i)}>
        {marks[i] && <sup>{marks[i]}</sup>}{w}
      </button>
      {at === i && <span className="bm-menu" role="menu">
        {Object.entries(BMD.MARKS).map(([k, v]) => <button key={k} type="button" className={"mk-" + k} onClick={() => set(i, k)}><b>{v.short}</b> {v.label}</button>)}
        <button type="button" onClick={() => set(i, null)}>Correct</button>
      </span>}
    </span>)}
  </div>;
}

function BmAfterSave({ ctx, bm, pupil, saved, s, step, purpose, placement, open, setLevel, refresh, other, back }) {
  const [lvl, setLvl] = useStateBM(step.level || bm.level);
  const [done, setDone] = useStateBM(saved.level_confirmed || null);
  const [err, setErr] = useStateBM("");
  const used = new Set((ctx.results[pupil.id] || []).map(r => r.benchmark_id).concat([bm.id]));
  async function confirm() {
    setErr("");
    const r = await bmSb().rpc("benchmark_confirm_level", { p_result: saved.id, p_level: Number(lvl) });
    if (r.error) { setErr("The level couldn’t be changed. Try again."); return; }
    setDone(Number(lvl)); if (!ctx.demo) setLevel(pupil.id, Number(lvl)); refresh();
  }
  const pass = s.accuracy >= 90 && s.comprehension >= 2;
  const lastPass = placement.filter(p => p.pass).map(p => p.level).sort((a, b) => b - a)[0];
  return <div className="bm-saved">
    <p className="bm-ok">Saved to {pupil.name}’s record.</p>
    {purpose === "placement" && <div className="bm-place">
      <b>Finding {pupil.name}’s level</b>
      {pass && bm.level < 12 && <p>Read securely at Level {bm.level}. Try the next level up.</p>}
      {pass && bm.level === 12 && <p>Read securely at Level 12, the top level.</p>}
      {!pass && <p>{lastPass ? `Level ${lastPass} is the last level ${pupil.name} read securely: that is the level to teach at.` : bm.level > 1 ? "This passage was too hard. Try one level down." : "Start at Level 1."}</p>}
      <div className="bm-acts">
        {pass && bm.level < 12 && <button className="bm-btn" onClick={() => open(bmEnd(bm.level + 1, used).id)}>Try Level {bm.level + 1}</button>}
        {!pass && !lastPass && bm.level > 1 && <button className="bm-btn" onClick={() => open(bmEnd(bm.level - 1, used).id)}>Try Level {bm.level - 1}</button>}
      </div>
    </div>}
    <div className="bm-confirm">
      <b>{pupil.name}’s level</b>
      <p className="bm-muted">Now: {pupil.level ? `Level ${pupil.level}` : "not set"}. A result never changes the level by itself.</p>
      {done ? <p className="bm-ok">Level {done} confirmed.</p> : <div className="bm-acts">
        <select value={lvl} onChange={e => setLvl(e.target.value)}>{Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>Level {n}</option>)}</select>
        <button className="bm-btn" onClick={confirm}>Confirm Level {lvl}</button>
      </div>}
      {err && <p className="bm-warn">{err}</p>}
    </div>
    <div className="bm-acts">
      {other && <button className="bm-btn ghost" onClick={() => open(other.id)}>Open form {other.form} for a retest</button>}
      <button className="bm-btn ghost" onClick={back}>All benchmarks</button>
    </div>
  </div>;
}

/* --------------------------------------------------- show to child -------- */
function BmChildScreen({ bm, done }) {
  const size = bm.level <= 3 ? "l1" : bm.level <= 6 ? "l2" : bm.level <= 9 ? "l3" : "l4";
  useEffectBM(() => { const k = e => { if (e.key === "Escape") done(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  return <div className="bm-child" role="dialog" aria-label="Child reading page">
    <button className="bm-child-done" onClick={done}>Done</button>
    <div className={"bm-child-page " + size}>
      <h1>{bm.title}</h1>
      <div className="bm-child-text">{bm.passage.split("\n").map((l, i) => <p key={i}>{l}</p>)}</div>
    </div>
  </div>;
}

/* ------------------------------------------------------------ print ------- */
function BmPrint({ ctx, bm, cls, school, classPupils, pupil, marked }) {
  const [what, setWhat] = useStateBM("full");
  const [who, setWho] = useStateBM(pupil ? "pupil" : "blank");
  const [paper, setPaper] = useStateBM(() => { try { return localStorage.getItem("haaraya:bm-paper") || "letter"; } catch (e) { return "letter"; } });
  useEffectBM(() => {
    try { localStorage.setItem("haaraya:bm-paper", paper); } catch (e) {}
    let st = document.getElementById("bm-page-size");
    if (!st) { st = document.createElement("style"); st.id = "bm-page-size"; document.head.appendChild(st); }
    st.textContent = `@page { size: ${paper === "a4" ? "A4" : "letter"} portrait; margin: 14mm; }`;
  }, [paper]);
  const names = who === "class" ? classPupils.map(p => p.name) : who === "pupil" && pupil ? [pupil.name] : [""];
  const useMarks = what === "marked" && marked;
  const foot = `Haaraya Literacy · Reading Benchmark · ${bm.id} · ${school ? "Printed for " + school.name + " · " : ""}${bmToday()} · © Author Finisher Nigeria Ltd`;
  const teacher = ctx.me ? ctx.me.name : "";
  return <div className="bm-printer">
    <div className="bm-print-opts bm-noprint">
      <div><span>What to print</span><BmSeg value={what} onChange={setWhat} options={[["full", "Full pack (3 pages)"], ["child", "Child’s page"], ["teacher", "Teacher pages"]].concat(marked && pupil ? [["marked", "Marked record"]] : [])} /></div>
      <div><span>For</span><BmSeg value={who} onChange={setWho} options={(pupil ? [["pupil", pupil.name]] : []).concat(classPupils.length ? [["class", `Whole class (${classPupils.length})`]] : []).concat([["blank", "Blank names"]])} /></div>
      <div><span>Paper</span><BmSeg value={paper} onChange={setPaper} options={[["letter", "US Letter"], ["a4", "A4"]]} /></div>
      <button className="bm-btn big" onClick={() => window.print()}>Print</button>
      <p className="bm-muted sm">In the print box, turn off Headers and footers and leave Scale at 100%.</p>
    </div>
    <div className={"bm-sheets paper-" + paper}>
      {(useMarks ? [pupil.name] : names).map((n, i) => <React.Fragment key={i}>
        {(what === "full" || what === "child") && <BmSheetChild bm={bm} foot={foot} />}
        {(what === "full" || what === "teacher" || what === "marked") && <BmSheetRecord bm={bm} name={n} teacher={n || who !== "blank" ? teacher : ""} foot={foot} m={useMarks ? marked : null} />}
        {(what === "full" || what === "teacher" || what === "marked") && <BmSheetQuestions bm={bm} name={n} foot={foot} m={useMarks ? marked : null} />}
      </React.Fragment>)}
    </div>
  </div>;
}
function BmSheetHead({ bm, kind, title }) {
  return <div className="bm-sh-h">
    <div className="bm-sh-brand"><img src="assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" /><span>Reading Benchmark · {kind}</span></div>
    <h3>{title}</h3>
    <div className="bm-sh-id">Level {bm.level} · {bm.id} · Suggested window: {bm.window === "mid" ? "mid-level" : "end-of-level"}</div>
    <div className="bm-sh-pass">Passage: {bm.title}</div>
  </div>;
}
function BmSheetChild({ bm, foot }) {
  const size = bm.level <= 3 ? "l1" : bm.level <= 6 ? "l2" : "l3";
  return <section className="bm-sheet">
    <BmSheetHead bm={bm} kind="Child Copy" title="Child reading page" />
    <p className="bm-sh-say">Read the passage aloud to your teacher.</p>
    <div className={"bm-sh-child " + size}>{bm.passage.split("\n").map((l, i) => <p key={i}>{l}</p>)}</div>
    <p className="bm-sh-say">The teacher will ask you questions after reading.</p>
    <footer>{foot}</footer>
  </section>;
}
function BmLine({ label, value }) { return <div className="bm-sh-line"><span>{label}</span><b>{value || ""}</b></div>; }
function BmSheetRecord({ bm, name, teacher, foot, m }) {
  const words = BMD.tokens(bm);
  return <section className="bm-sheet">
    <BmSheetHead bm={bm} kind="Teacher Resource" title="Teacher running record" />
    <div className="bm-sh-names"><BmLine label="Child" value={name} /><BmLine label="Date" value={m ? bmToday() : ""} /><BmLine label="Teacher" value={teacher} /></div>
    <p className="bm-sh-small">Mark the child’s first, previously unpractised reading. Write substitutions above the words; note omissions, help, repetitions and self-corrections.</p>
    <div className="bm-sh-rr">{words.map((w, i) => <span key={i} className={m && m.marks[i] ? "mk" : ""}>{m && m.marks[i] && <sup>{m.marks[i]}</sup>}{w} </span>)}</div>
    <p className="bm-sh-small">Marking key: ✓ correct | E substitution | SC self-correction | A word supplied | O omission | R repetition</p>
    <table className="bm-sh-tbl"><tbody>
      <tr><td>Words in passage</td><td>{bm.words}</td></tr>
      <tr><td>Reading time (seconds)</td><td>{m && Number(m.secs) > 0 ? Math.round(Number(m.secs)) : ""}</td></tr>
      <tr><td>Reading errors</td><td>{m ? m.s.errors : ""}</td></tr>
      <tr><td>Self-corrections</td><td>{m ? m.sc : ""}</td></tr>
      <tr><td>Words read correctly</td><td>{m ? m.s.correct : ""}</td></tr>
      <tr><td>Accuracy %</td><td>{m ? m.s.accuracy : ""}</td></tr>
      <tr><td>Correct words per minute (optional)</td><td>{m && m.s.cwpm != null ? m.s.cwpm : ""}</td></tr>
      <tr><td>Support or prompts given</td><td>{m ? m.support : ""}</td></tr>
    </tbody></table>
    <p className="bm-sh-small">Accuracy = (total words − errors) ÷ total words × 100. Correct words per minute = (total words − errors) ÷ seconds × 60. Bands: 95%+ secure; 90–94% instructional; under 90% too hard. Teacher decides.</p>
    <footer>{foot}</footer>
  </section>;
}
function BmSheetQuestions({ bm, name, foot, m }) {
  const box = (v, want) => (v === want ? "■" : "□");
  return <section className="bm-sheet">
    <BmSheetHead bm={bm} kind="Teacher Resource" title="Teacher comprehension and next step" />
    <div className="bm-sh-names"><BmLine label="Child" value={name} /><BmLine label="Date" value={m ? bmToday() : ""} /></div>
    <p className="bm-sh-small">Ask after reading. Accept equivalent accurate answers. Record full, partial or no credit; the teacher determines whether further teaching is needed. Full = 1, Partial = ½, None = 0; comprehension is secure at 2 or more out of 3.</p>
    {bm.questions.map((x, i) => <div key={i} className="bm-sh-q">
      <div><b>Question {i + 1}:</b> {x.q}</div>
      <div className="bm-sh-exp">Expected answer: {x.a}</div>
      <div>Score: {box(m && m.q[i], "full")} Full {box(m && m.q[i], "partial")} Partial {box(m && m.q[i], "none")} None <span className="bm-sh-notes">Notes:</span></div>
    </div>)}
    <div className="bm-sh-obs">
      <b>Teacher observation</b>
      {[["patterns", "Word-reading patterns to revisit"], ["fluency", "Fluency observation"], ["understanding", "Understanding"], ["action", "Next teaching action"]].map(([k, l]) =>
        <div key={k} className="bm-sh-o"><span>{l}:</span><b>{m ? m.obs[k] : ""}</b></div>)}
    </div>
    <div className="bm-sh-small"><b>Intended focus:</b> {bm.focus}<br /><b>Target words:</b> {bm.targets}</div>
    <footer>{foot}</footer>
  </section>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<BenchmarksApp />);

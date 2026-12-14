/* Gemmanti — Teach: the lesson teacher guide, step by step, with the book page by page.
   "Show to class" opens a second window with just the book page for a projector;
   it follows the teacher's page turns (same computer, BroadcastChannel). */
const TG_LABEL = {
  learning_objective: "Learning objective", success_criteria: "Success criteria", key_idea: "Key idea", book_summary: "About the book",
  teaching_type: "Lesson type", teaching_focus: "Teaching focus", new_element: "New this lesson", review_elements: "Revisits", prior_learning: "Children already know",
  builds_on: "Builds on", develops: "Develops", prepares_for: "Prepares for",
  vocabulary: "Vocabulary", advance_preparation: "Prepare in advance", teacher_materials: "You need", child_materials: "Children need",
  differentiation_support: "Support", differentiation_extension: "Stretch",
  phonological_awareness_focus: "Listening focus", hear_the_sound_teacher_script: "Say", hear_the_sound_child_response: "Children say",
  articulation_cue: "How to make the sound", sound_discrimination_activity: "Hear the difference", teach_grapheme_teacher_script: "Show the letters",
  grapheme_formation_cue: "Writing the letters", blend_model: "Model blending", blend_guided_practice: "Blend together",
  segment_model: "Model segmenting", segment_guided_practice: "Segment together", decodable_word_list: "Words to read", review_word_list: "Review words", tricky_words: "Tricky words",
  target_hafwa: "The word", hafwa_pronunciation: "Say it", introduce_hafwa_teacher_script: "Introduce it", notice_the_word_cue: "Notice",
  hafwa_phrase_list: "Phrases", hafwa_sentence_list: "Sentences", recognition_practice: "Recognise it", automaticity_practice: "Read it fast",
  find_it_activity: "Find it", apply_the_hafwa_activity: "Use it",
  background_knowledge: "Background", vocabulary_preteaching: "Teach these words first", reading_strategy: "Reading strategy", text_structure: "How the text works",
  before_reading_activity_1: "Activity 1", before_reading_activity_2: "Activity 2",
  comprehension_skill: "Comprehension skill", comprehension_activity: "Comprehension activity", vocabulary_activity: "Vocabulary activity",
  response_activity: "Response activity", word_work: "Word work", grammar_and_mechanics: "Grammar and punctuation", phonological_awareness: "Listening skills",
  read_again_page_reference: "Pages", read_again_focus: "Listen for", read_again_teacher_prompt: "Say",
  dictation_words: "Words", dictation_sentence: "Sentence",
  assessment_evidence: "What to look for", plenary: "Plenary", extension_activity: "Extension", links_with_other_subjects: "Links with other subjects", home_link: "Home link"
};
const TG_STEPS = [
  { k: "plan", n: "Plan", f: ["learning_objective", "success_criteria", "key_idea", "book_summary", "teaching_focus", "new_element", "review_elements", "prior_learning", "builds_on", "develops", "prepares_for", "vocabulary", "advance_preparation", "teacher_materials", "child_materials", "differentiation_support", "differentiation_extension"] },
  { k: "sound", n: "Teach the sound", fam: "Soundables", f: ["phonological_awareness_focus", "hear_the_sound_teacher_script", "hear_the_sound_child_response", "articulation_cue", "sound_discrimination_activity", "teach_grapheme_teacher_script", "grapheme_formation_cue", "blend_model", "blend_guided_practice", "segment_model", "segment_guided_practice", "decodable_word_list", "review_word_list", "tricky_words"] },
  { k: "word", n: "Teach the word", fam: "Hafwas", f: ["target_hafwa", "hafwa_pronunciation", "introduce_hafwa_teacher_script", "notice_the_word_cue", "hafwa_phrase_list", "hafwa_sentence_list", "recognition_practice", "automaticity_practice", "find_it_activity", "apply_the_hafwa_activity"] },
  { k: "before", n: "Before reading", f: ["background_knowledge", "vocabulary_preteaching", "reading_strategy", "text_structure", "before_reading_activity_1", "before_reading_activity_2"] },
  { k: "read", n: "Read the book" },
  { k: "after", n: "After reading", f: ["comprehension_skill", "comprehension_activity", "vocabulary_activity", "response_activity", "word_work", "grammar_and_mechanics", "phonological_awareness"], qa: true },
  { k: "again", n: "Read It Again", f: ["read_again_page_reference", "read_again_focus", "read_again_teacher_prompt"] },
  { k: "dict", n: "Dictation", f: ["dictation_words", "dictation_sentence"] },
  { k: "finish", n: "Finish", f: ["assessment_evidence", "plenary", "extension_activity", "links_with_other_subjects", "home_link"], practice: true }
];
/* Page references look like "3", "2-3", "1 to 12". */
function tgRange(ref) {
  const n = String(ref || "").match(/\d+/g); if (!n) return null;
  return { from: +n[0], to: +(n[1] || n[0]) };
}
function tgPrompts(g) {
  const out = [];
  for (let i = 1; i <= 20; i++) { const k = String(i).padStart(2, "0"); const p = g[`during_reading_${k}_prompt`]; if (!p) continue;
    out.push({ ref: g[`during_reading_${k}_page_reference`] || "", r: tgRange(g[`during_reading_${k}_page_reference`]), text: p }); }
  return out;
}
function tgSteps(g) {
  return TG_STEPS.filter(s => (!s.fam || s.fam === g._family) && (s.k === "read" || (s.f || []).some(f => g[f]) || (s.qa && g.after_reading_question_1) || (s.practice && g.optional_practice_1_title)));
}
function TgField({ g, f }) {
  if (!g[f]) return null;
  return <div className="tg-f"><h4>{TG_LABEL[f] || f}</h4><p>{g[f]}</p></div>;
}

/* Lesson guides. Signed in (live), all 469 come from the database through
   gemmanti_guide_index() and gemmanti_guide(), which only teachers and school
   admins at Gemmanti schools (and Haaraya admins) can use. The ?demo design
   review keeps the 12 showcase guides in guides.js. */
const TG_LIVE = { index: null, guides: {}, pending: null };
function tgLive() { return !!(window.HL_LIVE_ON && window.HaarayaSupabase); }
function tgIndex() {
  if (TG_LIVE.index) return Promise.resolve(TG_LIVE.index);
  if (!TG_LIVE.pending) TG_LIVE.pending = window.HaarayaSupabase.rpc("gemmanti_guide_index").then(r => {
    if (r.error) throw r.error;
    TG_LIVE.index = (r.data || []).map(x => ({ id: x.book_code, t: x.title, s: x.strand, l: x.level, k: x.focus || "", pages: x.pages || 0, img: HLWS.coverUrl(x.book_code), wsPdf: !!x.has_worksheet, tgPdf: !!x.has_guide_pdf }));
    return TG_LIVE.index;
  }).finally(() => { TG_LIVE.pending = null; });
  return TG_LIVE.pending;
}
function tgGuide(code) {
  if (!tgLive()) return Promise.resolve((window.HLTG || {})[code] || null);
  if (TG_LIVE.guides[code]) return Promise.resolve(TG_LIVE.guides[code]);
  return window.HaarayaSupabase.rpc("gemmanti_guide", { p_book: code }).then(r => {
    if (r.error) throw r.error;
    if (r.data) TG_LIVE.guides[code] = r.data;
    return r.data || null;
  });
}
function tgBook(code) {
  return (TG_LIVE.index || []).find(x => x.id === code) || hlBook(code) || { id: code, t: code, s: "", l: "", k: "", pages: 0, img: HLWS.coverUrl(code) };
}
function useTgBooks() {
  const demo = () => TD.BOOKS.filter(b => window.HLTG && window.HLTG[b.id]).sort((a, b) => a.l - b.l || a.t.localeCompare(b.t));
  const [st, setSt] = React.useState(() => tgLive() ? { books: TG_LIVE.index, err: null } : { books: demo(), err: null });
  React.useEffect(() => {
    if (!tgLive() || TG_LIVE.index) return;
    let on = true;
    tgIndex().then(b => on && setSt({ books: b, err: null })).catch(e => on && setSt({ books: [], err: e }));
    return () => { on = false; };
  }, []);
  return st;
}

/* Teach: "Teaching now" (books set for this class) first, then every lesson,
   searchable and filtered by level and strand, as a compact list. Built to
   hold the whole library (469 books, Levels 1 to 12), not just the showcase. */
function TTeach({ cls }) {
  const { state } = useHL();
  /* ?view=teach&code= (or the demo tour) can open one book's lesson directly. */
  const [code, setCode] = React.useState(() => state.route.code || null);
  React.useEffect(() => { if (state.route.code) setCode(state.route.code); }, [state.route.code]);
  const [q, setQ] = React.useState("");
  const [lvl, setLvl] = React.useState(() => (!cls.mixed && cls.expected) ? String(cls.expected) : "all");
  const [strand, setStrand] = React.useState("all");
  const { books: loaded, err: loadErr } = useTgBooks();
  if (code) return <TeachLesson code={code} onBack={() => setCode(null)} />;
  if (!loaded) return <><div className="ph-h"><div><h1>Teach</h1></div></div><div className="empty">Loading lessons…</div></>;
  if (loadErr) return <><div className="ph-h"><div><h1>Teach</h1></div></div><div className="empty">The lessons could not load. Check the connection and try again.</div></>;
  if (!loaded.length) return <><div className="ph-h"><div><h1>Teach</h1></div></div><div className="empty">Lesson guides are part of Gemmanti. Ask your school admin to switch it on for your school.</div></>;
  const books = loaded;
  const forClass = id => state.assignments.filter(a => a.classId === cls.id && a.ref === id && a.type !== "lesson");
  const who = id => {
    const a = forClass(id);
    if (a.some(x => x.to === "all")) return "Whole class";
    const names = [...new Set(a.flatMap(x => x.to.map(i => (state.learners[i] || {}).name).filter(Boolean)))];
    if (!names.length) return "";
    const first = names.map(n => n.split(" ")[0]);
    return first.length <= 3 ? first.join(", ") : `${first.slice(0, 2).join(", ")} and ${first.length - 2} others`;
  };
  const now = books.filter(b => forClass(b.id).length > 0);
  const levels = [...new Set(books.map(b => b.l))];
  const strands = [...new Set(books.map(b => b.s))].sort();
  const n = x => String(x || "").toLowerCase();
  const list = books.filter(b => (lvl === "all" || String(b.l) === lvl) && (strand === "all" || b.s === strand)
    && (!q.trim() || n(b.t).includes(n(q.trim())) || n(b.id).includes(n(q.trim())) || n(b.k).includes(n(q.trim()))));
  return <>
    <div className="ph-h"><div><h1>Teach</h1><p>Each lesson follows the Haaraya teacher guide, step by step.</p></div></div>
    {now.length > 0 && <section className="tg-now">
      <h2 className="tg-h2">Teaching now <span>{now.length} book{now.length === 1 ? "" : "s"} set for {cls.name}</span></h2>
      <div className="tg-books">{now.map(b => <button key={b.id} className="tg-book" onClick={() => setCode(b.id)}>
        <div className="tg-cover"><Cover book={b} /></div>
        <div><LevelTag l={b.l} /><b>{b.t}</b><span>{b.s}</span>{who(b.id) && <em>For {who(b.id)}</em>}</div>
      </button>)}</div>
    </section>}
    <section>
      <h2 className="tg-h2">All lessons <span>{list.length} of {books.length}</span></h2>
      <div className="filters">
        <input className="hl-input s" placeholder="Search by title or book code" value={q} onChange={e => setQ(e.target.value)} aria-label="Search lessons" />
        <select className="hl-select" value={lvl} onChange={e => setLvl(e.target.value)} aria-label="Level"><option value="all">All levels</option>{levels.map(l => <option key={l} value={String(l)}>Level {l}</option>)}</select>
        <select className="hl-select" value={strand} onChange={e => setStrand(e.target.value)} aria-label="Strand"><option value="all">All strands</option>{strands.map(x => <option key={x}>{x}</option>)}</select>
        {(q || lvl !== "all" || strand !== "all") && <button className="hl-btn ghost sm" onClick={() => { setQ(""); setLvl("all"); setStrand("all"); }}>Clear</button>}
      </div>
      {list.length ? <div className="card tg-list">{list.map(b => <button key={b.id} className="tg-row" onClick={() => setCode(b.id)}>
        <span className="tg-row-c"><Cover book={b} /></span>
        <span className="tg-row-t"><b>{b.t}</b><span>{b.k}</span></span>
        <span className="tg-row-m"><LevelTag l={b.l} /><span>{b.s}</span><span className="tg-code">{b.id}</span></span>
        <span className="tg-row-w">{who(b.id) ? "For " + who(b.id) : ""}</span>
        <Icon n="next" s={16} />
      </button>)}</div> : <div className="empty">No lessons match. Try another word, or clear the filters.</div>}
    </section>
  </>;
}

function TeachLesson({ code, onBack }) {
  const [g, setG] = React.useState(() => tgLive() ? TG_LIVE.guides[code] || null : (window.HLTG || {})[code] || null);
  const [gErr, setGErr] = React.useState(false);
  React.useEffect(() => { if (g) return; let on = true; tgGuide(code).then(x => on && (x ? setG(x) : setGErr(true))).catch(() => on && setGErr(true)); return () => { on = false; }; }, [code]);
  const b = tgBook(code);
  if (!g) return <><div className="ph-h"><div><button className="back" onClick={onBack}><Icon n="back" />All books</button><h1>{b.t}</h1></div></div>
    <div className="empty">{gErr ? "This lesson guide could not load. Check the connection and try again." : "Loading the lesson guide…"}</div></>;
  return <TeachLessonBody code={code} g={g} b={b} onBack={onBack} />;
}

function TeachLessonBody({ code, g, b, onBack }) {
  const { go } = useHL();
  /* SPaG is its own module; this opens the weeks for the block this book belongs to. */
  const spBlock = ((window.HL_SPAG || {}).book2block || {})[code];
  const steps = tgSteps(g);
  const [si, setSi] = React.useState(0); const S = steps[si];
  const [p, setP] = React.useState(0); const [pg, setPg] = React.useState(null); const [err, setErr] = React.useState(false);
  const chan = React.useRef(null);
  React.useEffect(() => { HLWS.pages(code).then(setPg).catch(() => setErr(true)); }, [code]);
  React.useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const c = new BroadcastChannel("gemmanti-board"); chan.current = c;
    c.onmessage = e => { if (e.data && e.data.type === "hello") c.postMessage({ type: "page", code, p: pRef.current }); };
    return () => c.close();
  }, [code]);
  const pRef = React.useRef(0); pRef.current = p;
  React.useEffect(() => { if (chan.current) chan.current.postMessage({ type: "page", code, p }); }, [p, code]);
  React.useEffect(() => { window.scrollTo(0, 0); }, [si]);
  const last = b.pages || (pg ? pg.length : 0);
  const prompts = tgPrompts(g);
  const here = prompts.filter(x => x.r && p >= x.r.from && p <= x.r.to);
  const cur = pg && p > 0 && pg[p - 1];
  const board = () => window.open("Gemmanti.html?board=" + encodeURIComponent(code), "gemmanti-board", "width=1200,height=850");
  React.useEffect(() => {
    if (!S || S.k !== "read") return;
    const k = e => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === "ArrowRight") setP(x => Math.min(last, x + 1)); if (e.key === "ArrowLeft") setP(x => Math.max(0, x - 1)); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [S && S.k, last]);
  return <>
    <div className="ph-h"><div><button className="back" onClick={onBack}><Icon n="back" />All books</button>
      <h1>{b.t}</h1><p>Level {b.l} · {b.s} · {g.teaching_focus || b.k}</p></div>
      <div className="acts"><a className="hl-btn ghost" href={"../Haaraya%20Print.html?book=" + encodeURIComponent(code)} target="_blank" rel="noopener"><Icon n="dl" s={16} />Print book</a>{(b.wsPdf !== false || b.tgPdf !== false) && <PaperPick />}{b.wsPdf !== false && <MaterialDownload code={code} kind="worksheet" />}{b.tgPdf !== false && <MaterialDownload code={code} kind="guide" />}<button className="hl-btn ghost" onClick={board}><Icon n="play" s={16} />Show to class</button></div></div>
    {(b.tgPdf !== false || spBlock) && <div className="tg-unit"><span className="tg-unit-l">Also for this lesson</span>{b.tgPdf !== false && ["materials", "homelink"].map(k => <MaterialDownload key={k} code={code} kind={k} small />)}
      {spBlock && <button type="button" className="hl-btn ghost sm" onClick={() => go("spag", { block: spBlock })} title={"SPaG weeks for block " + spBlock}><Icon n="pen" s={16} />SPaG link</button>}</div>}
    <nav className="tg-steps">{steps.map((s, i) => <button key={s.k} className={i === si ? "on" : i < si ? "done" : ""} onClick={() => setSi(i)}><span>{i + 1}</span>{s.n}</button>)}</nav>
    {S.k !== "read" && <div className="card tg-card">
      <h2>{S.n}</h2>
      {(S.f || []).map(f => <TgField key={f} g={g} f={f} />)}
      {S.qa && [1, 2, 3, 4].map(i => g[`after_reading_question_${i}`] && <div className="tg-qa" key={i}><b>{i}. {g[`after_reading_question_${i}`]}</b>{g[`after_reading_answer_${i}`] && <p><span>Answer</span>{g[`after_reading_answer_${i}`]}</p>}</div>)}
      {S.practice && [1, 2].map(i => g[`optional_practice_${i}_title`] && <div className="tg-f" key={i}><h4>Optional practice: {g[`optional_practice_${i}_title`]}</h4><p>{g[`optional_practice_${i}_instructions`]}</p>{g[`optional_practice_${i}_materials`] && <p className="tg-mat">You need: {g[`optional_practice_${i}_materials`]}</p>}</div>)}
      {S.k === "finish" && HLWS.get(code) && <div className="tg-next"><span>The worksheet for this book is ready for the children.</span><button className="hl-btn" onClick={() => go("worksheets")}><Icon n="sheet" s={16} />Go to worksheets</button></div>}
    </div>}
    {S.k === "read" && <div className="tg-read">
      <div className="tg-page card">
        <div className="tg-page-v">{p === 0 ? <Cover book={b} /> : cur ? <div className="rd-live"><img src={cur.img} alt={`Page ${p}`} /><p>{cur.text}</p></div>
          : <div className="ph"><b>Page {p}</b>{err ? "This page could not load. Check the connection." : "Loading page…"}</div>}</div>
        <div className="tg-page-nav"><button className="hl-btn ghost" disabled={p === 0} onClick={() => setP(p - 1)}><Icon n="back" s={16} />Back</button>
          <span>{p === 0 ? "Cover" : `Page ${p} of ${last}`}</span>
          <button className="hl-btn" disabled={p === last} onClick={() => setP(p + 1)}>Next<Icon n="next" s={16} /></button></div>
      </div>
      <div className="card tg-prompts">
        <h2>{p === 0 ? "Before you open the book" : `Page ${p}`}</h2>
        {p === 0 && <p className="tg-dim">Show the cover. Turn the page to see what to ask on each page.</p>}
        {p > 0 && !here.length && <p className="tg-dim">No prompt for this page. Let the children read.</p>}
        {here.map((x, i) => <div className="tg-prompt" key={i}><span className="tg-ref">{x.r.from === x.r.to ? `p${x.r.from}` : `pp${x.r.from}–${x.r.to}`}</span><p>{x.text}</p></div>)}
        <details className="tg-all"><summary>All reading prompts ({prompts.length})</summary>
          {prompts.map((x, i) => <button key={i} onClick={() => x.r && setP(Math.min(last, x.r.from))}><span className="tg-ref">{x.ref}</span>{x.text}</button>)}</details>
        <p className="tg-dim" style={{ marginTop: 14 }}>Using a projector? Press Show to class and move the new window onto the board. It turns pages with you.</p>
      </div>
    </div>}
    <div className="tg-foot">
      <button className="hl-btn ghost" disabled={si === 0} onClick={() => setSi(si - 1)}><Icon n="back" s={16} />{si > 0 ? steps[si - 1].n : "Back"}</button>
      {si < steps.length - 1 && <button className="hl-btn" onClick={() => setSi(si + 1)}>{steps[si + 1].n}<Icon n="next" s={16} /></button>}
    </div>
  </>;
}

/* The class screen: just the page, as big as it will go. */
function BoardApp({ code: first }) {
  const [code, setCode] = React.useState(first); const [p, setP] = React.useState(0);
  const [pg, setPg] = React.useState(null);
  const b = hlBookBoard(code);
  React.useEffect(() => { setPg(null); HLWS.pages(code).then(setPg).catch(() => setPg([])); }, [code]);
  React.useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const c = new BroadcastChannel("gemmanti-board");
    c.onmessage = e => { const d = e.data || {}; if (d.type === "page") { if (d.code && d.code !== code) setCode(d.code); setP(d.p || 0); } };
    c.postMessage({ type: "hello" });
    return () => c.close();
  }, [code]);
  React.useEffect(() => { if (b) document.title = b.t + " · Gemmanti"; }, [b]);
  const cur = pg && p > 0 && pg[p - 1];
  return <div className="board">
    {p === 0 ? <div className="board-cover">{b ? <Cover book={b} /> : null}</div>
      : cur ? <div className="board-page"><img src={cur.img} alt={`Page ${p}`} /><p>{cur.text}</p></div>
      : <div className="board-wait">{pg ? "This page could not load." : "Loading…"}</div>}
    <span className="board-n">{p === 0 ? "" : p}</span>
  </div>;
}
function hlBookBoard(code) { return (window.HL_DATA.BOOKS || []).find(x => x.id === code) || { id: code, t: "", s: "", img: HLWS.coverUrl(code) }; }

Object.assign(window, { TTeach, TeachLesson, BoardApp });

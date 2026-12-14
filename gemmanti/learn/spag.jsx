/* SPaG: spelling, punctuation and grammar, its own module. Planned by school year (Year 1 to 6), term and
   week. It follows the same phonics order as the books, so it supports them, but either can be used alone.
   Data: window.HL_SPAG (learn/spag-data.js), built from the SPaG master plan v0.1 (DRAFT). Printed sheets and
   the pupil practice use the same items. */
Object.assign(ICONS, {
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  vol: "M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
});
/* Demo weeks: the page, the teacher's guide and pupil practice use what the demo sheets really contain
   (learn/spag-demo.js), so a teacher never sees two versions of the same week. */
let spDemoDone = false;
function spApplyDemo() {
  if (spDemoDone || !window.HL_SPAG || !window.HL_SPAG_DEMO) return;
  spDemoDone = true;
  for (const w of window.HL_SPAG.weeks) {
    const d = window.HL_SPAG_DEMO[w.id]; if (!d) continue;
    const on = x => d.word_list.includes(x);
    w.demo = d; w.words = d.word_list.slice(); w.dic = [d.sentence]; w.f = d.spell_title;
    w.ob = (w.ob || []).filter(on); w.tw = [];
    const gr = {}; Object.keys(w.it.groups || {}).forEach(k => { const v = w.it.groups[k].filter(on); if (v.length) gr[k] = v; });
    w.it = { ...w.it, groups: gr, gaps: w.it.gaps.filter(x => on(x[0])), choose: w.it.choose.filter(x => on(x[0])),
      halves: w.it.halves.filter(x => on(x[0] + x[1])), build: w.it.build.filter(x => on(x[0])), cloze: w.it.cloze.filter(x => on(x[2].toLowerCase())) };
  }
}
const SPAG = () => { spApplyDemo(); return window.HL_SPAG || { weeks: [], book2block: {} }; };
const spWeek = id => SPAG().weeks.find(w => w.id === id);
const ACT_NAME = a => (a || "").replace(/^ACT-\d+ /, "");
const actId = a => (a || "").slice(0, 7);
const spDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const spGFocus = w => w.g.f.replace(/^Showcase week \(([^)]*)\): /, "").replace(/\b[GPV]\d{3} /g, "").replace(/\bP6-\d\d /g, "");
const spBook = code => { try { const b = window.HLWS && window.HLWS.list().find(x => x.code === code); return b ? b.title : ""; } catch (e) { return ""; } };
const spShow = w => { const m = /^Showcase week \(([^)]*)\)/.exec(w.g.f); return m ? m[1] : ""; };
const spLabel = f => f.replace(/\s*\/[^/]*\//g, "").replace(/\s+/g, " ").trim();

/* Say a word or sentence aloud in British English, where the device can. */
function spSay(text) {
  if (window.HaarayaTTS) { window.HaarayaTTS.say(text); return true; }
  try {
    const s = window.speechSynthesis; if (!s) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; u.rate = 0.85;
    const v = s.getVoices().find(x => /en[-_]GB/i.test(x.lang)); if (v) u.voice = v;
    s.speak(u); return true;
  } catch (e) { return false; }
}
const spCanSay = () => "speechSynthesis" in window;

/* ---------- the module ---------- */
function SpagModule({ block, cls }) {
  const all = SPAG().weeks;
  const first = block ? all.find(w => w.b === block && w.ty !== "Review and assessment") : null;
  const [year, setYear] = React.useState(first ? first.y : 1);
  const [term, setTerm] = React.useState(first ? first.t : 0);
  const [open, setOpen] = React.useState(first ? first.id : null);
  const [q, setQ] = React.useState("");
  React.useEffect(() => { window.scrollTo(0, 0); }, [open]);
  if (!all.length) return <div className="empty">SPaG could not load. Check the connection and try again.</div>;
  if (open) return <SpagWeek w={spWeek(open)} cls={cls} onBack={() => setOpen(null)} onOpen={setOpen} />;
  const cur = cls && cls.spagWeek ? spWeek(cls.spagWeek) : null;
  const n = s => String(s || "").toLowerCase();
  const found = q.trim() ? all.filter(w => w.words.some(x => n(x) === n(q.trim())) || n(w.f).includes(n(q.trim()))) : null;
  const list = found || all.filter(w => w.y === year && (!term || w.t === term));
  const levels = [...new Set(all.filter(w => w.y === year).map(w => w.lv))];
  return <>
    <div className="ph-h"><div><h1 className="sp-logo-h"><img className="sp-logo" src="assets/logo-spag.png" alt="SPaG" /></h1><p>Spelling, punctuation and grammar, week by week. It follows the same phonics order as the books, so it works with them or on its own.</p></div></div>
    <div className="sp-years" role="tablist" aria-label="School year">{[1, 2, 3, 4, 5, 6].map(y => <button key={y} role="tab" aria-selected={!found && y === year} className={!found && y === year ? "on" : ""} onClick={() => { setYear(y); setTerm(0); setQ(""); }}>Year {y}</button>)}</div>
    <div className="filters">
      <select className="hl-select" value={term} onChange={e => setTerm(+e.target.value)} aria-label="Term" disabled={!!found}><option value={0}>All terms</option><option value={1}>Term 1</option><option value={2}>Term 2</option><option value={3}>Term 3</option></select>
      <input className="hl-input s" placeholder="Find a word or a pattern" value={q} onChange={e => setQ(e.target.value)} aria-label="Find a word or a pattern" />
      {q && <button className="hl-btn ghost sm" onClick={() => setQ("")}>Clear</button>}
      {!found && <span className="sp-lv">{year === 6 ? "Odyssey terms: Ganowa, Hikima, Nasara" : "Levels " + levels.map(l => l.replace("L0", "").replace("L", "")).join(", ")}</span>}
    </div>
    {cls && <div className="sp-now card">{cur
      ? <><span><b>This week's spelling for {cls.name}:</b> Year {cur.y}, week {cur.w} · {cur.ty === "Review and assessment" ? "Review" : spLabel(cur.f)}</span><button className="hl-btn sm" onClick={() => setOpen(cur.id)}>Open</button></>
      : <span><b>No spelling week set for {cls.name}.</b> Open a week and press Set as this week's spelling. Students then see it on their own page.</span>}</div>}
    {block && first && <div className="sp-note">Showing the weeks for block {block}, which supports the book you came from.</div>}
    {found && <h2 className="tg-h2">Found <span>{found.length} week{found.length === 1 ? "" : "s"}</span></h2>}
    {list.length ? <div className="card sp-list">{list.map(w => <button key={w.id} className={"sp-row" + (block && w.b === block ? " hi" : "")} onClick={() => setOpen(w.id)}>
      <span className="sp-row-w"><b>Week {w.w}</b><span>{found ? "Year " + w.y + " · " : ""}Term {w.t}</span></span>
      <span className="sp-row-t"><b>{w.ty === "Review and assessment" ? "Review and assessment" : spLabel(w.f)}</b><span>{w.words.slice(0, 8).join(", ")}{w.words.length > 8 ? "…" : ""}</span></span>
      <span className="sp-row-m"><span className="sp-pill">{w.lv}</span><span className="tg-code">{w.b}</span>{w.sc && <span className="sp-pill show">Demo</span>}</span>
      <Icon n="next" s={16} />
    </button>)}</div> : <div className="empty">No weeks match. Try another word.</div>}
    <p className="sp-draft">Draft plan v0.1, for review. Words checked against the phonics children have reached by each week.</p>
  </>;
}

function SpagWeek({ w, cls, onBack, onOpen }) {
  const hl = React.useContext(HLStore);
  const [print, setPrint] = React.useState(null);
  const [own, setOwn] = React.useState(false);
  const [paper, setPaper] = React.useState(() => { try { return localStorage.getItem("haaraya:print-paper") === "letter" ? "letter" : "a4"; } catch (e) { return "a4"; } });
  React.useEffect(() => {
    if (!print) return;
    const t = setTimeout(() => { window.print(); }, 250);
    const done = () => setPrint(null);
    window.addEventListener("afterprint", done);
    return () => { clearTimeout(t); window.removeEventListener("afterprint", done); };
  }, [print]);
  if (!w) return <div className="empty">This week could not be found.</div>;
  const all = SPAG().weeks; const i = all.indexOf(w);
  const prev = all[i - 1] && all[i - 1].y === w.y ? all[i - 1] : null, next = all[i + 1] && all[i + 1].y === w.y ? all[i + 1] : null;
  const practice = () => window.open("Gemmanti.html?spag=" + encodeURIComponent(w.id), "gemmanti-spag", "width=1100,height=820");
  return <>
    <style>{`@page{size:${paper === "letter" ? "letter" : "A4"};margin:14mm}`}</style>
    <div className="no-print">
      {own && cls && hl && <OwnSpellingModal cls={cls} learners={hlClassLearners(hl.state, cls.id)} preset={{ ids: [], week: w.id }} onClose={() => setOwn(false)} />}
      <div className="ph-h"><div><button className="back" onClick={onBack}><Icon n="back" />All weeks</button>
        <h1>Year {w.y}, week {w.w}</h1><p>Term {w.t} · {w.lv} · block {w.b} · {w.demo || w.ty === "Showcase week" ? "Demo week" : w.ty}{w.od ? " · " + w.od : ""}</p></div>
        <div className="acts">
          {cls && hl && (cls.spagWeek === w.id
            ? <button className="hl-btn ghost" onClick={() => hl.setClassSpag(cls.id, null)} title="Press to clear"><Icon n="check" s={16} />This week's spelling for {cls.name}</button>
            : <button className="hl-btn ghost" onClick={() => hl.setClassSpag(cls.id, w.id)}><Icon n="flag" s={16} />Set as this week's spelling</button>)}
          {cls && hl && window.OwnSpellingModal && <button className="hl-btn ghost" onClick={() => setOwn(true)}><Icon n="users" s={16} />Set for students</button>}
          <button className="hl-btn" onClick={practice}><Icon n="play" s={16} />Student practice</button></div></div>
      <div className="sp-print card">
        <span className="tg-unit-l">For the teacher</span>
        <button className="hl-btn ghost sm" onClick={() => setPrint("tg")}><Icon n="dl" s={15} />Print teacher's guide</button>
        {w.demo && <MaterialDownload code={w.sc} kind="spag-guide" small />}
        <button className="hl-btn ghost sm" onClick={() => spShowToClass(w)}><Icon n="play" s={15} />Show to class</button>
        <span className="paper-pick" role="group" aria-label="Paper size"><span className="paper-pick-l">Paper</span>
          {[["a4", "A4"], ["letter", "US Letter"]].map(([v, l]) => <button key={v} type="button" className={"hl-btn sm " + (paper === v ? "" : "ghost")} aria-pressed={paper === v} onClick={() => { setPaper(v); try { localStorage.setItem("haaraya:print-paper", v); } catch (e) {} }}>{l}</button>)}</span>
        <div className="sp-sc"><span className="tg-unit-l">Print for the children</span>
          {w.demo
            ? <>{["spelling", "spelling-homework", "grammar", "grammar-homework"].map(k => <MaterialDownload key={k} code={w.sc} kind={k} small />)}
                <span className="sp-dim sp-sup" style={{ display: "block", width: "100%", margin: "2px 0 0" }}>Demo sheets · Supports block {w.b}{spBook(w.sc) ? <> (<i>{spBook(w.sc)}</i>)</> : null}</span></>
            : [["sw", "Spelling sheet"], ["shw", "Spelling homework"], ["gw", "Grammar sheet"], ["ghw", "Grammar homework"]].map(([k, l]) => <button key={k} className="hl-btn ghost sm" onClick={() => setPrint(k)}><Icon n="dl" s={15} />{l}</button>)}
        </div>
      </div>
      <SpagGuideScreen w={w} />
      <div className="tg-foot">
        <button className="hl-btn ghost" disabled={!prev} onClick={() => prev && onOpen(prev.id)}><Icon n="back" s={16} />{prev ? "Week " + prev.w : "Back"}</button>
        {next && <button className="hl-btn" onClick={() => onOpen(next.id)}>Week {next.w}<Icon n="next" s={16} /></button>}
      </div>
    </div>
    {print && <div className="sp-sheet-wrap">{print === "tg" ? <SpagGuidePrint w={w} /> : <SpagSheet w={w} kind={print} />}</div>}
  </>;
}

/* ---------- printed sheets: black and white, Andika, ruled lines, activities numbered, no weekdays ---------- */
function Lines({ n = 1 }) { return <div className="sh-lines">{Array.from({ length: n }, (_, i) => <i key={i}></i>)}</div>; }
function Gap({ g }) { return <span className="sh-gapw">{g[1]}<span className="sh-gap" style={{ minWidth: Math.max(1.6, g[2].length * 0.85) + "em" }}></span>{g[3]}</span>; }

/* One place for what each spelling activity is on the sheet, so the sheet, the teacher's guide and its answers
   can never disagree. k = how it is drawn; t, i = title and instruction; ans = the answer for the teacher. */
function spellInfo(w, a) {
  const it = w.it; const id = actId(a); const words = w.words;
  if (id === "ACT-005") return { k: "lscwc", t: "Look, say, cover, write, check", i: "Look at each word and say it. Cover it, write it, then check.", ans: "Each word written from memory and checked: " + words.join(", ") + "." };
  if (id === "ACT-006") return { k: "dict", t: "Dictation", i: "Listen to your teacher. Write each sentence.", ans: w.dic.length ? w.dic.map((s, j) => (j + 1) + ". " + s).join("  ") : "The sentences you say, spelt correctly, with capital letters and full stops." };
  if (id === "ACT-001" && Object.keys(it.groups).length) return { k: "sort", t: "Sort it", i: "Write each word under its spelling pattern.", ans: Object.keys(it.groups).map(k => k.replace("-e", "_e") + ": " + it.groups[k].join(", ")).join(". ") + "." };
  if (id === "ACT-008" && it.choose.length) return { k: "choose", t: "Choose it", i: "Tick the right spelling.", ans: "Tick " + it.choose.slice(0, 6).map(c => c[0]).join(", ") + "." };
  if (id === "ACT-009" && it.cloze.length) return { k: "cloze", t: "Complete it", i: "Write the missing word from the box.", ans: it.cloze.map((c, j) => (j + 1) + ". " + c[0] + c[2] + c[1]).join("  ") };
  if (id === "ACT-012" && it.build.length) return { k: "build", t: "Build it", i: "Put the parts together and write the word.", ans: it.build.slice(0, 6).map(b => b[0]).join(", ") + "." };
  if ((id === "ACT-004" || id === "ACT-014") && it.halves.length) return { k: "match", t: id === "ACT-004" ? "Match it" : "Connect it", i: "Join the two halves to make a word. Write the word.", ans: it.halves.slice(0, 6).map(h => h[0] + h[1]).join(", ") + "." };
  if (id === "ACT-018") return { k: "invest", t: "Investigate it", i: "Find each word in a dictionary. Write what it means.", ans: "A correct meaning for each word: " + words.slice().sort((x, y) => y.length - x.length).slice(0, 4).join(", ") + "." };
  if (id === "ACT-020") return { k: "log", t: "My word log", i: "Choose three words you find tricky. Write each one, then use it in a sentence.", ans: "Any three of this week's words, spelt correctly, each in a sentence that makes sense." };
  if (id === "ACT-003") return { k: "change", t: "Change one letter", i: "Change one letter to make a new word. Write it.", ans: "Any real word made by changing one letter, spelt correctly." };
  return { k: "gap", t: "Fill the gap", i: "Write the missing letters.", ans: it.gaps.length ? it.gaps.slice(0, 8).map(g => g[0] + " (" + g[2] + ")").join(", ") + "." : "" };
}

function SpellAct({ w, a, n }) {
  const it = w.it; const words = w.words; const s = spellInfo(w, a);
  const H = () => <h3 className="sh-h">Activity {n}: {s.t}<span>{s.i}</span></h3>;
  if (s.k === "lscwc") return <div className="sh-act"><H />
    <table className="sh-lscwc"><thead><tr><th>Look and say</th><th>Cover and write</th><th>Check</th><th>Write again</th></tr></thead>
      <tbody>{words.map(x => <tr key={x}><td>{x}</td><td></td><td className="c">☐</td><td></td></tr>)}</tbody></table></div>;
  if (s.k === "dict") return <div className="sh-act"><H />{(w.dic.length ? w.dic : [0, 1]).map((_, j) => <div key={j} className="sh-num"><b>{j + 1}</b><Lines n={w.y <= 1 ? 1 : 2} /></div>)}</div>;
  if (s.k === "sort") {
    const g = it.groups; const bank = Object.values(g).flat().sort();
    return <div className="sh-act"><H /><p className="sh-bank">{bank.join("    ")}</p>
      <div className="sh-cols">{Object.keys(g).map(k => <div key={k}><b>{k.replace("-e", "_e")}</b><Lines n={g[k].length} /></div>)}</div></div>;
  }
  if (s.k === "choose") return <div className="sh-act"><H />
    <div className="sh-choose">{it.choose.slice(0, 6).map(([x, o]) => <div key={x}>{o.map(y => <span key={y}>☐ {y}</span>)}</div>)}</div></div>;
  if (s.k === "cloze") return <div className="sh-act"><H />
    <p className="sh-bank">{it.cloze.map(c => c[2].toLowerCase()).sort().join("    ")}</p>
    {it.cloze.map((c, j) => <p key={j} className="sh-cloze">{j + 1}. {c[0]}<span className="sh-gap" style={{ minWidth: "6em" }}></span>{c[1]}</p>)}</div>;
  if (s.k === "build") return <div className="sh-act"><H />
    {it.build.slice(0, 6).map(([x, p, r, sf]) => <p key={x} className="sh-build">{[p, r, sf].filter(Boolean).join(" + ")} = <span className="sh-gap" style={{ minWidth: "8em" }}></span></p>)}</div>;
  if (s.k === "match") {
    const h = it.halves.slice(0, 6); const right = h.map(x => x[1]).slice().sort();
    return <div className="sh-act"><H />
      <div className="sh-match">{h.map((x, j) => <div key={j}><span>{x[0]}</span><span>{right[j]}</span><span className="sh-gap" style={{ minWidth: "7em" }}></span></div>)}</div></div>;
  }
  if (s.k === "invest") return <div className="sh-act"><H />
    {words.slice().sort((a, b) => b.length - a.length).slice(0, 4).map(x => <div key={x} className="sh-num"><b>{x}</b><Lines /></div>)}</div>;
  if (s.k === "log") return <div className="sh-act"><H />
    {[1, 2, 3].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={2} /></div>)}</div>;
  if (s.k === "change") return <div className="sh-act"><H />
    <div className="sh-match">{words.filter(x => x.length <= 5 && !/'/.test(x)).slice(0, 5).map(x => <div key={x}><span>{x}</span><span>→</span><span className="sh-gap" style={{ minWidth: "6em" }}></span></div>)}</div></div>;
  /* Fill the gap, and the fallback for any activity without items */
  return <div className="sh-act"><H />
    <div className="sh-gaps">{it.gaps.slice(0, 8).map(g => <span key={g[0]}><Gap g={g} /></span>)}</div></div>;
}

/* Grammar activities. The bank ID decides the kind; the last activity on the sheet is always Write it (independent
   use), and no kind appears twice. */
const G_KIND = { "ACT-007": "spot", "ACT-001": "spot", "ACT-008": "spot", "ACT-010": "arrange", "ACT-013": "fix", "ACT-016": "fix",
  "ACT-017": "combine", "ACT-015": "explain", "ACT-009": "arrange", "ACT-011": "fix", "ACT-019": "spot", "ACT-014": "spot", "ACT-004": "spot",
  "ACT-018": "explain", "ACT-020": "spot" };
function gKinds(w, items) {
  const order = ["spot", "arrange", "fix", "combine", "explain"];
  const can = k => (k === "spot" || k === "fix") ? items.length > 0 : k === "arrange" ? w.g.arr.length > 0 : true;
  const out = [];
  w.g.p.forEach(a => {
    let k = G_KIND[actId(a)] || "spot";
    if (!can(k) || out.includes(k)) k = order.find(x => can(x) && !out.includes(x));
    out.push(k);
  });
  return out;
}
function GramAct({ w, kind, n, items }) {
  const look = w.g.look[0];
  const gi = gramInfo(w, kind, items);
  const H = () => <h3 className="sh-h">Activity {n}: {gi.t}<span>{gi.i}</span></h3>;
  const list = items.slice(0, 3);
  if (kind === "spot") return <div className="sh-act"><H />
    {list.map((s, j) => <p key={j} className="sh-sent">{j + 1}. {s}</p>)}</div>;
  if (kind === "arrange") return <div className="sh-act"><H />
    {w.g.arr.filter(t => t.length <= 10).slice(0, 2).map((t, j) => <div key={j} className="sh-num"><b>{j + 1}</b><div><p className="sh-bank">{t.join("  /  ")}</p><Lines /></div></div>)}</div>;
  if (kind === "fix") return <div className="sh-act"><H />
    {list.slice(0, 2).map((s, j) => <div key={j} className="sh-num"><b>{j + 1}</b><div><p className="sh-sent">{s.charAt(0).toLowerCase() + s.slice(1).replace(/[.!?]["”]?$/, "")}</p><Lines /></div></div>)}</div>;
  if (kind === "combine") return <div className="sh-act"><H />{[1, 2].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={2} /></div>)}</div>;
  if (kind === "explain") return <div className="sh-act"><H /><Lines n={4} /></div>;
  return <div className="sh-act"><H />{[1, 2].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={2} /></div>)}</div>;
}

function SpagSheet({ w, kind }) {
  const head = t => <div className="sh-top"><div className="sh-t">{t}</div><div className="sh-meta"><img className="sh-logo" src="assets/logo-spag.png" alt="SPaG" /><span>Year {w.y} · Week {w.w}</span></div>
    <div className="sh-nd"><span>Name</span><i></i><span>Date</span><i className="d"></i></div></div>;
  const foot = <div className="sh-foot">Haaraya · SPaG · {w.id}</div>;
  const items = w.g.items.length ? w.g.items : w.dic;
  const review = w.ty === "Review and assessment";
  if (kind === "sw") {
    const acts = w.acts;
    return <div className="sh-page">{head("Spelling")}
      <p className="sh-focus">{review ? "Review words" : "This week: " + spLabel(w.f).replace(/\([^)]*\)/g, "").replace(/\s+;/g, ";").trim()}</p>
      {acts.map((a, j) => <SpellAct key={j} w={w} a={a} n={j + 1} />)}{foot}</div>;
  }
  if (kind === "shw") {
    const extra = ["ACT-008", "ACT-002", "ACT-009", "ACT-004"].find(x => !w.acts.some(a => actId(a) === x)) || "ACT-002";
    return <div className="sh-page">{head("Spelling homework")}
      <p className="sh-tick">Do the activities your teacher has ticked.</p>
      <div className="sh-hw"><span className="sh-box"></span><SpellAct w={w} a="ACT-005 Study It" n={1} /></div>
      <div className="sh-hw"><span className="sh-box"></span><SpellAct w={w} a={extra} n={2} /></div>
      <div className="sh-hw"><span className="sh-box"></span><div className="sh-act"><h3 className="sh-h">Activity 3: Use your words<span>Write a sentence for three of this week's words.</span></h3>{[1, 2, 3].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={w.y <= 1 ? 1 : 2} /></div>)}</div></div>
      <div className="sh-hw"><span className="sh-box"></span><SpellAct w={w} a="ACT-020 My Word Log" n={4} /></div>{foot}</div>;
  }
  if (kind === "gw") {
    return <div className="sh-page">{head("Grammar and punctuation")}
      <p className="sh-focus">{review ? "Review" : spGFocus(w).replace(/; /g, ". ")}</p>
      {w.g.ex && <div className="sh-ex"><b>Look</b><p>{w.g.ex.replace(/ \([^)]*\)$/, "")}</p></div>}
      {gKinds(w, items).map((k, j) => <GramAct key={j} w={w} kind={k} n={j + 1} items={j === 0 ? items : items.slice(1).concat(items.slice(0, 1))} />)}
      <GramAct w={w} kind="write" n={3} items={items} />{foot}</div>;
  }
  return <div className="sh-page">{head("Grammar homework")}
    <p className="sh-tick">Do the activities your teacher has ticked.</p>
    {w.g.ex && <div className="sh-ex"><b>Look</b><p>{w.g.ex.replace(/ \([^)]*\)$/, "")}</p></div>}
    <div className="sh-hw"><span className="sh-box"></span><div className="sh-act"><h3 className="sh-h">Activity 1: Copy it<span>Copy the sentence in the box. {w.g.look[0] ? `Underline ${w.g.look[0]}.` : ""}</span></h3><Lines n={2} /></div></div>
    <div className="sh-hw"><span className="sh-box"></span><GramAct w={w} kind="write" n={2} items={items} /></div>
    <div className="sh-hw"><span className="sh-box"></span><div className="sh-act"><h3 className="sh-h">Activity 3: Find it<span>Find one sentence like this in a book you are reading. Copy it.</span></h3><Lines n={2} /></div></div>
    {foot}</div>;
}

/* ---------- the teacher's guide for a week: on screen, printed, and Show to class ----------
   Same four steps as the SPaG Teacher's Guide PDF: 1 Plan, 2 Spelling week, 3 Grammar week, 4 Answers.
   Demo weeks use the guide written for their demo sheets (learn/spag-demo.js); every other week's guide is made
   from the same data as its printed sheets, with spellInfo() and gramInfo(), so the answers always match. */
const spWords = s => String(s || "").toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean).sort().join(" ");
function gramInfo(w, kind, items) {
  const look = w.g.look[0]; const list = items.slice(0, 3);
  if (kind === "spot") return { t: "Spot it", i: look ? `Underline ${look}.` : "Read each sentence. Underline the part your teacher shows you.",
    ans: (look ? `Underline ${look} in: ` : "Underline the part you showed the class in: ") + list.map((s, j) => (j + 1) + ". " + s).join("  ") };
  if (kind === "arrange") {
    const pool = w.g.items.concat(w.dic);
    const sol = w.g.arr.filter(t => t.length <= 10).slice(0, 2).map(t => pool.find(s => spWords(s) === spWords(t.join(" "))) || "Any order that makes a correct sentence from: " + t.join(" / "));
    return { t: "Arrange it", i: "Put the words in order to make a sentence. Write it.", ans: sol.map((s, j) => (j + 1) + ". " + s).join("  ") };
  }
  if (kind === "fix") return { t: "Fix it", i: "Write each sentence correctly, with a capital letter and the right punctuation.", ans: list.slice(0, 2).map((s, j) => (j + 1) + ". " + s).join("  ") };
  if (kind === "combine") return { t: "Combine it", i: "Write two short sentences. Then join them into one with and, but, so or because.", ans: "Two short sentences, then one joined sentence that makes sense, with a capital letter and a full stop." };
  if (kind === "explain") return { t: "Explain it", i: "Say what this week's rule is, in your own words. Give one example.", ans: "The rule in the child's own words, with one correct example." };
  return { t: "Write it", i: "Write two sentences of your own" + (look ? ` that use ${look}.` : " like the example."), ans: "Two sentences of the child's own" + (look ? ` that use ${look}` : " like the example") + ", with capital letters and the right punctuation." };
}
function spSupports(w) {
  if (w.y === 6) return `Year 6 has no reading books. ${w.od ? "Its words come from " + w.od + "." : ""}`.trim();
  const b2b = SPAG().book2block || {};
  const T = window.HL_SPAG_TITLES || {};
  const titles = Object.keys(b2b).filter(c => b2b[c] === w.b).map(c => T[c] || spBook(c)).filter(Boolean);
  const list = titles.length > 3 ? titles.slice(0, 3).join(", ") + " and " + (titles.length - 3) + " more" : titles.length > 1 ? titles.slice(0, -1).join(", ") + " and " + titles[titles.length - 1] : titles.join("");
  return `Block ${w.b}${list ? ", which includes " + list : ""}. The week can be taught without the books.`;
}
function spGuide(w) {
  if (w.demo) { const d = w.demo; return { focus: d.spell_focus, gfocus: d.gram_focus, words: d.word_list, gwords: d.gram_words, supports: d.supports,
    need: d.you_need, how: d.how, sdays: d.spell_days, dic: [d.sentence], gdays: d.gram_days, answers: d.answers, example: "" }; }
  const review = w.ty === "Review and assessment";
  const lv = parseInt(String(w.lv).replace(/\D/g, "") || "0", 10);
  const sheet = w.acts.map(a => spellInfo(w, a));
  const sdays = sheet.map((s, j) => [j === 0 ? "Monday" : spDays[Math.min(j, 4)], (j === 0 ? "Pre-test of the words. Then " : "") + `Activity ${j + 1}, ${s.t}: ${s.i}`]);
  const items = w.g.items.length ? w.g.items : w.dic;
  const kinds = gKinds(w, items);
  const gsheet = kinds.map((k, j) => gramInfo(w, k, j === 0 ? items : items.slice(1).concat(items.slice(0, 1)))).concat([gramInfo(w, "write", items)]);
  const gdays = [["Monday", "Read the focus and the Look box together. Talk about the example, then say more like it."]]
    .concat(gsheet.map((g, j) => [spDays[j + 1], `Activity ${j + 1}, ${g.t}: ${g.i}`]))
    .concat([["Friday", `Quick check: ${ACT_NAME(w.g.k)}, with this week's example.`]]);
  const extra = ["ACT-008", "ACT-002", "ACT-009", "ACT-004"].find(x => !w.acts.some(a => actId(a) === x)) || "ACT-002";
  const hw2 = spellInfo(w, extra);
  const row = (n, s) => [n + "  " + s.t, s.ans || "Check each answer against the word list."];
  return {
    focus: review ? w.f : spLabel(w.f), gfocus: review ? "Cumulative check" : spGFocus(w), words: w.words, gwords: "", supports: spSupports(w),
    need: "Spelling sheet and spelling homework; grammar sheet and grammar homework (print them from this page).",
    how: lv >= 6 ? "Children read the instructions themselves. Do Monday's pre-test and Friday's dictation together." : "Read each instruction aloud, then children work on their own. Do Monday's pre-test and Friday's dictation together.",
    sdays, dic: w.dic, gdays, example: w.g.ex ? w.g.ex.replace(/ \([^)]*\)$/, "") : "",
    answers: [
      ["Spelling sheet", sheet.map((s, j) => row(j + 1, s))],
      ["Spelling homework", [[ "1", "Each word written from memory and checked.", "" ], [ "2", hw2.ans || "Check each answer against the word list.", "" ],
        [ "3", "Three sentences, each using one of this week's words correctly.", "" ], [ "4", "Any three of this week's words, spelt correctly, each in a sentence.", "" ]]],
      ["Grammar sheet", gsheet.map((g, j) => row(j + 1, g))],
      ["Grammar homework", [[ "1", w.g.ex ? "The Look sentence copied correctly: " + w.g.ex.replace(/ \([^)]*\)$/, "") : "The Look sentence copied correctly.", "" ],
        [ "2", gsheet[gsheet.length - 1].ans, "" ], [ "3", "Any sentence like this week's example, copied correctly from a book.", "" ]]],
    ],
  };
}

function SpagGuideScreen({ w }) {
  const g = spGuide(w);
  const [si, setSi] = React.useState(0);
  const [show, setShow] = React.useState(false);
  React.useEffect(() => { setSi(0); setShow(false); }, [w.id]);
  const steps = ["Plan", "Spelling week", "Grammar week", "Answers"];
  const Days = ({ d }) => <ol className="sp-days">{d.map(([day, t], j) => <li key={j}><b>{day}</b>{t}</li>)}</ol>;
  return <>
    <nav className="tg-steps">{steps.map((s, i) => <button key={s} className={i === si ? "on" : i < si ? "done" : ""} onClick={() => setSi(i)}><span>{i + 1}</span>{s}</button>)}</nav>
    <div className="card tg-card sp-guide">
      <h2>{steps[si]}</h2>
      {si === 0 && <>
        <div className="tg-f"><h4>Spelling words</h4><div className="sp-words">{g.words.map(x => <button key={x} className={"sp-word" + (w.ob.includes(x) ? " ob" : w.tw.includes(x) ? " tw" : "")} onClick={() => spSay(x)} title="Say it">{x}</button>)}</div>
          {w.y < 6 && w.ob.length > 0 && <p className="sp-key"><span className="sp-word ob">word</span> in our books <span className="sp-word">word</span> new vocabulary</p>}
          {w.y === 6 && w.tw.length > 0 && <p className="sp-key"><span className="sp-word tw">word</span> topic word from {w.od}</p>}</div>
        {g.gwords && <div className="tg-f"><h4>Grammar words</h4><p>{g.gwords}</p></div>}
        <div className="tg-f"><h4>Supports the reading</h4><p>{g.supports}</p></div>
        <div className="tg-f"><h4>You need</h4><p>{g.need}</p></div>
        <div className="tg-f"><h4>How</h4><p>{g.how}</p></div>
        <p className="sp-dim">Every word is checked against the phonics reached by this week{w.seq && /^\d+$/.test(w.seq) ? ` (programme position ${w.seq})` : ""}.</p>
      </>}
      {si === 1 && <>
        <p className="sp-focus">{g.focus}</p>
        <div className="tg-f"><h4>The week</h4><Days d={g.sdays} /></div>
        {g.dic.length > 0 && <div className="tg-f"><h4>Dictation</h4>
          <ol className="sp-dic">{g.dic.map((s, j) => <li key={j}><span>{s}</span>{spCanSay() && <button className="hl-btn ghost sm" onClick={() => spSay(s)} aria-label="Read aloud"><Icon n="vol" s={14} /></button>}</li>)}</ol></div>}
      </>}
      {si === 2 && <>
        <p className="sp-focus">{g.gfocus}</p>
        {g.example && <div className="tg-f"><h4>Example</h4><p className="sp-ex">{g.example}</p></div>}
        <div className="tg-f"><h4>The week</h4><Days d={g.gdays} /></div>
        {!w.demo && w.g.c && <p className="sp-dim">Curriculum codes: {w.g.c}</p>}
      </>}
      {si === 3 && (!show
        ? <div className="sp-ans-hide"><p>The answers to the four sheets. Keep them off the board while children are working.</p><button className="hl-btn" onClick={() => setShow(true)}>Show answers</button></div>
        : <>{g.answers.map(([name, rows]) => <div className="tg-f" key={name}><h4>{name}</h4>
            <table className="sp-ans"><tbody>{rows.map((r, j) => <tr key={j}><th>{r[0]}</th><td>{r[1]}</td>{r[2] ? <td className="m">{r[2]}</td> : null}</tr>)}</tbody></table></div>)}
          <p className="sp-dim">Mark only the homework activities you set. The stretch can only add marks.</p>
          <button className="hl-btn ghost sm" onClick={() => setShow(false)}>Hide answers</button></>)}
      <div className="tg-foot sp-steps-foot">
        <button className="hl-btn ghost" disabled={si === 0} onClick={() => setSi(si - 1)}><Icon n="back" s={16} />Back</button>
        {si < 3 && <button className="hl-btn" onClick={() => setSi(si + 1)}>{steps[si + 1]}<Icon n="next" s={16} /></button>}
      </div>
    </div>
  </>;
}

/* The printed teacher's guide: two pages, black and white, Andika, like the SPaG Teacher's Guide PDF. */
function SpagGuidePrint({ w }) {
  const g = spGuide(w);
  const Days = ({ d }) => <table className="tgp-days"><tbody>{d.map(([day, t], j) => <tr key={j}><th>{day}</th><td>{t}</td></tr>)}</tbody></table>;
  return <div className="sh-page tgp">
    <div className="tgp-top"><div className="tgp-t">Year {w.y}, week {w.w}</div><div className="tgp-m">Year {w.y}  |  Term {w.t}  |  {w.demo ? "Demo week  |  " : ""}SPaG Teacher's Guide</div></div>
    <div className="tgp-cols">
      <div className="tgp-l">
        <h3>1  Plan</h3>
        <b>Spelling words</b><p>{g.words.join(", ")}</p>
        {g.gwords && <><b>Grammar words</b><p>{g.gwords}</p></>}
        <b>Supports the reading</b><p>{g.supports}</p>
        <b>You need</b><p>{g.need}</p>
        <b>How</b><p>{g.how}</p>
      </div>
      <div className="tgp-r">
        <h3>2  Spelling week</h3><p className="tgp-f">{g.focus}</p><Days d={g.sdays} />
        {g.dic.length > 0 && <><b>Dictation</b><p>{g.dic.join("  ")}</p></>}
        <h3>3  Grammar week</h3><p className="tgp-f">{g.gfocus}</p>{g.example && <p className="tgp-ex">{g.example}</p>}<Days d={g.gdays} />
      </div>
    </div>
    <div className="tgp-ans">
      <h3>4  Answers</h3>
      {g.answers.map(([name, rows]) => <div key={name} className="tgp-a"><b>{name}</b>
        <table><tbody>{rows.map((r, j) => <tr key={j}><th>{r[0]}</th><td>{r[1]}</td>{r[2] ? <td className="m">{r[2]}</td> : null}</tr>)}</tbody></table></div>)}
      <p>Mark only the homework activities you set. The stretch can only add marks.</p>
    </div>
    <div className="sh-foot">Haaraya · SPaG Teacher's Guide · Year {w.y}, week {w.w}</div>
  </div>;
}

/* Show to class: a projector window with the words, the grammar example and the dictation, one at a time. */
function spShowToClass(w) {
  const g = spGuide(w);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const slides = [`<h2>This week's words</h2><div class="ws">${g.words.map(x => `<span>${esc(x)}</span>`).join("")}</div>`]
    .concat(g.example ? [`<h2>Grammar</h2><p class="f">${esc(g.gfocus)}</p><p class="ex">${esc(g.example)}</p>`] : [`<h2>Grammar</h2><p class="ex">${esc(g.gfocus)}</p>`])
    .concat(g.dic.map((s, j) => `<h2>Dictation ${j + 1}</h2><p class="f">Listen. Write the sentence. Then check it.</p><p class="ex hid" id="d">${esc(s)}</p><button onclick="document.getElementById('d').classList.remove('hid')">Show the sentence</button>`));
  const win = window.open("", "spag-board", "width=1200,height=800"); if (!win) return;
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Year ${w.y}, week ${w.w} · SPaG</title><style>
    body{margin:0;font-family:Andika,Arial,sans-serif;background:#fff;color:#14281a;display:flex;flex-direction:column;height:100vh}
    main{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:40px;text-align:center}
    h2{font-size:42px;margin:0 0 24px}.ws{display:flex;flex-wrap:wrap;gap:18px 30px;justify-content:center;font-size:56px;max-width:1500px}
    .f{font-size:30px;color:#4a5a4e;margin:0 0 20px}.ex{font-size:52px;margin:0 0 24px;max-width:1400px}.hid{visibility:hidden}
    button{font:700 22px Arial,sans-serif;padding:12px 22px;border-radius:12px;border:2px solid #1f5130;background:#fff;color:#1f5130;cursor:pointer}
    nav{display:flex;justify-content:space-between;align-items:center;padding:16px 28px;font:600 20px Arial,sans-serif;color:#4a5a4e}
  </style></head><body><main id="s"></main><nav><button id="b">Back</button><span id="n"></span><button id="x">Next</button></nav><script>
    var S=${JSON.stringify(slides)},i=0;function go(k){i=Math.max(0,Math.min(S.length-1,k));document.getElementById("s").innerHTML=S[i];document.getElementById("n").textContent=(i+1)+" of "+S.length;}
    document.getElementById("b").onclick=function(){go(i-1)};document.getElementById("x").onclick=function(){go(i+1)};
    document.onkeydown=function(e){if(e.key==="ArrowRight"||e.key===" ")go(i+1);if(e.key==="ArrowLeft")go(i-1);};go(0);
  </script></body></html>`);
  win.document.close();
}

/* ---------- pupil practice: Gemmanti.html?spag=<week id>, full screen, no sign-in needed ---------- */
/* Pupil practice. In the pupil's own window (Gemmanti.html?spag=<week>), a signed-in pupil's games are saved
   to their own record. Opened by the teacher as a pupil (childId), games are saved to that pupil. */
function SpagPractice({ id, childId, onExit, onSaved, local }) {
  const w = spWeek(id);
  const [mode, setMode] = React.useState(null);
  const [saved, setSaved] = React.useState(null);
  React.useEffect(() => { if (w) document.title = "Spelling practice · Gemmanti"; }, [w]);
  const save = async (game, score, total) => {
    if (local) { setSaved("saved"); if (onSaved) onSaved({ week: id, game, score, total, at: new Date().toISOString() }); return; }
    setSaved("saving");
    try {
      if (!window.HLLive || !window.HaarayaSupabase) throw new Error("offline");
      if (!childId) { const s = (await window.HaarayaSupabase.auth.getSession()).data.session; if (!s) { setSaved(null); return; } }
      await HLLive.saveSpag(childId || null, id, game, score, total);
      setSaved("saved");
      if (onSaved) onSaved({ week: id, game, score, total, at: new Date().toISOString() });
    } catch (e) { console.warn("SPaG practice not saved", e); setSaved(childId ? "failed" : null); }
  };
  const exitBtn = onExit ? <button className="hl-btn ghost sm" onClick={onExit}><Icon n="back" s={15} />Finish</button>
    : window.opener ? <button className="hl-btn ghost sm" onClick={() => window.close()}><Icon n="back" s={15} />Close</button>
    : <a className="hl-btn ghost sm" href="../Haaraya%20Home.html"><Icon n="back" s={15} />My books</a>;
  if (!w) return <div className="spp"><div className="spp-card"><h1>Practice not found</h1><p>Ask your teacher to open it again.</p></div></div>;
  const modes = [["lscwc", "Look, say, cover, write", "Learn each word"], ["listen", "Listen and spell", "Hear a word, then spell it"],
    w.it.gaps.length && ["gap", "Fill the gap", "Write the missing letters"], w.it.choose.length && ["choose", "Choose the spelling", "Pick the right one"],
    w.dic.length && w.y > 1 && ["dict", "Sentence dictation", "Hear a sentence, then write it"]].filter(Boolean);
  if (!mode) return <div className="spp"><div className="spp-card">
    <div className="spp-top">{exitBtn}<span></span></div>
    <img className="spp-logo" src="assets/logo-spag.png" alt="SPaG" />
    <p className="spp-eyebrow">Spelling practice · Year {w.y} · Week {w.w}</p>
    <h1>Choose a game</h1>
    <div className="spp-modes">{modes.map(([k, t, d]) => <button key={k} onClick={() => { setSaved(null); setMode(k); }}><b>{t}</b><span>{d}</span></button>)}</div>
    {!spCanSay() && <p className="spp-note">This device cannot read words aloud. Ask your teacher to say them.</p>}
  </div></div>;
  return <SpagGame w={w} mode={mode} onDone={() => setMode(null)} onFinish={(sc, tot) => save(mode, sc, tot)} saved={saved} />;
}

function SpagGame({ w, mode, onDone, onFinish, saved }) {
  const items = React.useMemo(() => {
    if (mode === "gap") return w.it.gaps.map(g => ({ word: g[0], g }));
    if (mode === "choose") return w.it.choose.map(([word, o]) => ({ word, o }));
    if (mode === "dict") return w.dic.map(s => ({ word: s }));
    return w.words.map(word => ({ word }));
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
  React.useEffect(() => { if (!it && items.length && !sent.current) { sent.current = true; if (onFinish) onFinish(score, items.length); } }, [it]);
  const norm = s => String(s || "").trim().replace(/[’]/g, "'").replace(/\s+/g, " ").replace(/[.!?]$/, "").toLowerCase();
  React.useEffect(() => { if (it && (mode === "listen" || mode === "dict")) spSay(it.word); }, [i, mode]);
  React.useEffect(() => { if (inp.current) inp.current.focus(); }, [i, phase]);
  if (!it) return <div className="spp"><div className="spp-card"><h1>{score * 2 >= items.length ? "Well done!" : "Good try!"}</h1><p className="spp-big">{score} of {items.length} right first time</p>
    {saved === "saved" && <p className="spp-note">Saved. Your teacher can see it.</p>}{saved === "failed" && <p className="spp-note">This score could not be saved.</p>}
    <div className="spp-acts"><button className="hl-btn" onClick={onDone}>Choose another game</button></div></div></div>;
  const answer = mode === "gap" ? it.g[2] : it.word;
  const nextItem = () => { setI(i + 1); setVal(""); setTries(0); setFb(null); setPhase(mode === "lscwc" ? "look" : "ask"); };
  const check = v => {
    const ok = norm(v) === norm(answer);
    if (ok) { if (tries === 0) setScore(score + 1); setFb({ ok: true, t: "Yes! That's right." }); setTimeout(nextItem, 900); }
    else { const t = tries + 1; setTries(t); setFb({ ok: false, t: t >= 2 ? `It is spelt: ${it.word}` : "Not yet. Try again." }); if (t >= 2) setTimeout(nextItem, 2200); }
  };
  return <div className="spp"><div className="spp-card">
    <div className="spp-top"><button className="hl-btn ghost sm" onClick={onDone}><Icon n="back" s={15} />Games</button><span>{i + 1} of {items.length}</span></div>
    {mode === "lscwc" && phase === "look" && <>
      <p className="spp-ins">Look at the word. Say it. Then cover it.</p>
      <p className="spp-word">{it.word}</p>
      <div className="spp-acts">{spCanSay() && <button className="hl-btn ghost" onClick={() => spSay(it.word)}><Icon n="vol" s={18} />Hear it</button>}
        <button className="hl-btn" onClick={() => setPhase("ask")}>Cover it</button></div></>}
    {(mode === "listen" || mode === "dict" || (mode === "lscwc" && phase === "ask")) && <>
      <p className="spp-ins">{mode === "lscwc" ? "Now write the word." : mode === "dict" ? "Listen. Write the sentence." : "Listen. Spell the word."}</p>
      {mode !== "lscwc" && spCanSay() && <div className="spp-acts"><button className="hl-btn ghost" onClick={() => spSay(it.word)}><Icon n="vol" s={18} />Hear it again</button></div>}
      <form onSubmit={e => { e.preventDefault(); if (val.trim()) check(val); }}>
        <input ref={inp} className={"spp-in" + (mode === "dict" ? " long" : "")} value={val} onChange={e => setVal(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Your answer" />
        <div className="spp-acts"><button className="hl-btn" type="submit">Check</button></div></form></>}
    {mode === "gap" && <>
      <p className="spp-ins">Write the missing letters.</p>
      {spCanSay() && <div className="spp-acts"><button className="hl-btn ghost" onClick={() => spSay(it.word)}><Icon n="vol" s={18} />Hear the word</button></div>}
      <form className="spp-gapf" onSubmit={e => { e.preventDefault(); if (val.trim()) check(val); }}>
        <span>{it.g[1]}</span><input ref={inp} className="spp-in gap" style={{ width: Math.max(2, it.g[2].length + 1) + "ch" }} value={val} onChange={e => setVal(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Missing letters" /><span>{it.g[3]}</span>
        <div className="spp-acts"><button className="hl-btn" type="submit">Check</button></div></form></>}
    {mode === "choose" && <>
      <p className="spp-ins">Which is the right spelling?</p>
      {spCanSay() && <div className="spp-acts"><button className="hl-btn ghost" onClick={() => spSay(it.word)}><Icon n="vol" s={18} />Hear the word</button></div>}
      <div className="spp-opts">{it.o.map(o => <button key={o} disabled={fb && fb.ok} onClick={() => check(o)}>{o}</button>)}</div></>}
    {fb && <p className={"spp-fb " + (fb.ok ? "ok" : "no")} role="status">{fb.t}</p>}
  </div></div>;
}

Object.assign(window, { SpagModule, SpagWeek, SpagPractice, spWeek });

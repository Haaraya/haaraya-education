/* SPaG: spelling, punctuation and grammar, its own module. Planned by school year (Year 1 to 6), term and
   week. It follows the same phonics order as the books, so it supports them, but either can be used alone.
   Data: window.HL_SPAG (learn/spag-data.js), built from the SPaG master plan v0.1 (DRAFT). Printed sheets and
   the pupil practice use the same items. */
Object.assign(ICONS, {
  pen: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  vol: "M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
});
const SPAG = () => window.HL_SPAG || { weeks: [], book2block: {} };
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
      : <span><b>No spelling week set for {cls.name}.</b> Open a week and press Set as this week's spelling. Pupils then see it on their own page.</span>}</div>}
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
  const review = w.ty === "Review and assessment";
  const practice = () => window.open("Gemmanti.html?spag=" + encodeURIComponent(w.id), "gemmanti-spag", "width=1100,height=820");
  const showcase = spShow(w);
  return <>
    <style>{`@page{size:${paper === "letter" ? "letter" : "A4"};margin:14mm}`}</style>
    <div className="no-print">
      {own && cls && hl && <OwnSpellingModal cls={cls} learners={hlClassLearners(hl.state, cls.id)} preset={{ ids: [], week: w.id }} onClose={() => setOwn(false)} />}
      <div className="ph-h"><div><button className="back" onClick={onBack}><Icon n="back" />All weeks</button>
        <h1>Year {w.y}, week {w.w}</h1><p>Term {w.t} · {w.lv} · block {w.b} · {w.ty === "Showcase week" ? "Demo week" : w.ty}{w.od ? " · " + w.od : ""}</p></div>
        <div className="acts">
          {cls && hl && (cls.spagWeek === w.id
            ? <button className="hl-btn ghost" onClick={() => hl.setClassSpag(cls.id, null)} title="Press to clear"><Icon n="check" s={16} />This week's spelling for {cls.name}</button>
            : <button className="hl-btn ghost" onClick={() => hl.setClassSpag(cls.id, w.id)}><Icon n="flag" s={16} />Set as this week's spelling</button>)}
          {cls && hl && window.OwnSpellingModal && <button className="hl-btn ghost" onClick={() => setOwn(true)}><Icon n="users" s={16} />Set for pupils</button>}
          <button className="hl-btn" onClick={practice}><Icon n="play" s={16} />Pupil practice</button></div></div>
      <div className="sp-print card">
        <span className="tg-unit-l">Print for the children</span>
        <span className="paper-pick" role="group" aria-label="Paper size"><span className="paper-pick-l">Paper</span>
          {[["a4", "A4"], ["letter", "US Letter"]].map(([v, l]) => <button key={v} type="button" className={"hl-btn sm " + (paper === v ? "" : "ghost")} aria-pressed={paper === v} onClick={() => { setPaper(v); try { localStorage.setItem("haaraya:print-paper", v); } catch (e) {} }}>{l}</button>)}</span>
        {[["sw", "Spelling sheet"], ["shw", "Spelling homework"], ["gw", "Grammar sheet"], ["ghw", "Grammar homework"]].map(([k, l]) => <button key={k} className="hl-btn ghost sm" onClick={() => setPrint(k)}><Icon n="dl" s={15} />{l}</button>)}
        {w.sc && <div className="sp-sc"><span className="tg-unit-l">Demo sheets</span><span className="sp-dim sp-sup" style={{ display: "block", margin: "2px 0 6px" }}>Supports block {w.b}{spBook(w.sc) ? <> (<i>{spBook(w.sc)}</i>)</> : null}</span>{["spag-guide", "spelling", "spelling-homework", "grammar", "grammar-homework"].map(k => <MaterialDownload key={k} code={w.sc} kind={k} small />)}</div>}
      </div>
      <div className="sp-grid">
        <section className="card sp-card">
          <h2>Spelling</h2>
          <p className="sp-focus">{review ? w.f : spLabel(w.f)}</p>
          {w.rv && <p className="sp-dim">Also revisits: {spLabel(w.rv)}</p>}
          <h3>Words ({w.words.length})</h3>
          <div className="sp-words">{w.words.map(x => <button key={x} className={"sp-word" + (w.ob.includes(x) ? " ob" : w.tw.includes(x) ? " tw" : "")} onClick={() => spSay(x)} title="Say it">{x}</button>)}</div>
          {!review && w.y < 6 && <p className="sp-key"><span className="sp-word ob">word</span> in our books <span className="sp-word">word</span> new vocabulary</p>}
          {w.y === 6 && w.tw.length > 0 && <p className="sp-key"><span className="sp-word tw">word</span> topic word from {w.od}</p>}
          <h3>The week</h3>
          <ol className="sp-days">{w.acts.map((a, j) => <li key={j}><b>{j === 0 ? "Monday" : j === 4 ? "Friday" : spDays[j]}</b>{j === 0 ? "Pre-test, then " + ACT_NAME(a) + ": look, say, cover, write, check" : j === 4 ? ACT_NAME(a) + ": this week's words and review words" : ACT_NAME(a)}</li>)}</ol>
          {w.dic.length > 0 && <><h3>Dictation sentences</h3>
            <ol className="sp-dic">{w.dic.map((s, j) => <li key={j}><span>{s}</span>{spCanSay() && <button className="hl-btn ghost sm" onClick={() => spSay(s)} aria-label="Read aloud"><Icon n="vol" s={15} /></button>}</li>)}</ol></>}
          <p className="sp-dim">Every word is checked against the phonics reached by this week{w.seq && /^\d+$/.test(w.seq) ? ` (programme position ${w.seq})` : ""}.</p>
        </section>
        <section className="card sp-card">
          <h2>Grammar, punctuation and vocabulary</h2>
          {showcase && <p className="sp-dim">Demo week: {showcase}</p>}
          <p className="sp-focus">{review ? "Cumulative check" : spGFocus(w)}</p>
          <dl className="sp-dl">
            <dt>Codes</dt><dd>{w.g.c}</dd>
            <dt>How</dt><dd>{w.g.m === "oral" ? "Oral, with the teacher" : w.g.m === "teacher-supported" ? "With the teacher" : "On their own"}</dd>
            <dt>Practice</dt><dd>{w.g.p.map(ACT_NAME).join(", then ")}</dd>
            <dt>Friday check</dt><dd>{ACT_NAME(w.g.k)}</dd>
          </dl>
          {w.g.ex && <><h3>Example</h3><p className="sp-ex">{w.g.ex.replace(/ \([^)]*\)$/, "")}<span>{/\(([^)]*)\)$/.test(w.g.ex) ? /\(([^)]*)\)$/.exec(w.g.ex)[1] : ""}</span></p></>}
          {w.g.items.length > 0 && <><h3>Sentences from the readers</h3><ul className="sp-items">{w.g.items.map((s, j) => <li key={j}>{s}</li>)}</ul></>}
        </section>
      </div>
      <div className="tg-foot">
        <button className="hl-btn ghost" disabled={!prev} onClick={() => prev && onOpen(prev.id)}><Icon n="back" s={16} />{prev ? "Week " + prev.w : "Back"}</button>
        {next && <button className="hl-btn" onClick={() => onOpen(next.id)}>Week {next.w}<Icon n="next" s={16} /></button>}
      </div>
    </div>
    {print && <div className="sp-sheet-wrap"><SpagSheet w={w} kind={print} /></div>}
  </>;
}

/* ---------- printed sheets: black and white, Andika, ruled lines, activities numbered, no weekdays ---------- */
function Lines({ n = 1 }) { return <div className="sh-lines">{Array.from({ length: n }, (_, i) => <i key={i}></i>)}</div>; }
function Gap({ g }) { return <span className="sh-gapw">{g[1]}<span className="sh-gap" style={{ minWidth: Math.max(1.6, g[2].length * 0.85) + "em" }}></span>{g[3]}</span>; }

function SpellAct({ w, a, n }) {
  const it = w.it; const id = actId(a); const words = w.words;
  const H = ({ t, i }) => <h3 className="sh-h">Activity {n}: {t}<span>{i}</span></h3>;
  if (id === "ACT-005") return <div className="sh-act"><H t="Look, say, cover, write, check" i="Look at each word and say it. Cover it, write it, then check." />
    <table className="sh-lscwc"><thead><tr><th>Look and say</th><th>Cover and write</th><th>Check</th><th>Write again</th></tr></thead>
      <tbody>{words.map(x => <tr key={x}><td>{x}</td><td></td><td className="c">☐</td><td></td></tr>)}</tbody></table></div>;
  if (id === "ACT-006") return <div className="sh-act"><H t="Dictation" i="Listen to your teacher. Write each sentence." />{(w.dic.length ? w.dic : [0, 1]).map((_, j) => <div key={j} className="sh-num"><b>{j + 1}</b><Lines n={w.y <= 1 ? 1 : 2} /></div>)}</div>;
  if (id === "ACT-001" && Object.keys(it.groups).length) {
    const g = it.groups; const bank = Object.values(g).flat().sort();
    return <div className="sh-act"><H t="Sort it" i="Write each word under its spelling pattern." /><p className="sh-bank">{bank.join("    ")}</p>
      <div className="sh-cols">{Object.keys(g).map(k => <div key={k}><b>{k.replace("-e", "_e")}</b><Lines n={g[k].length} /></div>)}</div></div>;
  }
  if ((id === "ACT-008") && it.choose.length) return <div className="sh-act"><H t="Choose it" i="Tick the right spelling." />
    <div className="sh-choose">{it.choose.slice(0, 6).map(([x, o]) => <div key={x}>{o.map(y => <span key={y}>☐ {y}</span>)}</div>)}</div></div>;
  if ((id === "ACT-009") && it.cloze.length) return <div className="sh-act"><H t="Complete it" i="Write the missing word from the box." />
    <p className="sh-bank">{it.cloze.map(c => c[2].toLowerCase()).sort().join("    ")}</p>
    {it.cloze.map((c, j) => <p key={j} className="sh-cloze">{j + 1}. {c[0]}<span className="sh-gap" style={{ minWidth: "6em" }}></span>{c[1]}</p>)}</div>;
  if ((id === "ACT-012") && it.build.length) return <div className="sh-act"><H t="Build it" i="Put the parts together and write the word." />
    {it.build.slice(0, 6).map(([x, p, r, s]) => <p key={x} className="sh-build">{[p, r, s].filter(Boolean).join(" + ")} = <span className="sh-gap" style={{ minWidth: "8em" }}></span></p>)}</div>;
  if ((id === "ACT-004" || id === "ACT-014") && it.halves.length) {
    const h = it.halves.slice(0, 6); const right = h.map(x => x[1]).slice().sort();
    return <div className="sh-act"><H t={id === "ACT-004" ? "Match it" : "Connect it"} i="Join the two halves to make a word. Write the word." />
      <div className="sh-match">{h.map((x, j) => <div key={j}><span>{x[0]}</span><span>{right[j]}</span><span className="sh-gap" style={{ minWidth: "7em" }}></span></div>)}</div></div>;
  }
  if (id === "ACT-018") return <div className="sh-act"><H t="Investigate it" i="Find each word in a dictionary. Write what it means." />
    {words.slice().sort((a, b) => b.length - a.length).slice(0, 4).map(x => <div key={x} className="sh-num"><b>{x}</b><Lines /></div>)}</div>;
  if (id === "ACT-020") return <div className="sh-act"><H t="My word log" i="Choose three words you find tricky. Write each one, then use it in a sentence." />
    {[1, 2, 3].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={2} /></div>)}</div>;
  if (id === "ACT-003") return <div className="sh-act"><H t="Change one letter" i="Change one letter to make a new word. Write it." />
    <div className="sh-match">{words.filter(x => x.length <= 5 && !/'/.test(x)).slice(0, 5).map(x => <div key={x}><span>{x}</span><span>→</span><span className="sh-gap" style={{ minWidth: "6em" }}></span></div>)}</div></div>;
  /* Fill the gap, and the fallback for any activity without items */
  return <div className="sh-act"><H t="Fill the gap" i="Write the missing letters." />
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
  const H = ({ t, i }) => <h3 className="sh-h">Activity {n}: {t}<span>{i}</span></h3>;
  const list = items.slice(0, 3);
  if (kind === "spot") return <div className="sh-act"><H t="Spot it" i={look ? `Underline ${look}.` : "Read each sentence. Underline the part your teacher shows you."} />
    {list.map((s, j) => <p key={j} className="sh-sent">{j + 1}. {s}</p>)}</div>;
  if (kind === "arrange") return <div className="sh-act"><H t="Arrange it" i="Put the words in order to make a sentence. Write it." />
    {w.g.arr.filter(t => t.length <= 10).slice(0, 2).map((t, j) => <div key={j} className="sh-num"><b>{j + 1}</b><div><p className="sh-bank">{t.join("  /  ")}</p><Lines /></div></div>)}</div>;
  if (kind === "fix") return <div className="sh-act"><H t="Fix it" i="Write each sentence correctly, with a capital letter and the right punctuation." />
    {list.slice(0, 2).map((s, j) => <div key={j} className="sh-num"><b>{j + 1}</b><div><p className="sh-sent">{s.charAt(0).toLowerCase() + s.slice(1).replace(/[.!?]["”]?$/, "")}</p><Lines /></div></div>)}</div>;
  if (kind === "combine") return <div className="sh-act"><H t="Combine it" i="Write two short sentences. Then join them into one with and, but, so or because." />{[1, 2].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={2} /></div>)}</div>;
  if (kind === "explain") return <div className="sh-act"><H t="Explain it" i="Say what this week's rule is, in your own words. Give one example." /><Lines n={4} /></div>;
  return <div className="sh-act"><H t="Write it" i={"Write two sentences of your own" + (look ? ` that use ${look}.` : " like the example.")} />{[1, 2].map(j => <div key={j} className="sh-num"><b>{j}</b><Lines n={2} /></div>)}</div>;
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

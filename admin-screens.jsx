/* ============================================================
   Haaraya — Adult dashboards: Teacher / School Admin / Haaraya Admin
   Reuses the same .dash shell as the parent/child dashboards.
   ============================================================ */

const { useState: useStateAdult, useEffect: useEffectAdult } = React;

/* ------------ Shared sidebar ------------ */

function AdultSidebar({ items, footerName, footerSub, footerColor }) {
  return (
    <aside className="dash-sidebar">
      <div className="dash-brand">
        <img src="assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" />
      </div>
      <nav className="dash-nav">
        {items.map(it => (
          <a key={it.label} className={it.active ? "active" : ""} onClick={it.onClick}>
            <span className="nav-icon" /> {it.label}
          </a>
        ))}
      </nav>
      {footerName && (
        <div style={{ marginTop: "auto", paddingTop: 24, borderTop: "1px solid rgba(255,255,255,.1)" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            background: "rgba(255,255,255,.06)",
            padding: 10, borderRadius: 10,
          }}>
            <Avatar name={footerName} color={footerColor || "#228B22"} size={36} border={false} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 14 }}>{footerName}</div>
              {footerSub && <div style={{ fontSize: 11, opacity: 0.7 }}>{footerSub}</div>}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

/* ============================================================
   TEACHER DASHBOARD
   ============================================================ */

/* Assign-a-book modal: catalogue search + target (whole class / selected
   pupils) + optional due date. Writes to Supabase and calls onDone() to refresh. */
function AssignBookModal({ Api, classroom, pupils, onClose, onDone }) {
  const [query, setQuery]     = useStateAdult("");
  const [results, setResults] = useStateAdult([]);
  const [searching, setSearching] = useStateAdult(false);
  const [picked, setPicked]   = useStateAdult(null);
  const [target, setTarget]   = useStateAdult("class");
  const [selected, setSelected] = useStateAdult({});
  const [due, setDue]         = useStateAdult("");
  const [busy, setBusy]       = useStateAdult(false);
  const [msg, setMsg]         = useStateAdult(null);
  const roster = (pupils || []).map(p => p.child).filter(Boolean);

  useEffectAdult(() => {
    let alive = true;
    setSearching(true);
    const t = setTimeout(() => {
      Promise.resolve(Api.searchBooks ? Api.searchBooks(query, { limit: 30 }) : [])
        .then(r => { if (alive) { setResults(r || []); setSearching(false); } })
        .catch(() => { if (alive) { setResults([]); setSearching(false); } });
    }, 220);
    return () => { alive = false; clearTimeout(t); };
  }, [query]);

  const toggle = (id) => setSelected(s => ({ ...s, [id]: !s[id] }));
  const selectedIds = roster.filter(c => selected[c.id]).map(c => c.id);
  const canAssign = !!picked && (target === "class" ? true : selectedIds.length > 0) && !busy;

  async function doAssign() {
    if (!canAssign) return;
    setBusy(true); setMsg(null);
    const opts = { dueDate: due || null };
    let res;
    try {
      if (target === "class") res = await Api.assignBookToClassroom(classroom.id, picked.code, opts);
      else res = await Api.assignBookToChildren(selectedIds, picked.code, opts);
    } catch (e) { res = { ok: false }; }
    setBusy(false);
    if (res && res.ok) { onDone && onDone(); onClose && onClose(); }
    else setMsg("Couldn't assign that book. Please try again.");
  }

  return (
    <div className="assign-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose && onClose(); }}>
      <div className="assign-modal" role="dialog" aria-modal="true" aria-label="Assign a book">
        <div className="assign-head">
          <div>
            <h4>Assign a book</h4>
            <div className="sub">{classroom ? classroom.name : ""} · pick a book, choose who, set a due date</div>
          </div>
          <button className="assign-x" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="assign-body">
          <div className="assign-col">
            <label className="assign-lbl">Book</label>
            <input className="assign-search" type="text" placeholder="Search the library by title…"
              value={query} onChange={e => setQuery(e.target.value)} autoFocus />
            <div className="assign-results">
              {searching && <div className="assign-empty">Searching…</div>}
              {!searching && results.length === 0 && <div className="assign-empty">No books match “{query}”.</div>}
              {!searching && results.map(b => {
                const s = STRANDS[b.strandUi] || STRANDS.tafiya;
                const on = picked && picked.code === b.code;
                return (
                  <button key={b.code} className={`assign-book ${on ? "on" : ""}`} onClick={() => setPicked(b)}>
                    <span className="chip" style={{ background: s.bg }} />
                    <span className="t">{b.title}</span>
                    <span className="lv">L{b.levelId || "–"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="assign-col">
            <label className="assign-lbl">Assign to</label>
            <div className="assign-seg">
              <button className={target === "class" ? "on" : ""} onClick={() => setTarget("class")}>Whole class</button>
              <button className={target === "some" ? "on" : ""} onClick={() => setTarget("some")}>Selected students</button>
            </div>
            {target === "class" && (
              <div className="assign-note">All {roster.length} students in {classroom ? classroom.name : "this class"}.</div>
            )}
            {target === "some" && (
              <div className="assign-roster">
                {roster.length === 0 && <div className="assign-empty">No students in this class yet.</div>}
                {roster.map(c => (
                  <label key={c.id} className={`assign-pupil ${selected[c.id] ? "on" : ""}`}>
                    <input type="checkbox" checked={!!selected[c.id]} onChange={() => toggle(c.id)} />
                    <Avatar name={c.shortName || c.displayName} color={c.avatarColor} size={26} />
                    <span>{c.displayName || c.shortName}</span>
                  </label>
                ))}
              </div>
            )}
            <label className="assign-lbl" style={{ marginTop: 16 }}>Due date <span className="opt">(optional)</span></label>
            <input className="assign-date" type="date" value={due} onChange={e => setDue(e.target.value)} />
          </div>
        </div>

        <div className="assign-foot">
          {msg && <span className="assign-msg">{msg}</span>}
          <div className="assign-picked">{picked ? <>Assigning <strong>{picked.title}</strong>{target === "some" ? ` · ${selectedIds.length} student${selectedIds.length === 1 ? "" : "s"}` : " · whole class"}</> : "Choose a book to continue"}</div>
          <div className="assign-actions">
            <button className="btn btn-ghost-dark btn-sm" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary btn-sm" disabled={!canAssign} onClick={doAssign}>{busy ? "Assigning…" : "Assign book"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeacherDashScreen({ onNavigate }) {
  const Api = HaarayaPlatformDB;
  const ME = (window.HaarayaSession && HaarayaSession.get().displayName) || "Teacher";
  const { data: teacher }    = useApi(() => Api.getCurrentTeacher(), []);
  const { data: classrooms } = useApi(() => Api.getClassroomsForTeacher(), []);
  const [classIdx, setClassIdx] = useStateAdult(0);
  const [assignOpen, setAssignOpen] = useStateAdult(false);
  const [refreshKey, setRefreshKey] = useStateAdult(0);
  const [progressOf, setProgressOf] = useStateAdult(null);
  const classroom = (classrooms || [])[classIdx];

  const { data: pupils }       = useApi(() => classroom ? Api.getClassReadingProgress(classroom.id) : Promise.resolve([]), [classroom && classroom.id]);
  const { data: pathProgress } = useApi(() => classroom ? Api.getClassReadingPathProgress(classroom.id) : Promise.resolve(null), [classroom && classroom.id]);
  const { data: alerts }       = useApi(() => classroom ? Api.getSupportAlerts(classroom.id) : Promise.resolve([]), [classroom && classroom.id]);
  const { data: assignments }  = useApi(() => classroom ? Api.getAssignmentsForClassroom(classroom.id) : Promise.resolve([]), [classroom && classroom.id, refreshKey]);

  if (!classrooms || !teacher) return null;
  const go = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <main className="nd-page role-adult" data-screen-label="Teacher Dashboard">
      <div className="nd">
        <div className="nd-top">
          <div className="nd-word"><img className="nd-seal" src="assets/odyssey-seal.png" alt="" /><img className="nd-logo" src="assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" /></div>
          <nav className="nd-nav">
            <a onClick={() => onNavigate("home")}>Home</a>
            <a className="on">Classrooms</a>
            <a onClick={() => go("td-assignments")}>Assignments</a>
            <a onClick={() => go("td-progress")}>Student progress</a>
            <a onClick={() => go("td-logins")}>Student logins</a>
            <a href="Haaraya%20Benchmarks.html" style={{ textDecoration: "none" }}>Benchmarks</a>
            <a onClick={() => onNavigate("library")}>Library</a>
          </nav>
          <a className="nd-gem" href="gemmanti/Gemmanti.html" title="Lessons, worksheets and full reports">Open Gemmanti <span aria-hidden="true">&rarr;</span></a>
          <div className="nd-chip">
            <Avatar name={ME} color="#8E24AA" size={40} />
            <div className="who">
              <div className="n">{ME}</div>
              <div className="l">Lead teacher</div>
            </div>
          </div>
        </div>
        <div className="dash role-adult" style={{ display: "block", background: "transparent", border: "none", boxShadow: "none", padding: 0, minHeight: 0 }}>
          <div className="dash-main" style={{ padding: 0 }}>
            <div className="dash-header">
              <div>
                <h3><span style={{ fontFamily: '"Andika", system-ui, sans-serif' }}>{ME}</span>&rsquo;s classrooms</h3>
                <div className="sub">{classrooms.length} {classrooms.length === 1 ? "class" : "classes"} · Term 2 · Week 6</div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => setAssignOpen(true)} disabled={!classroom}>+ New assignment</button>
            </div>

            <div className="adash-tabs">
              {classrooms.map((c, i) => (
                <button key={c.id} className={`adash-tab ${i === classIdx ? "active" : ""}`} onClick={() => setClassIdx(i)}>
                  {c.name}
                  <span style={{ marginLeft: 8, opacity: .7, fontSize: 12 }}>· {c.pupilCount}</span>
                </button>
              ))}
            </div>

            {classroom && (
              <>
                <div className="adash-kpis">
                  <div className="adash-kpi"><div className="lbl">Students</div><div className="num">{classroom.pupilCount}</div><div className="delta">In {classroom.name}</div></div>
                  <div className="adash-kpi"><div className="lbl">Path progress</div><div className="num">{pathProgress ? `${pathProgress.pct}%` : "—"}</div><div className="delta">{pathProgress ? `${pathProgress.completed} of ${pathProgress.total} books` : ""}</div></div>
                  <div className="adash-kpi"><div className="lbl">Assignments</div><div className="num">{(assignments || []).length}</div><div className="delta">{(assignments || []).filter(a => a.status === "completed").length} complete</div></div>
                  <div className="adash-kpi"><div className="lbl">Need support</div><div className="num">{(alerts || []).length}</div><div className="delta">Students flagged</div></div>
                </div>

                <div className="adash-grid-2">
                  <div className="adash-card" id="td-progress" style={{ scrollMarginTop: 24 }}>
                    <h5>Student progress <span className="pp-hint">Click a student to see their reading</span></h5>
                    <div>
                      {(pupils || []).map(s => (
                        <div className="roster-row pp-click" key={s.child.id} role="button" tabIndex={0} title="See this student’s reading"
                          onClick={() => setProgressOf(s.child)} onKeyDown={e => { if (e.key === "Enter") setProgressOf(s.child); }}>
                          <Avatar name={s.child.shortName} color={s.child.avatarColor} size={36} />
                          <div>
                            <div className="name">{s.child.displayName}</div>
                            <div className="meta">{s.booksCompleted} books · {s.stampsEarned} stamps</div>
                          </div>
                          <div className="prog">
                            <div className="bar"><span style={{ width: `${s.currentLevelPct}%` }} /></div>
                          </div>
                          <div className="lvl">L{s.child.currentLevelId}</div>
                        </div>
                      ))}
                      {(pupils == null || (pupils.length === 0 && classroom.pupilCount > 0)) && classroom.pupilCount > 0 && <div style={{ padding: 20, color: "var(--ink-soft)" }}>Loading {classroom.pupilCount} students…</div>}
                      {pupils != null && pupils.length === 0 && !classroom.pupilCount && <div style={{ padding: 20, color: "var(--ink-soft)" }}>No students in this class yet.</div>}
                    </div>
                  </div>

                  <div className="adash-card" id="td-support" style={{ scrollMarginTop: 24 }}>
                    <h5>Children needing support</h5>
                    {(alerts || []).length === 0 && (
                      <div style={{ padding: 14, fontSize: 14, color: "var(--ink-mid)" }}>
                        Everyone's on pace. 🌳
                      </div>
                    )}
                    {(alerts || []).map((a, i) => (
                      <div key={i} className="roster-row">
                        <Avatar name={a.child.shortName} color={a.child.avatarColor} size={36} />
                        <div>
                          <div className="name">{a.child.shortName}</div>
                          <div className="meta">{a.detail}</div>
                        </div>
                        <span className={`adash-pill ${a.severity === "warn" ? "warn" : "info"}`}>{a.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <h5 style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--ink-soft)", margin: "28px 0 12px", scrollMarginTop: 24 }} id="td-assignments">
                  Current assignments
                </h5>
                <table className="adash-table">
                  <thead>
                    <tr>
                      <th style={{ width: "38%" }}>Book</th>
                      <th>Strand</th>
                      <th>Level</th>
                      <th>Completion</th>
                      <th>Due</th>
                      <th>Status</th>
                      <th aria-label="Actions"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(assignments || []).map(a => {
                      const b = a.book || {};
                      const s = STRANDS[b.strandUi] || STRANDS.tafiya;
                      return (
                        <tr key={a.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <div style={{ width: 32, height: 42, borderRadius: "3px 6px 6px 3px", background: s.bg, boxShadow: "inset 3px 0 0 rgba(0,0,0,.15)" }} />
                              <strong>{b.title || "—"}</strong>
                            </div>
                          </td>
                          <td><StrandPill strand={b.strandUi} size="sm" /></td>
                          <td>{b.levelId ? `L${b.levelId}` : "—"}</td>
                          <td>{a.completedPct}%</td>
                          <td style={{ color: "var(--ink-soft)" }}>{a.dueOn || "—"}</td>
                          <td>
                            <span className={`adash-pill ${a.status === "completed" ? "ok" : a.status === "started" ? "warn" : ""}`}>
                              {a.status === "completed" ? "Complete" : a.status === "started" ? "In progress" : "Not started"}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button className="assign-remove" title="Unassign for the whole class"
                              onClick={async () => {
                                if (a.bookCode && Api.unassignBookForClassroom) await Api.unassignBookForClassroom(classroom.id, a.bookCode);
                                else if (Api.deleteAssignment) await Api.deleteAssignment(a.id);
                                setRefreshKey(k => k + 1);
                              }}>×</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </div>
        {classroom && typeof PupilLogins !== "undefined" && (
          <PupilLogins anchorId="td-logins" place={classroom.name}
            pupils={pupils == null || (pupils.length === 0 && classroom.pupilCount > 0) ? null : pupils.map(s => s.child).filter(Boolean).map(c => ({ id: c.id, name: c.displayName || c.shortName }))} />
        )}
      </div>
      {progressOf && <PupilProgressModal child={progressOf} place={classroom ? classroom.name : ""} classId={classroom && classroom.id} onClose={() => setProgressOf(null)} />}
      {assignOpen && classroom && (
        <AssignBookModal
          Api={Api}
          classroom={classroom}
          pupils={pupils || []}
          onClose={() => setAssignOpen(false)}
          onDone={() => setRefreshKey(k => k + 1)}
        />
      )}
    </main>
  );
}

/* ============================================================
   ONE PUPIL'S READING (teacher and school admin)
   Click a pupil to see the book they are reading now and where they
   stopped, every book they have opened, each reading check (tries, best
   score, passed or not), and their Reading Benchmarks.
   ============================================================ */
function ppDate(t) { return t ? new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""; }
const PP_BAND = { secure: "Secure", instructional: "Instructional", too_hard: "Too hard" };

function PupilProgressModal({ child, place, classId, onClose }) {
  const [data, setData] = useStateAdult(null);
  const [err, setErr] = useStateAdult(false);
  useEffectAdult(() => {
    if (!window.HaarayaPupilProgress) { setErr(true); return; }
    window.HaarayaPupilProgress.load(child.id).then(setData).catch(() => setErr(true));
  }, [child.id]);
  const P = window.HaarayaPupilProgress;
  const name = child.displayName || child.shortName || "Student";
  const first = child.shortName || name.split(" ")[0];
  const bmHref = "Haaraya%20Benchmarks.html?child=" + encodeURIComponent(child.id) + (classId ? "&class=" + encodeURIComponent(classId) : "");
  const done = data ? data.books.filter(b => b.done).length : 0;
  const checksPassed = data ? data.books.filter(b => b.check && b.check.passed).length : 0;
  return (
    <div className="assign-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="assign-modal pp-modal" role="dialog" aria-modal="true" aria-label={name + "’s reading"}>
        <div className="assign-head">
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Avatar name={first} color={child.avatarColor} size={44} />
            <div>
              <h4>{name}</h4>
              <div className="sub">{place ? place + " · " : ""}Level {child.currentLevelId || "—"}</div>
            </div>
          </div>
          <button className="assign-x" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="pp-body">
          {err && <p className="pp-empty">{name}’s reading couldn’t load. Check your connection and try again.</p>}
          {!err && !data && <p className="pp-empty">Loading…</p>}
          {data && <>
            <div className="pp-kpis">
              <div><b>{done}</b><span>Books finished</span></div>
              <div><b>{data.books.length - done}</b><span>Started, not finished</span></div>
              <div><b>{checksPassed}</b><span>Reading checks passed</span></div>
              <div><b>{data.bench.length}</b><span>Benchmarks</span></div>
            </div>

            <div className="pp-sec">
              <h5>Reading now</h5>
              {data.now ? <div className="pp-now">
                <b>{data.now.title}</b> <span className="pp-code">{data.now.code} · Level {data.now.level || "—"}</span>
                <div>Stopped at: <b>{data.now.where}</b>{data.now.last ? ` · last opened ${ppDate(data.now.last)}` : ""}</div>
                <div>Reading check: <PpCheck k={data.now.check} /></div>
              </div> : <p className="pp-empty">{data.books.length ? "No book in progress. Every book opened has been finished." : `${first} hasn’t opened a book in the library yet. Reading shows here once ${first} signs in with their own login.`}</p>}
            </div>

            {data.books.length > 0 && <div className="pp-sec">
              <h5>Every book opened</h5>
              <div className="pp-tbl-wrap"><table className="adash-table pp-tbl">
                <thead><tr><th>Book</th><th>Level</th><th>Where</th><th>Times read</th><th>Reading check</th><th>Last opened</th></tr></thead>
                <tbody>{data.books.map(b => (
                  <tr key={b.code}>
                    <td><strong>{b.title}</strong><div className="pp-code">{b.code}</div></td>
                    <td>L{b.level || "—"}</td>
                    <td>{b.done ? <span className="adash-pill ok">Finished</span> : b.where}</td>
                    <td>{b.times || (b.done ? 1 : 0)}</td>
                    <td><PpCheck k={b.check} cls={b.check ? (b.check.passed ? "pp-pass" : "pp-notyet") : "pp-none"} /></td>
                    <td>{ppDate(b.last)}</td>
                  </tr>
                ))}</tbody>
              </table></div>
            </div>}

            <div className="pp-sec">
              <h5>Reading Benchmarks</h5>
              {!data.bench.length ? <p className="pp-empty">No benchmarks given yet.</p> :
              <div className="pp-tbl-wrap"><table className="adash-table pp-tbl">
                <thead><tr><th>Date</th><th>Benchmark</th><th>Accuracy</th><th>Band</th><th>Questions</th><th>Level confirmed</th></tr></thead>
                <tbody>{data.bench.map(r => {
                  const bm = window.HaarayaBenchmarks && window.HaarayaBenchmarks.get(r.benchmark_id);
                  return <tr key={r.id}>
                    <td>{ppDate(r.given_at)}</td>
                    <td><strong>{bm ? bm.title : r.benchmark_id}</strong><div className="pp-code">{r.benchmark_id}</div></td>
                    <td>{Number(r.accuracy)}%</td>
                    <td><span className={"pp-band " + r.band}>{PP_BAND[r.band] || r.band}</span></td>
                    <td>{r.comprehension != null ? `${Number(r.comprehension)} / 3` : "—"}</td>
                    <td>{r.level_confirmed ? `Level ${r.level_confirmed}` : "—"}</td>
                  </tr>; })}</tbody>
              </table></div>}
              <a className="btn btn-primary btn-sm pp-bm" href={bmHref} style={{ textDecoration: "none" }}>Give a benchmark</a>
            </div>
          </>}
        </div>
      </div>
    </div>
  );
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

/* School admin: every pupil in the school, click for their reading. */
function SchoolPupilList({ pupils, school }) {
  const [open, setOpen] = useStateAdult(null);
  const [q, setQ] = useStateAdult("");
  const list = (pupils || []).filter(c => !q || (c.displayName || "").toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.displayName || "").localeCompare(b.displayName || ""));
  return (
    <div className="adash-card" id="sd-pupils" style={{ marginTop: 24, scrollMarginTop: 24 }}>
      <h5>Students <span className="pp-hint">Click a student to see their reading</span></h5>
      {(pupils || []).length > 8 && <input className="pp-search" type="search" placeholder="Find a student…" value={q} onChange={e => setQ(e.target.value)} />}
      {list.length === 0 && <div style={{ padding: 14, color: "var(--ink-soft)", fontSize: 14 }}>No students yet.</div>}
      <div className="pp-grid">
        {list.map(c => (
          <div className="roster-row pp-click" key={c.id} role="button" tabIndex={0} onClick={() => setOpen(c)} onKeyDown={e => { if (e.key === "Enter") setOpen(c); }}>
            <Avatar name={c.shortName} color={c.avatarColor} size={34} />
            <div><div className="name">{c.displayName}</div><div className="meta">Level {c.currentLevelId || "—"}</div></div>
          </div>
        ))}
      </div>
      {open && <PupilProgressModal child={open} place={school && school.name} onClose={() => setOpen(null)} />}
    </div>
  );
}

/* ============================================================
   SCHOOL ADMIN DASHBOARD
   ============================================================ */

function SchoolAdminDashScreen({ onNavigate }) {
  const Api = HaarayaPlatformDB;
  const ME = (window.HaarayaSession && HaarayaSession.get().displayName) || "School Admin";
  const [schoolTick, setSchoolTick] = useStateAdult(0);
  const [modal, setModal] = useStateAdult(null); // classroom | pupil | teacher | codes
  const { data }      = useApi(() => Api.getSchoolDashboard(), [schoolTick]);
  const { data: kpi } = useApi(() => Api.getSchoolUsageOverview(), [schoolTick]);

  if (!data || !kpi) return null;

  const { school, teachers, classrooms, pupils, subscription, sponsored } = data;
  const refresh = () => setSchoolTick(t => t + 1);

  return (
    <main className="nd-page role-adult" data-screen-label="School Admin Dashboard">
      <div className="nd">
        <div className="nd-top">
          <div className="nd-word"><img className="nd-seal" src="assets/odyssey-seal.png" alt="" /><img className="nd-logo" src="assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" /></div>
          <nav className="nd-nav">
            <a onClick={() => onNavigate("home")}>Home</a>
            <a className="on">Overview</a>
            <a onClick={() => { const el = document.getElementById("sd-pupils"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }}>Students</a>
            <a onClick={() => { const el = document.getElementById("sd-logins"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }}>Student logins</a>
            <a href="Haaraya%20Benchmarks.html" style={{ textDecoration: "none" }}>Benchmarks</a>
            <a onClick={() => onNavigate("library")}>Library</a>
          </nav>
          <a className="nd-gem" href="gemmanti/Gemmanti.html" title="Lessons, worksheets and full reports">Open Gemmanti <span aria-hidden="true">&rarr;</span></a>
          <div className="nd-chip">
            <Avatar name={ME} color="#00838F" size={40} />
            <div className="who">
              <div className="n">{ME}</div>
              <div className="l">School admin</div>
            </div>
          </div>
        </div>
        <div className="dash role-adult" style={{ display: "block", background: "transparent", border: "none", boxShadow: "none", padding: 0, minHeight: 0 }}>
          <div className="dash-main" style={{ padding: 0 }}>
            <div className="dash-header" id="sd-school" style={{ scrollMarginTop: 24 }}>
              <div>
                <h3>{school.name}</h3>
                <div className="sub">{school.type} · {school.city}, {school.country} · {subscription ? `${subscription.plan} plan` : "No subscription"}</div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn btn-ghost-dark btn-sm" onClick={() => setModal("codes")}>Access codes</button>
                <button className="btn btn-ghost-dark btn-sm" onClick={() => setModal("classroom")}>+ New class</button>
                <button className="btn btn-ghost-dark btn-sm" onClick={() => setModal("teacher")}>+ Add teacher</button>
                <button className="btn btn-primary btn-sm" onClick={() => setModal("pupil")}>+ Add student</button>
              </div>
            </div>

            <div className="adash-kpis">
              <div className="adash-kpi"><div className="lbl">Students</div><div className="num">{kpi.pupilCount}</div><div className="delta">Across {kpi.classroomCount} classes</div></div>
              <div className="adash-kpi"><div className="lbl">Teachers</div><div className="num">{kpi.teacherCount}</div><div className="delta">Active</div></div>
              <div className="adash-kpi"><div className="lbl">Books read</div><div className="num">{kpi.totalBooks}</div><div className="delta">School-wide</div></div>
              <div className="adash-kpi"><div className="lbl">Average level</div><div className="num">L{kpi.avgLevel}</div><div className="delta">Across the school</div></div>
            </div>

            <div className="adash-grid-2">
              <div className="adash-card">
                <h5>Teachers</h5>
                {teachers.map(t => (
                  <div className="roster-row" key={t.id}>
                    <Avatar name={t.teacher.displayName} color="#8E24AA" size={36} />
                    <div>
                      <div className="name">{t.teacher.displayName}</div>
                      <div className="meta">{t.role.replace("_", " ")} · {t.teacher.email}</div>
                    </div>
                    <span className="adash-pill ok">Active</span>
                  </div>
                ))}
              </div>
              <div className="adash-card">
                <h5>Sponsored access</h5>
                {sponsored.length === 0 && <div style={{ padding: 14, color: "var(--ink-soft)", fontSize: 14 }}>No sponsored students.</div>}
                {sponsored.map(s => {
                  const c = pupils.find(p => p.id === s.childId);
                  return (
                    <div className="roster-row" key={s.id}>
                      <Avatar name={c ? c.shortName : "?"} color={c ? c.avatarColor : "#228B22"} size={36} />
                      <div>
                        <div className="name">{c ? c.displayName : "—"}</div>
                        <div className="meta">{s.sponsorName} · covers until {s.coversUntil}</div>
                      </div>
                      <span className="adash-pill info">Sponsored</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <h5 style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--ink-soft)", margin: "28px 0 12px" }}>
              Classrooms
            </h5>
            <table className="adash-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Grade</th>
                  <th>Primary teacher</th>
                  <th>Students</th>
                  <th>Term</th>
                </tr>
              </thead>
              <tbody>
                {classrooms.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.grade}</td>
                    <td>{c.primaryTeacher ? c.primaryTeacher.displayName : "—"}</td>
                    <td>{c.pupilCount}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{c.term} · {c.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <SchoolPupilList pupils={pupils} school={school} />
        {typeof PupilLogins !== "undefined" && (
          <PupilLogins anchorId="sd-logins" place={school.name}
            pupils={(pupils || []).map(c => ({ id: c.id, name: c.displayName || c.shortName }))} />
        )}
      </div>
      {modal === "classroom" && (
        <CreateClassroomModal schoolId={school.id} teachers={teachers} onClose={() => setModal(null)} onDone={refresh} />
      )}
      {modal === "pupil" && (
        <AddPupilModal schoolId={school.id} classrooms={classrooms} onClose={() => setModal(null)} onDone={refresh} />
      )}
      {modal === "teacher" && (
        <LinkTeacherModal schoolId={school.id} onClose={() => setModal(null)} onDone={refresh} />
      )}
      {modal === "codes" && (
        <MintCodesModal schoolId={school.id} onClose={() => setModal(null)} />
      )}
    </main>
  );
}

/* ============================================================
   HAARAYA ADMIN DASHBOARD
   ============================================================ */

const ADMIN_STRAND_ORDER = [
  "soundables", "soundables-plus", "hafwas", "tafiya", "tafiya-nonfiction",
  "folktale", "poetry", "duniya", "stamina", "stamina-nonfiction",
];

function AdminBreakdownBar({ label, count, max, color }) {
  const pct = max ? Math.round((count / max) * 100) : 0;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "150px 1fr 40px", alignItems: "center", gap: 10, padding: "5px 0" }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink-mid)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ height: 10, borderRadius: 6, background: "rgba(0,0,0,.06)", overflow: "hidden" }}>
        <span style={{ display: "block", height: "100%", width: `${pct}%`, background: color || "#228B22", borderRadius: 6, transition: "width .4s" }} />
      </div>
      <div style={{ fontSize: 13, fontWeight: 800, textAlign: "right", color: "var(--ink)" }}>{count}</div>
    </div>
  );
}

function AdminInspectDrawer({ code, onClose }) {
  const { data, loading } = useApi(() => code ? HaarayaAdminDB.get(code) : null, [code]);
  useEffectAdult(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const about = data && data.about;
  const check = data && data.check;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(20,30,20,.45)", zIndex: 200, display: "flex", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "min(560px, 94vw)", background: "var(--paper, #fff)", height: "100%", overflowY: "auto", boxShadow: "-12px 0 40px rgba(0,0,0,.2)", padding: "24px 28px 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontFamily: "monospace", fontSize: 13, color: "var(--ink-soft)", letterSpacing: ".04em" }}>{code}</span>
          <button className="btn btn-ghost-dark btn-sm" onClick={onClose}>Close ✕</button>
        </div>
        {loading && <div style={{ padding: 40, color: "var(--ink-soft)" }}>Loading live content…</div>}
        {!loading && !about && !check && <div style={{ padding: 40, color: "var(--ink-soft)" }}>No content found for this book.</div>}
        {about && (
          <>
            <h3 style={{ margin: "6px 0 6px", fontSize: 26 }}>{about.title}</h3>
            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 20 }}>
              {HaarayaAdminDB.strandUi(about.strand) && <StrandPill strand={HaarayaAdminDB.strandUi(about.strand)} size="sm" />}
              <span className="adash-pill">Level {about.level}</span>
              {check && <span className="adash-pill info">{check.kind}</span>}
            </div>
            <div className="adash-card" style={{ marginBottom: 16 }}>
              <h5>About this book</h5>
              {about.about && <p style={{ fontSize: 15, lineHeight: 1.6, margin: "0 0 12px" }}>{about.about}</p>}
              {about.read && <p style={{ fontSize: 14, margin: "0 0 10px" }}><strong>Read to find out:</strong> {about.read}</p>}
              {about.focusVisible && <p style={{ fontSize: 13, color: "var(--ink-mid)", margin: "0 0 4px" }}><strong>Focus (visible):</strong> {about.focusVisible}</p>}
              {about.focusSound && <p style={{ fontSize: 13, color: "var(--ink-mid)", margin: "0 0 4px" }}><strong>Focus (sound):</strong> {about.focusSound}</p>}
              {about.soundbite && <p style={{ fontSize: 13, color: "var(--ink-mid)", margin: "0 0 4px" }}><strong>Soundbite:</strong> {about.soundbite}</p>}
              {about.updatedAt && <div style={{ fontSize: 11, color: "var(--ink-soft)", marginTop: 10 }}>Updated {String(about.updatedAt).slice(0, 10)}</div>}
            </div>
          </>
        )}
        {check && (
          <div className="adash-card">
            <h5>Reading check · {check.kind}</h5>
            {check.questions.map((q, i) => (
              <div key={i} style={{ padding: "10px 0", borderBottom: "1px dashed var(--sand)" }}>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 6 }}>{i + 1}. {q.q}</div>
                <div style={{ display: "grid", gap: 4 }}>
                  {q.options.map((o, oi) => (
                    <div key={oi} style={{ fontSize: 13, padding: "4px 10px", borderRadius: 6, background: oi === q.answer ? "rgba(34,139,34,.12)" : "transparent", fontWeight: oi === q.answer ? 800 : 500, color: oi === q.answer ? "#1A6E1A" : "var(--ink-mid)" }}>
                      {String.fromCharCode(65 + oi)}. {o}{oi === q.answer ? "  ✓" : ""}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {check.write && (
              <div style={{ padding: "10px 0" }}>
                <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 4 }}>✍️ Write: {check.write.prompt}</div>
                {check.write.answer && <div style={{ fontSize: 13, color: "var(--ink-mid)" }}>Model answer: {check.write.answer}</div>}
              </div>
            )}
            {check.retryNote && <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 8 }}>Retry note: {check.retryNote}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminSignInForm({ onSignedIn }) {
  const [mode, setMode] = useStateAdult("signin"); // signin | create
  const [name, setName] = useStateAdult("");
  const [email, setEmail] = useStateAdult("");
  const [pw, setPw] = useStateAdult("");
  const [busy, setBusy] = useStateAdult(false);
  const [err, setErr] = useStateAdult("");
  const [msg, setMsg] = useStateAdult("");
  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    try {
      if (mode === "create") {
        const data = await window.HaarayaAuth.signUp({ email: email.trim(), password: pw, fullName: name.trim(), role: "haaraya_admin" });
        if (data && data.session) { onSignedIn(); }
        else { setMsg("Account created. If email confirmation is on, confirm via the emailed link, then sign in."); setMode("signin"); }
      } else {
        await window.HaarayaAuth.signIn({ email: email.trim(), password: pw });
        onSignedIn();
      }
    } catch (ex) {
      setErr(ex.message || String(ex));
    } finally { setBusy(false); }
  };
  return (
    <div style={{ marginTop: 12 }}>
      <form onSubmit={submit} style={{ display: "grid", gap: 8, maxWidth: 340 }}>
        {mode === "create" && <input required value={name} onChange={e => setName(e.target.value)} placeholder="Full name" autoComplete="name" style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }} />}
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" autoComplete="username" style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }} />
        <input type="password" required value={pw} onChange={e => setPw(e.target.value)} placeholder="Password" autoComplete={mode === "create" ? "new-password" : "current-password"} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }} />
        {err && <div style={{ fontSize: 13, color: "#B71C1C" }}>{err}</div>}
        {msg && <div style={{ fontSize: 13, color: "#1A6E1A" }}>{msg}</div>}
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Working…" : (mode === "create" ? "Create admin account" : "Sign in")}</button>
      </form>
    </div>
  );
}

function OpsStat({ label, value, note, denied, missing }) {
  return (
    <div className="adash-kpi">
      <div className="lbl">{label}</div>
      <div className="num" style={{ color: (denied || missing) ? "var(--ink-soft)" : "var(--ink)" }}>
        {denied ? "🔒" : missing ? "—" : (value == null ? "…" : value)}
      </div>
      <div className="delta">{denied ? "Sign in to see" : missing ? "None yet" : (note || "")}</div>
    </div>
  );
}

function OpsSection({ title, res, children, emptyNote }) {
  const denied = res && res.denied;
  const missing = res && res.missing;
  const err = res && res.error && !denied && !missing;
  return (
    <div className="adash-card" style={{ marginBottom: 16 }}>
      <h5>{title}</h5>
      {denied && <div style={{ fontSize: 13, color: "var(--ink-mid)", padding: "6px 0" }}>Sign in with the Haaraya admin account to see this.</div>}
      {missing && <div style={{ fontSize: 13, color: "var(--ink-soft)", padding: "6px 0" }}>Nothing here yet.</div>}
      {err && <div style={{ fontSize: 13, color: "#B71C1C", padding: "6px 0" }}>This couldn’t load. Refresh the page to try again.</div>}
      {!denied && !missing && !err && (res ? children : <div style={{ padding: 10, color: "var(--ink-soft)" }}>Loading…</div>)}
      {!denied && !missing && !err && res && res.rows && res.rows.length === 0 && (
        <div style={{ padding: 10, color: "var(--ink-soft)" }}>{emptyNote || "No rows."}</div>
      )}
    </div>
  );
}

function countBy(rows, key) {
  const m = {};
  (rows || []).forEach(r => { const k = r[key] || "—"; m[k] = (m[k] || 0) + 1; });
  return m;
}

function AdminOps({ live }) {
  const [nonce, setNonce] = useStateAdult(0);
  const dep = [live, nonce];
  const { data: me } = useApi(() => live ? HaarayaAdminDB.currentUser() : null, dep);

  const { data: users }    = useApi(() => live ? HaarayaAdminDB.ops.users() : null, dep);
  const { data: children } = useApi(() => live ? HaarayaAdminDB.ops.children() : null, dep);
  const { data: schools }  = useApi(() => live ? HaarayaAdminDB.ops.schools() : null, dep);
  const { data: classrooms } = useApi(() => live ? HaarayaAdminDB.ops.classrooms() : null, dep);
  const { data: subs }     = useApi(() => live ? HaarayaAdminDB.ops.subscriptions() : null, dep);
  const { data: assigns }  = useApi(() => live ? HaarayaAdminDB.ops.assignments() : null, dep);
  const { data: prog }     = useApi(() => live ? HaarayaAdminDB.ops.progress() : null, dep);
  const { data: strands }  = useApi(() => live ? HaarayaAdminDB.ops.strands() : null, dep);
  const { data: levels }   = useApi(() => live ? HaarayaAdminDB.ops.levels() : null, dep);
  const { data: odyssey }  = useApi(() => live ? HaarayaAdminDB.ops.odyssey() : null, dep);

  const g = (r, f) => (r ? (r.count != null ? r.count : (r.rows ? r.rows.length : null)) : null);
  const usersByRole = users && users.rows ? countBy(users.rows, "role") : {};
  const subsByStatus = subs && subs.rows ? countBy(subs.rows, "status") : {};
  const progByStatus = prog && prog.rows ? countBy(prog.rows, "status") : {};
  const isStaff = !!(me && (me.role === "haaraya_admin" || me.role === "admin" || me.role === "staff"));
  const signedIn = !!me;

  return (
    <div className="dash-main" style={{ padding: 0 }}>
      <div className="dash-header">
        <div>
          <h3>People and schools</h3>
          <div className="sub">People, schools, plans and reading progress</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 13, display: "flex", alignItems: "center", gap: 12, justifyContent: "flex-end" }}>
          {signedIn
            ? <span style={{ color: isStaff ? "#1A6E1A" : "#B71C1C", fontWeight: 800 }}>
                {isStaff ? "✓ " : "⚠ "}{me.name}{me.role ? ` · ${me.role}` : ""}
              </span>
            : <span style={{ color: "var(--ink-soft)" }}>Not signed in</span>}
          {signedIn && (
            <button className="btn btn-ghost-dark btn-sm" onClick={async () => { await window.HaarayaAuth.signOut(); setNonce(n => n + 1); }}>Sign out</button>
          )}
        </div>
      </div>

      {!signedIn && (
        <div className="adash-card" style={{ marginBottom: 16 }}>
          <h5>Sign in to see people and schools</h5>
          <p style={{ fontSize: 14, color: "var(--ink-mid)", margin: "0 0 6px", lineHeight: 1.5 }}>
            People, schools, plans and progress hold personal details, so only the Haaraya admin account can see them.
          </p>
          <AdminSignInForm onSignedIn={() => setNonce(n => n + 1)} />
        </div>
      )}

      {signedIn && !isStaff && (
        <div className="adash-card" style={{ marginBottom: 16 }}>
          <h5>Signed in — but not a Haaraya admin</h5>
          <p style={{ fontSize: 14, color: "var(--ink-mid)", margin: "0 0 8px", lineHeight: 1.5 }}>
            You’re signed in as <strong>{me.name}</strong>, but this account doesn’t have Haaraya admin access. If you believe this is a mistake, contact your Haaraya administrator.
          </p>
          <button className="btn btn-ghost-dark btn-sm" onClick={async () => { await window.HaarayaAuth.signOut(); setNonce(n => n + 1); }}>Sign out</button>
        </div>
      )}

      <div className="adash-kpis">
        <OpsStat label="Users" value={g(users)} note={Object.entries(usersByRole).map(([k, v]) => `${v} ${k}`).join(" · ")} denied={users && users.denied} missing={users && users.missing} />
        <OpsStat label="Children" value={g(children)} note="Reader profiles" denied={children && children.denied} missing={children && children.missing} />
        <OpsStat label="Schools" value={g(schools)} denied={schools && schools.denied} missing={schools && schools.missing} />
        <OpsStat label="Subscriptions" value={g(subs)} note={Object.entries(subsByStatus).map(([k, v]) => `${v} ${k}`).join(" · ")} denied={subs && subs.denied} missing={subs && subs.missing} />
      </div>

      <div className="adash-grid-2">
        <OpsSection title="People by role" res={users}>
          {users && users.rows && Object.entries(usersByRole).map(([role, n]) => (
            <div className="roster-row" key={role}>
              <div className="name" style={{ textTransform: "capitalize" }}>{role.replace(/_/g, " ")}</div>
              <span className="adash-pill">{n}</span>
            </div>
          ))}
        </OpsSection>
        <OpsSection title="Recent accounts" res={users}>
          {users && users.rows && users.rows.slice(0, 8).map(u => (
            <div className="roster-row" key={u.id}>
              <Avatar name={u.full_name || u.email} color="#283593" size={34} />
              <div>
                <div className="name">{u.full_name || "—"}</div>
                <div className="meta">{u.email} · {u.role}</div>
              </div>
            </div>
          ))}
        </OpsSection>
      </div>

      <div className="adash-grid-2">
        <OpsSection title="Schools" res={schools} emptyNote="No schools yet.">
          {schools && schools.rows && schools.rows.slice(0, 8).map(s => (
            <div className="roster-row" key={s.id}>
              <div>
                <div className="name">{s.name}</div>
                <div className="meta">{[s.type, s.city, s.country].filter(Boolean).join(" · ")}</div>
              </div>
            </div>
          ))}
        </OpsSection>
        <OpsSection title="Classrooms" res={classrooms} emptyNote="No classrooms yet.">
          {classrooms && classrooms.rows && classrooms.rows.slice(0, 8).map(c => (
            <div className="roster-row" key={c.id}>
              <div className="name">{c.name}</div>
              <span className="adash-pill">{((schools && schools.rows) || []).find(s => s.id === c.school_id)?.name || "School"}</span>
            </div>
          ))}
        </OpsSection>
      </div>

      <div className="adash-grid-2">
        <OpsSection title="Subscriptions" res={subs} emptyNote="No subscriptions yet.">
          <table className="adash-table" style={{ border: 0, borderRadius: 0 }}>
            <thead><tr><th>Plan</th><th>Cycle</th><th>Status</th><th>Expires</th></tr></thead>
            <tbody>
              {subs && subs.rows && subs.rows.slice(0, 8).map(s => (
                <tr key={s.id}>
                  <td style={{ textTransform: "capitalize" }}>{s.plan_type}</td>
                  <td>{s.billing_cycle || "—"}</td>
                  <td><span className={`adash-pill ${s.status === "active" ? "ok" : "warn"}`}>{s.status}</span></td>
                  <td>{s.expires_at || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </OpsSection>
        <OpsSection title="Reading progress" res={prog} emptyNote="No progress records yet.">
          {prog && prog.rows && (
            <>
              <OpsStat label="Total records" value={g(prog)} note="" />
              <div style={{ marginTop: 8 }}>
                {Object.entries(progByStatus).map(([st, n]) => (
                  <AdminBreakdownBar key={st} label={st.replace(/_/g, " ")} count={n} max={Math.max(1, ...Object.values(progByStatus))} color="#228B22" />
                ))}
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 8 }}>
                {(assigns && assigns.rows) ? `${assigns.rows.length} assignments` : ""}
              </div>
            </>
          )}
        </OpsSection>
      </div>

      <h5 style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--ink-soft)", margin: "28px 0 12px" }}>
        Reference data
      </h5>
      <div className="adash-grid-2">
        <OpsSection title="Strands" res={strands} emptyNote="No strands.">
          {strands && strands.rows && strands.rows.map(s => (
            <div className="roster-row" key={s.id}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: s.color || "#ccc" }} />
              <div className="name">{s.name}</div>
              <span className={`adash-pill ${s.is_active ? "ok" : "warn"}`}>{s.is_active ? "Live" : "Off"}</span>
            </div>
          ))}
        </OpsSection>
        <OpsSection title="Levels" res={levels} emptyNote="No levels.">
          {levels && levels.rows && levels.rows.map(l => (
            <div className="roster-row" key={l.id}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: l.badge_color || "#283593" }} />
              <div>
                <div className="name">{l.level_name}</div>
                <div className="meta">{l.level_code}{l.band ? ` · ${l.band}` : ""}</div>
              </div>
            </div>
          ))}
        </OpsSection>
      </div>

      <OpsSection title={`Odyssey${odyssey && odyssey.rows && !odyssey.denied && !odyssey.missing && !odyssey.error ? ` · ${odyssey.rows.length} books` : ""}`} res={odyssey} emptyNote="No Odyssey books in the database.">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
          {odyssey && odyssey.rows && odyssey.rows.slice(0, 24).map((b, i) => {
            const title = b.title || b.name || b.book_title || b.slug || (`Book ${b.book_number || b.number || b.id || i + 1}`);
            return (
              <div key={b.id || i} style={{ padding: "8px 10px", border: "1px solid var(--sand, #eee)", borderRadius: 8, fontSize: 13 }}>
                <strong>{title}</strong>
                {(b.stream || b.world || b.stage) && <div style={{ fontSize: 11, color: "var(--ink-soft)" }}>{[b.stream, b.world, b.stage].filter(Boolean).join(" · ")}</div>}
              </div>
            );
          })}
        </div>
      </OpsSection>

    </div>
  );
}

/* Site pages: open the real website and Gemmanti pages from the admin account. */
function AdminSiteLink({ title, note, href, onClick }) {
  const body = <><strong style={{ display: "block", fontSize: 16, marginBottom: 4 }}>{title} <span aria-hidden="true">&rarr;</span></strong><span style={{ fontSize: 13, color: "var(--ink-mid)", lineHeight: 1.4 }}>{note}</span></>;
  const st = { display: "block", textAlign: "left", padding: "14px 16px", border: "1px solid var(--d-line, #ddd)", borderRadius: 14, background: "#fff", color: "var(--ink)", textDecoration: "none", cursor: "pointer", font: "inherit" };
  return href ? <a href={href} style={st}>{body}</a> : <button type="button" onClick={onClick} style={st}>{body}</button>;
}
function AdminSiteGroup({ title, intro, children }) {
  return <div className="adash-card" style={{ marginBottom: 16 }}>
    <h5>{title}</h5>
    {intro && <p style={{ fontSize: 14, color: "var(--ink-mid)", margin: "4px 0 12px", lineHeight: 1.5 }}>{intro}</p>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>{children}</div>
  </div>;
}
function AdminSitePages({ onNavigate }) {
  const gem = v => "gemmanti/Gemmanti.html" + (v ? "?view=" + v : "");
  const test = k => { if (window.HaarayaTestSwitch) window.HaarayaTestSwitch(k); else alert("Couldn’t switch just now. Please refresh and try again."); };
  return <div className="dash-main" style={{ padding: 0 }}>
    <div className="dash-header"><div><h3>Site pages</h3><div className="sub">Open the real pages of the website and Gemmanti. Use the tabs above for people, schools, books and print records.</div></div></div>
    <AdminSiteGroup title="Gemmanti" intro="Opens Gemmanti with the Haaraya Test School and Haaraya Demo Primary classes. Choose the class at the top left. You can look at everything, but nothing is saved from the admin account.">
      <AdminSiteLink title="Class overview" note="The teacher’s first page" href={gem("")} />
      <AdminSiteLink title="Teach" note="Lesson guides for each book, with Show to class" href={gem("teach")} />
      <AdminSiteLink title="All worksheets" note="Look through every worksheet, level by level" href={gem("worksheets") + "&ws=all"} />
      <AdminSiteLink title="Worksheets" note="Students’ worksheets and marking" href={gem("worksheets")} />
      <AdminSiteLink title="Homework" note="Homework sheets and marking" href={gem("homework")} />
      <AdminSiteLink title="SPaG" note="Spelling and grammar weeks, sheets and practice" href={gem("spag")} />
      <AdminSiteLink title="Benchmarks" note="Each student’s latest Reading Benchmark" href={gem("benchmarks")} />
      <AdminSiteLink title="Students" note="Reading, spelling, logins, and Open as student" href={gem("pupils")} />
      <AdminSiteLink title="Reports" note="Class and family reports" href={gem("reports")} />
      <AdminSiteLink title="Schools" note="Turn Gemmanti on or off for each school" href={gem("schools")} />
    </AdminSiteGroup>
    <AdminSiteGroup title="Library and reading">
      <AdminSiteLink title="Library" note="All the Haaraya books" onClick={() => onNavigate("library")} />
      <AdminSiteLink title="Odyssey library" note="The Odyssey 100 Book Challenge books" onClick={() => onNavigate("odyssey-library")} />
      <AdminSiteLink title="Reading Passport" note="The passport page" onClick={() => onNavigate("passport")} />
      <AdminSiteLink title="Reading Benchmarks" note="Give a benchmark: print, show or mark on screen" href="Haaraya%20Benchmarks.html" />
    </AdminSiteGroup>
    <AdminSiteGroup title="Use a test account" intro="To mark work, set homework or save anything, switch to a Haaraya Test School account. To come back to admin afterwards, sign out and sign in with the admin account.">
      <AdminSiteLink title="Test teacher" note="Test Class · Levels 1–12, with saving" onClick={() => test("teacher")} />
      <AdminSiteLink title="Test school admin" note="The Test School’s school page" onClick={() => test("school")} />
      <AdminSiteLink title="Test parent" note="A family account" onClick={() => test("parent")} />
    </AdminSiteGroup>
    <AdminSiteGroup title="Demos" intro="What visitors see when they try the demo.">
      <AdminSiteLink title="Gemmanti demo: teacher" note="The guided teacher demo" href="gemmanti/Gemmanti.html?demo=teacher" />
      <AdminSiteLink title="Gemmanti demo: student" note="The student demo" href="gemmanti/Gemmanti.html?demo=child" />
    </AdminSiteGroup>
  </div>;
}

/* Print records: find who printed a copy from its print code (HX-…) or school code. */
function AdminPrints() {
  const [q, setQ] = React.useState(""); const [res, setRes] = React.useState(null); const [recent, setRecent] = React.useState(null);
  const cols = "code,school_code,book_code,paper,created_at,school:schools(name),user:users(full_name,email,role)";
  const sb = () => window.HaarayaSupabase;
  React.useEffect(() => {
    if (!sb()) { setRecent({ error: "The database didn't load." }); return; }
    sb().from("print_log").select(cols).order("created_at", { ascending: false }).limit(50)
      .then(r => setRecent(r.error ? { error: r.error.message } : { rows: r.data || [] }));
  }, []);
  const find = async e => {
    e && e.preventDefault();
    const t = q.trim().toUpperCase().replace(/\s+/g, ""); if (!t || !sb()) return;
    setRes({ busy: true });
    const isPrint = /^HX-?/.test(t);
    const code = isPrint ? (t.startsWith("HX-") ? t : "HX-" + t.slice(2)) : t;
    let qy = sb().from("print_log").select(cols).order("created_at", { ascending: false }).limit(200);
    qy = isPrint ? qy.eq("code", code) : qy.eq("school_code", code);
    const r = await qy;
    setRes(r.error ? { error: r.error.message } : { rows: r.data || [], term: code, isPrint });
  };
  const when = d => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const Table = ({ rows }) => <table className="adash-table">
    <thead><tr><th>Print code</th><th>School</th><th>Printed by</th><th>Book</th><th>What</th><th>When</th></tr></thead>
    <tbody>{rows.map(r => <tr key={r.code}>
      <td><b>{r.code}</b></td>
      <td>{r.school ? r.school.name : "Haaraya Education"}<div style={{ fontSize: 12, color: "var(--ink-soft)" }}>School code {r.school_code}</div></td>
      <td>{r.user ? (r.user.full_name || r.user.email) : "—"}<div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{r.user ? `${r.user.email || ""}${r.user.role ? " · " + r.user.role.replace("_", " ") : ""}` : ""}</div></td>
      <td>{r.book_code}</td><td>{({ letter: "Book, US Letter", a4: "Book, A4", "ws-pdf": "Worksheet PDF", "tg-pdf": "Teacher guide PDF", "lm-pdf": "Lesson Materials PDF", "hl-pdf": "Home Link PDF", "sw-pdf": "Spelling PDF", "shw-pdf": "Spelling homework PDF", "gw-pdf": "Grammar PDF", "ghw-pdf": "Grammar homework PDF", "sg-pdf": "SPaG teacher guide PDF" })[r.paper] || r.paper}</td><td style={{ whiteSpace: "nowrap" }}>{when(r.created_at)}</td>
    </tr>)}</tbody></table>;
  return <div>
    <div className="adash-card" style={{ marginBottom: 16 }}>
      <h5>Find a printed copy</h5>
      <p style={{ fontSize: 14, color: "var(--ink-mid)", margin: "4px 0 12px" }}>Every printed book carries a print code (for example HX-7F3K2A) in its footer, along the inner edge and on the back cover, and a school code (for example B791). Type either to see who printed it.</p>
      <form onSubmit={find} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="HX-7F3K2A or B791" aria-label="Print code or school code"
          style={{ flex: "1 1 240px", padding: "10px 14px", borderRadius: 12, border: "1px solid var(--d-line, #ddd)", font: "700 16px var(--font-body, sans-serif)", textTransform: "uppercase" }} />
        <button className="btn btn-primary" type="submit" disabled={!q.trim() || (res && res.busy)}>{res && res.busy ? "Looking…" : "Look up"}</button>
      </form>
      {res && res.error && <p style={{ color: "#B71C1C", fontWeight: 700, marginTop: 12 }}>{res.error}</p>}
      {res && res.rows && (res.rows.length
        ? <div style={{ marginTop: 14 }}><p style={{ fontWeight: 800, marginBottom: 8 }}>{res.isPrint ? `Print ${res.term}` : `${res.rows.length} ${res.rows.length === 1 ? "print" : "prints"} by school ${res.term}`}</p><Table rows={res.rows} /></div>
        : <p style={{ marginTop: 12, fontWeight: 700, color: "var(--ink-mid)" }}>No print found for {res.term}. Check the code and try again.</p>)}
    </div>
    <div className="adash-card">
      <h5>Recent prints</h5>
      {!recent && <div style={{ padding: 10, color: "var(--ink-soft)" }}>Loading…</div>}
      {recent && recent.error && <p style={{ color: "#B71C1C" }}>{recent.error}</p>}
      {recent && recent.rows && (recent.rows.length ? <Table rows={recent.rows} /> : <div style={{ padding: 10, color: "var(--ink-soft)" }}>No books printed yet.</div>)}
    </div>
  </div>;
}

function HaarayaAdminDashScreen({ onNavigate }) {
  const live = !!(window.HaarayaAdminDB && HaarayaAdminDB.ready());
  const { data: ov, loading: ovLoading, error: ovError } = useApi(() => live ? HaarayaAdminDB.overview() : null, [live]);
  const [search, setSearch] = useStateAdult("");
  const [strandF, setStrandF] = useStateAdult("");
  const [levelF, setLevelF] = useStateAdult("");
  const [kindF, setKindF] = useStateAdult("");
  const [inspect, setInspect] = useStateAdult(null);
  const [tab, setTab] = useStateAdult("site");
  const { data: rows } = useApi(
    () => live ? HaarayaAdminDB.catalogue({ search, strandUi: strandF, level: levelF, kind: kindF }) : [],
    [live, search, strandF, levelF, kindF]
  );

  const list = rows || [];
  const shown = list.slice(0, 150);
  const strandMax = ov ? Math.max(1, ...Object.values(ov.byStrand)) : 1;
  const levelMax = ov ? Math.max(1, ...Object.values(ov.byLevel)) : 1;
  const strandKeys = ov ? ADMIN_STRAND_ORDER.filter(k => ov.byStrand[k]) : [];

  return (
    <main className="nd-page role-adult" data-screen-label="Haaraya Admin Dashboard">
      <div className="nd">
        <div className="nd-top">
          <div className="nd-word"><img className="nd-seal" src="assets/odyssey-seal.png" alt="" /><img className="nd-logo" src="assets/logo-haaraya-literacy.png" alt="Haaraya Literacy" /></div>
          <nav className="nd-nav">
            <a onClick={() => onNavigate("home")}>Home</a>
            <a className={tab === "site" ? "on" : ""} onClick={() => setTab("site")}>Site pages</a>
            <a className={tab === "ops" ? "on" : ""} onClick={() => setTab("ops")}>People and schools</a>
            <a className={tab === "content" ? "on" : ""} onClick={() => setTab("content")}>Content</a>
            <a className={tab === "prints" ? "on" : ""} onClick={() => setTab("prints")}>Print records</a>
            <a onClick={() => onNavigate("library")}>Library</a>
          </nav>
          <a className="nd-gem" href="gemmanti/Gemmanti.html" title="Lessons, worksheets and full reports">Open Gemmanti <span aria-hidden="true">&rarr;</span></a>
          <div className="nd-chip">
            <Avatar name="Haaraya" color="#283593" size={40} />
            <div className="who">
              <div className="n">Haaraya</div>
              <div className="l">Admin</div>
            </div>
            <button className="btn btn-ghost-dark btn-sm" style={{ marginLeft: 10 }} onClick={async () => { if (window.HaarayaAuth) { try { await window.HaarayaAuth.signOut(); } catch (e) {} } if (window.HaarayaSession) window.HaarayaSession.signOut(); onNavigate("home"); }}>Sign out</button>
          </div>
        </div>
        <div className="dash role-adult" style={{ display: "block", background: "transparent", border: "none", boxShadow: "none", padding: 0, minHeight: 0 }}>
          {tab === "site" && <AdminSitePages onNavigate={onNavigate} />}
          {tab === "ops" && <AdminOps live={live} />}
          {tab === "prints" && <AdminPrints />}
          {tab === "content" && <div className="dash-main" style={{ padding: 0 }}>
            <div className="dash-header">
              <div>
                <h3>Haaraya content library</h3>
                <div className="sub">{ov ? `${ov.total} books, with their About pages and reading checks` : "Books, About pages and reading checks"}</div>
              </div>
            </div>

            {(ovError || !live) && <div className="adash-card" style={{ color: "#B71C1C" }}>The book list couldn’t load. Refresh the page to try again.</div>}

            <div className="adash-kpis">
              <div className="adash-kpi"><div className="lbl">Books</div><div className="num">{ov ? ov.total : "…"}</div><div className="delta">In the library</div></div>
              <div className="adash-kpi"><div className="lbl">About pages</div><div className="num">{ov ? ov.aboutPages : "…"}</div><div className="delta">{ov ? `${ov.total - ov.aboutPages} missing` : ""}</div></div>
              <div className="adash-kpi"><div className="lbl">Reading checks</div><div className="num">{ov ? ov.readingChecks : "…"}</div><div className="delta">{ov ? Object.entries(ov.kinds).map(([k, v]) => `${v} ${k}`).join(" · ") : ""}</div></div>
              <div className="adash-kpi"><div className="lbl">Coverage</div><div className="num">{ov && ov.total ? `${Math.round((Math.min(ov.aboutPages, ov.readingChecks) / ov.total) * 100)}%` : "…"}</div><div className="delta">Books with both</div></div>
            </div>

            <div className="adash-grid-2">
              <div className="adash-card">
                <h5>By strand</h5>
                {!ov && <div style={{ padding: 14, color: "var(--ink-soft)" }}>Loading…</div>}
                {ov && strandKeys.map(k => (
                  <AdminBreakdownBar key={k} label={(STRANDS[k] && STRANDS[k].name) || k} count={ov.byStrand[k]} max={strandMax} color={(STRANDS[k] && STRANDS[k].color) || "#228B22"} />
                ))}
              </div>
              <div className="adash-card">
                <h5>By level</h5>
                {!ov && <div style={{ padding: 14, color: "var(--ink-soft)" }}>Loading…</div>}
                {ov && Object.keys(ov.byLevel).map(Number).sort((a, b) => a - b).map(l => (
                  <AdminBreakdownBar key={l} label={`Level ${l}`} count={ov.byLevel[l]} max={levelMax} color="#283593" />
                ))}
              </div>
            </div>

            <h5 style={{ fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--ink-soft)", margin: "28px 0 12px" }}>
              Catalogue · {list.length} shown{list.length > 150 ? " (first 150)" : ""}
            </h5>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title or code…" style={{ flex: "1 1 220px", minWidth: 180, padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }} />
              <select value={strandF} onChange={e => setStrandF(e.target.value)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }}>
                <option value="">All strands</option>
                {ADMIN_STRAND_ORDER.map(k => <option key={k} value={k}>{(STRANDS[k] && STRANDS[k].name) || k}</option>)}
              </select>
              <select value={levelF} onChange={e => setLevelF(e.target.value)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }}>
                <option value="">All levels</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map(l => <option key={l} value={l}>Level {l}</option>)}
              </select>
              <select value={kindF} onChange={e => setKindF(e.target.value)} style={{ padding: "9px 12px", borderRadius: 8, border: "1px solid var(--sand, #ddd)", fontSize: 14 }}>
                <option value="">All checks</option>
                <option value="phonics">Phonics</option>
                <option value="comprehension">Comprehension</option>
              </select>
            </div>
            <table className="adash-table">
              <thead>
                <tr><th style={{ width: 110 }}>Code</th><th>Title</th><th>Strand</th><th>Level</th><th>Check</th><th>Content</th></tr>
              </thead>
              <tbody>
                {shown.map(r => (
                  <tr key={r.code} onClick={() => setInspect(r.code)} style={{ cursor: "pointer" }}>
                    <td style={{ fontFamily: "monospace", fontSize: 12, color: "var(--ink-soft)" }}>{r.code}</td>
                    <td><strong>{r.title || "—"}</strong></td>
                    <td>{r.strandUi ? <StrandPill strand={r.strandUi} size="sm" /> : (r.strand || "—")}</td>
                    <td>L{r.level}</td>
                    <td><span className={`adash-pill ${r.kind === "phonics" ? "info" : ""}`}>{r.kind || "—"}</span></td>
                    <td>
                      <span className={`adash-pill ${r.hasAbout ? "ok" : "warn"}`} style={{ marginRight: 4 }}>About {r.hasAbout ? "✓" : "✗"}</span>
                      <span className={`adash-pill ${r.hasQuiz ? "ok" : "warn"}`}>Quiz {r.hasQuiz ? "✓" : "✗"}</span>
                    </td>
                  </tr>
                ))}
                {list.length === 0 && !ovLoading && (
                  <tr><td colSpan={6} style={{ padding: 24, color: "var(--ink-soft)", textAlign: "center" }}>No books match these filters.</td></tr>
                )}
              </tbody>
            </table>

          </div>}
        </div>
      </div>
      {inspect && <AdminInspectDrawer code={inspect} onClose={() => setInspect(null)} />}
    </main>
  );
}

Object.assign(window, {
  TeacherDashScreen, SchoolAdminDashScreen, HaarayaAdminDashScreen,
});

/* ============================================================
   Haaraya — demo guide
   ------------------------------------------------------------
   Shown only to demo accounts (HaarayaAccess.demo()): the public
   Demo Reader / Parent / Teacher / School Admin logins and the
   pupils of the demo school.

   - Home and the role's dashboard: a banner saying the demo is
     invented, plus "Try this" cards for that role.
   - Other screens: a slim banner with a link back to the guide.
   "Got it" folds the cards away; "Demo guide" brings them back.
   ============================================================ */
const { useState: useStateDG, useEffect: useEffectDG } = React;

const DG_GEM = "gemmanti/Gemmanti.html";
const DG_CARDS = {
  teacher: [
    { t: "Your class’s reading", d: "Books finished, stamps and reading checks, student by student.", go: "teacher", anchor: "td-progress", cta: "See student progress" },
    { t: "Set a book", d: "Set a book for the whole class or chosen students, with a due date.", go: "teacher", anchor: "td-assignments", cta: "Go to assignments" },
    { t: "Who needs support", d: "Students who haven’t started yet, or are stuck at a level.", go: "teacher", anchor: "td-support", cta: "See who needs support" },
    { t: "Student logins", d: "Each student’s username and PIN, with login cards to print.", go: "teacher", anchor: "td-logins", cta: "See student logins" },
    { t: "Read a demo book", d: "One book for each level opens in the demo. Look for the Demo tag.", go: "library", cta: "Open the library" },
    { t: "Print a booklet", d: "Open a demo book and press Print book. Every print carries your school’s code.", go: "library", cta: "Choose a book" },
  ],
  school_admin: [
    { t: "Your school", d: "Classes, teachers and students at a glance.", go: "school", anchor: "sd-school", cta: "Open the school" },
    { t: "Add a class or a student", d: "Use + New class and + Add student at the top of your school page.", go: "school", anchor: "sd-school", cta: "Go to your school" },
    { t: "Student logins", d: "Usernames and PINs for the whole school, with login cards to print.", go: "school", anchor: "sd-logins", cta: "See student logins" },
    { t: "Read a demo book", d: "One book for each level opens in the demo. Look for the Demo tag.", go: "library", cta: "Open the library" },
    { t: "Print a booklet", d: "Open a demo book and press Print book. Every print carries your school’s code.", go: "library", cta: "Choose a book" },
  ],
  parent: [
    { t: "Your children", d: "Amara and Emeka: what they’ve read, their reading checks and their stamps.", go: "parent", cta: "Open the family page" },
    { t: "Read together", d: "One book for each level opens in the demo. Look for the Demo tag.", go: "library", cta: "Open the library" },
    { t: "A child’s view", d: "See the reading journey the way your child sees it.", go: "child", cta: "Open the child view" },
  ],
  child: [
    { t: "Read a book", d: "Pick a book with the Demo tag. Read it, then answer the reading check.", go: "library", cta: "Open the library" },
    { t: "Your passport", d: "Every book you finish earns a stamp in your reading passport.", go: "passport", cta: "Open my passport" },
    { t: "Your reading journey", d: "See the books you’ve read and the next ones waiting for you.", go: "child", cta: "Open my journey" },
  ],
};
/* What each role's page is and how to find your way round it. */
const DG_INTRO = {
  teacher: ["Your class", "This page shows your class: 12 students, one at each reading level. Click a student to see their reading. Use the menu at the top to set a book, see who needs support or print student logins."],
  school_admin: ["Your school", "This page shows your school’s classes, teachers and students. Add a class or a student with the buttons at the top. Student logins and login cards are at the bottom."],
  parent: ["Your family", "This page shows what Amara and Emeka have read, their reading checks and their stamps. Open the library to read a book together."],
  child: ["Your reading", "Pick a book with the Demo tag, read it, then answer the reading check. Every book you finish earns a stamp in your passport."],
};
/* Gemmanti, shown to the demo teacher and demo school admin. */
const DG_GEM_ROLES = ["teacher", "school_admin"];
const DG_GEM_POINTS = ["Lesson guides and Show to class", "Worksheets on tablet or paper", "Every child’s progress", "Reports to download", "Student logins and cards"];
function DemoGemmanti() {
  return (
    <div className="dgg dgg--strip">
      <img className="dgg-logo" src="gemmanti/assets/logo-gemmanti.png" alt="Gemmanti" />
      <div className="dgg-copy">
        <h2>Everything a Haaraya teacher needs, in one place</h2>
        <p className="dgg-lede">Lesson guides, worksheets, every child’s progress and reports.</p>
      </div>
      <a className="dgg-btn" href={DG_GEM + "?demo=teacher"}>Open Gemmanti →</a>
    </div>
  );
}

const DG_DASH = ["teacher", "school", "parent", "child", "admin"];
const DG_HOME = { teacher: "teacher", school_admin: "school", parent: "parent", child: "child" };

function dgKey(role) { return "haaraya:demo-guide:" + role; }

function DemoGuide({ role, screen, onNavigate }) {
  const [demo, setDemo] = useStateDG(() => !!(window.HaarayaAccess && window.HaarayaAccess.demo()));
  const [hidden, setHidden] = useStateDG(() => { try { return localStorage.getItem(dgKey(role)) === "1"; } catch (e) { return false; } });
  useEffectDG(() => {
    if (!window.HaarayaAccess) return;
    const on = () => setDemo(!!window.HaarayaAccess.demo());
    window.addEventListener("haaraya:access", on);
    window.HaarayaAccess.ready().then(on);
    return () => window.removeEventListener("haaraya:access", on);
  }, []);
  useEffectDG(() => { try { setHidden(localStorage.getItem(dgKey(role)) === "1"); } catch (e) { /* ignore */ } }, [role]);

  // Dashboards draw their own header (.nd-top) inside the screen: put the
  // guide just under it, not above it. Elsewhere it sits under the site nav.
  const dash = DG_DASH.includes(screen);
  const [slot, setSlot] = useStateDG(null);
  useEffectDG(() => {
    setSlot(null);
    if (!dash) return;
    let stop = false, tries = 0;
    const find = () => {
      if (stop) return;
      const top = document.querySelector(".nd-top");
      if (!top) { if (++tries > 20) setSlot("inline"); else setTimeout(find, 150); return; }
      let el = top.nextElementSibling;
      if (!el || !el.classList.contains("dg-slot")) { el = document.createElement("div"); el.className = "dg-slot"; top.after(el); }
      setSlot(el);
    };
    find();
    return () => { stop = true; };
  }, [screen, dash]);

  const cards = DG_CARDS[role];
  if (!demo || !cards || screen === "reader" || screen === "odyssey-reader") return null;
  const hide = v => { setHidden(v); try { localStorage.setItem(dgKey(role), v ? "1" : "0"); } catch (e) { /* ignore */ } };
  const full = !hidden && screen === DG_HOME[role];
  // Go to the screen, then scroll to the card's part of it once it has loaded.
  const open = c => {
    if (c.href) { window.location.href = c.href; return; }
    if (c.go !== screen) onNavigate(c.go);
    if (!c.anchor) return;
    let tries = 0;
    const find = () => {
      const el = document.getElementById(c.anchor);
      // Scroll, then once more after the page settles (lists above may still be loading).
      if (el) { el.scrollIntoView({ block: "start" }); setTimeout(() => el.scrollIntoView({ block: "start" }), 700); }
      else if (++tries < 40) setTimeout(find, 250);
    };
    setTimeout(find, 100);
  };
  if (dash && !slot) return null;

  const intro = DG_INTRO[role];
  const body = (
    <section className={"dg" + (full ? " dg--full" : "")} aria-label="Demo guide">
      <div className="dg-bar">
        <span className="dg-pill">Demo</span>
        <span className="dg-note"><b>Demo school.</b> Everything here is an example, so try anything.</span>
        {!full && <button type="button" className="dg-link" onClick={() => { hide(false); onNavigate(DG_HOME[role] || "home"); }}>Demo guide</button>}
        {full && <button type="button" className="dg-link" onClick={() => hide(true)}>Hide</button>}
      </div>
      {full && intro && (
        <div className="dg-cards">
          <h2 className="dg-title">{intro[0]}</h2>
          <p className="dg-intro">{intro[1]}</p>
          <div className="dg-chips">
            {cards.map((c, i) => (
              <button key={c.t} type="button" className="dg-chip" onClick={() => open(c)}>
                <span className="dg-num">{i + 1}</span>{c.t}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
  return <>
    {dash && slot !== "inline" ? ReactDOM.createPortal(body, slot) : body}
    {full && DG_GEM_ROLES.includes(role) && <DemoGemEnd />}
  </>;
}

/* The Gemmanti strip sits at the end of the teacher's and school admin's page,
   after the class, so it reads as the next step rather than the first thing seen. */
function DemoGemEnd() {
  const [slot, setSlot] = useStateDG(null);
  useEffectDG(() => {
    let stop = false, tries = 0, el = null;
    const find = () => {
      if (stop) return;
      const page = document.querySelector(".nd");
      if (!page) { if (++tries < 40) setTimeout(find, 150); return; }
      el = page.querySelector(":scope > .dg-end");
      if (!el) { el = document.createElement("div"); el.className = "dg-end"; page.appendChild(el); }
      setSlot(el);
    };
    find();
    return () => { stop = true; if (el && el.parentNode) el.parentNode.removeChild(el); };
  }, []);
  return slot ? ReactDOM.createPortal(<DemoGemmanti />, slot) : null;
}

window.DemoGuide = DemoGuide;

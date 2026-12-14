/* ============================================================
   Haaraya — "See how it works" tour (website, no sign-in needed)
   ------------------------------------------------------------
   Numbered popups that walk up the library, from a child's first
   sounds to a confident reader, then the Odyssey and the passport.
   Wording from HAARAYA_PHONICS_PROGRESSION_v4_2 (Kaha approved,
   14 Dec 2026). Starts from the home page button, or ?how=1.
   Each level stop opens that level's shelf and points at a book a
   visitor may open (the free samples).
   ============================================================ */
const { useState: useStateHow, useEffect: useEffectHow } = React;

const HOW_STEPS = [
  { screen: "home", at: ".hero-frame", t: "How Haaraya works",
    d: "Twelve levels take a child from their first sound to reading any book with confidence. This short tour walks up the library, one stage at a time. Every book only uses sounds and words the child has already been taught." },
  { screen: "library", params: { levelId: 1 }, book: true, part: "Level 1 · Tashi · Pink", t: "First sounds",
    d: "Children learn one sound at a time, starting with s, a, t, p, i, n, and read real books from the very first week. The first word is a. Tap a book without a lock to read one." },
  { screen: "library", params: { levelId: 2 }, book: true, part: "Levels 2 and 3 · Mataki and Hanya · Red and Yellow", t: "Building words",
    d: "Double letters, sh, ch, th and ng. Then blending longer words (jump, stop, sprint) and the long vowel sounds: ai, ee, igh, oa, ar, or." },
  { screen: "library", params: { levelId: 4 }, book: true, part: "Levels 4 to 6 · Tafiya, Kwararo and Gada · Blue to Orange", t: "Reading with meaning",
    d: "Word endings (-ed, -er, -est), magic e (cake, kite) and other spellings of the same sound. Stories, information books, folktales, poems and world stories (Duniya) sit side by side." },
  { screen: "library", params: { levelId: 7 }, book: true, part: "Levels 7 to 9 · Kwari, Tudun and Kololuwa · Turquoise to Gold", t: "Building stamina",
    d: "Trickier spellings (catch, picture, knock, eight), words learnt whole (heart, island), and the first prefixes and suffixes. Stamina books stretch reading time." },
  { screen: "library", params: { levelId: 10 }, book: true, part: "Levels 10 to 12 · Fage, Sarari and Isa · White to Brown", t: "Confident readers",
    d: "-ough words, Latin and Greek word parts (anti-, auto-, -ation), and a full review. By the end, every spelling pattern in English has been taught. The last word of the last book is and." },
  { screen: "odyssey-library", at: null, part: "Levels 13 to 15 · Ganowa, Hikima and Nasara", t: "Beyond Level 12: the Odyssey 100 Book Challenge",
    d: "Chapter books with no new teaching, building towards reading any children’s book without help. Free for everyone." },
  { screen: "passport", at: null, t: "The Reading Passport",
    d: "Every book a child finishes earns a stamp, and every level a badge. The passport is the record of their journey. To see how a teacher runs a lesson, open the Gemmanti demo from Sign in, then Explore a demo account." },
];

function HowTour({ screen, onNavigate }) {
  const [step, setStep] = useStateHow(() => { try { return /[?&]how=1\b/.test(location.search) ? 0 : null; } catch (e) { return null; } });
  const [box, setBox] = useStateHow(null);
  useEffectHow(() => {
    const on = () => setStep(0);
    window.addEventListener("haaraya:how", on);
    return () => window.removeEventListener("haaraya:how", on);
  }, []);
  const S = step == null ? null : HOW_STEPS[step];

  /* Open the step's page. */
  useEffectHow(() => { if (S) onNavigate(S.screen, S.params || {}); }, [step]);

  /* Point at the step's part of the page: for a level, the first book a visitor may open. */
  useEffectHow(() => {
    if (!S) return;
    const place = () => {
      document.querySelectorAll(".how-hl").forEach(n => n.classList.remove("how-hl"));
      const el = S.book ? document.querySelector(".tfl-card:not(.tfl-card--locked)") : S.at ? document.querySelector(S.at) : null;
      if (!el) { setBox(null); return; }
      el.classList.add("how-hl");
      const r = el.getBoundingClientRect();
      if (S.book && (r.top < 80 || r.bottom > window.innerHeight - 40) && !el.dataset.howScrolled) { el.dataset.howScrolled = "1"; el.scrollIntoView({ block: "center", behavior: "smooth" }); }
      setBox({ top: r.top, bottom: r.bottom, left: r.left, right: r.right });
    };
    place();
    const t = setInterval(place, 400);
    return () => { clearInterval(t); document.querySelectorAll(".how-hl").forEach(n => { n.classList.remove("how-hl"); delete n.dataset.howScrolled; }); };
  }, [step, screen]);

  if (!S) return null;
  const last = step === HOW_STEPS.length - 1;
  const end = () => setStep(null);
  /* Beside the book if there is room, else at the bottom of the screen. */
  let style = { left: "50%", bottom: 24, transform: "translateX(-50%)" };
  if (box && S.book) {
    if (window.innerWidth - box.right > 400) style = { left: box.right + 16, top: Math.max(80, Math.min(box.top, window.innerHeight - 300)) };
    else if (box.left > 400) style = { left: box.left - 376, top: Math.max(80, Math.min(box.top, window.innerHeight - 300)) };
  } else if (box && !S.book) style = { left: "50%", top: Math.min(box.bottom - 60, window.innerHeight - 320), transform: "translateX(-50%)" };
  return <div className="how-pop" role="dialog" aria-label={"How Haaraya works, step " + (step + 1)} style={style}>
    <div className="how-part">{S.part || "How Haaraya works"} · {step + 1} of {HOW_STEPS.length}</div>
    <h3><span className="how-num">{step + 1}</span>{S.t}</h3>
    <p>{S.d}</p>
    <div className="how-acts">
      <button type="button" className="how-skip" onClick={end}>Close</button>
      {step > 0 && <button type="button" className="how-btn ghost" onClick={() => setStep(step - 1)}>Back</button>}
      <button type="button" className="how-btn" onClick={() => last ? end() : setStep(step + 1)}>{last ? "Finish" : "Next"}</button>
    </div>
  </div>;
}

window.HowTour = HowTour;

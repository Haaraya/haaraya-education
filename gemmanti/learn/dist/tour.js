/* Gemmanti demo tour: numbered popups that follow one student, Amara (Level 4,
   Sun, Then Rain), through a lesson. The teacher teaches, Amara reads and does
   her worksheet, then the teacher marks it and sees it recorded.
   Demo only (never in the live app). Starts by itself the first time, or with
   ?tour=1; "Take the tour" starts it again. */
const TOUR_KEY = "gemmanti-tour";
const TOUR_BOOK = "TP-04-01";
const TOUR_KID = "amara";
const TOUR_SPARE = ["chidi", "TFT-05-01"]; /* already handed in, if Amara has not */

const TOUR_STEPS = [{
  who: "teacher",
  view: "overview",
  at: ".ph-h",
  part: "The teacher teaches",
  t: "Your class",
  d: "This is Mrs Adekunle’s class: 12 students, one at each reading level. We will follow one student, Amara (Level 4), through a lesson: the teacher teaches, Amara reads and does her worksheet, and the teacher marks it."
}, {
  who: "teacher",
  view: "teach",
  params: {
    code: TOUR_BOOK
  },
  at: ".tg-steps",
  part: "The teacher teaches",
  t: "Teach the lesson",
  d: "Every book comes with a lesson in eight steps, from planning to dictation. Click a step to see what to say and do. In Read the book, the teacher turns the pages with the class."
}, {
  who: "teacher",
  view: "teach",
  params: {
    code: TOUR_BOOK
  },
  at: ".ph-h .acts",
  part: "The teacher teaches",
  t: "Books and sheets for the lesson",
  d: "Print the book, download the worksheet and the teacher’s guide, or press Show to class to put the book on a projector or TV."
}, {
  who: "learner",
  view: "home",
  at: ".kid-hero",
  part: "The student learns",
  t: "Amara’s page",
  d: "Now you are Amara. This is what she sees on a tablet: the book her teacher set, and its worksheet."
}, {
  who: "learner",
  view: "reader",
  params: {
    id: TOUR_BOOK
  },
  at: null,
  part: "The student learns",
  t: "Amara reads the book",
  d: "Turn the pages with the arrows. When she reaches the end, the book counts as read and she earns a stamp."
}, {
  who: "learner",
  view: "worksheet",
  params: {
    code: TOUR_BOOK
  },
  at: null,
  part: "The student learns",
  t: "Amara does the worksheet",
  d: "Answer the questions, then press Hand in. Anything she skips is asked again before she hands in. Short of time? Press Next and we will use Chidi’s worksheet, which he has already handed in."
}, {
  who: "teacher",
  view: "worksheets",
  mark: true,
  at: ".drawer, .ws-rev, main",
  pos: "left",
  part: "The teacher marks",
  t: "The teacher marks it",
  d: "Back as the teacher. The answers are here. Mark each written answer Right, Partly or Not yet, then save. A question left blank is never marked wrong."
}, {
  who: "teacher",
  view: "reports",
  at: ".ph-h",
  part: "The teacher marks",
  t: "Recorded",
  d: "The marks go straight into the student’s record and the class reports, ready to download or print for families. That is one lesson, from teaching to record."
}];
function tourRead() {
  try {
    return JSON.parse(localStorage.getItem(TOUR_KEY)) || {};
  } catch (e) {
    return {};
  }
}
function tourWrite(v) {
  try {
    localStorage.setItem(TOUR_KEY, JSON.stringify(v));
  } catch (e) {/* ignore */}
}
function GTour() {
  const hl = useHL();
  const {
    state,
    go,
    setRole
  } = hl;
  const [step, setStep] = React.useState(() => {
    if (/[?&]tour=1\b/.test(location.search)) return 0;
    const t = tourRead();
    return t.seen ? null : 0;
  });
  const [box, setBox] = React.useState(null);
  const S = step == null ? null : TOUR_STEPS[step];

  /* Who is marked in step 7: Amara if she handed in, else Chidi. */
  const amaraIn = () => {
    const L = state.learners[TOUR_KID];
    const r = L && (L.worksheets || {})[TOUR_BOOK];
    return !!r && (r.status === "handed_in" || r.status === "reviewed");
  };

  /* Open the step's screen. */
  React.useEffect(() => {
    if (!S) {
      document.body.classList.remove("tour-on");
      return;
    }
    document.body.classList.add("tour-on");
    const p = {
      ...(S.params || {})
    };
    if (S.mark) {
      const a = amaraIn();
      p.mark = a ? TOUR_BOOK : TOUR_SPARE[1];
      p.who = a ? TOUR_KID : TOUR_SPARE[0];
    }
    if (state.role !== S.who || S.who === "learner" && state.personaId !== TOUR_KID) setRole(S.who, S.who === "learner" ? TOUR_KID : undefined);
    setTimeout(() => go(S.view, p), 0);
  }, [step]);

  /* Keep the popup next to the part of the page it talks about. */
  React.useEffect(() => {
    if (!S) return;
    let el = null,
      ticks = 0,
      scrolled = false;
    const place = () => {
      document.querySelectorAll(".tour-hl").forEach(n => n.classList.remove("tour-hl"));
      el = S.at ? S.at.split(",").map(q => document.querySelector(q.trim())).find(Boolean) : null;
      if (!el) {
        setBox(null);
        return;
      }
      el.classList.add("tour-hl");
      let r = el.getBoundingClientRect();
      /* Bring the part into view once, after the step's screen has opened. */
      if (++ticks > 1 && !scrolled && S.pos !== "left") {
        scrolled = true;
        if (r.top < 0 || Math.min(r.bottom, r.top + 200) > window.innerHeight * .55) {
          el.scrollIntoView({
            block: "start"
          });
          r = el.getBoundingClientRect();
        }
      }
      setBox({
        top: r.top,
        bottom: r.bottom,
        left: r.left,
        width: r.width,
        h: window.innerHeight
      });
    };
    place();
    const t = setInterval(place, 400);
    return () => {
      clearInterval(t);
      document.querySelectorAll(".tour-hl").forEach(n => n.classList.remove("tour-hl"));
    };
  }, [step]);
  const end = () => {
    tourWrite({
      seen: true
    });
    setStep(null);
  };
  if (!S) return /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "tour-start",
    onClick: () => setStep(0)
  }, "Take the tour");
  const last = step === TOUR_STEPS.length - 1;
  const spare = S.mark && !amaraIn();
  const text = spare ? "Amara has not handed in yet, so here is Chidi’s worksheet (Level 5, Clever Tortoise), which he handed in yesterday. Mark each written answer Right, Partly or Not yet, then save. A question left blank is never marked wrong." : S.d;

  /* Below the target if there is room, else above it, else at the bottom of the screen. */
  let style = S.at ? {
    left: "50%",
    bottom: 24,
    transform: "translateX(-50%)"
  } : {
    right: 24,
    bottom: 24
  };
  /* Phones: across the bottom, above the tabs. In a book it goes at the top, so the page arrows stay free. */
  if (window.innerWidth <= 760) {
    const tabs = document.querySelector(".mobile-tabs");
    style = S.view === "reader" ? {
      left: 12,
      right: 12,
      top: 68
    } : {
      left: 12,
      right: 12,
      bottom: tabs && tabs.offsetHeight ? tabs.offsetHeight + 10 : 12
    };
  } else if (S.pos === "left") style = {
    left: 20,
    bottom: 24
  };else if (box) {
    const left = Math.min(Math.max(16, box.left), window.innerWidth - 376);
    if (box.bottom + 230 < box.h) style = {
      top: Math.max(16, box.bottom + 12),
      left
    };else if (box.top > 250 && box.top < box.h) style = {
      top: box.top - 12,
      left,
      transform: "translateY(-100%)"
    };
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "tour-pop",
    role: "dialog",
    "aria-label": "Tour step " + (step + 1),
    style: style
  }, /*#__PURE__*/React.createElement("div", {
    className: "tour-part"
  }, S.part, " \xB7 ", step + 1, " of ", TOUR_STEPS.length), /*#__PURE__*/React.createElement("h3", null, /*#__PURE__*/React.createElement("span", {
    className: "tour-num"
  }, step + 1), S.t), /*#__PURE__*/React.createElement("p", null, text), /*#__PURE__*/React.createElement("div", {
    className: "tour-acts"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "tour-skip",
    onClick: end
  }, "Skip tour"), step > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "hl-btn ghost sm",
    onClick: () => setStep(step - 1)
  }, "Back"), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "hl-btn sm",
    onClick: () => last ? end() : setStep(step + 1)
  }, last ? "Finish" : "Next")));
}
window.GTour = GTour;
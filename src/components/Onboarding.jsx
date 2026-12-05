import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import BlurText from "./BlurText";
import ShinyText from "./ShinyText";
import GradientText from "./GradientText";
import DecryptedText from "./DecryptedText";
import CountUp from "./Counter";
import SpotlightCard from "./SpotlightCard";
import ClickSpark from "./ClickSpark";
import { GAMES } from "../data/games";
import { THEMES, CLOAKS, SPINNERS } from "../data/settings";
import { setCookie, getCookie } from "../utils/prefs";
import "../Settings.css";
import "../Onboarding.css";

const TOUR_KEY = "sumensite_tour_v1";
const TOUR_PAGES = ["/", "/games", "/apps", "/movies", "/settings"];
export const TOUR_EVENT = "sumensite:tour";

const tourDone = () => {
  try {
    return localStorage.getItem(TOUR_KEY) === "1";
  } catch {
    return false;
  }
};

const markDone = () => {
  try {
    localStorage.setItem(TOUR_KEY, "1");
  } catch {
    /* private window: the tour may show again next visit */
  }
};

const normalize = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, "");

/* ---------------------------------------------------------------- steps */

function WelcomeStep() {
  const stats = [
    { label: "Games", value: GAMES.filter((g) => g.star).length },
    { label: "Themes", value: THEMES.length },
    { label: "Tab disguises", value: CLOAKS.length },
    { label: "Loading animations", value: SPINNERS.length },
  ];
  return (
    <div className="ob-center">
      <BlurText as="h1" className="ob-title" text="Welcome to SumenSite" />
      <p className="ob-sub">
        <ShinyText text="Games, apps, movies and chat, all in one place." />
      </p>
      <p className="ob-decrypt">
        <DecryptedText
          text="A 60 second tour. Everything you need, nothing you don't."
          animateOn="view"
          sequential
          revealDirection="start"
          speed={28}
        />
      </p>
      <div className="ob-stats">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            className="ob-stat"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          >
            <CountUp
              to={s.value}
              duration={1.2}
              delay={0.6}
              className="ob-stat-num"
            />
            <span>{s.label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function LookStep() {
  const [theme, setTheme] = useState(() => {
    const saved = getCookie("theme");
    const id = saved ? decodeURIComponent(saved) : "green";
    return THEMES.some((t) => t.id === id) ? id : "green";
  });
  const [cloak, setCloak] = useState(() => {
    const saved = getCookie("cloak");
    return saved ? decodeURIComponent(saved) : "classroom";
  });

  const pickTheme = (id) => {
    setTheme(id);
    document.documentElement.dataset.theme = id;
    setCookie("theme", id);
  };

  const pickCloak = (c) => {
    setCloak(c.id);
    document.title = c.name;
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = c.favicon;
    setCookie("cloak", c.id);
  };

  return (
    <div>
      <h2 className="ob-h2">
        Make it <GradientText>yours</GradientText>
      </h2>
      <p className="ob-lead">
        Pick a colour. The whole site changes instantly, try a few.
      </p>
      <div className="ob-swatches" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            className={`ob-swatch ${theme === t.id ? "on" : ""}`}
            onClick={() => pickTheme(t.id)}
            title={t.id}
            style={{
              background: `linear-gradient(135deg, ${t.light}, ${t.text})`,
            }}
          >
            {theme === t.id && (
              <motion.i
                className="fa-solid fa-check"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              />
            )}
          </button>
        ))}
      </div>

      <p className="ob-lead ob-mt">
        Need your tab to blend in? Choose what it says in the browser tab.
      </p>
      <div className="ob-cloaks" role="radiogroup" aria-label="Tab disguise">
        {CLOAKS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={cloak === c.id}
            className={`ob-chip ${cloak === c.id ? "on" : ""}`}
            onClick={() => pickCloak(c)}
          >
            <img src={c.favicon} alt="" width="16" height="16" />
            {c.name}
          </button>
        ))}
      </div>
      <p className="ob-note">You can change both later in Settings.</p>
    </div>
  );
}

function GamesStep() {
  const queries = ["vex", "slope", "minecraft", "moto"];
  const [qi, setQi] = useState(0);
  const [typed, setTyped] = useState("");

  // type a word, hold, erase, move to the next one
  useEffect(() => {
    const word = queries[qi % queries.length];
    let timer;
    let i = 0;
    let erasing = false;
    const tick = () => {
      if (!erasing) {
        i++;
        setTyped(word.slice(0, i));
        if (i >= word.length) {
          erasing = true;
          timer = setTimeout(tick, 1500);
          return;
        }
        timer = setTimeout(tick, 150);
      } else {
        i--;
        setTyped(word.slice(0, Math.max(i, 0)));
        if (i <= 0) {
          timer = setTimeout(() => setQi((n) => n + 1), 250);
          return;
        }
        timer = setTimeout(tick, 60);
      }
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qi]);

  const playable = GAMES.filter((g) => g.star);
  const q = normalize(typed);
  const results = (q
    ? playable.filter((g) => normalize(g.name).includes(q))
    : playable
  ).slice(0, 5);

  return (
    <div>
      <h2 className="ob-h2">
        Find any game <GradientText>fast</GradientText>
      </h2>
      <p className="ob-lead">
        The Games page has a search bar that filters as you type.
      </p>

      <div className="ob-fakesearch" aria-hidden="true">
        <i className="fa-solid fa-magnifying-glass"></i>
        <span>
          {typed}
          <span className="ob-caret" />
        </span>
      </div>

      <div className="ob-tiles">
        <AnimatePresence mode="popLayout">
          {results.map((g) => (
            <motion.div
              key={g.name}
              layout
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="ob-tile"
            >
              <img src={g.image} alt="" />
              <span>{g.name}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <ul className="ob-tips">
        <li>
          <kbd>/</kbd> jumps straight to the search box, <kbd>Esc</kbd> clears it.
        </li>
        <li>
          <i className="fa-solid fa-star ob-gold"></i> Star your favourites and
          they move to the top of the page.
        </li>
        <li>
          Can&apos;t find one? Tap <b>Suggest a Game</b>, it&apos;s the first
          tile.
        </li>
      </ul>
    </div>
  );
}

function DockStep() {
  const items = [
    { id: "back", icon: "fa-u-turn-up-left", label: "Back" },
    { id: "star", icon: "fa-star", label: "Star" },
    { id: "full", icon: "fa-expand", label: "Fullscreen" },
    { id: "hide", icon: "fa-chevron-down", label: "Hide bar" },
  ];
  const [hover, setHover] = useState(-1);
  const [starred, setStarred] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [note, setNote] = useState("Try it. Hover over the bar and click the buttons.");

  const click = (id) => {
    if (id === "star") {
      setStarred((s) => !s);
      setNote(starred ? "Unstarred." : "Starred! It will be at the top of your Games page.");
    } else if (id === "hide") {
      setHidden(true);
      setNote("Bar hidden. Click the little tab to bring it back.");
    } else if (id === "full") {
      setNote("Fullscreen: the game fills your whole screen.");
    } else {
      setNote("Back takes you to the page you came from.");
    }
  };

  const scaleFor = (i) =>
    hover < 0 ? 1 : i === hover ? 1.55 : Math.abs(i - hover) === 1 ? 1.22 : 1;

  return (
    <div>
      <h2 className="ob-h2">
        The bar inside every <GradientText>game</GradientText>
      </h2>
      <p className="ob-lead">
        Open any game and a bar floats at the bottom. This one is a live demo.
      </p>

      <div className="ob-stage">
        <div className="ob-fakegame">
          <i className="fa-solid fa-gamepad-modern"></i>
          <span>your game here</span>
        </div>

        <AnimatePresence>
          {!hidden ? (
            <motion.div
              key="bar"
              className="ob-dock"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onMouseLeave={() => setHover(-1)}
            >
              {items.map((it, i) => (
                <motion.button
                  key={it.id}
                  type="button"
                  className="ob-dock-item"
                  animate={{ scale: scaleFor(i), y: hover === i ? -8 : 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(-1)}
                  onClick={() => click(it.id)}
                  aria-label={it.label}
                >
                  <i
                    className={`${
                      it.id === "star" && !starred ? "fa-regular" : "fa-solid"
                    } ${it.icon}`}
                    style={{ color: it.id === "star" && starred ? "#FFD43B" : "#fff" }}
                  ></i>
                  {hover === i && (
                    <span className="ob-dock-label">
                      {it.id === "star" && starred ? "Unstar" : it.label}
                    </span>
                  )}
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.button
              key="tab"
              type="button"
              className="ob-dock-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => {
                setHidden(false);
                setNote("Welcome back, bar.");
              }}
              aria-label="Show bar"
            >
              <i className="fa-solid fa-chevron-up"></i>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <p className="ob-note ob-live" aria-live="polite">
        {note}
      </p>
    </div>
  );
}

function AppsStep() {
  const icons = [
    "google",
    "youtube",
    "discord",
    "reddit",
    "twitch",
    "wikipedia",
    "canva",
    "khanacademy",
    "duolingo",
    "pinterest",
    "soundcloud",
    "github",
  ];
  const sites = ["wikipedia.org", "khanacademy.org", "minecraft wiki", "canva.com"];
  const [si, setSi] = useState(0);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const word = sites[si % sites.length];
    let i = 0;
    let timer;
    const type = () => {
      i++;
      setTyped(word.slice(0, i));
      timer = setTimeout(i >= word.length ? () => setSi((n) => n + 1) : type, i >= word.length ? 1600 : 90);
    };
    timer = setTimeout(type, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [si]);

  return (
    <div>
      <h2 className="ob-h2">
        Apps, sites and <GradientText>search</GradientText>
      </h2>
      <p className="ob-lead">
        The Apps page has your favourites. The search button on the home page
        opens <b>any</b> website, or searches the web if you type words.
      </p>

      <div className="ob-marquee" aria-hidden="true">
        <div className="ob-marquee-track">
          {[...icons, ...icons].map((n, i) => (
            <img key={i} src={`/appicons/${n}.png`} alt="" />
          ))}
        </div>
      </div>

      <div className="ob-fakesearch ob-mt" aria-hidden="true">
        <i className="fa-solid fa-globe"></i>
        <span>
          {typed}
          <span className="ob-caret" />
        </span>
        <em>Enter</em>
      </div>

      <ul className="ob-tips">
        <li>
          Movies live on the <b>Movies</b> page, pick one and watch.
        </li>
        <li>
          A site slow to open the first time? Give it a few seconds, the
          connection is waking up.
        </li>
      </ul>
    </div>
  );
}

function ChatStep() {
  const script = [
    { who: "Sam", text: "anyone tried Survival Race?" },
    { who: "me", text: "yep! press space again in the air to fly" },
    { who: "Alex", text: "no way, trying it now" },
  ];
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= script.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 500 : 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  return (
    <div>
      <h2 className="ob-h2">
        Talk to <GradientText>everyone</GradientText> else
      </h2>
      <p className="ob-lead">
        The chat bubble on the home page opens a live chat. Pick a name the
        first time you join.
      </p>

      <div className="ob-chat">
        <div className="ob-chat-head">
          <span>
            <i className="fa-solid fa-message-dots"></i> Chat
          </span>
          <i className="fa-solid fa-expand"></i>
        </div>
        <div className="ob-chat-body">
          <AnimatePresence>
            {script.slice(0, shown).map((m, i) => (
              <motion.div
                key={i}
                className={`ob-msg ${m.who === "me" ? "me" : ""}`}
                initial={{ opacity: 0, y: 12, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
              >
                {m.who !== "me" && <b>{m.who}</b>}
                {m.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <ul className="ob-tips">
        <li>
          Hit the <i className="fa-solid fa-expand"></i> button for a full
          screen chat, <kbd>Esc</kbd> to shrink it again.
        </li>
        <li>Keep it friendly, everyone can see what you write.</li>
      </ul>
    </div>
  );
}

function DoneStep() {
  const colors = ["#ffd43b", "#ff6b6b", "#4d7cff", "#5cf1ff", "#b36bff", "#7CFC00"];
  const bits = useRef(
    Array.from({ length: 26 }, (_, i) => ({
      x: (Math.random() - 0.5) * 520,
      y: -120 - Math.random() * 160,
      r: Math.random() * 540 - 270,
      c: colors[i % colors.length],
      d: Math.random() * 0.25,
    }))
  );

  const shortcuts = [
    ["/", "Search games"],
    ["Esc", "Clear search, leave fullscreen"],
    ["Settings ⚙", "Theme, tab disguise, loading animation"],
  ];

  return (
    <div className="ob-center">
      <div className="ob-confetti" aria-hidden="true">
        {bits.current.map((b, i) => (
          <motion.span
            key={i}
            style={{ background: b.c }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: b.x, y: [0, b.y, 220], opacity: [1, 1, 0], rotate: b.r }}
            transition={{ duration: 1.6, delay: b.d, ease: "easeOut" }}
          />
        ))}
      </div>
      <BlurText as="h1" className="ob-title" text="You're all set!" />
      <p className="ob-sub">
        <ShinyText text="That's everything. Have fun." />
      </p>
      <ul className="ob-shortcuts">
        {shortcuts.map(([k, v], i) => (
          <motion.li
            key={k}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.15 }}
          >
            <kbd>{k}</kbd>
            <span>{v}</span>
          </motion.li>
        ))}
      </ul>
      <p className="ob-note">
        Want to see this again? Settings has a <b>Replay tour</b> button.
      </p>
    </div>
  );
}

const STEPS = [
  { title: "Welcome", Component: WelcomeStep },
  { title: "Your look", Component: LookStep },
  { title: "Games", Component: GamesStep },
  { title: "Game bar", Component: DockStep },
  { title: "Apps", Component: AppsStep },
  { title: "Chat", Component: ChatStep },
  { title: "Ready", Component: DoneStep },
];

/* ---------------------------------------------------------------- tour */

function Tour({ onClose }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const dialogRef = useRef(null);
  const last = STEPS.length - 1;

  const go = useCallback(
    (to) => {
      const next = Math.max(0, Math.min(last, to));
      setDir(next >= step ? 1 : -1);
      setStep(next);
    },
    [last, step]
  );

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === "ArrowRight") {
        go(step + 1);
      } else if (e.key === "ArrowLeft") {
        go(step - 1);
      } else if (e.key === "/") {
        e.stopPropagation();
      }
    };
    // capture so page shortcuts (like "/") don't fire underneath the tour
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [go, step, onClose]);

  const { Component } = STEPS[step];

  return (
    <div
      className="ob-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="SumenSite tour"
      ref={dialogRef}
      tabIndex={-1}
    >
      <div className="ob-aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <ClickSpark>
        <motion.div
          className="ob-shell"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          <button type="button" className="ob-skip" onClick={() => onClose()}>
            Skip tour
          </button>

          <ol className="ob-stepper" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s.title} className={i < step ? "done" : i === step ? "now" : ""}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Go to ${s.title}`}
                  aria-current={i === step ? "step" : undefined}
                >
                  {i < step ? <i className="fa-solid fa-check"></i> : i + 1}
                </button>
                {i < STEPS.length - 1 && (
                  <span className="ob-line">
                    <motion.span
                      initial={false}
                      animate={{ width: i < step ? "100%" : "0%" }}
                      transition={{ duration: 0.35 }}
                    />
                  </span>
                )}
              </li>
            ))}
          </ol>

          <SpotlightCard className="ob-card" spotlightColor="rgba(255,255,255,0.10)">
            <div className="ob-content">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div
                  key={step}
                  custom={dir}
                  initial={{ opacity: 0, x: 50 * dir, filter: "blur(6px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: -50 * dir, filter: "blur(6px)" }}
                  transition={{ duration: 0.28 }}
                >
                  <Component />
                </motion.div>
              </AnimatePresence>
            </div>
          </SpotlightCard>

          <div className="ob-nav">
            <button
              type="button"
              className="ob-btn ghost"
              onClick={() => go(step - 1)}
              disabled={step === 0}
            >
              Back
            </button>
            <span className="ob-count">
              {step + 1} / {STEPS.length}
            </span>
            {step < last ? (
              <button type="button" className="ob-btn" onClick={() => go(step + 1)}>
                {step === 0 ? "Start the tour" : "Next"}
                <i className="fa-solid fa-arrow-right"></i>
              </button>
            ) : (
              <span className="ob-final">
                <button
                  type="button"
                  className="ob-btn ghost"
                  onClick={() => onClose()}
                >
                  Stay here
                </button>
                <button
                  type="button"
                  className="ob-btn"
                  onClick={() => onClose("/games")}
                >
                  Take me to the games
                  <i className="fa-solid fa-gamepad-modern"></i>
                </button>
              </span>
            )}
          </div>
        </motion.div>
      </ClickSpark>
    </div>
  );
}

/* ---------------------------------------------------------------- gate */

// Shows the tour once, on a visitor's first visit, and again on request.
export default function TourGate() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const askedThisVisit = useRef(false);

  const inFrame = window.self !== window.top;
  const onTourPage = TOUR_PAGES.includes(pathname);

  useEffect(() => {
    if (inFrame || !onTourPage || askedThisVisit.current || tourDone()) return;
    // let the page's own loading screen finish first
    const t = setTimeout(() => {
      askedThisVisit.current = true;
      setOpen(true);
    }, 2400);
    return () => clearTimeout(t);
  }, [inFrame, onTourPage]);

  useEffect(() => {
    const replay = () => {
      if (!inFrame) setOpen(true);
    };
    window.addEventListener(TOUR_EVENT, replay);
    return () => window.removeEventListener(TOUR_EVENT, replay);
  }, [inFrame]);

  const close = useCallback(
    (to) => {
      markDone();
      askedThisVisit.current = true;
      setOpen(false);
      if (typeof to === "string") navigate(to);
    },
    [navigate]
  );

  if (!open || !onTourPage) return null;
  return <Tour onClose={close} />;
}

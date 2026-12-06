import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import CountUp from "./Counter";
import { GAMES } from "../data/games";
import { THEMES, CLOAKS, SPINNERS } from "../data/settings";
import { setCookie, getCookie } from "../utils/prefs";
import "../Onboarding.css";

// Fired by the "Take the tour" buttons to replay it.
export const TOUR_EVENT = "sumensite:tour";

const TOUR_KEY = "sumensite_tour_v1";
const TOUR_PAGES = ["/", "/games", "/apps", "/movies", "/settings"];

const reduced = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const D = (n) => (reduced() ? 0 : n);

const isDone = () => {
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
    /* storage can be blocked; the tour just shows again next time */
  }
};

/* ---------- extra content inside some steps ---------- */

function Stats() {
  const stats = [
    { value: GAMES.filter((g) => !g.pinned).length, label: "Games", icon: "fa-gamepad-modern" },
    { value: THEMES.length, label: "Themes", icon: "fa-palette" },
    { value: CLOAKS.length, label: "Tab disguises", icon: "fa-mask" },
    { value: SPINNERS.length, label: "Loaders", icon: "fa-spinner" },
  ];
  return (
    <div className="tour-stats">
      {stats.map((s) => (
        <div key={s.label} className="tour-stat">
          <i className={`fa-solid ${s.icon}`}></i>
          <CountUp to={s.value} duration={1.4} delay={0.5} className="tour-stat-num" />
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

function Look() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "green"
  );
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
    <>
      <div className="tour-swatches" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            aria-label={t.label}
            title={t.label}
            className={`tour-swatch ${theme === t.id ? "on" : ""}`}
            onClick={() => pickTheme(t.id)}
            style={{ background: t.light }}
          >
            <i style={{ background: t.text }} />
          </button>
        ))}
      </div>
      <div className="tour-chips" role="radiogroup" aria-label="Tab disguise">
        {CLOAKS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={cloak === c.id}
            className={`tour-chip ${cloak === c.id ? "on" : ""}`}
            onClick={() => pickCloak(c)}
          >
            {c.name}
          </button>
        ))}
      </div>
    </>
  );
}

function GameBar() {
  const items = [
    { icon: "fa-rotate-left", label: "Back" },
    { icon: "fa-star", label: "Star" },
    { icon: "fa-expand", label: "Fullscreen" },
    { icon: "fa-chevron-down", label: "Hide bar" },
  ];
  return (
    <div className="tour-bar">
      {items.map((it) => (
        <div key={it.label} className="tour-bar-item">
          <span>
            <i className={`fa-solid ${it.icon}`}></i>
          </span>
          {it.label}
        </div>
      ))}
    </div>
  );
}

function Done() {
  return (
    <ul className="tour-keys">
      <li>
        <kbd>/</kbd> Jump to the game search
      </li>
      <li>
        <kbd>Esc</kbd> Clear the search or leave full screen
      </li>
      <li>
        <kbd>
          <i className="fa-solid fa-gear"></i>
        </kbd>{" "}
        Settings has your theme, disguise and this tour
      </li>
    </ul>
  );
}

/* ---------- the steps ---------- */

const STEPS = [
  {
    id: "welcome",
    route: "/",
    icon: "fa-solid fa-sparkles",
    title: "welcome to sumensite",
    body: "games, apps, movies and a live chat all in one spot. this tour shows you where stuff is.",
    extra: Stats,
    big: true,
  },
  {
    id: "search",
    route: "/",
    target: '[data-tour="search"]',
    icon: "fa-solid fa-magnifying-glass",
    title: "open any site",
    body: "type something or paste a link and hit enter. it opens right here.",
  },
  {
    id: "nav",
    route: "/",
    target: '[data-tour="nav"]',
    icon: "fa-solid fa-compass",
    title: "get around",
    body: "home, games, apps and movies are in this bar. the glow moves to whatever page youre on.",
  },
  {
    id: "chat",
    route: "/",
    target: '[data-tour="chat"]',
    icon: "fa-solid fa-message-dots",
    title: "live chat",
    body: "pick a name and talk to whoever is on. hit the expand button for full screen.",
  },
  {
    id: "settings",
    route: "/",
    target: '[data-tour="settings"]',
    icon: "fa-solid fa-gear",
    title: "make it yours",
    body: "settings has themes and tab disguises. try them, it changes right away.",
    extra: Look,
  },
  {
    id: "gsearch",
    route: "/games",
    target: '[data-tour="games-search"]',
    icon: "fa-solid fa-gamepad-modern",
    title: "find a game fast",
    body: "type to filter the list. press / to jump here from anywhere, esc to clear.",
  },
  {
    id: "star",
    route: "/games",
    target: ".wrapper-game .base-game:nth-child(2)",
    icon: "fa-solid fa-star",
    title: "star your faves",
    body: "hover a game and tap the star. starred games go to the top of the list.",
  },
  {
    id: "bar",
    route: "/games",
    icon: "fa-solid fa-sliders",
    title: "the bar in every game",
    body: "open a game and a bar sits at the bottom. hide it if its in the way, a little tab brings it back.",
    extra: GameBar,
  },
  {
    id: "apps",
    route: "/apps",
    target: ".wrapper-game .base-game:nth-child(2)",
    icon: "fa-solid fa-grid-2",
    title: "apps and sites",
    body: "tap an app to open it. the first one can take a few secs while the connection wakes up.",
  },
  {
    id: "done",
    route: "/apps",
    icon: "fa-solid fa-party-horn",
    title: "youre all set",
    body: "thats it. have fun.",
    extra: Done,
    big: true,
  },
];

const LAST = STEPS.length - 1;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Polls until `test()` is truthy. Resolves false on timeout or when cancelled.
const until = async (test, ms, cancelled) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (cancelled()) return false;
    if (test()) return true;
    await sleep(60);
  }
  return !!test();
};

/* ---------- placement maths ---------- */

const GAP = 18;
const EDGE = 12;
const PAD = 10;

function computeLayout(el, card) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;

  if (!el) {
    return {
      hole: { x: vw / 2, y: vh / 2, w: 0, h: 0, r: 0, ring: 0 },
      card: { x: (vw - cw) / 2, y: (vh - ch) / 2 },
    };
  }

  const r = el.getBoundingClientRect();
  const w = r.width + PAD * 2;
  const h = r.height + PAD * 2;
  const own = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 14;
  const hole = {
    x: r.left - PAD,
    y: r.top - PAD,
    w,
    h,
    r: Math.min(own + PAD, Math.min(w, h) / 2),
    ring: 1,
  };

  const cx = r.left + r.width / 2;
  const clampX = (x) => Math.max(EDGE, Math.min(vw - cw - EDGE, x));
  const clampY = (y) => Math.max(EDGE, Math.min(vh - ch - EDGE, y));
  let pos;
  if (r.bottom + PAD + GAP + ch <= vh - EDGE) {
    pos = { x: clampX(cx - cw / 2), y: r.bottom + PAD + GAP };
  } else if (r.top - PAD - GAP - ch >= EDGE) {
    pos = { x: clampX(cx - cw / 2), y: r.top - PAD - GAP - ch };
  } else if (r.right + PAD + GAP + cw <= vw - EDGE) {
    pos = { x: r.right + PAD + GAP, y: clampY(r.top + r.height / 2 - ch / 2) };
  } else if (r.left - PAD - GAP - cw >= EDGE) {
    pos = { x: r.left - PAD - GAP - cw, y: clampY(r.top + r.height / 2 - ch / 2) };
  } else {
    pos = { x: clampX(cx - cw / 2), y: vh - ch - EDGE };
  }
  return { hole, card: pos };
}

const keyOf = (L) =>
  [L.hole.x, L.hole.y, L.hole.w, L.hole.h, L.card.x, L.card.y]
    .map((n) => Math.round(n))
    .join(",");

/* ---------- the tour ---------- */

function Tour({ onClose }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [step, setStep] = useState(0);
  const s = STEPS[step];

  const rootRef = useRef(null);
  const holeRef = useRef(null);
  const cardRef = useRef(null);
  const bodyRef = useRef(null);
  const barRef = useRef(null);
  const confettiRef = useRef(null);

  const token = useRef(0);
  const target = useRef({ el: null, selector: null });
  const moving = useRef(false);
  const shown = useRef(false);
  const lastKey = useRef("");
  const tl = useRef(null);

  // While the tour is up, other page animations stay still (see utils/motion).
  useLayoutEffect(() => {
    document.documentElement.dataset.tour = "on";
    return () => {
      delete document.documentElement.dataset.tour;
    };
  }, []);

  // Start: the spotlight is a closed hole in the middle of the screen, which is
  // just a dark screen, and the card is hidden until the first step arrives.
  useLayoutEffect(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    gsap.set(holeRef.current, { x: vw / 2, y: vh / 2, width: 0, height: 0, "--ring": 0 });
    gsap.set(cardRef.current, { autoAlpha: 0, scale: 0.92, x: vw / 2, y: vh / 2 });
    gsap.from(rootRef.current, { autoAlpha: 0, duration: D(0.35) });
  }, []);

  // Glide the spotlight and the card to wherever this step points.
  const moveTo = useCallback((el, first) => {
    const hole = holeRef.current;
    const card = cardRef.current;
    if (!hole || !card) return;
    const L = computeLayout(el, card);
    lastKey.current = keyOf(L);
    tl.current?.kill();
    moving.current = true;

    const t = gsap.timeline({
      onComplete: () => {
        moving.current = false;
      },
    });
    tl.current = t;

    if (first || !shown.current) {
      // appear: place the card first, then let it pop in
      gsap.set(card, { x: L.card.x, y: L.card.y });
      t.to(card, { autoAlpha: 1, scale: 1, duration: D(0.55), ease: "back.out(1.5)" }, 0.1);
      t.to(
        hole,
        {
          x: L.hole.x,
          y: L.hole.y,
          width: L.hole.w,
          height: L.hole.h,
          borderRadius: L.hole.r,
          "--ring": L.hole.ring,
          duration: D(0.8),
          ease: "power3.inOut",
        },
        0
      );
      shown.current = true;
      return;
    }

    t.to(
      hole,
      {
        x: L.hole.x,
        y: L.hole.y,
        width: L.hole.w,
        height: L.hole.h,
        borderRadius: L.hole.r,
        "--ring": L.hole.ring,
        duration: D(0.85),
        ease: "power3.inOut",
      },
      0
    ).to(card, { x: L.card.x, y: L.card.y, duration: D(0.85), ease: "power3.inOut" }, 0.07);
  }, []);

  // Go to a step: change page if needed, wait for the target, then move.
  useEffect(() => {
    const my = ++token.current;
    const cancelled = () => token.current !== my;
    const hole = holeRef.current;
    const card = cardRef.current;

    (async () => {
      if (s.route && s.route !== window.location.pathname) {
        // leave: card shrinks away, spotlight closes to the middle
        shown.current = false;
        tl.current?.kill();
        moving.current = true;
        gsap.to(card, { autoAlpha: 0, scale: 0.94, duration: D(0.25) });
        gsap.to(hole, {
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
          width: 0,
          height: 0,
          "--ring": 0,
          duration: D(0.45),
          ease: "power3.in",
        });
        navigate(s.route);
        await until(
          () =>
            window.location.pathname === s.route &&
            !document.querySelector(".loading-screen"),
          10000,
          cancelled
        );
        if (cancelled()) return;
        await sleep(250);
      }

      let el = null;
      if (s.target) {
        await until(() => document.querySelector(s.target), 4000, cancelled);
        el = document.querySelector(s.target);
        el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      }
      if (cancelled()) return;
      target.current = { el, selector: s.target || null };
      moveTo(el, !shown.current);
    })();

    return () => {
      token.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Content swap + progress bar + card focus, on every step.
  useLayoutEffect(() => {
    const kids = bodyRef.current?.children;
    if (kids?.length) {
      gsap.fromTo(
        kids,
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: D(0.45),
          stagger: D(0.07),
          delay: D(0.22),
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        }
      );
    }
    gsap.to(barRef.current, {
      scaleX: (step + 1) / STEPS.length,
      duration: D(0.7),
      ease: "power3.out",
    });
    cardRef.current?.focus({ preventScroll: true });
  }, [step]);

  // The finale throws confetti.
  useEffect(() => {
    if (step !== LAST || reduced()) return;
    const bits = confettiRef.current?.children;
    if (!bits) return;
    const colors = ["var(--text)", "var(--light)", "#ffd43b", "#ffffff", "#ff6b6b"];
    gsap.set(bits, {
      x: 0,
      y: 0,
      autoAlpha: 1,
      rotation: () => gsap.utils.random(0, 360),
      backgroundColor: () => gsap.utils.random(colors),
    });
    gsap.to(bits, {
      x: () => gsap.utils.random(-260, 260),
      y: () => gsap.utils.random(-220, 120),
      rotation: () => gsap.utils.random(-540, 540),
      duration: () => gsap.utils.random(1.1, 1.9),
      ease: "power3.out",
      delay: 0.6,
    });
    gsap.to(bits, {
      autoAlpha: 0,
      y: "+=140",
      duration: 0.9,
      delay: 1.5,
      ease: "power1.in",
    });
  }, [step]);

  // Keep the spotlight glued to its target if the page scrolls, resizes or
  // the layout settles after the step arrived.
  useEffect(() => {
    const tick = () => {
      if (moving.current || !shown.current) return;
      const card = cardRef.current;
      const hole = holeRef.current;
      if (!card || !hole) return;
      let { el, selector } = target.current;
      if (selector && (!el || !el.isConnected)) {
        el = document.querySelector(selector);
        target.current.el = el;
      }
      const L = computeLayout(el, card);
      const k = keyOf(L);
      if (k === lastKey.current) return;
      lastKey.current = k;
      gsap.set(hole, {
        x: L.hole.x,
        y: L.hole.y,
        width: L.hole.w,
        height: L.hole.h,
        borderRadius: L.hole.r,
      });
      gsap.set(card, { x: L.card.x, y: L.card.y });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  const go = useCallback(
    (delta) => setStep((cur) => Math.max(0, Math.min(LAST, cur + delta))),
    []
  );

  const finish = useCallback(
    (to) => {
      token.current++;
      tl.current?.kill();
      gsap.to(holeRef.current, {
        width: 0,
        height: 0,
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        duration: D(0.4),
        ease: "power3.in",
      });
      gsap.to(cardRef.current, { autoAlpha: 0, scale: 0.92, duration: D(0.25) });
      gsap.to(rootRef.current, {
        autoAlpha: 0,
        duration: D(0.35),
        delay: D(0.15),
        onComplete: () => onClose(to),
      });
    },
    [onClose]
  );

  // Keyboard: arrows move, Esc leaves. Captured so the page underneath
  // never sees these keys while the tour is open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        finish();
      } else if (e.key === "ArrowRight") {
        e.stopPropagation();
        setStep((c) => Math.min(LAST, c + 1));
      } else if (e.key === "ArrowLeft") {
        e.stopPropagation();
        setStep((c) => Math.max(0, c - 1));
      } else if (e.key === "/") {
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [finish]);

  const Extra = s.extra;
  const last = step === LAST;

  return (
    <div
      className="tour"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="SumenSite tour"
    >
      <div className="tour-hole" ref={holeRef} aria-hidden="true" />

      <div
        className={`tour-card glass ${s.big ? "big" : ""}`}
        ref={cardRef}
        tabIndex={-1}
        data-path={pathname}
      >
        <div className="tour-confetti" ref={confettiRef} aria-hidden="true">
          {Array.from({ length: 44 }, (_, i) => (
            <span key={i} />
          ))}
        </div>

        <button type="button" className="tour-x" onClick={() => finish()} aria-label="Skip tour">
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div className="tour-body" ref={bodyRef} key={s.id}>
          <span className="tour-icon">
            <i className={s.icon}></i>
          </span>
          <h2 className="tour-title">{s.title}</h2>
          <p className="tour-text">{s.body}</p>
          {Extra && <Extra />}
        </div>

        <div className="tour-progress" aria-hidden="true">
          <span ref={barRef} />
        </div>

        <div className="tour-nav">
          <button
            type="button"
            className="btn ghost small"
            onClick={() => go(-1)}
            disabled={step === 0}
          >
            <i className="fa-solid fa-arrow-left"></i> Back
          </button>
          <span className="tour-count">
            {step + 1} / {STEPS.length}
          </span>
          {last ? (
            <span className="tour-final">
              <button type="button" className="btn ghost small" onClick={() => finish()}>
                Stay here
              </button>
              <button type="button" className="btn small" onClick={() => finish("/games")}>
                <i className="fa-solid fa-gamepad-modern"></i> Games
              </button>
            </span>
          ) : (
            <button type="button" className="btn small" onClick={() => go(1)}>
              {step === 0 ? "Start" : "Next"} <i className="fa-solid fa-arrow-right"></i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- when the tour opens ---------- */

export default function TourGate() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // First visit: open once the loading screen is gone and the page has settled.
  useEffect(() => {
    if (open || isDone()) return;
    if (window.self !== window.top) return; // not inside the chat iframe
    if (!TOUR_PAGES.includes(pathname)) return;

    let cancelled = false;
    let timer;
    const poll = setInterval(() => {
      if (document.querySelector(".loading-screen")) return;
      clearInterval(poll);
      timer = setTimeout(() => {
        if (!cancelled) setOpen(true);
      }, 1800);
    }, 300);

    return () => {
      cancelled = true;
      clearInterval(poll);
      clearTimeout(timer);
    };
  }, [pathname, open]);

  // Replay from the home page or Settings.
  useEffect(() => {
    const replay = () => setOpen(true);
    window.addEventListener(TOUR_EVENT, replay);
    return () => window.removeEventListener(TOUR_EVENT, replay);
  }, []);

  const close = useCallback(
    (to) => {
      markDone();
      setOpen(false);
      if (typeof to === "string") navigate(to);
    },
    [navigate]
  );

  return open ? <Tour onClose={close} /> : null;
}

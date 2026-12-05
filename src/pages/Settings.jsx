import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motionOk } from "../utils/motion";
import PageHead from "../components/PageHead";
import Navbar from "../components/Navbar";
import SpinnerPreview from "../components/SpinnerPreview";
import { TOUR_EVENT } from "../components/Onboarding";
import "../Settings.css";
import { setCookie, getCookie, usePrefs, setPref, resetPrefs } from "../utils/prefs";
import { getRecent } from "../utils/recent";
import { getStarred, saveStarred } from "../utils/starred";
import { THEMES, SPINNERS, CLOAKS } from "../data/settings";

const PANIC_SITES = [
  { url: "https://classroom.google.com", label: "Google Classroom" },
  { url: "https://docs.google.com", label: "Google Docs" },
  { url: "https://drive.google.com", label: "Google Drive" },
  { url: "https://www.google.com", label: "Google" },
];

const TILE_SIZES = [
  { id: "small", label: "Small" },
  { id: "medium", label: "Medium" },
  { id: "large", label: "Large" },
];

const keyName = (k) => (k === " " ? "Space" : k.length === 1 ? k.toUpperCase() : k);

const Row = ({ title, hint, children }) => (
  <div className="set-row">
    <div className="set-row-text">
      <strong>{title}</strong>
      {hint && <small>{hint}</small>}
    </div>
    <div className="set-row-ctl">{children}</div>
  </div>
);

const Switch = ({ on, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    className={`switch ${on ? "on" : ""}`}
    onClick={() => onChange(!on)}
  >
    <span />
  </button>
);

const Settings = () => {
  const prefs = usePrefs();
  const [recentCount, setRecentCount] = useState(() => getRecent().length);
  const [starCount, setStarCount] = useState(() => getStarred().length);
  const [capturing, setCapturing] = useState(false);
  const [armed, setArmed] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = getCookie("theme");
    const id = saved ? decodeURIComponent(saved) : "green";
    return THEMES.some((t) => t.id === id) ? id : "green";
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    setCookie("theme", theme);
  }, [theme]);

  useEffect(() => {
    window.setTheme = setTheme;
    return () => {
      delete window.setTheme;
    };
  }, []);

  const [loaderType, setLoaderType] = useState(() => {
    const saved = getCookie("loaderType");
    const id = saved ? decodeURIComponent(saved) : "FidgetSpinner";
    return SPINNERS.includes(id) ? id : "FidgetSpinner";
  });

  const [cloak, setCloak] = useState(() => {
    const saved = getCookie("cloak");
    const id = saved ? decodeURIComponent(saved) : "classroom";
    return CLOAKS.some((c) => c.id === id) ? id : "classroom";
  });

  useEffect(() => {
    const active = CLOAKS.find((c) => c.id === cloak);
    if (!active) return;

    document.title = active.name;

    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = active.favicon;

    setCookie("cloak", cloak);
  }, [cloak]);

  const [loading, setLoading] = useState(true);
  const loadingTimer = useRef(null);

  useEffect(() => {
    const handleLoad = () => {
      loadingTimer.current = setTimeout(() => setLoading(false), 1000);
    };

    if (document.readyState === "complete") handleLoad();
    else window.addEventListener("load", handleLoad);

    return () => {
      window.removeEventListener("load", handleLoad);
      clearTimeout(loadingTimer.current);
    };
  }, []);

  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const pickLoader = (type) => {
    setLoaderType(type);
    setCookie("loaderType", type);
    showToast(`Loading animation: ${type}`);
  };

  const previewLoader = () => {
    setLoading(true);
    clearTimeout(loadingTimer.current);
    loadingTimer.current = setTimeout(() => setLoading(false), 2200);
  };

  // Press-a-key capture for the panic key. Runs before every other key
  // listener so the key being chosen doesn't also trigger the jump.
  useEffect(() => {
    if (!capturing) return;
    const onKey = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key)) return;
      setCapturing(false);
      if (e.key === "Escape") return;
      setPref({ panicKey: e.key });
      showToast(`Panic key: ${keyName(e.key)}`);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [capturing]);

  const openBlank = () => {
    const w = window.open("about:blank", "_blank");
    if (!w) {
      showToast("Pop-up blocked. Allow pop-ups for this site.");
      return;
    }
    const active = CLOAKS.find((c) => c.id === cloak);
    w.document.title = active ? active.name : "Home";
    w.document.body.style.cssText = "margin:0;height:100vh;overflow:hidden;background:#1b1b1b";
    const frame = w.document.createElement("iframe");
    frame.src = window.location.origin + "/";
    frame.style.cssText = "border:0;width:100%;height:100%";
    w.document.body.appendChild(frame);
  };

  const clearRecent = () => {
    try {
      localStorage.removeItem("sumensite_recent_v1");
    } catch {
      /* nothing to clear */
    }
    setRecentCount(0);
    showToast("Recently played cleared");
  };

  const clearStars = () => {
    saveStarred([]);
    setStarCount(0);
    showToast("Starred games cleared");
  };

  const resetAll = () => {
    if (!armed) {
      setArmed(true);
      setTimeout(() => setArmed(false), 3000);
      return;
    }
    ["theme", "loaderType", "cloak"].forEach((c) => setCookie(c, "", -1));
    saveStarred([]);
    try {
      localStorage.removeItem("sumensite_recent_v1");
    } catch {
      /* nothing to clear */
    }
    resetPrefs();
    window.location.reload();
  };

  const activeTheme = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  const bodyRef = useRef(null);
  useGSAP(
    () => {
      if (loading || !motionOk()) return;
      gsap.from(".settings-col > .page-head, .settings-stack > *", {
        y: 28,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "opacity,visibility,transform",
      });
    },
    { scope: bodyRef, dependencies: [loading] }
  );

  return (
    <div className="View">
      <LoadingScreen loading={loading} loaderType={loaderType} />
      <Particles
        key={theme}
        particleCount={200}
        particleSpread={5}
        speed={0.1}
        particleBaseSize={100}
        moveParticlesOnHover={true}
        alphaParticles={false}
        disableRotation={false}
      />
      <Navbar />

      <main className="page-body" ref={bodyRef}>
        <div className="settings-col">
          <PageHead
            title="Settings"
            icon="fa-solid fa-gear"
            note="Saved on this device"
            noteIcon="fa-solid fa-floppy-disk"
          />

          <div className="settings-stack">
            <section className="set-block glass">
              <h2>
                <i className="fa-solid fa-palette"></i> Theme
              </h2>
              <div className="theme-grid" role="radiogroup" aria-label="Theme">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={theme === t.id}
                    className={`theme-opt ${theme === t.id ? "selected" : ""}`}
                    onClick={() => setTheme(t.id)}
                  >
                    <span className="theme-chip" style={{ background: t.light }}>
                      <i style={{ background: t.text }} />
                    </span>
                    <span className="theme-name">{t.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="set-block glass">
              <h2>
                <i className="fa-solid fa-sliders"></i> Display
              </h2>
              <Row title="Background particles" hint="The floating dots behind every page.">
                <Switch
                  on={prefs.particles}
                  label="Background particles"
                  onChange={(v) => setPref({ particles: v })}
                />
              </Row>
              <Row title="Animations" hint="Page entrances and hover effects.">
                <Switch
                  on={prefs.motion}
                  label="Animations"
                  onChange={(v) => setPref({ motion: v })}
                />
              </Row>
              <Row title="Game tile size" hint="How big covers are on Games and Apps.">
                <div className="seg" role="radiogroup" aria-label="Game tile size">
                  {TILE_SIZES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={prefs.tiles === t.id}
                      className={prefs.tiles === t.id ? "on" : ""}
                      onClick={() => setPref({ tiles: t.id })}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </Row>
            </section>

            <section className="set-block glass">
              <h2>
                <i className="fa-solid fa-spinner"></i> Loading animation
              </h2>
              <div className="spinner-grid" role="radiogroup" aria-label="Loading animation">
                {SPINNERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={loaderType === s}
                    className={`spinner-tile ${loaderType === s ? "selected" : ""}`}
                    onClick={() => pickLoader(s)}
                  >
                    <SpinnerPreview type={s} color={activeTheme.text} />
                    <span>{s}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="btn small" onClick={previewLoader}>
                <i className="fa-solid fa-play"></i> Preview
              </button>
            </section>
          </div>

          <div className="settings-stack">
            <section className="set-block glass">
              <h2>
                <i className="fa-solid fa-mask"></i> Tab disguise
              </h2>
              <p className="set-hint">What the browser tab says and shows.</p>
              <div className="cloak-list" role="radiogroup" aria-label="Tab disguise">
                {CLOAKS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={cloak === c.id}
                    className={`cloak-row ${cloak === c.id ? "selected" : ""}`}
                    onClick={() => setCloak(c.id)}
                  >
                    <img src={c.favicon} alt="" width="20" height="20" />
                    <span className="cloak-name">{c.name}</span>
                    <i className="fa-solid fa-circle-check"></i>
                  </button>
                ))}
              </div>
            </section>

            <section className="set-block glass">
              <h2>
                <i className="fa-solid fa-eye-slash"></i> Quick hide
              </h2>
              <Row
                title="Panic key"
                hint="One key jumps to a safe site (not while inside a game)."
              >
                <Switch
                  on={prefs.panicOn}
                  label="Panic key"
                  onChange={(v) => setPref({ panicOn: v })}
                />
              </Row>
              <Row title="Key" hint={capturing ? "Press any key, or Esc to cancel." : "Click, then press the key you want."}>
                <button
                  type="button"
                  className={`keycap ${capturing ? "listening" : ""}`}
                  onClick={() => setCapturing((c) => !c)}
                >
                  {capturing ? "Press a key" : keyName(prefs.panicKey)}
                </button>
              </Row>
              <Row title="Jump to">
                <select
                  className="set-select"
                  value={prefs.panicUrl}
                  aria-label="Panic key destination"
                  onChange={(e) => setPref({ panicUrl: e.target.value })}
                >
                  {PANIC_SITES.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </Row>
              <Row title="about:blank" hint="Opens the site inside a blank tab, so the address bar shows nothing.">
                <button type="button" className="btn small ghost" onClick={openBlank}>
                  <i className="fa-solid fa-arrow-up-right-from-square"></i> Open
                </button>
              </Row>
            </section>

            <section className="set-block glass">
              <h2>
                <i className="fa-solid fa-database"></i> Data and help
              </h2>
              <Row title="Recently played" hint={`${recentCount} saved on this device`}>
                <button
                  type="button"
                  className="btn small ghost"
                  disabled={recentCount === 0}
                  onClick={clearRecent}
                >
                  <i className="fa-solid fa-clock-rotate-left"></i> Clear
                </button>
              </Row>
              <Row title="Starred games" hint={`${starCount} starred`}>
                <button
                  type="button"
                  className="btn small ghost"
                  disabled={starCount === 0}
                  onClick={clearStars}
                >
                  <i className="fa-solid fa-star"></i> Clear
                </button>
              </Row>
              <Row title="Everything" hint="Theme, disguise, loader, display and the lists above.">
                <button
                  type="button"
                  className={`btn small ghost danger ${armed ? "armed" : ""}`}
                  onClick={resetAll}
                >
                  <i className="fa-solid fa-arrow-rotate-left"></i>{" "}
                  {armed ? "Click to confirm" : "Reset all"}
                </button>
              </Row>
              <Row title="First-visit tour" hint="Walk through SumenSite again.">
                <button
                  type="button"
                  className="btn small"
                  onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))}
                >
                  <i className="fa-solid fa-rotate-right"></i> Replay
                </button>
              </Row>
            </section>
          </div>
        </div>
      </main>

      {toast && (
        <div className="settings-toast">
          <i className="fa-solid fa-circle-check"></i> {toast}
        </div>
      )}
    </div>
  );
};

export default Settings;

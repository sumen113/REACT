import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motionOk } from "../utils/motion";
import Navbar from "../components/Navbar";
import SpinnerPreview from "../components/SpinnerPreview";
import { TOUR_EVENT } from "../components/Onboarding";
import "../Settings.css";
import { setCookie, getCookie } from "../utils/prefs";
import { THEMES, SPINNERS, CLOAKS } from "../data/settings";

const Settings = () => {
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

  const activeTheme = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  const bodyRef = useRef(null);
  useGSAP(
    () => {
      if (loading || !motionOk()) return;
      gsap.from(".settings-col > *", {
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
          <div className="page-head">
            <h1 className="page-title">
              <i className="fa-solid fa-gear"></i> Settings
            </h1>
            <span className="chip glass">
              <i className="fa-solid fa-floppy-disk"></i> Saved on this device
            </span>
          </div>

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
                  <span
                    className="theme-chip"
                    style={{ background: `linear-gradient(135deg, ${t.dark}, ${t.light})` }}
                  >
                    <i style={{ background: t.text }} />
                  </span>
                  <span className="theme-name">{t.label}</span>
                </button>
              ))}
            </div>
          </section>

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

          <section className="set-block glass">
            <h2>
              <i className="fa-solid fa-circle-play"></i> Tour
            </h2>
            <p className="set-hint">The walkthrough you saw on your first visit.</p>
            <button
              type="button"
              className="btn small"
              onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))}
            >
              <i className="fa-solid fa-rotate-right"></i> Replay tour
            </button>
          </section>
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

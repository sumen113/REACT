import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import Navbar from "../components/Navbar";
import SpotlightCard from "../components/SpotlightCard";
import ShinyText from "../components/ShinyText";
import SpinnerPreview from "../components/SpinnerPreview";
import "../Settings.css";

const setCookie = (name, value, days = 365) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; expires=${expires}; path=/; SameSite=Lax`;
};

const getCookie = (name) => {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];
};

// Colours match the [data-theme] blocks in Index.css (used for the swatches).
const THEMES = [
  { id: "green", dark: "#1a3b12", light: "#256417", text: "#32961b" },
  { id: "blue", dark: "#0f1c3f", light: "#1b3fa3", text: "#4d7cff" },
  { id: "purple", dark: "#2a0f3d", light: "#5e1fa3", text: "#b36bff" },
  { id: "red", dark: "#3d0f0f", light: "#8f1f1f", text: "#ff5c5c" },
  { id: "pink", dark: "#4b1437", light: "#a83677", text: "#ff5ccf" },
  { id: "cyan", dark: "#0a2a2f", light: "#1f8fa3", text: "#5cf1ff" },
  { id: "gray", dark: "#121212", light: "#2a2a2a", text: "#cfcfcf" },
  { id: "neon", dark: "#070012", light: "#ff007f", text: "#00f7ff" },
];

const SPINNERS = [
  "Audio",
  "Bars",
  "DNA",
  "FidgetSpinner",
  "Grid",
  "Hourglass",
  "MutatingDots",
  "ProgressBar",
  "Puff",
  "Radio",
  "ThreeDots",
  "Triangle",
  "Vortex",
];

const CLOAKS = [
  {
    id: "classroom",
    name: "Home - Classroom",
    favicon: "https://ssl.gstatic.com/classroom/favicon.png",
  },
  {
    id: "docs",
    name: "Google Docs",
    favicon:
      "https://ssl.gstatic.com/docs/documents/images/kix-favicon-2023q4.ico",
  },
  {
    id: "canva",
    name: "Home - Canva",
    favicon:
      "https://static.canva.com/domain-assets/canva/static/images/favicon-1.ico",
  },
  {
    id: "google",
    name: "Google",
    favicon:
      "https://www.gstatic.com/images/branding/searchlogo/ico/favicon.ico",
  },
];

const navIcon = (cls) => (
  <i className={cls} style={{ color: "#fff", fontSize: "200%" }}></i>
);

const NAV = [
  { icon: navIcon("fa-solid fa-house"), label: "Home", to: "/" },
  { icon: navIcon("fa-solid fa-gamepad-modern"), label: "Games", to: "/games" },
  { icon: navIcon("fa-solid fa-grid-2"), label: "Apps", to: "/apps" },
  { icon: navIcon("fa-solid fa-popcorn"), label: "Movies", to: "/movies" },
].map(({ to, ...item }) => ({
  ...item,
  onClick: () => (window.location.href = to),
}));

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

      <Navbar
        items={NAV}
        panelHeight={60}
        baseItemSize={50}
        magnification={70}
      />

      <main className="settings-scroll">
        <header className="settings-header">
          <h1>
            <ShinyText text="Settings" />
          </h1>
          <p>Saved on this device. Changes apply straight away.</p>
        </header>

        <div className="settings-grid">
          <SpotlightCard className="settings-card" spotlightColor={`${activeTheme.text}33`}>
            <h2>
              <i className="fa-solid fa-palette"></i> Theme
            </h2>
            <div className="swatch-grid" role="radiogroup" aria-label="Theme">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={theme === t.id}
                  className={`swatch ${theme === t.id ? "selected" : ""}`}
                  onClick={() => setTheme(t.id)}
                >
                  {theme === t.id && (
                    <motion.span
                      layoutId="theme-ring"
                      className="swatch-ring"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span
                    className="swatch-dot"
                    style={{
                      background: `linear-gradient(135deg, ${t.light}, ${t.text})`,
                      boxShadow: `0 0 0 4px ${t.dark}`,
                    }}
                  />
                  <span className="swatch-name">{t.id}</span>
                </button>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard className="settings-card" spotlightColor={`${activeTheme.text}33`}>
            <h2>
              <i className="fa-solid fa-mask"></i> Tab disguise
            </h2>
            <p className="card-hint">What the browser tab shows.</p>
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
                  <AnimatePresence>
                    {cloak === c.id && (
                      <motion.i
                        className="fa-solid fa-check"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                      />
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard
            className="settings-card wide"
            spotlightColor={`${activeTheme.text}33`}
          >
            <div className="card-title-row">
              <h2>
                <i className="fa-solid fa-spinner"></i> Loading animation
              </h2>
              <button type="button" className="pill-btn" onClick={previewLoader}>
                Preview
              </button>
            </div>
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
          </SpotlightCard>
        </div>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="settings-toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Settings;

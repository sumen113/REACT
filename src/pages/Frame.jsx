import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Dock from "../components/Dock";
import LoadingScreen from "../components/Loading";
import { GAMES } from "../data/games";
import { getStarred, toggleStarred } from "../utils/starred";
import {
  PROXY_ORIGIN,
  proxyUrl,
  isProxyMessage,
  PROXY_IFRAME_ALLOW,
} from "../utils/proxy";

const Frame = () => {
  const getCookie = (name) => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith(name + "="))
      ?.split("=")[1];
  };

  const [theme] = useState(() => {
    const saved = getCookie("theme");
    return saved ? decodeURIComponent(saved) : "green";
  });

  const [loaderType] = useState(() => {
    const saved = getCookie("loaderType");
    return saved ? decodeURIComponent(saved) : "FidgetSpinner";
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const cloaks = [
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

  const [cloak] = useState(() => {
    const saved = getCookie("cloak");
    return saved ? decodeURIComponent(saved) : "classroom";
  });

  useEffect(() => {
    const activeCloak = cloaks.find((c) => c.id === cloak);
    if (!activeCloak) return;

    // Set tab title
    document.title = activeCloak.name;

    // Set favicon
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = activeCloak.favicon;
  }, [cloak]);

  function goFullscreen() {
    const element = document.documentElement;

    if (element.requestFullscreen) {
      element.requestFullscreen();
    } else if (element.mozRequestFullScreen) {
      element.mozRequestFullScreen();
    } else if (element.webkitRequestFullscreen) {
      element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) {
      element.msRequestFullscreen();
    }
  }
  // ===== STAR =====
  // Which game (from the Games page) is open? Matched by its link.
  const [pageLink, setPageLink] = useState("");
  const [isStarred, setIsStarred] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  const sameLink = (a, b) => {
    try {
      return decodeURI(a) === decodeURI(b);
    } catch {
      return a === b;
    }
  };

  const game = GAMES.find((g) => g.star && g.link && sameLink(g.link, pageLink));

  useEffect(() => {
    setIsStarred(game ? getStarred().includes(game.name) : false);
  }, [game]);

  const showToast = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const handleStar = () => {
    if (!game) {
      showToast("Only games from the Games page can be starred");
      return;
    }
    const nowStarred = toggleStarred(game.name);
    setIsStarred(nowStarred);
    showToast(nowStarred ? `Starred ${game.name}` : `Unstarred ${game.name}`);
  };

  // ===== HIDE / SHOW THE BAR =====
  const [barHidden, setBarHidden] = useState(false);

  const dock = [
    {
      icon: (
        <i
          className="fa-solid fa-u-turn-up-left"
          style={{ color: "var(--ink)", fontSize: "200%" }}
        ></i>
      ),
      label: "Back",
      onClick: () => {
        if (document.referrer) {
          window.location.href = document.referrer;
        } else {
          window.location.href = "/";
        }
      },
    },
    {
      icon: (
        <i
          className={isStarred ? "fa-solid fa-star" : "fa-regular fa-star"}
          style={{
            color: isStarred ? "#FFD43B" : "var(--ink)",
            fontSize: "200%",
          }}
        ></i>
      ),
      label: isStarred ? "Unstar" : "Star",
      onClick: handleStar,
    },
    {
      icon: (
        <i
          className="fa-solid fa-expand"
          style={{ color: "var(--ink)", fontSize: "200%" }}
        ></i>
      ),
      label: "Fullscreen",
      onClick: () => goFullscreen(),
    },
    {
      icon: (
        <i
          className="fa-solid fa-chevron-down"
          style={{ color: "var(--ink)", fontSize: "200%" }}
        ></i>
      ),
      label: "Hide bar",
      onClick: () => setBarHidden(true),
    },
  ];

  const [loading, setLoading] = useState(true);
  const [src, setSrc] = useState(null); // nothing loads until we know where to go
  const [target, setTarget] = useState(null); // page to open through the proxy
  const [attempt, setAttempt] = useState(0); // 0 = first try, then retries
  const [failed, setFailed] = useState(false);

  const MAX_RETRIES = 2;
  const WAIT_FOR_GAME = Number(import.meta.env.VITE_PROXY_WAIT_MS) || 25000; // per try
  const frameStart = useRef(Date.now());
  const loaderTimer = useRef(null);
  const watchdog = useRef(null);
  const legacy = useRef(false); // proxy server too old to report progress
  const frameLoaded = useRef(false); // the iframe's own page has loaded

  const hideLoader = () => {
    // keep the loading screen up at least half a second so it doesn't flash
    const wait = Math.max(0, 500 - (Date.now() - frameStart.current));
    clearTimeout(loaderTimer.current);
    loaderTimer.current = setTimeout(() => setLoading(false), wait);
  };

  const retry = () => {
    clearTimeout(watchdog.current);
    setFailed(false);
    setLoading(true);
    frameLoaded.current = false;
    frameStart.current = Date.now();
    setAttempt((n) => n + 1);
  };

  const failOrRetry = () => {
    clearTimeout(watchdog.current);
    if (attempt < MAX_RETRIES) retry();
    else {
      setLoading(false);
      setFailed(true);
    }
  };

  // Whole-page safety net: never show the loading screen for more than 40 s
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 40000);
    return () => clearTimeout(t);
  }, []);

  // The proxy page tells us when the game has really loaded (or could not start)
  useEffect(() => {
    const onMessage = (e) => {
      if (!isProxyMessage(e)) return;
      if (e.data.status === "loaded") {
        clearTimeout(watchdog.current);
        setFailed(false);
        hideLoader();
      } else if (e.data.status === "error") {
        failOrRetry();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  });

  // No "loaded" within the time limit: try again, then give up politely
  useEffect(() => {
    if (!target) return;
    clearTimeout(watchdog.current);
    watchdog.current = setTimeout(() => {
      if (!legacy.current) failOrRetry();
    }, WAIT_FOR_GAME);
    return () => clearTimeout(watchdog.current);
  }, [target, attempt]);

  useEffect(
    () => () => {
      clearTimeout(loaderTimer.current);
      clearTimeout(watchdog.current);
    },
    []
  );

  // Ask the proxy server what it can do. Version 2 reports when a game has
  // really loaded; an older one answers 404 here and can only be judged by
  // the page load. This request also wakes the server if it was asleep.
  useEffect(() => {
    if (!target) return;
    let cancelled = false;
    fetch(`${PROXY_ORIGIN}/healthz`, { cache: "no-store" })
      .then((res) => {
        if (!cancelled && res.status === 404) {
          legacy.current = true;
          clearTimeout(watchdog.current);
          if (frameLoaded.current) hideLoader();
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [target]);

  const handleFrameLoad = () => {
    // Games hosted on this site, and older proxy servers, have nothing to
    // report: the page load is the best signal there is.
    frameLoaded.current = true;
    if (!target || legacy.current) hideLoader();
  };

  useEffect(() => {
    const updateSrcFromHash = () => {
      let hash = window.location.hash.replace("#", "").trim();

      if (!hash) {
        setSrc("/error");
        return;
      }
      setPageLink(hash);

      // Games hosted on this site load directly, without the proxy
      if (hash.startsWith("/play/")) {
        setTarget(null);
        setSrc(hash);
        return;
      }

      // Normalize input like "wikipedia.com"
      if (!/^https?:\/\//i.test(hash)) {
        hash = `https://${hash}`;
      }

      // https links go without the protocol, plain http keeps it
      const clean = /^http:\/\//i.test(hash)
        ? hash
        : hash.replace(/^https:\/\//i, "");

      setTarget(clean);
    };

    updateSrcFromHash();
    window.addEventListener("hashchange", updateSrcFromHash);

    return () => window.removeEventListener("hashchange", updateSrcFromHash);
  }, []);

  useEffect(() => {
    if (target) setSrc(proxyUrl(target, attempt));
  }, [target, attempt]);

  return (
    <div className="View">
      <LoadingScreen loading={loading} loaderType={loaderType} />
      {!barHidden && (
        <Dock
          items={dock}
          panelHeight={60}
          baseItemSize={50}
          magnification={70}
        />
      )}
      {barHidden && (
        <button
          type="button"
          className="dock-reopen"
          onClick={() => setBarHidden(false)}
          aria-label="Show bar"
          title="Show bar"
        >
          <i className="fa-solid fa-chevron-up"></i>
        </button>
      )}
      {toast && <div className="frame-toast">{toast}</div>}
      {failed && (
        <div className="proxy-fail" role="alert">
          <i className="fa-solid fa-triangle-exclamation"></i>
          <h2>This one didn't load</h2>
          <p>
            The proxy didn't answer after a few tries. It may be waking up, so
            give it a moment and try again.
          </p>
          <div className="proxy-fail-actions">
            <button type="button" className="btn" onClick={retry}>
              <i className="fa-solid fa-rotate-right"></i> Try again
            </button>
            <a className="btn ghost" href="/">
              <i className="fa-solid fa-house"></i> Home
            </a>
          </div>
        </div>
      )}
      {src && (
        <iframe
          key={attempt}
          src={src}
          onLoad={handleFrameLoad}
          title="Fullscreen Iframe"
          className="fullscreen-iframe"
          allow={PROXY_IFRAME_ALLOW}
          allowFullScreen
        />
      )}
    </div>
  );
};

export default Frame;

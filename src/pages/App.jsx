import { useRef, useState, useEffect, useLayoutEffect } from "react";
import Navbar from "../components/Navbar";
import { GAMES } from "../data/games";
import { getStarred } from "../utils/starred";
import { TOUR_EVENT } from "../components/Onboarding";
import { THEMES } from "../data/settings";
import SearchBar from "../components/Searchbar";
import CountUp from "../components/Counter";
import LoadingScreen from "../components/Loading";
import DecryptedText from "../components/DecryptedText";
import Particles from "../components/Particles";

import useGlobalDailyCounter from "../components/UseGlobalDailyCounter";

const gameLink = (link) =>
  link.startsWith("http") || link.startsWith("/play/") ? `/frame#${link}` : link;

const App = () => {
  const [iframeSrc, setIframeSrc] = useState(null);
  const [iframeLoading, setIframeLoading] = useState(false);
  const iframeTimeoutRef = useRef(null);
  const iframeStartTimeRef = useRef(0);

  const [sactive, satActive] = useState(false);
  const chatRef = useRef(null);
  const chatFrameRef = useRef(null);
  const [chatFull, setChatFull] = useState(false);

  useEffect(() => {
    function handleClickOutside(e) {
      // While the chat fills the screen, clicks on its edge shouldn't close it
      if (chatFull) return;
      if (chatRef.current && !chatRef.current.contains(e.target)) {
        satActive(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [chatFull]);

  // The chat (an iframe) asks this page to make it full screen
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== chatFrameRef.current?.contentWindow) return;
      if (e.data?.type === "chat-expand") setChatFull(!!e.data.expanded);
    };
    const onKey = (e) => {
      if (e.key === "Escape" && chatFull) {
        setChatFull(false);
        chatFrameRef.current?.contentWindow?.postMessage(
          { type: "chat-collapse" },
          window.location.origin
        );
      }
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", onKey);
    };
  }, [chatFull]);

  const viewsToday = useGlobalDailyCounter();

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

  useEffect(() => {
    if (!iframeSrc) return;

    iframeStartTimeRef.current = Date.now();
    setIframeLoading(true);

    iframeTimeoutRef.current = setTimeout(() => {
      setIframeLoading(false);
      iframeTimeoutRef.current = null;
    }, 8000);

    return () => {
      if (iframeTimeoutRef.current) {
        clearTimeout(iframeTimeoutRef.current);
        iframeTimeoutRef.current = null;
      }
    };
  }, [iframeSrc]);


  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const handleLoad = () => {
      setTimeout(() => setLoading(false), 2000);
    };

    if (document.readyState === "complete") handleLoad();
    else window.addEventListener("load", handleLoad);

    return () => window.removeEventListener("load", handleLoad);
  }, []);

  const starredGames = (() => {
    const names = getStarred();
    return GAMES.filter((g) => !g.pinned && names.includes(g.name)).slice(0, 8);
  })();

  return (
    <div className="View">
      <LoadingScreen loading={loading} loaderType={loaderType} />
      <Particles
        particleCount={70}
        particleSpread={6}
        speed={0.05}
        particleBaseSize={70}
        moveParticlesOnHover={false}
        alphaParticles={true}
        disableRotation={false}
        particleColors={[(THEMES.find((t) => t.id === theme) ?? THEMES[0]).ink]}
      />
      <Navbar />

      <main className="home">
        <div className="home-inner">
          <h1 className="home-title">
            <DecryptedText
              text="sumensite is back??"
              speed={75}
              maxIterations={10}
              animateOn="both"
              revealDirection="start"
              sequential={true}
            />
          </h1>
          <p className="home-note">
            <CountUp
              from={0}
              to={viewsToday}
              separator=","
              direction="up"
              duration={1.2}
              delay={1}
            />{" "}
            visits today
          </p>

          <SearchBar setIframeSrc={setIframeSrc} />

          <section className="home-stars">
            <h2>Your starred games</h2>
            {starredGames.length > 0 ? (
              <div className="star-row">
                {starredGames.map((g) => (
                  <a key={g.name} href={gameLink(g.link)} title={g.name}>
                    <img src={g.image} alt={g.name} />
                  </a>
                ))}
              </div>
            ) : (
              <p>
                Star a game on the Games page and it shows up here, one click
                from the front door.
              </p>
            )}
          </section>

          <button
            type="button"
            className="link-btn"
            onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))}
          >
            Take the tour again
          </button>
        </div>
      </main>

      <div
        ref={chatRef}
        className={`chatb ${sactive ? "active" : ""} ${chatFull ? "full" : ""}`}
        onClick={() => {
          if (!chatFull) satActive((prev) => !prev);
        }}
      >
        <iframe
          ref={chatFrameRef}
          src="/chat"
          className="chatiframe"
          title="chat"
        />
        <i className="fa-solid fa-message-dots chati"></i>
        <span className="chat-label">Chat</span>
      </div>

      

      {iframeSrc && (
        <>
          <LoadingScreen loading={iframeLoading} loaderType={loaderType} />

          <iframe
            src={iframeSrc}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              position: "absolute",
              inset: 0,
              zIndex: 900,
            }}
            onLoad={() => {
              const elapsed = Date.now() - iframeStartTimeRef.current;
              const remaining = Math.max(8000 - elapsed, 0);

              setTimeout(() => {
                setIframeLoading(false);
              }, remaining);
            }}
            title="Proxy View"
          />
        </>
      )}
    </div>
  );
};

export default App;

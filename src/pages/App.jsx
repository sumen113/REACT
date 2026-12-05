import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motionOk } from "../utils/motion";
import Navbar from "../components/Navbar";
import { GAMES } from "../data/games";
import { getStarred } from "../utils/starred";
import { TOUR_EVENT } from "../components/Onboarding";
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

  const homeRef = useRef(null);
  useGSAP(
    () => {
      if (loading || !motionOk()) return;
      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
        },
      });
      tl.from(".home .chip", { y: 22, autoAlpha: 0, duration: 0.55 }, 0.5)
        .from(".home-search", { y: 26, autoAlpha: 0, scale: 0.96, duration: 0.65 }, 0.6)
        .from(".home-jump > *", { y: 22, autoAlpha: 0, stagger: 0.09, duration: 0.5 }, 0.8)
        .from(".home-stars, .link-btn", { y: 22, autoAlpha: 0, stagger: 0.12, duration: 0.5 }, 1);
    },
    { scope: homeRef, dependencies: [loading], revertOnUpdate: true }
  );

  const starredGames = (() => {
    const names = getStarred();
    return GAMES.filter((g) => !g.pinned && names.includes(g.name)).slice(0, 8);
  })();

  return (
    <div className="View">
      <LoadingScreen loading={loading} loaderType={loaderType} />
      <Particles
        particleCount={200}
        particleSpread={5}
        speed={0.1}
        particleBaseSize={100}
        moveParticlesOnHover={true}
        alphaParticles={false}
        disableRotation={false}
      />
      <Navbar />

      <main className="home" ref={homeRef}>
        <h1 className="home-title" data-tour="title">
          <DecryptedText
            key={loading ? "wait" : "go"}
            text="sumensite is back??"
            speed={75}
            maxIterations={10}
            animateOn="both"
            revealDirection="start"
            sequential={true}
          />
        </h1>

        <span className="chip glass">
          <i className="fa-solid fa-eye"></i>
          <span>
            <CountUp
              from={0}
              to={viewsToday}
              separator=","
              direction="up"
              duration={1.2}
              delay={1}
            />{" "}
            visits today
          </span>
        </span>

        <SearchBar setIframeSrc={setIframeSrc} />

        <nav className="home-jump" aria-label="Browse">
          <Link className="jump-card glass" to="/games">
            <span className="jump-icon"><i className="fa-solid fa-gamepad-modern"></i></span>
            <span className="jump-text">
              <strong>Games</strong>
              <small>Play right in your browser</small>
            </span>
          </Link>
          <Link className="jump-card glass" to="/apps">
            <span className="jump-icon"><i className="fa-solid fa-grid-2"></i></span>
            <span className="jump-text">
              <strong>Apps</strong>
              <small>Music, video, chat and more</small>
            </span>
          </Link>
          <Link className="jump-card glass" to="/movies">
            <span className="jump-icon"><i className="fa-solid fa-popcorn"></i></span>
            <span className="jump-text">
              <strong>Movies</strong>
              <small>Watch movies and shows</small>
            </span>
          </Link>
        </nav>

        <section className="home-stars glass" data-tour="stars">
          <h2>
            <i className="fa-solid fa-star"></i> Your starred games
          </h2>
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
              Star a game on the Games page and it shows up here, one click from
              the front door.
            </p>
          )}
        </section>

        <button
          type="button"
          className="link-btn"
          onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))}
        >
          <i className="fa-solid fa-circle-play"></i> Take the tour
        </button>
      </main>

      <div
        ref={chatRef}
        data-tour="chat"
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

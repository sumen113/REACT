import { useRef, useState, useEffect, useLayoutEffect, useCallback } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { motionOk } from "../utils/motion";
import Navbar from "../components/Navbar";
import { getRecent, addRecent, recentHref } from "../utils/recent";
import { TOUR_EVENT } from "../components/Onboarding";
import SearchBar from "../components/Searchbar";
import CountUp from "../components/Counter";
import LoadingScreen from "../components/Loading";
import DecryptedText from "../components/DecryptedText";
import Particles from "../components/Particles";

import useGlobalDailyCounter from "../components/UseGlobalDailyCounter";

gsap.registerPlugin(Flip);

const App = () => {
  const [iframeSrc, setIframeSrc] = useState(null);
  const [iframeLoading, setIframeLoading] = useState(false);
  const iframeTimeoutRef = useRef(null);
  const iframeStartTimeRef = useRef(0);

  const [sactive, satActive] = useState(false);
  const chatRef = useRef(null);
  const chatFrameRef = useRef(null);
  const [chatFull, setChatFull] = useState(false);

  // The chat button grows into the chat panel (and back) with GSAP Flip:
  // note where it is now, change the state, and the layout effect below
  // animates from the old box to the new one.
  const flipState = useRef(null);
  const flipChat = useCallback((change) => {
    flipState.current =
      chatRef.current && motionOk()
        ? Flip.getState(chatRef.current, { props: "borderRadius,backgroundColor" })
        : null;
    change();
  }, []);

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    const el = chatRef.current;
    if (!state || !el) return;
    el.classList.add("flipping");
    Flip.from(state, {
      duration: 0.65,
      ease: "power3.inOut",
      scale: false,
      props: "borderRadius,backgroundColor",
      onComplete: () => el.classList.remove("flipping"),
    });
    if (sactive && chatFrameRef.current) {
      gsap.fromTo(
        chatFrameRef.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4, delay: 0.35, clearProps: "opacity,visibility" }
      );
    }
  }, [sactive, chatFull]);

  useEffect(() => {
    function handleClickOutside(e) {
      // While the chat fills the screen, clicks on its edge shouldn't close it
      if (chatFull) return;
      if (chatRef.current && !chatRef.current.contains(e.target)) {
        flipChat(() => satActive(false));
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [chatFull, flipChat]);

  // The chat (an iframe) asks this page to make it full screen
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.source !== chatFrameRef.current?.contentWindow) return;
      if (e.data?.type === "chat-expand") flipChat(() => setChatFull(!!e.data.expanded));
    };
    const onKey = (e) => {
      if (e.key === "Escape" && chatFull) {
        flipChat(() => setChatFull(false));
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
  }, [chatFull, flipChat]);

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
        .from(".home-recent h2, .link-btn", { y: 22, autoAlpha: 0, stagger: 0.12, duration: 0.5 }, 0.8)
        .from(".star-row a", { scale: 0.6, autoAlpha: 0, stagger: 0.06, duration: 0.45, ease: "back.out(1.6)" }, 0.95);
    },
    { scope: homeRef, dependencies: [loading], revertOnUpdate: true }
  );

  const [recent] = useState(getRecent);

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
        <div className="home-inner">
        <div className="home-hero">
        <h1 className="home-title" data-tour="title">
          <DecryptedText
            key={loading ? "wait" : "go"}
            text="sumensite"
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

        <button
          type="button"
          className="link-btn"
          onClick={() => window.dispatchEvent(new Event(TOUR_EVENT))}
        >
          <i className="fa-solid fa-circle-play"></i> retake the tutorial?
        </button>
        </div>

        <section className="home-recent" data-tour="recent">
          <h2>
            <i className="fa-solid fa-clock-rotate-left"></i> Recently played
          </h2>
          {recent.length > 0 ? (
            <div className="star-row">
              {recent.map((r) => (
                <a
                  key={r.name}
                  href={recentHref(r)}
                  target={r.newTab ? "_blank" : undefined}
                  rel={r.newTab ? "noopener noreferrer" : undefined}
                  title={r.name}
                  onClick={() => addRecent(r)}
                >
                  <img src={r.image} alt={r.name} />
                </a>
              ))}
            </div>
          ) : (
            <p>you haven't used a single game/app yet</p>
          )}
        </section>
        </div>
      </main>

      <div
        ref={chatRef}
        data-tour="chat"
        className={`chatb ${sactive ? "active" : ""} ${chatFull ? "full" : ""}`}
        onClick={() => {
          if (!chatFull) flipChat(() => satActive((prev) => !prev));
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

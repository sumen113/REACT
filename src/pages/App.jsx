import { useRef, useState, useEffect, useLayoutEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { motionOk } from "../utils/motion";
import Navbar from "../components/Navbar";
import { useActiveCount } from "../components/presence";
import { UPDATES } from "../data/updates";
import { DISCORD_URL } from "../components/DiscordPopup";
import { getRecent, addRecent, recentHref } from "../utils/recent";
import { TOUR_EVENT } from "../components/Onboarding";
import SearchBar from "../components/Searchbar";
import CountUp from "../components/Counter";
import LoadingScreen from "../components/Loading";
import DecryptedText from "../components/DecryptedText";
import Particles from "../components/Particles";

import useGlobalDailyCounter from "../components/UseGlobalDailyCounter";
import { useCloak } from "../utils/cloak";
import { isProxyMessage, PROXY_IFRAME_ALLOW } from "../utils/proxy";

gsap.registerPlugin(Flip);

const App = () => {
  const [iframeSrc, setIframeSrc] = useState(null);
  const [iframeLoading, setIframeLoading] = useState(false);
  const iframeTimeoutRef = useRef(null);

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
  const active = useActiveCount();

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

  useCloak();

  // the proxy browser tells us when it is up, so the loader goes away then
  // (never waits more than 8 s, and never flashes away in under 0.9 s)
  useEffect(() => {
    if (!iframeSrc) return;

    const started = Date.now();
    let done = false;
    setIframeLoading(true);

    const finish = () => {
      if (done) return;
      done = true;
      iframeTimeoutRef.current = setTimeout(
        () => setIframeLoading(false),
        Math.max(900 - (Date.now() - started), 0)
      );
    };
    const onMessage = (e) => {
      if (!isProxyMessage(e)) return;
      const status = e.data.status;
      if (status === "ui" || status === "loaded" || status === "error") finish();
      else if (status === "close") setIframeSrc(null);
    };
    window.addEventListener("message", onMessage);
    const cap = setTimeout(finish, 8000);

    return () => {
      done = true;
      clearTimeout(cap);
      if (iframeTimeoutRef.current) clearTimeout(iframeTimeoutRef.current);
      iframeTimeoutRef.current = null;
      window.removeEventListener("message", onMessage);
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
        .from(".star-row > *", { scale: 0.6, autoAlpha: 0, stagger: 0.06, duration: 0.45, ease: "back.out(1.6)" }, 0.95)
        .from(".home-more", { y: 18, autoAlpha: 0, duration: 0.7 }, 1.1);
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

        <div className="chip-row">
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
          {active !== null && (
            <span className="chip glass" title="people on the site right now">
              <i className="live-dot" aria-hidden="true"></i>
              <span>{active} active now</span>
            </span>
          )}
        </div>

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
          {recent.length === 0 && <p>you havent played anything yet</p>}
          <div className="star-row">
            {Array.from({ length: 8 }, (_, i) => {
              const r = recent[i];
              return r ? (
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
              ) : (
                <Link key={`empty-${i}`} to="/games" className="slot-empty" aria-label="Find a game">
                  <i className="fa-solid fa-plus"></i>
                </Link>
              );
            })}
          </div>
        </section>
        </div>

        <section className="home-more" aria-label="Discord and updates">
          <div className="more-card glass more-discord">
            <div className="more-icon">
              <i className="fa-brands fa-discord"></i>
            </div>
            <div className="more-text">
              <h2>join the discord</h2>
              <p>view all the unblocked links, give suggestions and see updates first</p>
            </div>
            <a className="more-join" href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
              join
            </a>
          </div>
          <div className="more-card glass more-new">
            <h2>
              <i className="fa-solid fa-sparkles"></i> whats new
            </h2>
            <ul>
              {UPDATES.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>
        </section>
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
            allow={PROXY_IFRAME_ALLOW}
            allowFullScreen
            title="Proxy View"
          />
        </>
      )}
    </div>
  );
};

export default App;

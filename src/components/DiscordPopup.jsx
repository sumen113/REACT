import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "../DiscordPopup.css";

export const DISCORD_URL = "https://discord.gg/f3nPXUMyD2";

const KEY = "sumensite_discord_v1";
const TOUR_KEY = "sumensite_tour_v1";
const LATER_MS = 3 * 864e5; // "maybe later" waits 3 days
const PAGES = ["/", "/games", "/apps", "/movies"];

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
};
const write = (value) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* storage blocked: it just shows again next visit */
  }
};
const tourDone = () => {
  try {
    return localStorage.getItem(TOUR_KEY) === "1";
  } catch {
    return true;
  }
};
const due = () => {
  const s = read();
  if (s.joined) return false;
  return !s.later || Date.now() - s.later > LATER_MS;
};

// A small card that asks people to join the discord. It waits until the
// loading screen and the first-visit tour are gone, and only shows once a
// visit. "join" never shows it again, "maybe later" waits a few days.
export default function DiscordPopup() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const shown = useRef(false);
  const joinRef = useRef(null);

  useEffect(() => {
    if (shown.current || open || !due()) return;
    if (window.self !== window.top) return; // not inside the chat / proxy frames
    if (!PAGES.includes(pathname)) return;

    let cancelled = false;
    let timer;
    const poll = setInterval(() => {
      if (document.querySelector(".loading-screen, .tour")) return;
      if (!tourDone()) return;
      clearInterval(poll);
      timer = setTimeout(() => {
        if (cancelled || shown.current) return;
        // the tour (or something else) may have opened in the meantime
        if (document.querySelector(".tour")) return;
        shown.current = true;
        setOpen(true);
      }, 3500);
    }, 400);

    return () => {
      cancelled = true;
      clearInterval(poll);
      clearTimeout(timer);
    };
  }, [pathname, open]);

  useEffect(() => {
    if (!open) return;
    joinRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") later();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const later = () => {
    write({ ...read(), later: Date.now() });
    setOpen(false);
  };
  const joined = () => {
    write({ ...read(), joined: true });
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="dc-wrap" role="presentation" onClick={later}>
      <div
        className="dc-card glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dc-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="dc-x" aria-label="Close" onClick={later}>
          <i className="fa-solid fa-xmark"></i>
        </button>
        <div className="dc-icon">
          <i className="fa-brands fa-discord"></i>
        </div>
        <h2 id="dc-title">come hang in the discord</h2>
        <p>
          new games, updates and sneak peeks show up there first. you can also
          tell me what to add next.
        </p>
        <div className="dc-actions">
          <a
            ref={joinRef}
            className="dc-join"
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={joined}
          >
            join the server
          </a>
          <button type="button" className="dc-later" onClick={later}>
            maybe later
          </button>
        </div>
      </div>
    </div>
  );
}

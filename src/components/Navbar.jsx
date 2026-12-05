import { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import gsap from "gsap";

const TABS = [
  { to: "/", label: "Home", icon: "fa-solid fa-house" },
  { to: "/games", label: "Games", icon: "fa-solid fa-gamepad-modern" },
  { to: "/apps", label: "Apps", icon: "fa-solid fa-grid-2" },
  { to: "/movies", label: "Movies", icon: "fa-solid fa-popcorn" },
];

// Remembered between pages so the highlight slides from the old tab to the new one.
let lastSpot = null;
let introPlayed = false;

const reduced = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function Navbar() {
  const { pathname } = useLocation();
  const wrapRef = useRef(null);
  const pillRef = useRef(null);
  const indRef = useRef(null);

  useLayoutEffect(() => {
    const pill = pillRef.current;
    const ind = indRef.current;
    if (!pill || !ind) return;

    const place = (animate) => {
      const active = pill.querySelector('a[aria-current="page"]');
      if (!active) {
        gsap.to(ind, { autoAlpha: 0, duration: animate ? 0.25 : 0 });
        lastSpot = null;
        return;
      }
      const to = { x: active.offsetLeft, width: active.offsetWidth };
      if (animate && lastSpot && !reduced()) {
        gsap.fromTo(
          ind,
          { ...lastSpot, autoAlpha: 1 },
          { ...to, autoAlpha: 1, duration: 0.6, ease: "power3.inOut" }
        );
      } else {
        gsap.set(ind, { ...to, autoAlpha: 1 });
      }
      lastSpot = to;
    };

    place(true);

    // Fonts and window size change the tab widths, so keep the highlight on its tab.
    const ro = new ResizeObserver(() => place(false));
    ro.observe(pill);

    if (!introPlayed && !reduced()) {
      introPlayed = true;
      gsap.from(wrapRef.current, {
        y: -40,
        autoAlpha: 0,
        duration: 0.7,
        ease: "power3.out",
      });
    }
    introPlayed = true;

    return () => ro.disconnect();
  }, [pathname]);

  const here = (to) => (pathname === to ? "page" : undefined);

  return (
    <>
      <div className="nav-wrap" ref={wrapRef}>
        <nav className="nav-pill glass" ref={pillRef} aria-label="Pages" data-tour="nav">
          <span className="nav-ind" ref={indRef} aria-hidden="true" />
          {TABS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              aria-current={here(t.to)}
              aria-label={t.label}
              data-tour={`nav-${t.label.toLowerCase()}`}
            >
              <i className={t.icon}></i>
              <span>{t.label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <Link
        to="/settings"
        className="nav-gear glass"
        aria-label="Settings"
        aria-current={here("/settings")}
        data-tour="settings"
      >
        <i className="fa-solid fa-gear"></i>
      </Link>
    </>
  );
}

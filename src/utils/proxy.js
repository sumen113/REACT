// Everything the site knows about the proxy (the base-sum server on Koyeb).
// Set VITE_PROXY_ORIGIN at build time to point somewhere else.
export const PROXY_ORIGIN =
  import.meta.env.VITE_PROXY_ORIGIN ||
  "https://ashamed-lucilia-ffsdsefe-ef618c65.koyeb.app";

export const PROXY_BASE = `${PROXY_ORIGIN}/#`;

// `target` is the page to open, e.g. "example.com/game". A retry adds a
// throwaway query so the browser loads the proxy page fresh.
export const proxyUrl = (target, attempt = 0) =>
  attempt > 0
    ? `${PROXY_ORIGIN}/?r=${attempt}#${target}`
    : `${PROXY_BASE}${target}`;

// The home search opens the proxy as a small browser (tabs, address bar,
// back, forward, reload, full screen) in the site's colours.
export const browserUrl = (target) => {
  const root = typeof document !== "undefined" ? document.documentElement : null;
  const theme =
    (typeof document !== "undefined" &&
      document.cookie
        .split("; ")
        .find((r) => r.startsWith("theme="))
        ?.split("=")[1]) ||
    root?.dataset.theme ||
    "green";
  const motion = root?.dataset.motion === "off" ? "off" : "on";
  return `${PROXY_ORIGIN}/?ui=browser&theme=${encodeURIComponent(
    decodeURIComponent(theme)
  )}&motion=${motion}#${target}`;
};

// The proxy page posts { source: "sumen-proxy", status } to its parent:
// "booting" (page is up), "warm" (ready, no game opened), "loaded" (the game
// page has loaded), "ui" (the browser view is drawn), "close" (the home button
// in the browser view was pressed) or "error" (it could not start).
export const isProxyMessage = (e) =>
  e.origin === PROXY_ORIGIN && e.data && e.data.source === "sumen-proxy";

export const PROXY_IFRAME_ALLOW =
  "autoplay; fullscreen; gamepad; clipboard-read; clipboard-write; pointer-lock; keyboard-map";

let warmed = false;

// Wakes the proxy server (Koyeb puts idle instances to sleep) and has it
// install its service worker and cache its scripts, so the first game opens
// fast. Runs once, in the background, after the page has settled.
export function warmProxy() {
  if (warmed || typeof window === "undefined" || window.top !== window) return;
  if (navigator.connection && navigator.connection.saveData) return;
  warmed = true;

  fetch(`${PROXY_ORIGIN}/healthz`, { mode: "no-cors", cache: "no-store" }).catch(
    () => {}
  );

  const start = () => {
    const frame = document.createElement("iframe");
    frame.src = `${PROXY_ORIGIN}/#warm`;
    frame.title = "proxy warm-up";
    frame.tabIndex = -1;
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText =
      "position:fixed;left:-9999px;width:1px;height:1px;border:0;opacity:0;pointer-events:none";

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.removeEventListener("message", onMessage);
      setTimeout(() => frame.remove(), 500);
    };
    const onMessage = (e) => {
      if (
        isProxyMessage(e) &&
        e.source === frame.contentWindow &&
        (e.data.status === "warm" || e.data.status === "error")
      )
        finish();
    };
    window.addEventListener("message", onMessage);
    setTimeout(finish, 30000);
    document.body.appendChild(frame);
  };

  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 2500));
  idle(start, { timeout: 5000 });
}

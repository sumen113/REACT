import { useEffect, useRef } from "react";
import { getPrefs } from "../utils/prefs";
import { openInBlank } from "../utils/blank";

// "Always open in about:blank": the first click or key press on a visit opens
// the site in a blank tab and sends this tab to the safe site. (Browsers only
// allow a new tab from a click, so it can't happen on load.) It only reads the
// setting when the page loads, so switching it on in Settings doesn't throw
// you out mid-click; it applies from the next visit.
export default function BlankLauncher() {
  const armed = useRef(getPrefs().blank);

  useEffect(() => {
    if (!armed.current) return;
    if (window.top !== window) return; // already inside the blank tab
    const events = ["pointerdown", "keydown"];
    const go = (e) => {
      if (e.type === "keydown" && ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      events.forEach((n) => window.removeEventListener(n, go, true));
      if (openInBlank()) window.location.replace(getPrefs().panicUrl);
    };
    events.forEach((n) => window.addEventListener(n, go, true));
    return () => events.forEach((n) => window.removeEventListener(n, go, true));
  }, []);

  return null;
}

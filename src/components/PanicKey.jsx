import { useEffect } from "react";
import { usePrefs } from "../utils/prefs";

// One key that jumps straight to a safe page. Listens on every SumenSite page
// (a game running inside the frame keeps the keyboard, so it can't hear it).
export default function PanicKey() {
  const { panicOn, panicKey, panicUrl } = usePrefs();

  useEffect(() => {
    if (!panicOn) return;
    const onKey = (e) => {
      if (e.key !== panicKey || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      window.location.replace(panicUrl);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panicOn, panicKey, panicUrl]);

  return null;
}

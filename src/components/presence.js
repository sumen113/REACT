// "people on the site right now".
//
// Every open tab of the site writes a timestamp to presence/<id> in the chat
// database every 25 s (and removes it when the tab closes). Anyone with a
// timestamp from the last 75 s counts as active. This runs on every page, so
// it doesn't matter which one people are on.
import { useEffect, useState } from "react";

const BEAT_MS = 25000;
const FRESH_MS = 75000;

const sessionId = () => {
  try {
    let id = sessionStorage.getItem("sumensite_sid");
    if (!id) {
      id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      sessionStorage.setItem("sumensite_sid", id);
    }
    return id;
  } catch {
    return Math.random().toString(36).slice(2, 12);
  }
};

const load = () =>
  Promise.all([import("firebase/database"), import("./ChatFirebase")]);

// Put this once near the top of the app.
export function usePresenceBeat() {
  useEffect(() => {
    // not inside the chat or other frames, or each person would count twice
    if (window.self !== window.top) return;

    let dead = false;
    let timer;
    const id = sessionId();

    // wait a moment so the page itself gets the bandwidth first
    const start = setTimeout(
      () =>
        load()
      .then(([db, { chatDb }]) => {
        if (dead) return;
        const me = db.ref(chatDb, "presence/" + id);
        const beat = () =>
          db.set(me, db.serverTimestamp()).catch((err) => {
            console.warn("presence unavailable:", err?.message);
            clearInterval(timer);
          });
        db.onDisconnect(me).remove().catch(() => {});
        beat();
        timer = setInterval(beat, BEAT_MS);
        // when a tab comes back from the background, check in right away
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden) beat();
        });
      })
      .catch(() => {}),
      2500
    );

    return () => {
      dead = true;
      clearTimeout(start);
      clearInterval(timer);
    };
  }, []);
}

// How many people are active right now (null until we know, or if it isn't
// available).
export function useActiveCount() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    let off = () => {};
    let dead = false;
    let offset = 0;
    let latest = null;
    let tick;

    const recount = () => {
      if (!latest) return;
      const now = Date.now() + offset;
      const n = Object.values(latest).filter(
        (t) => typeof t === "number" && now - t < FRESH_MS
      ).length;
      setCount(Math.max(n, 1));
    };

    load()
      .then(([db, { chatDb }]) => {
        if (dead) return;
        const offs = db.onValue(db.ref(chatDb, ".info/serverTimeOffset"), (s) => {
          offset = s.val() || 0;
          recount();
        });
        const list = db.onValue(
          db.ref(chatDb, "presence"),
          (s) => {
            latest = s.val() || {};
            recount();
          },
          () => setCount(null)
        );
        off = () => {
          offs();
          list();
        };
        // people drop off even when nothing new arrives
        tick = setInterval(recount, 15000);
      })
      .catch(() => {});

    return () => {
      dead = true;
      off();
      clearInterval(tick);
    };
  }, []);

  return count;
}

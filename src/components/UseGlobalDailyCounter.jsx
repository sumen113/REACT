import { useEffect, useState } from "react";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "./Firebase";
import { getTodayResetUTC } from "./GetResetTime";

export default function useGlobalDailyCounter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const ref = doc(db, "counters", "viewsToday");
        const snap = await getDoc(ref);

        const lastReset = snap.data()?.lastReset || 0;
        const resetTime = getTodayResetUTC();

        let current = snap.data()?.count || 0;
        if (lastReset < resetTime) {
          current = 0;
          await updateDoc(ref, { count: 0, lastReset: resetTime });
        }

        // increment() is atomic, so two visitors at once are both counted
        await updateDoc(ref, { count: increment(1) });

        if (!cancelled) setCount(current + 1);
      } catch (err) {
        // Offline or blocked: the counter just stays at 0
        console.warn("View counter unavailable:", err?.message);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  return count;
}

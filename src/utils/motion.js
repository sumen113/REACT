import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// Page entrances stay still while the tour is open so its spotlight can
// measure the real, settled layout.
export const motionOk = () =>
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches &&
  !document.documentElement.dataset.tour &&
  document.documentElement.dataset.motion !== "off";

// Page title block slides in once the loading screen is gone, then the tiles
// follow in a quick wave. `key` changes (a new search) replay only the tiles.
export function usePageEntrance(scopeRef, ready, key = "") {
  useGSAP(
    () => {
      if (!ready || !motionOk()) return;
      gsap.from(".page-head > *", {
        y: -18,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "opacity,visibility,transform",
      });
    },
    { scope: scopeRef, dependencies: [ready], revertOnUpdate: true }
  );

  useGSAP(
    () => {
      if (!ready || !motionOk()) return;
      const tiles = gsap.utils.toArray(".base-game").slice(0, 36);
      gsap.from(tiles, {
        y: 30,
        scale: 0.92,
        autoAlpha: 0,
        duration: 0.5,
        stagger: { each: 0.025, from: "start" },
        ease: "back.out(1.4)",
        clearProps: "opacity,visibility,transform",
      });
    },
    { scope: scopeRef, dependencies: [ready, key], revertOnUpdate: true }
  );
}

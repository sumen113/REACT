// Small cookie helpers shared by Settings and the first-time tour.
export const setCookie = (name, value, days = 365) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; expires=${expires}; path=/; SameSite=Lax`;
};

export const getCookie = (name) => {
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];
};

// ---- Device preferences (particles, animations, tile size, panic key) ----
import { useEffect, useState } from "react";

const PREFS_KEY = "sumensite_prefs_v1";
export const PREF_EVENT = "sumensite:prefs";

export const DEFAULT_PREFS = {
  particles: true,
  bgStyle: "dots", // dots | network | grid | ripples | stars
  motion: true,
  tiles: "medium",
  panicOn: false,
  panicKey: "`",
  panicUrl: "https://classroom.google.com",
  blank: false, // open in an about:blank tab on the first click of a visit
};

export const getPrefs = () => {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") };
  } catch {
    return { ...DEFAULT_PREFS };
  }
};

// Puts the prefs that CSS cares about on <html>.
export const applyPrefs = (p = getPrefs()) => {
  document.documentElement.dataset.motion = p.motion ? "on" : "off";
  document.documentElement.dataset.tiles = p.tiles;
};

export const setPref = (patch) => {
  const next = { ...getPrefs(), ...patch };
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the change lasts until reload */
  }
  applyPrefs(next);
  window.dispatchEvent(new Event(PREF_EVENT));
  return next;
};

export const resetPrefs = () => {
  try {
    localStorage.removeItem(PREFS_KEY);
  } catch {
    /* nothing to clear */
  }
  applyPrefs();
  window.dispatchEvent(new Event(PREF_EVENT));
};

export function usePrefs() {
  const [prefs, setPrefs] = useState(getPrefs);
  useEffect(() => {
    const sync = () => setPrefs(getPrefs());
    window.addEventListener(PREF_EVENT, sync);
    return () => window.removeEventListener(PREF_EVENT, sync);
  }, []);
  return prefs;
}

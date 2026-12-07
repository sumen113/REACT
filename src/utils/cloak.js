// The tab disguise (title + icon). One place, so every page uses the same list.
import { useEffect } from "react";
import { CLOAKS } from "../data/settings";
import { getCookie } from "./prefs";

export const savedCloakId = () => {
  const saved = getCookie("cloak");
  return saved ? decodeURIComponent(saved) : "classroom";
};

export const applyCloak = (id = savedCloakId()) => {
  const active = CLOAKS.find((c) => c.id === id);
  if (!active) return;
  document.title = active.name;
  let link = document.querySelector("link[rel='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = active.favicon;
};

// Call once at the top of a page component.
export const useCloak = () => {
  useEffect(() => {
    applyCloak();
  }, []);
};

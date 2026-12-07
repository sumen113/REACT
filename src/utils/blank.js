// Opens SumenSite inside an about:blank tab, so the address bar shows nothing.
import { CLOAKS } from "../data/settings";
import { savedCloakId } from "./cloak";

export function openInBlank() {
  const w = window.open("about:blank", "_blank");
  if (!w) return null;
  const active = CLOAKS.find((c) => c.id === savedCloakId());
  w.document.title = active ? active.name : "Home";
  if (active) {
    const icon = w.document.createElement("link");
    icon.rel = "icon";
    icon.href = active.favicon;
    w.document.head.appendChild(icon);
  }
  w.document.body.style.cssText = "margin:0;height:100vh;overflow:hidden;background:#1b1b1b";
  const frame = w.document.createElement("iframe");
  frame.src = window.location.origin + "/";
  frame.allow = "autoplay; fullscreen; gamepad; clipboard-read; clipboard-write";
  frame.allowFullscreen = true;
  frame.style.cssText = "border:0;width:100%;height:100%";
  w.document.body.appendChild(frame);
  return w;
}

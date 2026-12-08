import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@fontsource-variable/quicksand";
import App from "./pages/App.jsx";
const Games = lazy(() => import("./pages/Games.jsx"));
const Apps = lazy(() => import("./pages/Apps.jsx"));
const Movies = lazy(() => import("./pages/Movies.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Frame = lazy(() => import("./pages/Frame.jsx"));
const Error = lazy(() => import("./pages/404.jsx"));
const Chat = lazy(() => import("./pages/Chat.jsx"));
import TourGate from "./components/Onboarding.jsx";
import PanicKey from "./components/PanicKey.jsx";
import BlankLauncher from "./components/BlankLauncher.jsx";
import DiscordPopup from "./components/DiscordPopup.jsx";
import Presence from "./components/Presence.jsx";
import { applyPrefs } from "./utils/prefs";
import { warmProxy } from "./utils/proxy";

applyPrefs();

// Once the home page has settled, fetch the other pages' code and wake the
// proxy up in the background so the next click is instant.
window.addEventListener("load", () => {
  setTimeout(() => {
    import("./pages/Games.jsx");
    import("./pages/Apps.jsx");
    import("./pages/Frame.jsx");
    warmProxy();
  }, 1200);
});

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter>
    <TourGate />
    <PanicKey />
    <BlankLauncher />
    <DiscordPopup />
    <Presence />
    <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/games" element={<Games />} />
      <Route path="/apps" element={<Apps />} />
      <Route path="/movies" element={<Movies />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/frame" element={<Frame />} />
      <Route path="/Chat" element={<Chat />} />


      <Route path="*" element={<Error />} />
    </Routes>
    </Suspense>
  </BrowserRouter>
);

import { useState, useEffect, useLayoutEffect } from "react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import { proxyUrl, isProxyMessage, PROXY_IFRAME_ALLOW } from "../utils/proxy";
import Navbar from "../components/Navbar";

const Movies = () => {
  const getCookie = (name) => {
    return document.cookie
      .split("; ")
      .find((row) => row.startsWith(name + "="))
      ?.split("=")[1];
  };

  const [theme] = useState(() => {
    const saved = getCookie("theme");
    return saved ? decodeURIComponent(saved) : "green";
  });

  const [loaderType] = useState(() => {
    const saved = getCookie("loaderType");
    return saved ? decodeURIComponent(saved) : "FidgetSpinner";
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const cloaks = [
    {
      id: "classroom",
      name: "Home - Classroom",
      favicon: "https://ssl.gstatic.com/classroom/favicon.png",
    },
    {
      id: "docs",
      name: "Google Docs",
      favicon:
        "https://ssl.gstatic.com/docs/documents/images/kix-favicon-2023q4.ico",
    },
    {
      id: "canva",
      name: "Home - Canva",
      favicon:
        "https://static.canva.com/domain-assets/canva/static/images/favicon-1.ico",
    },
    {
      id: "google",
      name: "Google",
      favicon:
        "https://www.gstatic.com/images/branding/searchlogo/ico/favicon.ico",
    },
  ];

  const [cloak] = useState(() => {
    const saved = getCookie("cloak");
    return saved ? decodeURIComponent(saved) : "classroom";
  });

  useEffect(() => {
    const activeCloak = cloaks.find((c) => c.id === cloak);
    if (!activeCloak) return;

    // Set tab title
    document.title = activeCloak.name;

    // Set favicon
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = activeCloak.favicon;
  }, [cloak]);

  // The movies page is its own site (S-Movies). It takes the colour theme
  // and animation setting from here so it looks like the rest of SumenSite.
  const [src] = useState(() => {
    const motion = document.documentElement.dataset.motion === "off" ? "off" : "on";
    return proxyUrl(`s-movies1.vercel.app/?theme=${encodeURIComponent(theme)}&motion=${motion}`);
  });

  // Hide the loader as soon as the proxy says the page is up (never wait
  // longer than 6 s, and never flash it away in under 0.9 s).
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const started = Date.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setTimeout(() => setLoading(false), Math.max(900 - (Date.now() - started), 0));
    };
    const onMessage = (e) => {
      if (isProxyMessage(e) && (e.data.status === "loaded" || e.data.status === "error")) finish();
    };
    window.addEventListener("message", onMessage);
    const cap = setTimeout(finish, 6000);
    return () => {
      done = true;
      clearTimeout(cap);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return (
    <div className="View">
      <LoadingScreen loading={loading} loaderType={loaderType} />

      <Particles
        particleCount={200}
        particleSpread={5}
        speed={0.1}
        particleBaseSize={100}
        moveParticlesOnHover={true}
        alphaParticles={false}
        disableRotation={false}
      />
      <Navbar />
      <iframe
        src={src}
        allow={PROXY_IFRAME_ALLOW}
        allowFullScreen
        title="Movies"
        className="al-fullscreen-iframe"
      />
    </div>
  );
};

export default Movies;

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import { usePageEntrance } from "../utils/motion";
import Navbar from "../components/Navbar";
import Select from "../components/Selector";
import PageHead from "../components/PageHead";
import { useCloak } from "../utils/cloak";

const Apps = () => {
  const setCookie = (name, value, days = 365) => {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
  };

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

  useCloak();


  const initialApps = [
    {
      name: "Suggest an App",
      image: "/appicons/suggest.png",
      link: "https://tally.so/r/yPJDzx",
      star: false,
      newTab: true,
      pinned: true,
    },
    {
      name: "Google(unblocked)",
      image: "/appicons/google.png",
      link: "https://google.com",
      star: true,
    },
    {
      name: "ChatGPT",
      image: "/appicons/chatgpt.png",
      link: "https://chatgpt.com",
      star: true,
    },
    {
      name: "YouTube",
      image: "/appicons/youtube.png",
      link: "https://www.youtube.com",
      star: true,
    },
    {
      name: "Tiktok",
      image: "/appicons/tiktok.png",
      link: "https://www.tiktok.com",
      star: true,
    },
    {
      name: "Twitch",
      image: "/appicons/twitch.png",
      link: "https://www.twitch.tv/",
      star: true,
    },
    {
      name: "Instagram",
      image: "/appicons/instagram.png",
      link: "https://www.instagram.com/",
      star: true,
    },
    {
      name: "Netflix",
      image: "/appicons/netflix.png",
      link: "https://www.netflix.com",
      star: true,
    },
    {
      name: "Crunchyroll",
      image: "/appicons/crunchyroll.png",
      link: "https://www.crunchyroll.com/",
      star: true,
    },
    {
      name: "Wordle",
      image: "/appicons/wordle.jpg",
      link: "https://www.nytimes.com/games/wordle/index.html",
      star: true,
    },
    {
      name: "Discord",
      image: "/appicons/discord.png",
      link: "https://discord.com/app",
      star: true,
    },
    {
      name: "Reddit",
      image: "/appicons/reddit.png",
      link: "https://www.reddit.com",
      star: true,
    },
    {
      name: "Pinterest",
      image: "/appicons/pinterest.png",
      link: "https://www.pinterest.com",
      star: true,
    },
    {
      name: "X (Twitter)",
      image: "/appicons/x.png",
      link: "https://x.com",
      star: true,
    },
    {
      name: "SoundCloud",
      image: "/appicons/soundcloud.png",
      link: "https://soundcloud.com",
      star: true,
    },
    {
      name: "DuckDuckGo",
      image: "/appicons/duckduckgo.png",
      link: "https://duckduckgo.com",
      star: true,
    },
    {
      name: "Wikipedia",
      image: "/appicons/wikipedia.png",
      link: "https://www.wikipedia.org",
      star: true,
    },
    {
      name: "Khan Academy",
      image: "/appicons/khanacademy.png",
      link: "https://www.khanacademy.org",
      star: true,
    },
    {
      name: "Quizlet",
      image: "/appicons/quizlet.png",
      link: "https://quizlet.com",
      star: true,
    },
    {
      name: "Duolingo",
      image: "/appicons/duolingo.png",
      link: "https://www.duolingo.com",
      star: true,
    },
    {
      name: "Canva",
      image: "/appicons/canva.png",
      link: "https://www.canva.com",
      star: true,
    },
    {
      name: "Photopea",
      image: "/appicons/photopea.png",
      link: "https://www.photopea.com",
      star: true,
    },
    {
      name: "GitHub",
      image: "/appicons/github.png",
      link: "https://github.com",
      star: true,
    },
    {
      name: "Snapchat",
      image: "/appicons/snapchat.png",
      link: "https://web.snapchat.com",
      star: true,
    },
    {
      name: "Spotify",
      image: "/appicons/spotify.png",
      link: "https://open.spotify.com",
      star: true,
    },
    {
      name: "Prime Video",
      image: "/appicons/primevideo.png",
      link: "https://www.primevideo.com",
      star: true,
    },
    {
      name: "Apple Music",
      image: "/appicons/applemusic.png",
      link: "https://music.apple.com",
      star: true,
    },
    {
      name: "YouTube Music",
      image: "/appicons/youtubemusic.png",
      link: "https://music.youtube.com",
      star: true,
    },
    {
      name: "WhatsApp",
      image: "/appicons/whatsapp.png",
      link: "https://web.whatsapp.com",
      star: true,
    },
    {
      name: "Telegram",
      image: "/appicons/telegram.png",
      link: "https://web.telegram.org",
      star: true,
    },
    {
      name: "Facebook",
      image: "/appicons/facebook.png",
      link: "https://www.facebook.com",
      star: true,
    },
    {
      name: "Messenger",
      image: "/appicons/messenger.png",
      link: "https://www.messenger.com",
      star: true,
    },
    {
      name: "Gmail",
      image: "/appicons/gmail.png",
      link: "https://mail.google.com",
      star: true,
    },
    {
      name: "Google Classroom",
      image: "/appicons/googleclassroom.png",
      link: "https://classroom.google.com",
      star: true,
    },
    {
      name: "Google Drive",
      image: "/appicons/googledrive.png",
      link: "https://drive.google.com",
      star: true,
    },
    {
      name: "Google Docs",
      image: "/appicons/googledocs.png",
      link: "https://docs.google.com",
      star: true,
    },
    {
      name: "Google Maps",
      image: "/appicons/googlemaps.png",
      link: "https://maps.google.com",
      star: true,
    },
    {
      name: "Google Translate",
      image: "/appicons/googletranslate.png",
      link: "https://translate.google.com",
      star: true,
    },
    {
      name: "Gemini",
      image: "/appicons/googlegemini.png",
      link: "https://gemini.google.com",
      star: true,
    },
    {
      name: "Perplexity",
      image: "/appicons/perplexity.png",
      link: "https://www.perplexity.ai",
      star: true,
    },
    {
      name: "Claude",
      image: "/appicons/claude.png",
      link: "https://claude.ai",
      star: true,
    },
    {
      name: "Figma",
      image: "/appicons/figma.png",
      link: "https://www.figma.com",
      star: true,
    },
    {
      name: "Scratch",
      image: "/appicons/scratch.png",
      link: "https://scratch.mit.edu",
      star: true,
    },
    {
      name: "Stack Overflow",
      image: "/appicons/stackoverflow.png",
      link: "https://stackoverflow.com",
      star: true,
    },
    {
      name: "Replit",
      image: "/appicons/replit.png",
      link: "https://replit.com",
      star: true,
    },
    {
      name: "CodePen",
      image: "/appicons/codepen.png",
      link: "https://codepen.io",
      star: true,
    },
    {
      name: "Notion",
      image: "/appicons/notion.png",
      link: "https://www.notion.so",
      star: true,
    },
    {
      name: "Quora",
      image: "/appicons/quora.png",
      link: "https://www.quora.com",
      star: true,
    },
    {
      name: "Medium",
      image: "/appicons/medium.png",
      link: "https://medium.com",
      star: true,
    },
    {
      name: "IMDb",
      image: "/appicons/imdb.png",
      link: "https://www.imdb.com",
      star: true,
    },
    {
      name: "Steam",
      image: "/appicons/steam.png",
      link: "https://store.steampowered.com",
      star: true,
    },
    {
      name: "Roblox",
      image: "/appicons/roblox.png",
      link: "https://www.roblox.com",
      star: true,
    },
    {
      name: "Kick",
      image: "/appicons/kick.png",
      link: "https://kick.com",
      star: true,
    },
    {
      name: "Chess.com",
      image: "/appicons/chessdotcom.png",
      link: "https://www.chess.com",
      star: true,
    },
    {
      name: "Lichess",
      image: "/appicons/lichess.png",
      link: "https://lichess.org",
      star: true,
    },
    {
      name: "Bluesky",
      image: "/appicons/bluesky.png",
      link: "https://bsky.app",
      star: true,
    },
    {
      name: "Threads",
      image: "/appicons/threads.png",
      link: "https://www.threads.net",
      star: true,
    },
    {
      name: "Internet Archive",
      image: "/appicons/internetarchive.png",
      link: "https://archive.org",
      star: true,
    },
    {
      name: "Vimeo",
      image: "/appicons/vimeo.png",
      link: "https://vimeo.com",
      star: true,
    },
    {
      name: "Kahoot",
      image: "/appicons/kahoot.png",
      link: "https://kahoot.it",
      star: true,
    },
    {
      name: "Zoom",
      image: "/appicons/zoom.png",
      link: "https://zoom.us/join",
      star: true,
    },
    {
      name: "Amazon",
      image: "/appicons/amazon.png",
      link: "https://www.amazon.com",
      star: true,
    },
    {
      name: "eBay",
      image: "/appicons/ebay.png",
      link: "https://www.ebay.com",
      star: true,
    },
    {
      name: "Genius",
      image: "/appicons/genius.png",
      link: "https://genius.com",
      star: true,
    },
  ];

  const starredFromCookie = (() => {
    const raw = getCookie("starredApps");
    return raw ? decodeURIComponent(raw).split(",") : [];
  })();

  const [apps, setApps] = useState(
    initialApps.map((app) => ({
      ...app,
      starred: starredFromCookie.includes(app.name),
    }))
  );

  useEffect(() => {
    const starredNames = apps.filter((a) => a.starred).map((a) => a.name);

    setCookie("starredApps", starredNames.join(","));
  }, [apps]);

  const toggleStar = (name) => {
    setApps((prev) =>
      prev.map((app) =>
        app.name === name && !app.pinned
          ? { ...app, starred: !app.starred }
          : app
      )
    );
  };

  const sortedApps = [...apps].sort((a, b) => {
    if (a.pinned) return -1;
    if (b.pinned) return 1;
    if (a.starred && !b.starred) return -1;
    if (!a.starred && b.starred) return 1;
    return 0;
  });

  const [loading, setLoading] = useState(true);
  const bodyRef = useRef(null);
  usePageEntrance(bodyRef, !loading);
  useEffect(() => {
    const handleLoad = () => {
      setTimeout(() => setLoading(false), 1000);
    };

    if (document.readyState === "complete") handleLoad();
    else window.addEventListener("load", handleLoad);

    return () => window.removeEventListener("load", handleLoad);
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
      <main className="page-body" ref={bodyRef}>
        <PageHead
          title="Apps"
          icon="fa-solid fa-grid-2"
          note={`${apps.filter((a) => !a.pinned).length} sites`}
        />
        <Select select={sortedApps} onStarClick={toggleStar} />
      </main>
    </div>
  );
};

export default Apps;

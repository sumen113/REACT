import { useState, useEffect, useLayoutEffect } from "react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import Navbar from "../components/Navbar";
import Select from "../components/Selector";

const Games = () => {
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

  const nav = [
    {
      icon: (
        <i
          className="fa-solid fa-house"
          style={{ color: "#fff", fontSize: "200%" }}
        ></i>
      ),
      label: "Home",
      onClick: () => (window.location.href = "/"),
    },
    {
      icon: (
        <i
          className="fa-solid fa-grid-2"
          style={{ color: "#fff", fontSize: "200%" }}
        ></i>
      ),
      label: "Apps",
      onClick: () => (window.location.href = "apps"),
    },
    {
      icon: (
        <i
          className="fa-solid fa-popcorn"
          style={{ color: "#fff", fontSize: "200%" }}
        ></i>
      ),
      label: "Movies",
      onClick: () => (window.location.href = "movies"),
    },
  ];

  const initialGames = [
    {
      name: "Suggest a Game",
      image: "/gameicons/suggest.png",
      link: "https://tally.so/r/yPJDzx",
      star: false,
      newTab: true,
      pinned: true,
    },
    {
      name: "Cookie Clicker",
      image: "/gameicons/cookieclicker.png",
      link: "https://g8hh.github.io/cookieclicker/",
      star: true,
    },
    {
      name: "Happy Wheels",
      image: "/gameicons/happywheels.png",
      link: "https://cbgamesdev.github.io/chilibowlflash/hw/index.html",
      star: true,
    },
    {
      name: "Drive Mad",
      image: "/gameicons/drivemad.png",
      link: "https://lnahtml.github.io/a77/drive-mad/",
      star: true,
    },
    {
      name: "Drift Boss",
      image: "/gameicons/driftboss.jpg",
      link: "https://html5.gamedistribution.com/rvvASMiM/0a8b51e5eaee42e7b4db83ca00afc92e/index.html?gd_sdk_referrer_url=https%3A%2F%2Fgamedistribution.com%2Fgames%2Fdrift-boss%2F&gd_zone_config=eyJwYXJlbnRVUkwiOiJodHRwczovL2h0bWw1LmdhbWVkaXN0cmlidXRpb24uY29tLzBhOGI1MWU1ZWFlZTQyZTdiNGRiODNjYTAwYWZjOTJlLz9nZF9zZGtfcmVmZXJyZXJfdXJsPWh0dHBzOi8vZ2FtZWRpc3RyaWJ1dGlvbi5jb20vZ2FtZXMvZHJpZnQtYm9zcy8iLCJwYXJlbnREb21haW4iOiJnYW1lZGlzdHJpYnV0aW9uLmNvbSIsInRvcERvbWFpbiI6ImdhbWVkaXN0cmlidXRpb24uY29tIiwiaGFzSW1wcmVzc2lvbiI6ZmFsc2UsImxvYWRlckVuYWJsZWQiOnRydWUsImhvc3QiOiJodG1sNS5nYW1lZGlzdHJpYnV0aW9uLmNvbSIsInZlcnNpb24iOiIxLjUuMTgifQ%253D%253D",
      star: true,
    },
    {
      name: "Ragdoll Archers",
      image: "/gameicons/ragdollarchers.png",
      link: "https://bitlifeonline.github.io/ragdoll-archers/",
      star: true,
    },
    {
      name: "Ragdoll Hit",
      image: "/gameicons/ragdollhit.jpg",
      link: "https://freetoplayz.github.io/ragdoll-hit/",
      star: true,
    },
    {
      name: "Stickman Hook",
      image: "/gameicons/stickmanhook.png",
      link: "https://stickmanhookonline.io/game/stickman-hook/",
      star: true,
    },
    {
      name: "BitLife",
      image: "/gameicons/bitlife.png",
      link: "https://bitlifeonline.github.io/class/index.html",
      star: true,
    },
    {
      name: "Tag",
      image: "/gameicons/tag.png",
      link: "https://abinbins.github.io/a3/tag/",
      star: true,
    },
    {
      name: "Football Legends",
      image: "/gameicons/footballlegends.png",
      link: "https://footballlegends-online.github.io/file/",
      star: true,
    },
    {
      name: "Basketball Legends",
      image: "/gameicons/basketballlegends.png",
      link: "https://basketball-legends-online.github.io/file/",
      star: true,
    },
    {
      name: "Super Soccer Noggins",
      image: "/gameicons/supersoccernoggins.png",
      link: "...",
      star: true,
    },
    {
      name: "Slope",
      image: "/gameicons/slope.png",
      link: "https://slopeunblocked.bitbucket.io/file/",
      star: true,
    },
    {
      name: "Geometry Dash",
      image: "/gameicons/geometrydash.png",
      link: "https://geometrylitepc.io/game/geometry-dash-lite/",
      star: true,
    },
    {
      name: "Ovo",
      image: "/gameicons/ovo.png",
      link: "https://ovoclassic-pro.github.io/file/",
      star: true,
    },
    {
      name: "Five Nights at Epstein's",
      image: "/gameicons/fnae.png",
      link: "https://fivenightsatepsteins.org/FNAE-HTML5-1.1.5/index.html?autostart=1",
      star: true,
    },
    {
      name: "Ducklife 7",
      image: "/gameicons/ducklife7.jpg",
      link: "https://games.wixgames.co.uk/games/ducklifebattledemo/webgl/",
      star: true,
    },
    {
      name: "Ducklife 3",
      image: "/gameicons/ducklife7.jpg",
      link: "https://games.wixgames.co.uk/game.php?id=ducklife3",
      star: true,
    },
    // Open-source games hosted on this site (see public/play/CREDITS.md)
    {
      name: "2048",
      image: "/gameicons/2048.jpg",
      link: "/play/2048/index.html",
      star: true,
    },
    {
      name: "A Dark Room",
      image: "/gameicons/a-dark-room.jpg",
      link: "/play/a-dark-room/index.html",
      star: true,
    },
    {
      name: "Andromeda Invaders",
      image: "/gameicons/andromeda-invaders.jpg",
      link: "/play/andromeda-invaders/index.html",
      star: true,
    },
    {
      name: "Asteroids",
      image: "/gameicons/asteroids.jpg",
      link: "/play/asteroids/index.html",
      star: true,
    },
    {
      name: "Astray",
      image: "/gameicons/astray.jpg",
      link: "/play/astray/index.html",
      star: true,
    },
    {
      name: "Breakout",
      image: "/gameicons/breakout.jpg",
      link: "/play/breakout/index.html",
      star: true,
    },
    {
      name: "Bubble Shooter",
      image: "/gameicons/bubble-shooter.jpg",
      link: "/play/bubble-shooter/index.html",
      star: true,
    },
    {
      name: "Clumsy Bird",
      image: "/gameicons/clumsy-bird.jpg",
      link: "/play/clumsy-bird/index.html",
      star: true,
    },
    {
      name: "Dino Run",
      image: "/gameicons/dino-run.jpg",
      link: "/play/dino-run/index.html",
      star: true,
    },
    {
      name: "Elevator Saga",
      image: "/gameicons/elevator-saga.jpg",
      link: "/play/elevator-saga/index.html",
      star: true,
    },
    {
      name: "Evolution of Trust",
      image: "/gameicons/evolution-of-trust.jpg",
      link: "/play/evolution-of-trust/index.html",
      star: true,
    },
    {
      name: "Evolve",
      image: "/gameicons/evolve.jpg",
      link: "/play/evolve/index.html",
      star: true,
    },
    {
      name: "Falling Blocks",
      image: "/gameicons/falling-blocks.jpg",
      link: "/play/falling-blocks/index.html",
      star: true,
    },
    {
      name: "Flexbox Froggy",
      image: "/gameicons/flexbox-froggy.jpg",
      link: "/play/flexbox-froggy/index.html",
      star: true,
    },
    {
      name: "Grid Garden",
      image: "/gameicons/grid-garden.jpg",
      link: "/play/grid-garden/index.html",
      star: true,
    },
    {
      name: "Guess My RGB",
      image: "/gameicons/guess-my-rgb.jpg",
      link: "/play/guess-my-rgb/index.html",
      star: true,
    },
    {
      name: "HexGL",
      image: "/gameicons/hexgl.jpg",
      link: "/play/hexgl/index.html",
      star: true,
    },
    {
      name: "Hextris",
      image: "/gameicons/hextris.jpg",
      link: "/play/hextris/index.html",
      star: true,
    },
    {
      name: "Hue Jumper",
      image: "/gameicons/hue-jumper.jpg",
      link: "/play/hue-jumper/index.html",
      star: true,
    },
    {
      name: "Match 3",
      image: "/gameicons/match-3.jpg",
      link: "/play/match-3/index.html",
      star: true,
    },
    {
      name: "Neon Platformer",
      image: "/gameicons/neon-platformer.jpg",
      link: "/play/neon-platformer/index.html",
      star: true,
    },
    {
      name: "Parable of the Polygons",
      image: "/gameicons/parable-of-polygons.jpg",
      link: "/play/parable-of-polygons/index.html",
      star: true,
    },
    {
      name: "Particle Clicker",
      image: "/gameicons/particle-clicker.jpg",
      link: "/play/particle-clicker/index.html",
      star: true,
    },
    {
      name: "Pong",
      image: "/gameicons/pong.jpg",
      link: "/play/pong/index.html",
      star: true,
    },
    {
      name: "Q1K3",
      image: "/gameicons/q1k3.jpg",
      link: "/play/q1k3/index.html",
      star: true,
    },
    {
      name: "Radius Raid",
      image: "/gameicons/radius-raid.jpg",
      link: "/play/radius-raid/index.html",
      star: true,
    },
    {
      name: "Shape Match",
      image: "/gameicons/shape-match.jpg",
      link: "/play/shape-match/index.html",
      star: true,
    },
    {
      name: "Snake",
      image: "/gameicons/snake.jpg",
      link: "/play/snake/index.html",
      star: true,
    },
    {
      name: "Space Company",
      image: "/gameicons/space-company.jpg",
      link: "/play/space-company/index.html",
      star: true,
    },
    {
      name: "Space Huggers",
      image: "/gameicons/space-huggers.jpg",
      link: "/play/space-huggers/index.html",
      star: true,
    },
    {
      name: "Star Invaders",
      image: "/gameicons/star-invaders.jpg",
      link: "/play/star-invaders/index.html",
      star: true,
    },
    {
      name: "Tower Builder",
      image: "/gameicons/tower-builder.jpg",
      link: "/play/tower-builder/index.html",
      star: true,
    },
    {
      name: "Underrun",
      image: "/gameicons/underrun.jpg",
      link: "/play/underrun/index.html",
      star: true,
    },
    {
      name: "Wisdom of Crowds",
      image: "/gameicons/wisdom-of-crowds.jpg",
      link: "/play/wisdom-of-crowds/index.html",
      star: true,
    },

  ];

  const starredFromCookie = (() => {
    const raw = getCookie("starredGames");
    return raw ? decodeURIComponent(raw).split(",") : [];
  })();

  const [games, setGames] = useState(
    initialGames.map((game) => ({
      ...game,
      starred: starredFromCookie.includes(game.name),
    }))
  );

  useEffect(() => {
    const starredNames = games.filter((g) => g.starred).map((g) => g.name);
    setCookie("starredGames", starredNames.join(","));
  }, [games]);

  const toggleStar = (name) => {
    setGames((prev) =>
      prev.map((game) =>
        game.name === name && !game.pinned
          ? { ...game, starred: !game.starred }
          : game
      )
    );
  };

  const sortedGames = [...games].sort((a, b) => {
    if (a.pinned) return -1;
    if (b.pinned) return 1;
    if (a.starred && !b.starred) return -1;
    if (!a.starred && b.starred) return 1;
    return 0;
  });

  const [loading, setLoading] = useState(true);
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
      <Navbar
        items={nav}
        panelHeight={60}
        baseItemSize={50}
        magnification={70}
      />
      <Select select={sortedGames} onStarClick={toggleStar} />
    </div>
  );
};

export default Games;

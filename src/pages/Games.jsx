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
    // Popular classroom games, loaded through /play/gn/ (see public/play/CREDITS.md)
    {
      name: "1v1.LoL",
      image: "/gameicons/gn-1v1-lol.jpg",
      link: "/play/gn/index.html?f=58-fix2.html",
      star: true,
    },
    {
      name: "8 Ball Pool",
      image: "/gameicons/gn-8-ball-pool.jpg",
      link: "/play/gn/index.html?f=115-fix.html",
      star: true,
    },
    {
      name: "A Dance of Fire and Ice",
      image: "/gameicons/gn-a-dance-of-fire-and-ice.jpg",
      link: "/play/gn/index.html?f=59-fix2.html",
      star: true,
    },
    {
      name: "Achievement Unlocked",
      image: "/gameicons/gn-achievement-unlocked.jpg",
      link: "/play/gn/index.html?f=60-fix.html",
      star: true,
    },
    {
      name: "Angry Birds",
      image: "/gameicons/gn-angry-birds.jpg",
      link: "/play/gn/index.html?f=63-fix2.html",
      star: true,
    },
    {
      name: "Bad Ice Cream",
      image: "/gameicons/gn-bad-ice-cream.jpg",
      link: "/play/gn/index.html?f=269-fix2.html",
      star: true,
    },
    {
      name: "Bad Piggies",
      image: "/gameicons/gn-bad-piggies.jpg",
      link: "/play/gn/index.html?f=752-fix.html",
      star: true,
    },
    {
      name: "Block Blast",
      image: "/gameicons/gn-block-blast.jpg",
      link: "/play/gn/index.html?f=6-fix3.html",
      star: true,
    },
    {
      name: "Bloons TD 4",
      image: "/gameicons/gn-bloons-td-4.jpg",
      link: "/play/gn/index.html?f=74-fix.html",
      star: true,
    },
    {
      name: "Bloons TD 5",
      image: "/gameicons/gn-bloons-td-5.jpg",
      link: "/play/gn/index.html?f=75-fix3.html",
      star: true,
    },
    {
      name: "Burrito Bison",
      image: "/gameicons/gn-burrito-bison-launcha-libre.jpg",
      link: "/play/gn/index.html?f=78-fix2.html",
      star: true,
    },
    {
      name: "Crossy Road",
      image: "/gameicons/gn-crossy-road.jpg",
      link: "/play/gn/index.html?f=24-fix2.html",
      star: true,
    },
    {
      name: "Cubefield",
      image: "/gameicons/gn-cubefield.jpg",
      link: "/play/gn/index.html?f=84-fix.html",
      star: true,
    },
    {
      name: "Doodle Jump",
      image: "/gameicons/gn-doodle-jump.jpg",
      link: "/play/gn/index.html?f=470-fix.html",
      star: true,
    },
    {
      name: "Drift Hunters",
      image: "/gameicons/gn-drift-hunters.jpg",
      link: "/play/gn/index.html?f=173-fix2.html",
      star: true,
    },
    {
      name: "Escape Road",
      image: "/gameicons/gn-escape-road.jpg",
      link: "/play/gn/index.html?f=264-fix.html",
      star: true,
    },
    {
      name: "Fancy Pants Adventure",
      image: "/gameicons/gn-fancy-pants-adventure.jpg",
      link: "/play/gn/index.html?f=333-fix2.html",
      star: true,
    },
    {
      name: "Fruit Ninja",
      image: "/gameicons/gn-fruit-ninja.jpg",
      link: "/play/gn/index.html?f=261-fix.html",
      star: true,
    },
    {
      name: "Gladihoppers",
      image: "/gameicons/gn-gladihoppers.jpg",
      link: "/play/gn/index.html?f=4-fix3.html",
      star: true,
    },
    {
      name: "Hill Climb Racing Lite",
      image: "/gameicons/gn-hill-climb-racing-lite.jpg",
      link: "/play/gn/index.html?f=157-fix2.html",
      star: true,
    },
    {
      name: "Jetpack Joyride",
      image: "/gameicons/gn-jetpack-joyride.jpg",
      link: "/play/gn/index.html?f=7-fix3.html",
      star: true,
    },
    {
      name: "Learn to Fly",
      image: "/gameicons/gn-learn-to-fly.jpg",
      link: "/play/gn/index.html?f=340-fix.html",
      star: true,
    },
    {
      name: "Madalin Stunt Cars 2",
      image: "/gameicons/gn-madalin-stunt-cars-2.jpg",
      link: "/play/gn/index.html?f=278-fix.html",
      star: true,
    },
    {
      name: "Moto X3M 2",
      image: "/gameicons/gn-moto-x3m-2.jpg",
      link: "/play/gn/index.html?f=97-fix2.html",
      star: true,
    },
    {
      name: "Pac-Man Superfast",
      image: "/gameicons/gn-pac-man-superfast.jpg",
      link: "/play/gn/index.html?f=158-fix2.html",
      star: true,
    },
    {
      name: "Papa's Pizzeria",
      image: "/gameicons/gn-papa-s-pizeria.jpg",
      link: "/play/gn/index.html?f=227-fix.html",
      star: true,
    },
    {
      name: "Pou",
      image: "/gameicons/gn-pou.jpg",
      link: "/play/gn/index.html?f=23-fix2.html",
      star: true,
    },
    {
      name: "Red Ball 4",
      image: "/gameicons/gn-red-ball-4.jpg",
      link: "/play/gn/index.html?f=242-fix2.html",
      star: true,
    },
    {
      name: "Retro Bowl",
      image: "/gameicons/gn-retro-bowl.jpg",
      link: "/play/gn/index.html?f=33-fix2.html",
      star: true,
    },
    {
      name: "Retro Bowl College",
      image: "/gameicons/gn-retro-bowl-college.jpg",
      link: "/play/gn/index.html?f=34-fix2.html",
      star: true,
    },
    {
      name: "Rooftop Snipers",
      image: "/gameicons/gn-rooftop-snipers.jpg",
      link: "/play/gn/index.html?f=283-fix2.html",
      star: true,
    },
    {
      name: "Run 2",
      image: "/gameicons/gn-run-2.jpg",
      link: "/play/gn/index.html?f=176-fix.html",
      star: true,
    },
    {
      name: "Run 3",
      image: "/gameicons/gn-run-3.jpg",
      link: "/play/gn/index.html?f=177-fix.html",
      star: true,
    },
    {
      name: "Smash Karts",
      image: "/gameicons/gn-smash-karts.jpg",
      link: "/play/gn/index.html?f=370-fix2.html",
      star: true,
    },
    {
      name: "Snow Rider 3D",
      image: "/gameicons/gn-snow-rider-3d.jpg",
      link: "/play/gn/index.html?f=119-fix2.html",
      star: true,
    },
    {
      name: "Sprunki",
      image: "/gameicons/gn-sprunki.jpg",
      link: "/play/gn/index.html?f=9-fix2.html",
      star: true,
    },
    {
      name: "Stick War: Legacy",
      image: "/gameicons/gn-stick-war-legacy.jpg",
      link: "/play/gn/index.html?f=666-fix2.html",
      star: true,
    },
    {
      name: "Temple Run 2",
      image: "/gameicons/gn-temple-run-2.jpg",
      link: "/play/gn/index.html?f=10-fix2.html",
      star: true,
    },
    {
      name: "The World's Hardest Game",
      image: "/gameicons/gn-the-world-s-hardest-game.jpg",
      link: "/play/gn/index.html?f=103-fix2.html",
      star: true,
    },
    {
      name: "Time Shooter 1",
      image: "/gameicons/gn-time-shooter-1.jpg",
      link: "/play/gn/index.html?f=199-fix.html",
      star: true,
    },
    {
      name: "Tomb Of The Mask",
      image: "/gameicons/gn-tomb-of-the-mask.jpg",
      link: "/play/gn/index.html?f=109-fix.html",
      star: true,
    },
    {
      name: "Tunnel Rush",
      image: "/gameicons/gn-tunnel-rush.jpg",
      link: "/play/gn/index.html?f=206-fix2.html",
      star: true,
    },
    {
      name: "Wheely",
      image: "/gameicons/gn-wheely.jpg",
      link: "/play/gn/index.html?f=245-fix.html",
      star: true,
    },
    {
      name: "Wordle",
      image: "/gameicons/gn-wordle.jpg",
      link: "/play/gn/index.html?f=112-fix3.html",
      star: true,
    },
    {
      name: "Slope 2",
      image: "/gameicons/gn-slope-2.jpg",
      link: "/play/gn/index.html?f=368-fix.html",
      star: true,
    },
    {
      name: "Vex 4",
      image: "/gameicons/gn-vex-4.jpg",
      link: "/play/gn/index.html?f=49-fix2.html",
      star: true,
    },
    {
      name: "Vex 6",
      image: "/gameicons/gn-vex-6.jpg",
      link: "/play/gn/index.html?f=51-fix2.html",
      star: true,
    },
    {
      name: "Vex 7",
      image: "/gameicons/gn-vex-7.jpg",
      link: "/play/gn/index.html?f=52-fix2.html",
      star: true,
    },
    {
      name: "OvO 2",
      image: "/gameicons/gn-ovo-2.jpg",
      link: "/play/gn/index.html?f=2-fix3.html",
      star: true,
    },
    {
      name: "Moto X3M Pool Party",
      image: "/gameicons/gn-moto-x3m-pool-party.jpg",
      link: "/play/gn/index.html?f=124-fix.html",
      star: true,
    },
    {
      name: "Basket Bros",
      image: "/gameicons/gn-basket-bros.jpg",
      link: "/play/gn/index.html?f=285-fix2.html",
      star: true,
    },
    {
      name: "Madalin Stunt Cars 3",
      image: "/gameicons/gn-madalin-stunt-cars-3.jpg",
      link: "/play/gn/index.html?f=279-fix.html",
      star: true,
    },
    {
      name: "Dadish",
      image: "/gameicons/gn-dadish.jpg",
      link: "/play/gn/index.html?f=357-fix.html",
      star: true,
    },
    {
      name: "Dadish 2",
      image: "/gameicons/gn-dadish-2.jpg",
      link: "/play/gn/index.html?f=355-fix.html",
      star: true,
    },
    {
      name: "Dadish 3",
      image: "/gameicons/gn-dadish-3.jpg",
      link: "/play/gn/index.html?f=356-fix.html",
      star: true,
    },
    {
      name: "Minecraft 1.8.8",
      image: "/gameicons/gn-minecraft-1-8-8.jpg",
      link: "/play/gn/index.html?f=181-fix.html",
      star: true,
    },
    {
      name: "DOOM",
      image: "/gameicons/gn-doom.jpg",
      link: "/play/gn/index.html?f=203-fix2.html",
      star: true,
    },
    {
      name: "Superhot",
      image: "/gameicons/gn-superhot.jpg",
      link: "/play/gn/index.html?f=233-fix.html",
      star: true,
    },
    {
      name: "Big Tower Tiny Square",
      image: "/gameicons/gn-big-tower-tiny-square.jpg",
      link: "/play/gn/index.html?f=67-fix2.html",
      star: true,
    },
    {
      name: "Baldi's Basics",
      image: "/gameicons/gn-baldi-s-basics.jpg",
      link: "/play/gn/index.html?f=65-fix2.html",
      star: true,
    },
    {
      name: "Backrooms",
      image: "/gameicons/gn-backrooms.jpg",
      link: "/play/gn/index.html?f=64-fix4.html",
      star: true,
    },
    {
      name: "Solar Smash",
      image: "/gameicons/gn-solar-smash.jpg",
      link: "/play/gn/index.html?f=118-fix2.html",
      star: true,
    },
    {
      name: "Plants vs. Zombies 2",
      image: "/gameicons/gn-plants-vs-zombies-2-gardenless.jpg",
      link: "/play/gn/index.html?f=597-fix2.html",
      star: true,
    },
    {
      name: "Chess Classic",
      image: "/gameicons/gn-chess-classic.jpg",
      link: "/play/gn/index.html?f=151-fix2.html",
      star: true,
    },
    {
      name: "8 Ball Classic",
      image: "/gameicons/gn-8-ball-classic.jpg",
      link: "/play/gn/index.html?f=146-fix2.html",
      star: true,
    },
    {
      name: "Territorial.io",
      image: "/gameicons/gn-territorial-io.jpg",
      link: "/play/gn/index.html?f=303-fix2.html",
      star: true,
    },
    {
      name: "Slice it All",
      image: "/gameicons/gn-slice-it-all.jpg",
      link: "/play/gn/index.html?f=128-fix2.html",
      star: true,
    },
    {
      name: "Sandboxels",
      image: "/gameicons/gn-sandboxels.jpg",
      link: "/play/gn/index.html?f=309-fix.html",
      star: true,
    },
    {
      name: "Super Mario 63",
      image: "/gameicons/gn-super-mario-63.jpg",
      link: "/play/gn/index.html?f=314-fix3.html",
      star: true,
    },
    {
      name: "Dumb Ways to Die",
      image: "/gameicons/gn-dumb-ways-to-die.jpg",
      link: "/play/gn/index.html?f=738-fix3.html",
      star: true,
    },
    {
      name: "Escape Road 2",
      image: "/gameicons/gn-escape-road-2.jpg",
      link: "/play/gn/index.html?f=265-fix4.html",
      star: true,
    },
    {
      name: "Traffic Rider",
      image: "/gameicons/gn-traffic-rider.jpg",
      link: "/play/gn/index.html?f=580-fix2.html",
      star: true,
    },
    {
      name: "Vampire Survivors",
      image: "/gameicons/gn-vampire-survivors.jpg",
      link: "/play/gn/index.html?f=804-fix.html",
      star: true,
    },
    {
      name: "The Oregon Trail",
      image: "/gameicons/gn-the-oregon-trail.jpg",
      link: "/play/gn/index.html?f=586-fix.html",
      star: true,
    },
    {
      name: "Slowroads",
      image: "/gameicons/gn-slowroads.jpg",
      link: "/play/gn/index.html?f=369-fix.html",
      star: true,
    },
    {
      name: "Google Baseball",
      image: "/gameicons/gn-google-baseball.jpg",
      link: "/play/gn/index.html?f=257-fix2.html",
      star: true,
    },
    {
      name: "Stickman Golf",
      image: "/gameicons/gn-stickman-golf.jpg",
      link: "/play/gn/index.html?f=374-fix2.html",
      star: true,
    },
    {
      name: "Idle Breakout",
      image: "/gameicons/gn-idle-breakout.jpg",
      link: "/play/gn/index.html?f=362-fix.html",
      star: true,
    },
    {
      name: "OvO 3 Dimensions",
      image: "/gameicons/gn-ovo-3-dimensions.jpg",
      link: "/play/gn/index.html?f=3-fix3.html",
      star: true,
    },
    {
      name: "Driven Wild",
      image: "/gameicons/gn-driven-wild.jpg",
      link: "/play/gn/index.html?f=43-fix2.html",
      star: true,
    },
    {
      name: "Papery Planes",
      image: "/gameicons/gn-papery-planes.jpg",
      link: "/play/gn/index.html?f=280-fix.html",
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

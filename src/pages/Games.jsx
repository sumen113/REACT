import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Particles from "../components/Particles";
import LoadingScreen from "../components/Loading";
import { usePageEntrance } from "../utils/motion";
import Navbar from "../components/Navbar";
import Select from "../components/Selector";
import PageHead from "../components/PageHead";
import { GAMES } from "../data/games";
import { getStarred, saveStarred } from "../utils/starred";
import { useCloak } from "../utils/cloak";

const Games = () => {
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



  const [games, setGames] = useState(() => {
    const starredFromCookie = getStarred();
    return GAMES.map((game) => ({
      ...game,
      starred: starredFromCookie.includes(game.name),
    }));
  });

  useEffect(() => {
    saveStarred(games.filter((g) => g.starred).map((g) => g.name));
  }, [games]);

  // ===== SEARCH =====
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  // "/" jumps to the search box from anywhere on the page
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleStar = (name) => {
    setGames((prev) =>
      prev.map((game) =>
        game.name === name && !game.pinned
          ? { ...game, starred: !game.starred }
          : game
      )
    );
  };

  const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

  const sortedGames = [...games].sort((a, b) => {
    if (a.pinned) return -1;
    if (b.pinned) return 1;
    if (a.starred && !b.starred) return -1;
    if (!a.starred && b.starred) return 1;
    return 0;
  });

  const q = normalize(query);
  const visibleGames = q
    ? sortedGames.filter((game) => normalize(game.name).includes(q))
    : sortedGames;

  const total = games.filter((g) => !g.pinned).length;
  const [loading, setLoading] = useState(true);
  const bodyRef = useRef(null);
  usePageEntrance(bodyRef, !loading, q);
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
          title="Games"
          icon="fa-solid fa-gamepad-modern"
          note={q ? `${visibleGames.filter((g) => !g.pinned).length} of ${total}` : `${total} games`}
        >
          <div className="search-pill glass" data-tour="games-search">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setQuery("");
                  e.currentTarget.blur();
                }
              }}
              placeholder="search games   ( / )"
              aria-label="Search games"
              autoComplete="off"
              spellCheck="false"
            />
            {query && (
              <button
                type="button"
                className="clear"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>
        </PageHead>

        {visibleGames.length > 0 ? (
          <Select select={visibleGames} onStarClick={toggleStar} />
        ) : (
          <div className="games-empty">
            <p>no game called &ldquo;{query}&rdquo;.</p>
            <a href="https://tally.so/r/yPJDzx" target="_blank" rel="noopener noreferrer">
              suggest it
            </a>
          </div>
        )}
      </main>
    </div>
  );
};

export default Games;

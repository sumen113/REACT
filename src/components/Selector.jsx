import React from "react";
import { addRecent } from "../utils/recent";

const STAR_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'><path fill='%23FFD43B' d='M341.5 45.1C337.4 37.1 329.1 32 320.1 32C311.1 32 302.8 37.1 298.7 45.1L225.1 189.3L65.2 214.7C56.3 216.1 48.9 222.4 46.1 231C43.3 239.6 45.6 249 51.9 255.4L166.3 369.9L141.1 529.8C139.7 538.7 143.4 547.7 150.7 553C158 558.3 167.6 559.1 175.7 555L320.1 481.6L464.4 555C472.4 559.1 482.1 558.3 489.4 553C496.7 547.7 500.4 538.8 499 529.8L473.7 369.9L588.1 255.4C594.5 249 596.7 239.6 593.9 231C591.1 222.4 583.8 216.1 574.8 214.7L415 189.3L341.5 45.1z'/></svg>";

const Select = ({ select, onStarClick }) => {
  const normalizeLink = (link) => {
    if (!link) return "#";
    return link.startsWith("http") || link.startsWith("/play/")
      ? `/frame#${link}`
      : link;
  };

  return (
    <div className="wrapper-game">
      {select.map((game) => {
        const isNewTab = game.newTab === true;

        return (
          <a
            key={game.name}
            href={isNewTab ? game.link : normalizeLink(game.link)}
            target={isNewTab ? "_blank" : undefined}
            rel={isNewTab ? "noopener noreferrer" : undefined}
            className="base-game"
            onClick={() => {
              if (!game.pinned) addRecent(game);
            }}
          >
            <div className="image-game">
              <img src={game.image} alt={game.name} loading="lazy" decoding="async" />
            </div>

            <span className="game-name">{game.name}</span>

            {game.star && (
              <div
                className={`star ${game.starred ? "on" : ""}`}
                role="button"
                aria-label={game.starred ? "Unstar" : "Star"}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onStarClick(game.name);
                }}
                style={{ cursor: game.pinned ? "not-allowed" : "pointer" }}
              >
                <img src={STAR_SVG} alt="" />
              </div>
            )}
          </a>
        );
      })}
    </div>
  );
};

export default Select;

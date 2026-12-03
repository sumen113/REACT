// Starred games are remembered in a cookie so the Games page and the
// in-game bar share the same list.
const COOKIE = "starredGames";

const readCookie = (name) =>
  document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];

export const getStarred = () => {
  const raw = readCookie(COOKIE);
  if (!raw) return [];
  try {
    return decodeURIComponent(raw).split(",").filter(Boolean);
  } catch {
    return [];
  }
};

export const saveStarred = (names) => {
  const expires = new Date(Date.now() + 365 * 864e5).toUTCString();
  document.cookie = `${COOKIE}=${encodeURIComponent(
    names.join(",")
  )}; expires=${expires}; path=/; SameSite=Lax`;
};

// Flips one game and returns whether it is now starred.
export const toggleStarred = (name) => {
  const names = getStarred();
  const next = names.includes(name)
    ? names.filter((n) => n !== name)
    : [...names, name];
  saveStarred(next);
  return next.includes(name);
};

// Games and apps you opened lately, newest first. Kept on this device only.
const KEY = "sumensite_recent_v1";
const MAX = 8;

export const getRecent = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list.filter((r) => r && r.name && r.link) : [];
  } catch {
    return [];
  }
};

export const addRecent = ({ name, image, link, newTab }) => {
  try {
    const next = [
      { name, image, link, newTab: !!newTab },
      ...getRecent().filter((r) => r.name !== name),
    ].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: skip it */
  }
};

// Where a saved entry opens (same rule the Games and Apps grids use).
export const recentHref = (r) =>
  r.newTab
    ? r.link
    : r.link.startsWith("http") || r.link.startsWith("/play/")
      ? `/frame#${r.link}`
      : r.link;

import { useState } from "react";

const PROXY_BASE = "https://ashamed-lucilia-ffsdsefe-ef618c65.koyeb.app/#";

const getValidUrl = (input) => {
  const text = (input || "").trim();
  if (!text) return null;

  // Looks like a web address (has a dot, no spaces) -> open it directly
  const looksLikeUrl =
    /^https?:\/\//i.test(text) || (!/\s/.test(text) && text.includes("."));

  if (looksLikeUrl) {
    const url = /^https?:\/\//i.test(text) ? text : "https://" + text;
    try {
      const parsed = new URL(url);
      if (!parsed.hostname.includes(".")) throw new Error();
      // https links go without the protocol, plain http keeps it
      const clean =
        parsed.protocol === "http:" ? url : url.replace(/^https:\/\//i, "");
      return `${PROXY_BASE}${clean}`;
    } catch {
      return null;
    }
  }

  // Anything else is a search
  return `${PROXY_BASE}duckduckgo.com/?q=${encodeURIComponent(text)}`;
};

const SearchBar = ({ setIframeSrc }) => {
  const [query, setQuery] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const src = getValidUrl(query);
    if (src) setIframeSrc(src);
  };

  return (
    <form
      className="search-pill glass home-search"
      onSubmit={submit}
      role="search"
      data-tour="search"
    >
      <i className="fa-solid fa-magnifying-glass"></i>
      <input
        type="text"
        placeholder="Search or paste a link"
        aria-label="Search or paste a link"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
        spellCheck="false"
      />
      <button type="submit" className="go" aria-label="Go">
        <i className="fa-solid fa-arrow-right"></i>
      </button>
    </form>
  );
};

export default SearchBar;

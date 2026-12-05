import React, { useState } from "react";

const SearchBar = ({ active, setIframeSrc }) => {
  const [query, setQuery] = useState("");

  const PROXY_BASE = "https://ashamed-lucilia-ffsdsefe-ef618c65.koyeb.app/#";

  const getValidUrl = (input) => {
    if (!input) return null;

    const text = input.trim();
    if (!text) return null;

    // Looks like a web address (has a dot, no spaces) -> open it directly
    const looksLikeUrl =
      /^https?:\/\//i.test(text) || (!/\s/.test(text) && text.includes("."));

    if (looksLikeUrl) {
      let url = /^https?:\/\//i.test(text) ? text : "https://" + text;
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

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const viewParent = e.target.closest(".View");
      if (viewParent) {
        // viewParent.classList.add("active");
        const src = getValidUrl(query);
        if (!src) return;

        setIframeSrc(src);
      }
    }
  };

  return (
    <div className={`search-bar ${active ? "active" : ""}`}>
      <input
        type="text"
        placeholder="Unblock..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        className="search-input"
      />
    </div>
  );
};

export default SearchBar;

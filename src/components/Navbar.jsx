import { Link, useLocation } from "react-router-dom";

const TABS = [
  { to: "/games", label: "Games" },
  { to: "/apps", label: "Apps" },
  { to: "/movies", label: "Movies" },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const here = (to) => (pathname === to ? "page" : undefined);

  return (
    <header className="site-header">
      <Link to="/" className="site-mark" aria-current={here("/")}>
        sumensite
      </Link>
      <nav className="site-tabs" aria-label="Pages">
        {TABS.map((t) => (
          <Link key={t.to} to={t.to} aria-current={here(t.to)}>
            {t.label}
          </Link>
        ))}
      </nav>
      <Link
        to="/settings"
        className="site-settings"
        aria-current={here("/settings")}
      >
        Settings
      </Link>
    </header>
  );
}

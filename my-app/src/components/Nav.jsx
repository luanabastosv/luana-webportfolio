import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ColorSwitcher from "./ColorSwitcher";
import StatusLine from "./StatusLine";

const navLinks = [
  { href: "/",         id: "home",     label: "Home"     },
  { href: "/about",    id: "about",    label: "About"    },
  { href: "/projects", id: "projects", label: "Projects" },
];

function Nav() {
  const navigate = useNavigate();
  const [active, setActive]         = useState("home");
  const [menuOpen, setMenuOpen]     = useState(false); // mobile FAB
  const [desktopOpen, setDesktopOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleNavClick = (e, path, id) => {
    e.preventDefault();
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActive(id);
    setMenuOpen(false);
    setDesktopOpen(false);
  };

  // Close desktop dropdown on outside click
  useEffect(() => {
    function onOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDesktopOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div className="nav-content">
      <nav>

        {/* ── Desktop ──────────────────────────── */}
        {/* Logo placeholder removed: status line sits here until the new logo */}
        <section className="left-sec desktop-only">
          <StatusLine />
        </section>

        <section className="right-sec desktop-only" ref={dropdownRef}>
          <ColorSwitcher />

          <button
            className={`nav-hamburger ${desktopOpen ? "is-open" : ""}`}
            onClick={() => setDesktopOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {desktopOpen ? (
              /* × close */
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <line x1="1" y1="1" x2="15" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="15" y1="1" x2="1"  y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : (
              /* two-line hamburger */
              <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden="true">
                <line x1="0" y1="1"  x2="22" y2="1"  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="0" y1="11" x2="22" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            )}
          </button>

          {/* Dropdown */}
          <div className={`desktop-dropdown ${desktopOpen ? "open" : ""}`}>
            {navLinks.map(({ href, id, label }) => (
              <a
                key={id}
                href={href}
                className={active === id ? "active" : ""}
                onClick={(e) => handleNavClick(e, href, id)}
              >
                <span className="dd-label">{label}</span>
                <span className="dd-arrow">→</span>
              </a>
            ))}
          </div>
        </section>

        {/* ── Mobile header ────────────────────── */}
        <div className="mobile-header">
          <StatusLine />
        </div>

        {/* ── Mobile FAB ───────────────────────── */}
        <div className={`mobile-nav-wrapper ${menuOpen ? "open" : ""}`}>
          <button className="mobile-fab" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24">
                <line x1="18" y1="6"  x2="6"  y2="18" stroke="currentColor" strokeWidth="2"/>
                <line x1="6"  y1="6"  x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24">
                <line x1="3" y1="6"  x2="21" y2="6"  stroke="currentColor" strokeWidth="2"/>
                <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2"/>
                <line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2"/>
              </svg>
            )}
          </button>

          <ul className="mobile-fab-menu">
            {navLinks.map(({ href, id, label }) => (
              <li key={id}>
                <button
                  className={active === id ? "active" : ""}
                  onClick={(e) => handleNavClick(e, href, id)}
                >
                  <img src={`/assets/images/${id}-icon.svg`} alt={label} />
                  <p>{label}</p>
                </button>
              </li>
            ))}
            <li><ColorSwitcher /></li>
          </ul>
        </div>

      </nav>
    </div>
  );
}

export default Nav;

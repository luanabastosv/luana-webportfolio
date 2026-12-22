import { useState, useRef, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

const themes = [
  { name: "Minimal", key: "paper",             color: "#151515" },
  { name: "Coding",  key: "designing",         color: "#8228F0" },
  { name: "Design",  key: "strawberry-fields", color: "#6B3CFF" },
  { name: "Surfing", key: "surfing-sky",  color: "#0259DD" },
  { name: "Skating", key: "happy-woods",  color: "#2F6B58" },
];

function ColorSwitcher() {
  const { theme, changeTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const switcherRef = useRef(null);

  const current = themes.find((t) => t.key === theme) ?? themes[0];

  useEffect(() => {
    function handleClickOutside(e) {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleThemeChange = (e, newTheme) => {
    e.preventDefault();
    changeTheme(newTheme);
    setIsOpen(false);
  };

  return (
    <div ref={switcherRef} className={`color-switcher ${isOpen ? "open" : ""}`}>

      <button
        className="fab-icon"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Choose my vibe (current: ${current.name})`}
      >
        <span className="theme-dot" style={{ background: current.color }} />
        <span className="theme-label">
          <span className="label-full">Choose my vibe</span>
          <span className="label-short">Vibe</span>
        </span>
      </button>

      {/* Dropdown */}
      <div className="theme-list">
        {themes.map((t) => (
          <button
            key={t.key}
            className={`theme-item ${theme === t.key ? "active" : ""}`}
            onClick={(e) => handleThemeChange(e, t.key)}
          >
            <span className="swatch" style={{ background: t.color }} />
            <span className="theme-name">{t.name}</span>
          </button>
        ))}
      </div>

    </div>
  );
}

export default ColorSwitcher;

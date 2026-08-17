import { useState, useRef, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

const themes = [
  { name: "Sun",   key: "tangerine",         color: "#D94F00" },
  { name: "Ocean", key: "surfing-sky",        color: "#0259DD" },
  { name: "Woods", key: "happy-woods",        color: "#4E8F7A" },
  { name: "Earth", key: "strawberry-fields",  color: "#6B3CFF" },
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

      {/* Trigger — matches "see my work" line-arrow style */}
      <button className="fab-icon" onClick={() => setIsOpen(!isOpen)}>
        <span className="theme-dot" style={{ background: current.color }} />
        <span className="theme-label">{current.name}</span>
        <span className="line-arrow">→</span>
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

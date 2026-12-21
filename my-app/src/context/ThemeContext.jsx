import { createContext, useContext, useState } from "react";

// Default vibe ("Coding"). index.html sets the same data-theme on <html>
// so the first paint already uses it.
const DEFAULT_THEME = "designing";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  const changeTheme = (newTheme) => {
    document.documentElement.setAttribute("data-theme", newTheme);
    // keep the phone browser bars in the vibe's background colour
    const bkg = getComputedStyle(document.documentElement).getPropertyValue("--bkg-color").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bkg);
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

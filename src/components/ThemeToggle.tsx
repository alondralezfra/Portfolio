import { useEffect, useState } from "react";
import { parseTheme, type Theme } from "../menu";

// The same key is read by the script in index.html, which applies the saved theme before the first paint.
const THEME_KEY = "portfolio-theme";

function savedTheme(): Theme {
  try {
    return parseTheme(window.localStorage.getItem(THEME_KEY));
  } catch {
    return "light"; // storage can be blocked; light still works
  }
}

/** Header button that switches between the light and dark theme. Light is the default; the choice is remembered. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(savedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // not saving the preference is fine
    }
  }, [theme]);

  return (
    <button type="button" className="btn secondary" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      {theme === "dark" ? "Light mode" : "Dark mode"}
    </button>
  );
}

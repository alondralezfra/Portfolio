import { useEffect } from "react";
import { parseTheme } from "../menu";
import { STORAGE_KEYS } from "../storage";
import { ui } from "../ui";
import { useStoredChoice } from "../useStoredChoice";
import { PictureButton } from "./PictureButton";

/**
 * The wall light switch: up (on) while the cafe is in light mode, down (off) in dark mode. Light is the default; the choice is
 * remembered. Its caption says what pressing it does.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useStoredChoice(STORAGE_KEYS.theme, parseTheme);

  // The page's colours follow this attribute (the script in index.html sets it before the first paint, from the saved choice).
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <PictureButton picture={theme === "dark" ? "switch-off" : "switch-on"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      {theme === "dark" ? ui.theme.toLight : ui.theme.toDark}
    </PictureButton>
  );
}

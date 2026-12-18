import { useEffect } from "react";
import { parseTheme } from "../menu";
import { STORAGE_KEYS } from "../storage";
import { ui } from "../ui";
import { useStoredChoice } from "../useStoredChoice";
import { Button } from "./Button";

/** Button that switches between the light and dark theme. Light is the default; the choice is remembered. */
export function ThemeToggle() {
  const [theme, setTheme] = useStoredChoice(STORAGE_KEYS.theme, parseTheme);

  // The page's colours follow this attribute (the script in index.html sets it before the first paint, from the saved choice).
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <Button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      {theme === "dark" ? ui.theme.toLight : ui.theme.toDark}
    </Button>
  );
}

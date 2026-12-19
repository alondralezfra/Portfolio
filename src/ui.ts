import data from "./data/ui.json";
import type { Level } from "./menu";

/** Every word the page shows that is not content (labels, buttons, headings, spoken-only text), in one typed place. */
export interface Ui {
  title: string;
  page: { skipLink: string; strip: string };
  tabs: {
    listLabel: string;
    navLabel: string;
    sections: { id: string; label: string; hint: string; heading: string }[];
  };
  sweetness: { legend: string; legendHint: string; levels: Record<Level, { name: string; hint: string }> };
  settings: {
    viewAsList: string;
    viewAsArt: { tray: string; menuBoard: string };
  };
  theme: { toDark: string; toLight: string };
  card: {
    open: string;
    label: string;
    eyebrow: string;
    backTitle: string;
    copyEmail: string;
    copied: string;
    copyFailed: string;
    flip: string;
    flipToFront: string;
    flipToBack: string;
    close: string;
    linkedin: string;
    github: string;
  };
  welcome: { label: string; title: string; body: string[]; close: string };
  error: { title: string; body: string; reload: string };
  item: {
    ingredients: string;
    close: string;
    visitWebsite: string;
    viewCode: string;
    for: string;
    opensInNewTab: string;
  };
  counter: { hide: string; show: string };
  slide: { goTo: string };
  tray: { listLabel: string };
  board: { listLabel: string };
  story: { hobbies: string; photos: string };
}

/** The page's text. Components read it from here and never hardcode a word. */
export const ui = data as Ui;

/** The visually hidden heading of a section (its visible name is on the tab). */
export function sectionHeading(id: string): string {
  const section = ui.tabs.sections.find((s) => s.id === id);
  return section?.heading ?? section?.label ?? id;
}

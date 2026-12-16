/** A dish on the menu: a project (bread) or a job (drink). */
export interface MenuItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  details: string[];
  duration: string;
  tech: string[];
}

/** How much to show: the "sweetness" of the write-up. */
export const LEVELS = ["light", "medium", "deep"] as const;
export type Level = (typeof LEVELS)[number];

export function isLevel(value: string): value is Level {
  return (LEVELS as readonly string[]).includes(value);
}

/**
 * Which section is in front in the sliding strip: the one whose centre is closest to the given point (the centre of what
 * the visitor sees). Panels can differ in width, so it works from their centres. The first when there are none.
 */
export function nearestPanelIndex(centers: readonly number[], point: number): number {
  let best = 0;
  let bestDistance = Infinity;
  centers.forEach((center, index) => {
    const distance = Math.abs(center - point);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

/** Which illustrated view a section has (the page text names it, see `ui.settings.viewAsArt`). */
export type ArtKey = "tray" | "menuBoard";

/** The settings shown on the counter for a section. They are always shown, so the counter keeps its size; `enabled` says whether they apply. */
export interface SectionSettings {
  /** Whether the settings apply to this section (otherwise they are shown dimmed and disabled). */
  enabled: boolean;
  /** Which illustrated view the "View as list" button swaps. */
  art: ArtKey;
}

/** Bread Tray and Drinks use the settings; Our Story and unknown sections show them disabled, laid out like the Bread Tray's. */
export function settingsFor(sectionId: string): SectionSettings {
  if (sectionId === "bread-tray") return { enabled: true, art: "tray" };
  if (sectionId === "drinks") return { enabled: true, art: "menuBoard" };
  return { enabled: false, art: "tray" };
}

/**
 * Which way a vertical drag went, once it has gone far enough to mean it (so a tap, or a slip of the finger, is neither).
 * Down is positive, as on the screen.
 */
export function swipeDirection(deltaY: number, threshold = 24): "down" | "up" | null {
  if (Number.isNaN(deltaY)) return null;
  if (deltaY >= threshold) return "down";
  if (deltaY <= -threshold) return "up";
  return null;
}

/** The colour theme. Light is the default, whatever the visitor's system prefers. */
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Reads a saved theme; anything unknown or missing means light. */
export function parseTheme(value: string | null | undefined): Theme {
  return value === "dark" ? "dark" : "light";
}

/** How the Bread Tray and Drinks are shown: the illustrated art (tray, menu board) or the plain list. */
export const VIEWS = ["art", "list"] as const;
export type View = (typeof VIEWS)[number];

/** Reads a saved view preference; anything unknown or missing means the illustrated art. */
export function parseView(value: string | null | undefined): View {
  return (VIEWS as readonly (string | null | undefined)[]).includes(value) ? (value as View) : "art";
}

/** Whether the welcome note still has to be shown: it is until the visitor has closed it once. */
export const WELCOMES = ["show", "seen"] as const;
export type Welcome = (typeof WELCOMES)[number];

/** Reads the saved welcome state; anything unknown or missing means the visitor has not seen the note yet. */
export function parseWelcome(value: string | null | undefined): Welcome {
  return value === "seen" ? "seen" : "show";
}

/** A spot on the tray as percentages of its width and height (centre of the bread). */
export interface TrayPoint {
  x: number;
  y: number;
}

const TRAY_SPACING = 20;
const TRAY_ROW_WIDTH = 80; // a row never spreads wider than this share of the tray
const TRAY_ROW_Y = { one: [50], two: [32, 67] } as const;

/**
 * Where each bread sits on the tray: one row for up to three breads, otherwise two staggered rows (top row gets the
 * extra bread). Positions depend only on how many breads there are, so a bread never moves when others are filtered out.
 */
export function trayLayout(count: number): TrayPoint[] {
  if (count <= 0) return [];
  const rowSizes = count <= 3 ? [count] : [Math.ceil(count / 2), Math.floor(count / 2)];
  const ys = rowSizes.length === 1 ? TRAY_ROW_Y.one : TRAY_ROW_Y.two;
  const points: TrayPoint[] = [];
  rowSizes.forEach((size, row) => {
    const spacing = Math.min(TRAY_SPACING, TRAY_ROW_WIDTH / size);
    for (let i = 0; i < size; i++) {
      points.push({ x: Math.round((50 + (i - (size - 1) / 2) * spacing) * 10) / 10, y: ys[row] ?? 50 });
    }
  });
  return points;
}

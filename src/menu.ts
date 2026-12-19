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

/** How many sugar cubes a sweetness level is drawn with: one for the lightest, one more for each level after it. */
export function cubesFor(level: Level): number {
  return LEVELS.indexOf(level) + 1;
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

const TRAY_RING = { rx: 31, ry: 30 }; // how far from the middle the ring of breads is, as a share of the tray's width and height
const TRAY_CENTRE_FROM = 6; // from this many breads on, one sits in the middle and the rest go round it

/**
 * Where each bread sits on the tray: spread round the tray's oval like the hours of a clock, the first at the upper left
 * and going clockwise, so the focus order is the reading order. From six breads one bread sits in the middle (the last).
 * Positions depend only on how many breads there are, so a bread never moves when others are filtered out.
 */
export function trayLayout(count: number): TrayPoint[] {
  if (count <= 0) return [];
  if (count === 1) return [{ x: 50, y: 50 }];
  const centre = count >= TRAY_CENTRE_FROM;
  const ring = centre ? count - 1 : count;
  // An even ring starts half a step before the top, so that no bread sits right on the rim at the top; an odd one starts at the top.
  const start = ring % 2 === 0 ? -90 - 180 / ring : -90;
  const round = (value: number) => Math.round(value * 10) / 10;
  const points = Array.from({ length: ring }, (_, i) => {
    const angle = ((start + (360 / ring) * i) * Math.PI) / 180;
    return { x: round(50 + TRAY_RING.rx * Math.cos(angle)), y: round(50 + TRAY_RING.ry * Math.sin(angle)) };
  });
  return centre ? [...points, { x: 50, y: 50 }] : points;
}

/** A rectangle in pixels. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The smallest box holding every visibly drawn pixel (alpha above 20) of RGBA image data, or null for an image with
 * nothing drawn. Used to find where a bread or drink really is inside its drawing's empty margin.
 */
export function drawnBox(data: ArrayLike<number>, width: number, height: number): Box | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/** The shape of the oval on the item paper, in the paper's own pixels (measured on item-oval.png). */
export const ITEM_OVAL = { width: 202, height: 238 };

/** How much of the oval's width and height the drawing may reach at most, so a little space is left all round. */
const OVAL_FILL = 0.8;

/** Where to put a drawing so it sits centred in the oval, as percentages of the oval's width and height. */
export interface OvalFit {
  left: number;
  top: number;
  /** Width of the whole image (empty margin included). */
  width: number;
}

/**
 * Sizes and places an image so that the part that is really drawn (`drawn`, inside an image of `image` pixels) is centred
 * in the oval and its corners stay inside the ellipse, shrunk to OVAL_FILL, however wide, tall or padded the drawing is.
 */
export function fitInOval(drawn: Box, image: { width: number; height: number }, oval = ITEM_OVAL): OvalFit {
  const a = oval.width / 2;
  const b = oval.height / 2;
  // A box centred in an ellipse has its corners inside it while (w/2a)² + (h/2b)² <= 1.
  const reach = Math.hypot(drawn.width / (2 * a), drawn.height / (2 * b));
  const scale = OVAL_FILL / reach;
  const centreX = drawn.x + drawn.width / 2;
  const centreY = drawn.y + drawn.height / 2;
  return {
    left: ((a - centreX * scale) / oval.width) * 100,
    top: ((b - centreY * scale) / oval.height) * 100,
    width: ((image.width * scale) / oval.width) * 100,
  };
}

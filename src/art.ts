import tray from "./assets/art/tray-empty.webp";

/*
  The drawings that are looked up in code. (The ones the stylesheet uses are referenced there; `src/content.test.ts` checks
  that every drawing, wherever it is used, exists and is used.)
  A drawing for an item is found by its id: the file is named after the project or job. An item without a drawing yet simply
  shows its label.
*/
const breads = import.meta.glob<string>("./assets/art/breads/*.png", { eager: true, query: "?url", import: "default" });
const drinks = import.meta.glob<string>("./assets/art/drinks/*.png", { eager: true, query: "?url", import: "default" });

export const art = {
  /** The empty bread tray. */
  tray,
  /** The bread for a project id, if it has been drawn. */
  bread: (id: string): string | undefined => breads[`./assets/art/breads/${id}.png`],
  /** The drink for a job id, if it has been drawn. */
  drink: (id: string): string | undefined => drinks[`./assets/art/drinks/${id}.png`],
};

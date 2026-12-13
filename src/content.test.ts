/// <reference types="node" />
// (Only this test file reads the disk, so Node's types are pulled in here and not for the whole app.)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import experiences from "./data/experiences.json";
import projects from "./data/projects.json";
import story from "./data/story.json";
import { LEVELS, settingsFor } from "./menu";
import type { Story } from "./model";
import { STORAGE_KEYS } from "./storage";
import { sectionHeading, ui } from "./ui";

/**
 * The content contract. Content lives in JSON, drawings live in folders, and nothing in the build notices when the two
 * drift apart (a missing drawing only logs a warning and then silently disappears for visitors). These tests make it
 * loud: add a project without drawing its bread, rename a drawing, or leave a story photo behind, and one of them fails.
 */

const root = fileURLToPath(new URL("../", import.meta.url));
const path = (relative: string) => root + relative;
const read = (relative: string) => readFileSync(path(relative), "utf-8");
const files = (relative: string) => readdirSync(path(relative)).filter((name) => !name.startsWith("."));
const text = (value: unknown) => typeof value === "string" && value.trim().length > 0;
const duplicates = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);

describe.each([
  { kind: "project", items: projects, art: "src/assets/art/breads" },
  { kind: "job", items: experiences, art: "src/assets/art/drinks" },
])("every $kind", ({ items, art }) => {
  it("has a unique id", () => {
    expect(duplicates(items.map((item) => item.id))).toEqual([]);
  });

  it("has the text and lists the dish needs", () => {
    for (const item of items) {
      for (const field of ["id", "title", "name", "summary", "description", "duration"] as const) {
        expect(text(item[field]), `${item.id}: ${field}`).toBe(true);
      }
      expect(item.details.length, `${item.id}: details`).toBeGreaterThan(0);
      expect(item.details.every(text), `${item.id}: details`).toBe(true);
      expect(item.tech.length, `${item.id}: tech`).toBeGreaterThan(0);
    }
  });

  it("has a drawing named after its id, and every drawing belongs to something", () => {
    const drawn = files(art).map((name) => name.replace(/\.png$/, ""));
    const ids = items.map((item) => item.id);
    expect(ids.filter((id) => !drawn.includes(id)), `no drawing in ${art}/ for`).toEqual([]);
    expect(drawn.filter((name) => !ids.includes(name)), `a drawing in ${art}/ that nothing uses`).toEqual([]);
  });
});

describe("links", () => {
  it("are secure web addresses", () => {
    for (const project of projects as { id: string; website?: string; code?: string }[]) {
      for (const link of [project.website, project.code]) {
        if (link !== undefined) expect(link.startsWith("https://"), `${project.id}: ${link}`).toBe(true);
      }
    }
  });
});

describe("Our Story photos", () => {
  const photos = [
    { where: "owner", src: story.owner.photo, alt: story.owner.photoAlt },
    ...story.hobbies.map((h) => ({ where: h.id, src: h.photo, alt: h.photoAlt })),
    ...story.photos.map((p) => ({ where: p.id, src: p.src, alt: p.alt })),
  ];

  it("exist in public/ and have alt text", () => {
    for (const photo of photos) {
      if (photo.src === null) continue; // a photo still to come shows a placeholder instead
      expect(existsSync(path(`public/${photo.src}`)), `${photo.where}: public/${photo.src}`).toBe(true);
      expect(text(photo.alt), `${photo.where}: alt text`).toBe(true);
    }
  });

  it("have crops that stay inside the photo (a point to keep in view of 0 to 100%, and a zoom of 1 to 3)", () => {
    const typed = story as Story;
    const crops = [typed.owner.crop, ...typed.hobbies.map((h) => h.crop), ...typed.photos.map((p) => p.crop)];
    for (const crop of crops) {
      if (crop === undefined) continue;
      for (const point of [crop.x, crop.y]) {
        if (point !== undefined) expect(point >= 0 && point <= 100, `crop point ${point}`).toBe(true);
      }
      if (crop.zoom !== undefined) expect(crop.zoom >= 1 && crop.zoom <= 3, `zoom ${crop.zoom}`).toBe(true);
    }
  });

  it("are all used, so no photo is left behind in the folder", () => {
    const used = photos.map((photo) => photo.src).filter((src): src is string => src !== null);
    const onDisk = files("public/images/story").map((name) => `images/story/${name}`);
    expect(onDisk.filter((src) => !used.includes(src))).toEqual([]);
  });
});

describe("the drawings the styles, the page and the components refer to", () => {
  const code = readdirSync(path("src"), { recursive: true, encoding: "utf-8" })
    .filter((name) => /\.tsx?$/.test(name) && !name.endsWith(".test.ts"))
    .map((name) => read(`src/${name}`))
    .join("\n");
  const styles = files("styles")
    .filter((name) => name.endsWith(".css"))
    .map((name) => read(`styles/${name}`))
    .join("\n");
  const sources = styles + read("index.html") + code;
  const referenced = [...sources.matchAll(/assets\/art\/([\w./-]+\.(?:png|webp))/g)].map((m) => m[1]!);

  it("all exist (a missing one only logs a warning in the build, and then vanishes for visitors)", () => {
    expect(referenced.length).toBeGreaterThan(0);
    expect(referenced.filter((file) => !existsSync(path(`src/assets/art/${file}`)))).toEqual([]);
  });

  it("are all used, so replacing a drawing never leaves an old one behind", () => {
    const top = files("src/assets/art").filter((name) => /\.(png|webp)$/.test(name));
    expect(top.filter((name) => !referenced.includes(name))).toEqual([]);
  });
});

describe("the page text (src/data/ui.json)", () => {
  const leaves = (value: unknown): string[] =>
    typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(leaves) : [];

  it("has no empty text anywhere", () => {
    const strings = leaves(ui);
    expect(strings.length).toBeGreaterThan(40);
    expect(strings.filter((s) => !text(s))).toEqual([]);
  });

  it("names every section once, with a heading for screen readers", () => {
    const ids = ui.tabs.sections.map((section) => section.id);
    expect(ids).toEqual(["bread-tray", "drinks", "our-story"]);
    expect(duplicates(ids)).toEqual([]);
    for (const id of ids) expect(sectionHeading(id).length, id).toBeGreaterThan(0);
  });

  it("names every sweetness level", () => {
    for (const level of LEVELS) {
      expect(text(ui.sweetness.levels[level].name), `${level}: name`).toBe(true);
      expect(text(ui.sweetness.levels[level].hint), `${level}: hint`).toBe(true);
    }
  });

  it("has a button label for the illustrated view of every section", () => {
    for (const { id } of ui.tabs.sections) {
      expect(text(ui.settings.viewAsArt[settingsFor(id).art]), id).toBe(true);
    }
  });
});

describe("the script that runs before the app", () => {
  it("reads the same theme key the app saves it under (it sets the theme before the first paint, to avoid a flash)", () => {
    expect(read("index.html")).toContain(`localStorage.getItem("${STORAGE_KEYS.theme}")`);
  });
});

describe("the art map (styles/art.css)", () => {
  const sheets = files("styles").filter((name) => name.endsWith(".css"));
  const map = read("styles/art.css");
  const rest = sheets.filter((name) => name !== "art.css").map((name) => read(`styles/${name}`)).join("\n");
  const defined = [...map.matchAll(/--(art-[\w-]+):/g)].map((m) => m[1]!);
  const used = [...rest.matchAll(/var\(--(art-[\w-]+)\)/g)].map((m) => m[1]!);

  it("defines every drawing name the styles use (a typo would only make a picture silently disappear)", () => {
    expect(used.length).toBeGreaterThan(0);
    expect([...new Set(used)].filter((name) => !defined.includes(name))).toEqual([]);
  });

  it("is not carrying names nothing uses", () => {
    expect(defined.filter((name) => !used.includes(name))).toEqual([]);
  });

  it("defines each name once", () => {
    expect(duplicates(defined)).toEqual([]);
  });

  it("keeps the drawing paths here and nowhere else in the styles", () => {
    expect(rest).not.toContain("assets/art/");
  });
});

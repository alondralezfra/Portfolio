import { describe, expect, it } from "vitest";
import { isLevel, parseTheme, parseView, trayLayout } from "./menu";

describe("isLevel", () => {
  it("accepts only known levels", () => {
    expect(isLevel("deep")).toBe(true);
    expect(isLevel("extra")).toBe(false);
  });
});

describe("parseView", () => {
  it("accepts the two views", () => {
    expect(parseView("art")).toBe("art");
    expect(parseView("list")).toBe("list");
  });

  it("falls back to the illustrated art for anything else, including the old tray value", () => {
    expect(parseView(null)).toBe("art");
    expect(parseView(undefined)).toBe("art");
    expect(parseView("")).toBe("art");
    expect(parseView("grid")).toBe("art");
    expect(parseView("tray")).toBe("art");
  });
});

describe("trayLayout", () => {
  it("has no spots for an empty tray", () => {
    expect(trayLayout(0)).toEqual([]);
    expect(trayLayout(-2)).toEqual([]);
  });

  it("centres a single bread", () => {
    expect(trayLayout(1)).toEqual([{ x: 50, y: 50 }]);
  });

  it("puts up to three breads in one row", () => {
    const points = trayLayout(3);
    expect(new Set(points.map((p) => p.y)).size).toBe(1);
    expect(points.map((p) => p.x)).toEqual([30, 50, 70]);
  });

  it("uses two rows from four breads, with the extra bread on top", () => {
    const points = trayLayout(7);
    expect(points).toHaveLength(7);
    expect(points.filter((p) => p.y === 32)).toHaveLength(4);
    expect(points.filter((p) => p.y === 67)).toHaveLength(3);
  });

  it("gives every bread its own spot, inside the tray and centred", () => {
    for (let count = 1; count <= 12; count++) {
      const points = trayLayout(count);
      expect(points).toHaveLength(count);
      expect(new Set(points.map((p) => `${p.x},${p.y}`)).size).toBe(count);
      for (const p of points) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(100);
      }
      expect(points.reduce((sum, p) => sum + p.x, 0) / count).toBeCloseTo(50, 0);
    }
  });
});

describe("parseTheme", () => {
  it("accepts dark and light", () => {
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("light")).toBe("light");
  });

  it("is light for anything else, never following the system", () => {
    expect(parseTheme(null)).toBe("light");
    expect(parseTheme(undefined)).toBe("light");
    expect(parseTheme("")).toBe("light");
    expect(parseTheme("DARK")).toBe("light");
    expect(parseTheme("auto")).toBe("light");
  });
});

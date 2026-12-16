import { describe, expect, it } from "vitest";
import { isLevel, nearestPanelIndex, parseTheme, parseView, parseWelcome, settingsFor, swipeDirection, trayLayout } from "./menu";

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

describe("parseWelcome", () => {
  it("shows the note to a visitor who has not closed it yet", () => {
    expect(parseWelcome(null)).toBe("show");
    expect(parseWelcome(undefined)).toBe("show");
    expect(parseWelcome("")).toBe("show");
  });

  it("stays closed once it has been seen", () => {
    expect(parseWelcome("seen")).toBe("seen");
  });

  it("shows the note again for a saved value that is not valid (an old or edited one)", () => {
    expect(parseWelcome("yes")).toBe("show");
    expect(parseWelcome("SEEN")).toBe("show");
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

describe("nearestPanelIndex", () => {
  // Three panels of different widths, centred at 410, 1230 and 2000.
  const centers = [410, 1230, 2000];

  it("is the panel whose centre is closest to the middle of the view", () => {
    expect(nearestPanelIndex(centers, 410)).toBe(0);
    expect(nearestPanelIndex(centers, 1230)).toBe(1);
    expect(nearestPanelIndex(centers, 2000)).toBe(2);
  });

  it("picks the nearer panel while the strip is between two", () => {
    expect(nearestPanelIndex(centers, 800)).toBe(0);
    expect(nearestPanelIndex(centers, 830)).toBe(1);
    expect(nearestPanelIndex(centers, 1700)).toBe(2);
  });

  it("stays inside the panels when overscrolled", () => {
    expect(nearestPanelIndex(centers, -500)).toBe(0);
    expect(nearestPanelIndex(centers, 9000)).toBe(2);
  });

  it("is the first panel when there are none", () => {
    expect(nearestPanelIndex([], 300)).toBe(0);
  });
});

describe("settingsFor", () => {
  it("gives the Bread Tray the tray view", () => {
    expect(settingsFor("bread-tray")).toEqual({ enabled: true, art: "tray" });
  });

  it("gives Drinks the menu board view", () => {
    expect(settingsFor("drinks")).toEqual({ enabled: true, art: "menuBoard" });
  });

  it("shows the settings disabled for Our Story and anything unknown", () => {
    for (const id of ["our-story", "", "nope"]) {
      expect(settingsFor(id)).toEqual({ enabled: false, art: "tray" });
    }
  });
});

describe("swipeDirection", () => {
  it("is down or up once the drag is long enough", () => {
    expect(swipeDirection(60)).toBe("down");
    expect(swipeDirection(-60)).toBe("up");
  });

  it("counts a drag of exactly the threshold", () => {
    expect(swipeDirection(24)).toBe("down");
    expect(swipeDirection(-24)).toBe("up");
  });

  it("is nothing for a tap or a small slip", () => {
    expect(swipeDirection(0)).toBeNull();
    expect(swipeDirection(23)).toBeNull();
    expect(swipeDirection(-23)).toBeNull();
  });

  it("uses the threshold it is given, and ignores nonsense", () => {
    expect(swipeDirection(10, 8)).toBe("down");
    expect(swipeDirection(10, 40)).toBeNull();
    expect(swipeDirection(Number.NaN)).toBeNull();
  });
});

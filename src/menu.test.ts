import { describe, expect, it } from "vitest";
import { cubesFor, drawnBox, fitInOval, ITEM_OVAL, isLevel, LEVELS, nearestPanelIndex, parseTheme, parseView, parseWelcome, settingsFor, swipeDirection, trayLayout } from "./menu";

describe("isLevel", () => {
  it("accepts only known levels", () => {
    expect(isLevel("deep")).toBe(true);
    expect(isLevel("extra")).toBe(false);
  });
});

describe("cubesFor", () => {
  it("is one cube for light, two for medium and three for deep", () => {
    expect(LEVELS.map(cubesFor)).toEqual([1, 2, 3]);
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

  it("puts two breads either side of the middle", () => {
    const [left, right] = trayLayout(2);
    expect(left!.y).toBe(right!.y);
    expect(left!.x).toBeLessThan(50);
    expect(right!.x).toBeGreaterThan(50);
  });

  it("goes round the tray clockwise from the upper left, with the last bread in the middle from six breads", () => {
    const points = trayLayout(7);
    expect(points).toHaveLength(7);
    expect(points[6]).toEqual({ x: 50, y: 50 });
    const [first, second, third] = points;
    expect(first!.x).toBeLessThan(50);
    expect(first!.y).toBeLessThan(50);
    expect(second!.x).toBeGreaterThan(50);
    expect(second!.y).toBeLessThan(50);
    expect(third!.x).toBeGreaterThan(second!.x);
  });

  it("keeps five breads or fewer on the ring, none in the middle", () => {
    for (let count = 2; count <= 5; count++) {
      expect(trayLayout(count).some((p) => p.x === 50 && p.y === 50), `${count} breads`).toBe(false);
    }
  });

  it("gives every bread its own spot, inside the tray and balanced around the middle", () => {
    for (let count = 1; count <= 12; count++) {
      const points = trayLayout(count);
      expect(points).toHaveLength(count);
      expect(new Set(points.map((p) => `${p.x},${p.y}`)).size).toBe(count);
      for (const p of points) {
        expect(p.x).toBeGreaterThan(10);
        expect(p.x).toBeLessThan(90);
        expect(p.y).toBeGreaterThan(10);
        expect(p.y).toBeLessThan(90);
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

describe("drawnBox", () => {
  const image = (width: number, height: number, drawn: [number, number][]) => {
    const data = new Uint8ClampedArray(width * height * 4);
    for (const [x, y] of drawn) data[(y * width + x) * 4 + 3] = 255;
    return data;
  };

  it("finds the box around what is drawn", () => {
    expect(drawnBox(image(10, 8, [[2, 1], [6, 5]]), 10, 8)).toEqual({ x: 2, y: 1, width: 5, height: 5 });
  });

  it("is a single pixel for a single dot", () => {
    expect(drawnBox(image(4, 4, [[3, 0]]), 4, 4)).toEqual({ x: 3, y: 0, width: 1, height: 1 });
  });

  it("ignores faint specks and returns null for an empty image", () => {
    const data = new Uint8ClampedArray(4 * 4 * 4);
    data[3] = 20;
    expect(drawnBox(data, 4, 4)).toBeNull();
  });
});

describe("fitInOval", () => {
  /** Where the corners of the drawn part land, as a share of the ellipse's reach (1 = on the edge). */
  const reachOf = (drawn: { x: number; y: number; width: number; height: number }, image: { width: number; height: number }) => {
    const fit = fitInOval(drawn, image);
    const scale = ((fit.width / 100) * ITEM_OVAL.width) / image.width;
    const w = drawn.width * scale;
    const h = drawn.height * scale;
    const left = (fit.left / 100) * ITEM_OVAL.width + drawn.x * scale;
    const top = (fit.top / 100) * ITEM_OVAL.height + drawn.y * scale;
    const centre = { x: left + w / 2, y: top + h / 2 };
    return { reach: Math.hypot(w / ITEM_OVAL.width, h / ITEM_OVAL.height) * 1, centre };
  };

  it.each([
    ["a wide padded bread", { x: 30, y: 81, width: 344, height: 244 }, { width: 400, height: 400 }],
    ["a small centred bread", { x: 103, y: 129, width: 174, height: 159 }, { width: 400, height: 400 }],
    ["a tall drink with no padding", { x: 0, y: 0, width: 360, height: 500 }, { width: 360, height: 500 }],
    ["a wide drink with no padding", { x: 0, y: 0, width: 500, height: 433 }, { width: 500, height: 433 }],
  ])("keeps %s inside the oval with room to spare and centred", (_name, drawn, image) => {
    const { reach, centre } = reachOf(drawn, image);
    expect(reach).toBeLessThan(1);
    expect(centre.x).toBeCloseTo(ITEM_OVAL.width / 2, 5);
    expect(centre.y).toBeCloseTo(ITEM_OVAL.height / 2, 5);
  });
});

import { describe, expect, it } from "vitest";
import { parseTheme, parseView, parseWelcome } from "./menu";
import { readChoice, STORAGE_KEYS, writeChoice, type ChoiceStorage } from "./storage";

/** A stand-in for localStorage. */
function memory(initial: Record<string, string> = {}): ChoiceStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

const blocked: ChoiceStorage = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("blocked");
  },
};

describe("readChoice", () => {
  it("reads a saved choice", () => {
    expect(readChoice(memory({ [STORAGE_KEYS.view]: "list" }), STORAGE_KEYS.view, parseView)).toBe("list");
    expect(readChoice(memory({ [STORAGE_KEYS.theme]: "dark" }), STORAGE_KEYS.theme, parseTheme)).toBe("dark");
  });

  it("gives the default when nothing is saved", () => {
    expect(readChoice(memory(), STORAGE_KEYS.view, parseView)).toBe("art");
    expect(readChoice(memory(), STORAGE_KEYS.theme, parseTheme)).toBe("light");
  });

  it("gives the default for a saved value that is not valid (an old or edited one)", () => {
    expect(readChoice(memory({ [STORAGE_KEYS.view]: "tray" }), STORAGE_KEYS.view, parseView)).toBe("art");
    expect(readChoice(memory({ [STORAGE_KEYS.theme]: "auto" }), STORAGE_KEYS.theme, parseTheme)).toBe("light");
  });

  it("gives the default when storage is blocked or missing", () => {
    expect(readChoice(blocked, STORAGE_KEYS.view, parseView)).toBe("art");
    expect(readChoice(undefined, STORAGE_KEYS.theme, parseTheme)).toBe("light");
  });
});

describe("the welcome note", () => {
  it("shows on a first visit, and stays closed once it was saved as seen", () => {
    const storage = memory();
    expect(readChoice(storage, STORAGE_KEYS.welcome, parseWelcome)).toBe("show");
    writeChoice(storage, STORAGE_KEYS.welcome, "seen");
    expect(readChoice(storage, STORAGE_KEYS.welcome, parseWelcome)).toBe("seen");
  });

  it("shows when storage is blocked, since nothing can be remembered", () => {
    expect(readChoice(blocked, STORAGE_KEYS.welcome, parseWelcome)).toBe("show");
  });
});

describe("writeChoice", () => {
  it("saves a choice under its key", () => {
    const storage = memory();
    writeChoice(storage, STORAGE_KEYS.view, "list");
    expect(storage.data).toEqual({ [STORAGE_KEYS.view]: "list" });
  });

  it("does not mind when storage is blocked or missing", () => {
    expect(() => writeChoice(blocked, STORAGE_KEYS.view, "list")).not.toThrow();
    expect(() => writeChoice(undefined, STORAGE_KEYS.view, "list")).not.toThrow();
  });

  it("round-trips with readChoice", () => {
    const storage = memory();
    writeChoice(storage, STORAGE_KEYS.theme, "dark");
    expect(readChoice(storage, STORAGE_KEYS.theme, parseTheme)).toBe("dark");
  });
});

describe("STORAGE_KEYS", () => {
  it("are different, so one choice never overwrites another", () => {
    expect(new Set(Object.values(STORAGE_KEYS)).size).toBe(Object.values(STORAGE_KEYS).length);
  });
});

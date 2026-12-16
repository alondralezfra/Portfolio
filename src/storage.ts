/** What we need from `localStorage`; a plain object can stand in for it in tests. */
export type ChoiceStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * The keys of the choices a visitor's browser remembers. The theme key is also written out in the script in `index.html`
 * (it runs before the app to avoid a flash); `src/content.test.ts` checks the two agree.
 */
export const STORAGE_KEYS = { view: "portfolio-view", theme: "portfolio-theme", welcome: "portfolio-welcome" } as const;

/** The browser's storage, or nothing when it is blocked (private modes, strict settings): the site works without it. */
export function browserStorage(): ChoiceStorage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** A remembered choice, turned into something valid by `parse`; whatever goes wrong, `parse(null)`, which is the default. */
export function readChoice<T>(storage: ChoiceStorage | undefined, key: string, parse: (raw: string | null) => T): T {
  try {
    return parse(storage?.getItem(key) ?? null);
  } catch {
    return parse(null);
  }
}

/** Remembers a choice. Not being able to is fine: the choice just lasts for this visit. */
export function writeChoice(storage: ChoiceStorage | undefined, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // storage is full or blocked
  }
}

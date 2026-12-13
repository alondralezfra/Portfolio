import { useCallback, useState } from "react";
import { browserStorage, readChoice, writeChoice } from "./storage";

/**
 * A choice the browser remembers between visits (like the view or the theme). It starts as whatever was saved, made valid
 * by `parse` (which also decides the default), and every change is saved.
 */
export function useStoredChoice<T extends string>(key: string, parse: (raw: string | null) => T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readChoice(browserStorage(), key, parse));

  const choose = useCallback(
    (next: T) => {
      setValue(next);
      writeChoice(browserStorage(), key, next);
    },
    [key],
  );

  return [value, choose];
}

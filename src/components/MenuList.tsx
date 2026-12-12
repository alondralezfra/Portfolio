import type { ReactNode } from "react";
import type { Level, MenuItem } from "../menu";
import { MenuItemCard } from "./MenuItemCard";

interface Props<T extends MenuItem> {
  items: readonly T[];
  level: Level;
  /** Text shown above the title, e.g. the company name. */
  eyebrow?: (item: T) => string | undefined;
  /** Links shown under the description, e.g. website and code. */
  actions?: (item: T) => ReactNode;
}

/** The plain, fully readable menu. The illustrated tray is a presentation layer over the same data. */
export function MenuList<T extends MenuItem>({ items, level, eyebrow, actions }: Props<T>) {
  return (
    <ul className="menu-list">
      {items.map((item) => (
        <li key={item.id} className="menu-item">
          <MenuItemCard item={item} level={level} eyebrow={eyebrow?.(item)} actions={actions?.(item)} />
        </li>
      ))}
    </ul>
  );
}

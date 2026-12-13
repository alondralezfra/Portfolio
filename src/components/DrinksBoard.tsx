import type { Experience } from "../model";
import { art } from "../art";
import { ui } from "../ui";

interface Props {
  items: readonly Experience[];
  onOpen: (item: Experience) => void;
}

/** The illustrated drinks menu board: a presentation layer over the same job data as the plain list. */
export function DrinksBoard({ items, onOpen }: Props) {
  return (
    <div className="menu-board">
      <ul aria-label={ui.board.listLabel}>
        {items.map((item) => {
          const drawing = art.drink(item.id);
          return (
            <li key={item.id}>
              <button type="button" className="drink" aria-haspopup="dialog" onClick={() => onOpen(item)}>
                {/* Decorative: the entry text next to it carries the meaning. */}
                {drawing ? <img className="drink-art" src={drawing} alt="" /> : <span aria-hidden="true" />}
                <span className="drink-text">
                  <span className="drink-name">{item.name}</span>
                  <span className="drink-role">{item.title}</span>
                  <span className="drink-dates">{item.duration}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

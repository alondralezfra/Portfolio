import type { Experience } from "../model";

// One drawing per job, named after the job id. A job without a drawing still shows its entry.
const drinkArt = import.meta.glob<string>("../assets/art/drinks/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

interface Props {
  items: readonly Experience[];
  onOpen: (item: Experience) => void;
}

/** The illustrated drinks menu board: a presentation layer over the same job data as the plain list. */
export function DrinksBoard({ items, onOpen }: Props) {
  return (
    <div className="menu-board">
      <ul aria-label="Jobs on the menu">
        {items.map((item) => {
          const art = drinkArt[`../assets/art/drinks/${item.id}.png`];
          return (
            <li key={item.id}>
              <button type="button" className="drink" aria-haspopup="dialog" onClick={() => onOpen(item)}>
                {/* Decorative: the entry text next to it carries the meaning. */}
                {art ? <img className="drink-art" src={art} alt="" /> : <span aria-hidden="true" />}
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

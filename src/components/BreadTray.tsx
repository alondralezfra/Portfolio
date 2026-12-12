import type { CSSProperties } from "react";
import { trayLayout } from "../menu";
import type { Project } from "../model";
import trayArt from "../assets/art/tray-empty.png";

// One drawing per project, named after the project id. A project without a drawing still shows its name.
const breadArt = import.meta.glob<string>("../assets/art/breads/*.png", {
  eager: true,
  query: "?url",
  import: "default",
});

function artFor(id: string): string | undefined {
  return breadArt[`../assets/art/breads/${id}.png`];
}

interface Props {
  /** Every project, in order. */
  items: readonly Project[];
  onOpen: (item: Project) => void;
  /** True when the sway is paused by the visitor. */
  still: boolean;
}

/** The illustrated tray: a presentation layer over the same project data as the plain list. */
export function BreadTray({ items, onOpen, still }: Props) {
  const layout = trayLayout(items.length);

  return (
    <div className={`tray${still ? " is-still" : ""}`}>
      {/* Decorative: the breads below carry the meaning. */}
      <img className="tray-art" src={trayArt} alt="" aria-hidden="true" />
      <ul className="tray-breads" aria-label="Projects on the tray">
        {items.map((item, index) => {
          const art = artFor(item.id);
          const { x, y } = layout[index] ?? { x: 50, y: 50 };
          const style = { left: `${x}%`, top: `${y}%`, "--i": index } as CSSProperties;
          return (
            <li key={item.id} className="tray-slot" style={style}>
              <button type="button" className="bread" aria-haspopup="dialog" aria-label={item.title} onClick={() => onOpen(item)}>
                {art && <img className="bread-art" src={art} alt="" />}
                <span className="paper-label bread-label">{item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

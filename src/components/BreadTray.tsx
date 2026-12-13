import type { CSSProperties } from "react";
import { trayLayout } from "../menu";
import type { Project } from "../model";
import { art } from "../art";
import { ui } from "../ui";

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
      <img className="tray-art" src={art.tray} alt="" aria-hidden="true" />
      <ul className="tray-breads" aria-label={ui.tray.listLabel}>
        {items.map((item, index) => {
          const drawing = art.bread(item.id);
          const { x, y } = layout[index] ?? { x: 50, y: 50 };
          const style = { left: `${x}%`, top: `${y}%`, "--i": index } as CSSProperties;
          return (
            <li key={item.id} className="tray-slot" style={style}>
              <button type="button" className="bread" aria-haspopup="dialog" aria-label={item.title} onClick={() => onOpen(item)}>
                {drawing && <img className="bread-art" src={drawing} alt="" />}
                <span className="paper-label bread-label">{item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

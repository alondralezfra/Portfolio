import { useEffect, useRef, type CSSProperties } from "react";
import { sectionHeading, ui } from "../ui";
import type { SectionDef } from "./SectionNav";

interface Props {
  sections: readonly SectionDef[];
  openId: string | null;
  onOpen: (id: string) => void;
  /** The visitor has asked the objects to stop shaking. */
  still: boolean;
}

/** The point of the drawing (of its 5760 width) a narrow screen starts centred on: the counter, between the tray and the menu. */
const START_X = 1750 / 5760;

/**
 * The cafe seen from inside: the drawn wall with the sign, and the three things on it that open the sections. Where each one
 * stands is set in room.css, in the drawing's own pixels. The buttons only mark the spots and carry the labels: what is seen
 * there is the section itself, shrunk onto the wall (see Station).
 */
export function Room({ sections, openId, onOpen, still }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A frame later, once the counter has been measured: its height decides how big the wall is.
    const frame = window.requestAnimationFrame(() => {
      const room = ref.current;
      if (room) room.scrollLeft = room.scrollWidth * START_X - room.clientWidth / 2;
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    // Focusable so keyboard users can scroll a room wider than the screen.
    <div ref={ref} className={`room${still ? " is-still" : ""}`} data-open={openId !== null} role="group" aria-label={ui.page.room} tabIndex={0}>
      <div className="wall">
        <div className="wall-art" aria-hidden="true" />
        <header className="sign">
          <h1 data-testid="title">{ui.title}</h1>
        </header>
        {/* While a section is open the objects behind it cannot be used. */}
        <div className="objects" inert={openId !== null}>
          {sections.map((section, index) => (
            <button
              key={section.id}
              type="button"
              id={`object-${section.id}`}
              className={`object object-${section.id}`}
              style={{ "--i": index } as CSSProperties}
              aria-label={sectionHeading(section.id)}
              aria-controls={`panel-${section.id}`}
              aria-expanded={section.id === openId}
              onClick={() => onOpen(section.id)}
            >
              <span className="paper-label object-label">{section.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

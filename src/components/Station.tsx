import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { sectionHeading } from "../ui";
import { CloseButton } from "./CloseButton";
import { useFloat } from "../useFloat";

interface Props {
  id: string;
  open: boolean;
  /** Another section is open, so this one is part of the blurred background. */
  behind: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * One section of the cafe: a single drawing that hangs small on the wall and, when opened, floats to the middle of the screen
 * (see useFloat). It is not a modal dialog, because the counter below (sweetness, View as list, the other sections) has to
 * stay usable. Escape, the X or a click beside it sends it back.
 */
export function Station({ id, open, behind, onClose, children }: Props) {
  const { station, mover, lift } = useFloat(id, open);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    // Escape inside a pop-up (a bread, the business card) closes only the pop-up, which marks the key as handled.
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) onCloseRef.current();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function onClick(event: MouseEvent) {
    if (!mover.current?.contains(event.target as Node)) onClose();
  }

  return (
    // Focusable so keyboard users can scroll it, and so focus can move to it when it opens.
    <section
      ref={station}
      className="station"
      id={`panel-${id}`}
      data-state={open ? "open" : "closed"}
      data-behind={behind}
      aria-label={sectionHeading(id)}
      tabIndex={0}
      inert={!open}
      onClick={onClick}
    >
      {open && <CloseButton onClick={onClose} />}
      <div className="station-content" ref={mover}>
        <div className="station-lift" ref={lift}>
          <h2 className="visually-hidden">{sectionHeading(id)}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}

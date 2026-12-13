import { useRef, type PointerEvent } from "react";
import { swipeDirection } from "../menu";
import { ui } from "../ui";

interface Props {
  /** Whether the counter is tucked away. */
  hidden: boolean;
  onChange: (hidden: boolean) => void;
}

/**
 * The little tab on the edge of the counter: click it (or press Enter or Space) to tuck the counter away or bring it back,
 * or slide it down to hide and up to show. The arrow points the way the counter will go.
 */
export function CounterHandle({ hidden, onChange }: Props) {
  const startY = useRef<number | null>(null);
  const slid = useRef(false); // a slide already did the job, so the click that follows it must not undo it

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    startY.current = event.clientY;
    slid.current = false;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // not every pointer can be captured; the slide still works while it stays over the tab
    }
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (startY.current === null) return;
    const direction = swipeDirection(event.clientY - startY.current);
    startY.current = null;
    if (direction === null) return;
    slid.current = true;
    onChange(direction === "down");
  }

  function onClick() {
    if (slid.current) {
      slid.current = false;
      return;
    }
    onChange(!hidden);
  }

  return (
    <button
      type="button"
      className="counter-handle"
      aria-expanded={!hidden}
      aria-controls="counter-body"
      aria-label={hidden ? ui.counter.show : ui.counter.hide}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (startY.current = null)}
      onClick={onClick}
    >
      {/* TODO(art): a drawn arrow tab. */}
      <span className="counter-handle-arrow" aria-hidden="true" />
    </button>
  );
}

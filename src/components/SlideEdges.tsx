import { ui } from "../ui";

interface Neighbour {
  id: string;
  label: string;
}

interface Props {
  previous: Neighbour | undefined;
  next: Neighbour | undefined;
  onGo: (id: string) => void;
}

/**
 * Clickable edges on each side of the screen, over the part of the neighbouring sections that peeks in, each with a small
 * arrow so it is clear they can be clicked. They are a mouse and touch shortcut for the tabs, which already do the same by
 * keyboard and screen reader, so they stay out of the tab order and the accessibility tree.
 */
export function SlideEdges({ previous, next, onGo }: Props) {
  return (
    <>
      {previous && <Edge side="left" neighbour={previous} onGo={onGo} />}
      {next && <Edge side="right" neighbour={next} onGo={onGo} />}
    </>
  );
}

function Edge({ side, neighbour, onGo }: { side: "left" | "right"; neighbour: Neighbour; onGo: (id: string) => void }) {
  return (
    <button
      type="button"
      className={`slide-edge slide-edge-${side}`}
      tabIndex={-1}
      aria-hidden="true"
      title={`${ui.slide.goTo} ${neighbour.label}`}
      onClick={() => onGo(neighbour.id)}
    >
      {/* TODO(art): a drawn arrow. */}
      <span className="slide-edge-arrow" />
    </button>
  );
}

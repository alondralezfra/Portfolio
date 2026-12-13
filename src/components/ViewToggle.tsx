import type { View } from "../menu";

interface Props {
  view: View;
  onToggle: () => void;
  /** What the illustrated view is called, e.g. "tray" or "menu board". */
  artName: string;
  disabled?: boolean | undefined;
}

/** Button that swaps the illustrated view for the plain list and back. */
export function ViewToggle({ view, onToggle, artName, disabled }: Props) {
  return (
    <button type="button" className="btn tag" onClick={onToggle} disabled={disabled}>
      {view === "art" ? "View as list" : `View as ${artName}`}
    </button>
  );
}

import type { ArtKey, View } from "../menu";
import { ui } from "../ui";
import { Button } from "./Button";

interface Props {
  view: View;
  onToggle: () => void;
  /** Which illustrated view the button swaps (so it can say "View as tray" or "View as menu board"). */
  art: ArtKey;
  disabled?: boolean | undefined;
}

/** Button that swaps the illustrated view for the plain list and back. */
export function ViewToggle({ view, onToggle, art, disabled }: Props) {
  return (
    <Button onClick={onToggle} disabled={disabled}>
      {view === "art" ? ui.settings.viewAsList : ui.settings.viewAsArt[art]}
    </Button>
  );
}

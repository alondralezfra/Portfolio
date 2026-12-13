import type { ReactNode } from "react";
import type { Level, MenuItem } from "../menu";
import { ui } from "../ui";
import { Dialog } from "./Dialog";
import { MenuItemCard } from "./MenuItemCard";

interface Props {
  /** The dish to show; the dialog is open while this is set. */
  item: MenuItem | null;
  level: Level;
  eyebrow?: string | undefined;
  actions?: ReactNode;
  onClose: () => void;
}

/** A dish opened from the illustrated tray or menu board: the same card the plain list shows, in a dialog. */
export function ItemDialog({ item, level, eyebrow, actions, onClose }: Props) {
  return (
    <Dialog open={item !== null} onClose={onClose} className="item-dialog" labelledBy={item ? `title-${item.id}` : undefined}>
      {item && (
        <>
          <MenuItemCard item={item} level={level} eyebrow={eyebrow} actions={actions} />
          <div className="card-actions">
            <button type="button" className="btn" onClick={onClose}>
              {ui.item.close}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}

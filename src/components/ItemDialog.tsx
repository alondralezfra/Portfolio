import type { ReactNode } from "react";
import type { Level, MenuItem } from "../menu";
import { ui } from "../ui";
import { Dialog } from "./Dialog";
import { MenuItemCard } from "./MenuItemCard";
import { useOvalFit } from "../useOvalFit";

interface Props {
  /** The dish to show; the dialog is open while this is set. */
  item: MenuItem | null;
  level: Level;
  eyebrow?: string | undefined;
  /** The drawing of the bread or drink, shown in the oval of the paper. */
  drawing?: string | undefined;
  actions?: ReactNode;
  onClose: () => void;
}

/** A dish opened from the illustrated tray or menu board: the same card the plain list shows, in a dialog. */
export function ItemDialog({ item, level, eyebrow, drawing, actions, onClose }: Props) {
  const fit = useOvalFit(drawing);

  return (
    <Dialog open={item !== null} onClose={onClose} className="item-dialog" labelledBy={item ? `title-${item.id}` : undefined}>
      {item && (
        <div className="paper-item">
          <div className="item-body">
            {/* Focusable so keyboard users can scroll a long write-up. */}
            <div className="item-scroll" tabIndex={0} role="group" aria-labelledby={`title-${item.id}`}>
              {/* The oval is part of the scrolling text, so it scrolls away with it. Decorative: the title and text carry the meaning. */}
              {drawing && (
                <div className="item-oval">
                  {fit && (
                    <img src={drawing} alt="" style={{ left: `${fit.left}%`, top: `${fit.top}%`, width: `${fit.width}%` }} />
                  )}
                </div>
              )}
              {/* The text wraps around the oval. */}
              <div className="item-oval-gap" aria-hidden="true" />
              <MenuItemCard item={item} level={level} eyebrow={eyebrow} actions={actions} />
            </div>
            <div className="card-actions">
              <button type="button" className="btn" onClick={onClose}>
                {ui.item.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}

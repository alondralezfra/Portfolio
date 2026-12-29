import { ui } from "../ui";

/** The round X in the top right corner of a note or an opened object. The cross is drawn in CSS; its name is for screen readers. */
export function CloseButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="close-btn" aria-label={ui.item.close} onClick={onClick} />;
}

import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  className?: string | undefined;
  /** Accessible name when the dialog has no visible title to point at. */
  label?: string | undefined;
  /** Id of the element that titles the dialog. */
  labelledBy?: string | undefined;
  children: ReactNode;
}

/**
 * A modal dialog on the native <dialog>: focus is trapped and restored by the browser, and Escape or a click on the
 * backdrop closes it. `open` is the single source of truth; the dialog follows it.
 */
export function Dialog({ open, onClose, className, label, labelledBy, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  // A click on the dialog element itself (not its contents) is a click on the backdrop.
  function onClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={ref}
      className={`dialog ${className ?? ""}`.trim()}
      aria-label={label}
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      onClick={onClick}
      onClose={onClose}
    >
      {children}
    </dialog>
  );
}

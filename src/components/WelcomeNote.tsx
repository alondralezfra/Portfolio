import { ui } from "../ui";
import { CloseButton } from "./CloseButton";
import { Dialog } from "./Dialog";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** A friendly note on the wide paper that greets a first-time visitor; closing it (the X, Escape or a click outside) is remembered. */
export function WelcomeNote({ open, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} className="welcome-dialog" labelledBy="welcome-title">
      <div className="paper-wide welcome-note">
        <CloseButton onClick={onClose} />
        <h2 id="welcome-title">{ui.welcome.title}</h2>
        {ui.welcome.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </Dialog>
  );
}

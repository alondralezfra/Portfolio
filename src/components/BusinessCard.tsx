import { useState } from "react";
import type { Contact } from "../model";
import { Dialog } from "./Dialog";

interface Props {
  contact: Contact;
}

type CopyStatus = "idle" | "copied" | "failed";

/** Header button that opens the cafe company card in a modal dialog. */
export function BusinessCard({ contact }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [copy, setCopy] = useState<CopyStatus>("idle");

  function open() {
    setFlipped(false);
    setCopy("idle");
    setIsOpen(true);
  }

  function close() {
    setIsOpen(false);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <>
      <button type="button" className="btn tag" onClick={open}>
        Get my card
      </button>
      <Dialog open={isOpen} onClose={close} className="card-dialog" label="Cafe company card">
        <div className="card" data-flipped={flipped}>
          <div inert={flipped} className="card-face card-front">
            <p className="eyebrow">Cafe company card</p>
            <h2 id="card-title">{contact.name}</h2>
            <p className="card-role">{contact.role}</p>
            <p>{contact.tagline}</p>
          </div>
          <div inert={!flipped} className="card-face card-back">
            <h2 className="card-back-title">Find me here</h2>
            <ul className="card-links">
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>{" "}
                <button type="button" className="btn tag small" onClick={copyEmail}>
                  Copy email
                </button>
              </li>
              <li>
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={contact.github} target="_blank" rel="noopener noreferrer">
                  GitHub<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
            <p role="status" className="card-status">
              {copy === "copied" && "Email copied to the clipboard."}
              {copy === "failed" && "Could not copy. Select the email above and copy it."}
            </p>
          </div>
        </div>
        <div className="card-actions">
          <button type="button" className="btn tag" onClick={() => setFlipped((f) => !f)}>
            Flip card<span className="visually-hidden"> to see {flipped ? "the front" : "the back with contact links"}</span>
          </button>
          <button type="button" className="btn tag" onClick={close}>
            Close
          </button>
        </div>
      </Dialog>
    </>
  );
}

import { useState } from "react";
import type { Contact } from "../model";
import { ui } from "../ui";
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
        {ui.card.open}
      </button>
      <Dialog open={isOpen} onClose={close} className="card-dialog" label={ui.card.label}>
        <div className="card" data-flipped={flipped}>
          <div inert={flipped} className="card-face card-front">
            <p className="eyebrow">{ui.card.eyebrow}</p>
            <h2 id="card-title">{contact.name}</h2>
            <p className="card-role">{contact.role}</p>
            <p>{contact.tagline}</p>
          </div>
          <div inert={!flipped} className="card-face card-back">
            <h2 className="card-back-title">{ui.card.backTitle}</h2>
            <ul className="card-links">
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>{" "}
                <button type="button" className="btn tag small" onClick={copyEmail}>
                  {ui.card.copyEmail}
                </button>
              </li>
              <li>
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                  {ui.card.linkedin}
                  <span className="visually-hidden"> {ui.item.opensInNewTab}</span>
                </a>
              </li>
              <li>
                <a href={contact.github} target="_blank" rel="noopener noreferrer">
                  {ui.card.github}
                  <span className="visually-hidden"> {ui.item.opensInNewTab}</span>
                </a>
              </li>
            </ul>
            <p role="status" className="card-status">
              {copy === "copied" && ui.card.copied}
              {copy === "failed" && ui.card.copyFailed}
            </p>
          </div>
        </div>
        <div className="card-actions">
          <button type="button" className="btn tag" onClick={() => setFlipped((f) => !f)}>
            {ui.card.flip}
            <span className="visually-hidden"> {flipped ? ui.card.flipToFront : ui.card.flipToBack}</span>
          </button>
          <button type="button" className="btn tag" onClick={close}>
            {ui.card.close}
          </button>
        </div>
      </Dialog>
    </>
  );
}

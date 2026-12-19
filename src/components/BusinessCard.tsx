import { useState } from "react";
import type { Contact } from "../model";
import { ui } from "../ui";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { PictureButton } from "./PictureButton";

interface Props {
  contact: Contact;
}

type CopyStatus = "idle" | "copied" | "failed";

/** The stack of cards on the counter; pressing it takes one and opens it in a modal dialog. */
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
      <PictureButton picture="card-stack" onClick={open}>
        {ui.card.open}
      </PictureButton>
      <Dialog open={isOpen} onClose={close} className="card-dialog" label={ui.card.label}>
        <div className="card" data-flipped={flipped}>
          <div inert={flipped} className="card-face card-front">
            <h2 id="card-title">{contact.name}</h2>
            <div className="card-front-details">
              <p className="card-role">{contact.role}</p>
              <p>{contact.tagline}</p>
            </div>
          </div>
          <div inert={!flipped} className="card-face card-back">
            <h2 className="card-back-title">{ui.card.backTitle}</h2>
            <ul className="card-links">
              <li>
                <Button small onClick={copyEmail}>
                  {ui.card.copyEmail}
                </Button>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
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
          <Button onClick={() => setFlipped((f) => !f)}>
            {ui.card.flip}
            <span className="visually-hidden"> {flipped ? ui.card.flipToFront : ui.card.flipToBack}</span>
          </Button>
          <Button onClick={close}>
            {ui.card.close}
          </Button>
        </div>
      </Dialog>
    </>
  );
}

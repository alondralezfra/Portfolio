import type { ReactNode } from "react";
import type { Level, MenuItem } from "../menu";
import { ui } from "../ui";

interface Props {
  item: MenuItem;
  level: Level;
  /** Text shown above the title, e.g. the company name. */
  eyebrow?: string | undefined;
  /** Links shown under the description, e.g. website and code. */
  actions?: ReactNode;
}

/** One dish, fully written out. Used by the plain list and by the tray's dialog so they can never disagree. */
export function MenuItemCard({ item, level, eyebrow, actions }: Props) {
  return (
    <article aria-labelledby={`title-${item.id}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h3 id={`title-${item.id}`}>{item.title}</h3>
      <p className="duration">{item.duration}</p>
      {level === "light" && <p>{item.summary}</p>}
      {level === "medium" && <p>{item.description}</p>}
      {level === "deep" && item.details.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <ul className="tech-list" aria-label={ui.item.ingredients}>
        {item.tech.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      {actions}
    </article>
  );
}

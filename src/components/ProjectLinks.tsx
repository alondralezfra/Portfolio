import type { Project } from "../model";
import { ui } from "../ui";
import { LinkButton } from "./Button";

/** A project's website and code links. The plain list and the pop-up both show this, so they always look the same. */
export function ProjectLinks({ project }: { project: Project }) {
  if (!project.website && !project.code) return null;
  const note = (
    <span className="visually-hidden">
      {" "}
      {ui.item.for} {project.title} {ui.item.opensInNewTab}
    </span>
  );
  return (
    <p className="project-actions">
      {project.website && (
        <LinkButton href={project.website}>
          {ui.item.visitWebsite}
          {note}
        </LinkButton>
      )}
      {project.code && (
        <LinkButton href={project.code}>
          {ui.item.viewCode}
          {note}
        </LinkButton>
      )}
    </p>
  );
}

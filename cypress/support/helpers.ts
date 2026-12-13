import "cypress-axe";
import type { Result } from "axe-core";

/** Prints each axe violation (rule, impact and elements) so a CI failure is diagnosable from the log. */
export function logViolations(violations: Result[]) {
  for (const v of violations) {
    const nodes = v.nodes.map((n) => n.target.join(" ")).join("\n    ");
    cy.task("log", `AXE ${v.impact}: ${v.id} - ${v.help}\n    ${nodes}`);
  }
}

/** One of the section tabs on the counter, by its name. */
export const tab = (name: string) => cy.contains('[role="tab"]', name);

/** Opens the site showing the plain lists, which is how most tests read the content. */
export const visitList = () =>
  cy.visit("/", { onBeforeLoad: (win) => win.localStorage.setItem("portfolio-view", "list") });

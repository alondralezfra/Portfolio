import "cypress-axe";
import type { Result } from "axe-core";

/** Prints each axe violation (rule, impact and elements) so a CI failure is diagnosable from the log. */
export function logViolations(violations: Result[]) {
  for (const v of violations) {
    const nodes = v.nodes.map((n) => n.target.join(" ")).join("\n    ");
    cy.task("log", `AXE ${v.impact}: ${v.id} - ${v.help}\n    ${nodes}`);
  }
}

/** One of the section cards on the counter, by its name. */
export const tab = (name: string) => cy.contains(".counter .tab", name);

const SECTION_NAMES = { "bread-tray": "Bread Tray", drinks: "Drinks", "our-story": "Our Story" } as const;

/** Visits the site and opens a section with its card on the counter. */
export function visitSection(id: keyof typeof SECTION_NAMES, options: Partial<Cypress.VisitOptions> = {}) {
  cy.visit("/", options);
  tab(SECTION_NAMES[id]).click();
}

/** Opens the site showing the plain lists (the bread tray's open), which is how most tests read the content. */
export const visitList = () =>
  visitSection("bread-tray", { onBeforeLoad: (win) => win.localStorage.setItem("portfolio-view", "list") });

/** Opens the site with the welcome note still to be closed. */
export const visitFirstTime = () => cy.visit("/", { keepWelcome: true } as Partial<Cypress.VisitOptions>);

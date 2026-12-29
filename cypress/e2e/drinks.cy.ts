import { logViolations, tab, visitSection } from "../support/helpers";

describe("Drinks menu board", () => {
  const drink = (name: string) => cy.contains("#panel-drinks .drink", name);

  beforeEach(() => {
    visitSection("drinks");
  });

  it("shows the illustrated menu board first, with an entry for every job", () => {
    cy.get("#panel-drinks .menu-board").should("be.visible");
    cy.get("#panel-drinks .menu-list").should("not.exist");
    cy.get("#panel-drinks .drink").should("have.length.greaterThan", 1);
    drink("Somos").should("contain.text", "Cloud Operations Intern").and("contain.text", "2025");
  });

  it("shares the View as list choice with the Bread Tray and remembers it", () => {
    cy.contains(".counter button", "View as list").click();
    cy.get("#panel-drinks .menu-list .menu-item").first().should("be.visible");
    cy.get("#panel-drinks .menu-board").should("not.exist");

    tab("Bread Tray").click();
    cy.get("#panel-bread-tray .menu-list .menu-item").first().should("be.visible");

    visitSection("drinks");
    cy.get("#panel-drinks .menu-list .menu-item").first().should("be.visible");
    cy.contains(".counter button", "View as menu board").click();
    cy.get("#panel-drinks .menu-board").should("be.visible");
  });

  it("opens a drink in a dialog with the same details, and returns focus on close", () => {
    drink("Somos").click();
    cy.get("dialog.item-dialog[open]")
      .should("be.visible")
      .within(() => {
        cy.contains("h3", "Cloud Operations Intern");
        cy.contains(".eyebrow", "Somos Inc.");
        cy.get(".tech-list").should("exist");
        cy.get(".item-oval img").should("be.visible");
        cy.contains("button", "Close").click();
      });
    cy.get("dialog[open]").should("not.exist");
    drink("Somos").should("have.focus");
  });

  it("closes the dialog with Escape", () => {
    drink("TechWise").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.contains("dialog.item-dialog button", "Close").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("has no detectable accessibility violations on the board or with a drink open", () => {
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
    drink("Texas Capital").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

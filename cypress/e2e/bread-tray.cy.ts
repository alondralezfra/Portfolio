import { logViolations } from "../support/helpers";

describe("Bread tray", () => {
  const bread = (name: string) => cy.contains("#panel-bread-tray .bread", name);

  beforeEach(() => {
    cy.visit("/");
  });

  it("shows the illustrated tray first, with a bread button for every project", () => {
    cy.get("#panel-bread-tray .tray").should("be.visible");
    cy.get("#panel-bread-tray .menu-list").should("not.exist");
    cy.get("#panel-bread-tray .bread:visible").its("length").should("be.greaterThan", 1);
    bread("Formism").should("be.visible");
  });

  it("switches to the plain list and back, and remembers the choice", () => {
    cy.contains("button", "View as list").click();
    cy.get("#panel-bread-tray .menu-list").should("be.visible");
    cy.get("#panel-bread-tray .tray").should("not.exist");

    cy.reload();
    cy.get("#panel-bread-tray .menu-list").should("be.visible");

    cy.contains("button", "View as tray").click();
    cy.get("#panel-bread-tray .tray").should("be.visible");
  });

  it("opens a bread in a dialog with the same details and links, and returns focus on close", () => {
    bread("Formism").click();
    cy.get("dialog.item-dialog[open]")
      .should("be.visible")
      .within(() => {
        cy.contains("h3", "Formism");
        cy.get(".tech-list").should("exist");
        cy.contains("a", "Visit website").should("have.attr", "href", "https://formism.app/");
        cy.contains("a", "View code").should("have.attr", "rel", "noopener noreferrer");
        cy.contains("button", "Close").click();
      });
    cy.get("dialog[open]").should("not.exist");
    bread("Formism").should("have.focus");
  });

  it("closes the dialog with Escape", () => {
    bread("OwlDB").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.contains("dialog.item-dialog button", "Close").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("lets the visitor pause and resume the sway", () => {
    cy.get(".tray").should("not.have.class", "is-still");
    cy.contains("button", "Pause sway").click();
    cy.get(".tray").should("have.class", "is-still");
    cy.contains("button", "Resume sway").click();
    cy.get(".tray").should("not.have.class", "is-still");
  });

  it("has no detectable accessibility violations on the tray or with a bread open", () => {
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
    bread("Formism").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

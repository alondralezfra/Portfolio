import { logViolations, visitFirstTime } from "../support/helpers";

describe("welcome note", () => {
  it("greets a first-time visitor with a friendly note, over the page", () => {
    visitFirstTime();
    cy.get("dialog[open]")
      .should("be.visible")
      .and("contain.text", "Hey there!")
      .and("contain.text", "like a pastry")
      .and("contain.text", "click on the drink menu")
      .and("contain.text", "my business card");
    cy.get("dialog[open]").should("have.attr", "aria-labelledby", "welcome-title");
    cy.get("#welcome-title").should("have.text", "Hey there!");
  });

  it("is a paper, like the owner's note", () => {
    visitFirstTime();
    cy.get("dialog[open] .paper-wide").should(($paper) => {
      expect(getComputedStyle($paper[0]!, "::after").backgroundImage).to.contain("horizontal-paper");
    });
  });

  it("closes with the X in its corner, leaving the visitor in the room", () => {
    visitFirstTime();
    cy.get('dialog button[aria-label="Close"]').click();
    cy.get("dialog[open]").should("not.exist");
    cy.get(".object").should("have.length", 3).and("be.visible");
    cy.get('.station[data-state="open"]').should("not.exist");
    cy.contains("button", "Get my card").should("be.visible").click();
    cy.get("dialog[open]").should("contain.text", "Alondra Franco");
  });

  it("closes with Escape", () => {
    visitFirstTime();
    cy.get('dialog button[aria-label="Close"]').focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("closes with a click outside the paper", () => {
    visitFirstTime();
    cy.get("dialog[open]").click("topLeft", { force: true });
    cy.get("dialog[open]").should("not.exist");
  });

  it("greets again on the next visit, in the room with nothing open, even from a link to a section", () => {
    visitFirstTime();
    cy.get('dialog button[aria-label="Close"]').click();
    cy.contains(".counter .tab", "Drinks").click();
    cy.reload();
    cy.get("dialog[open]").should("contain.text", "Hey there!");
    cy.get('.station[data-state="open"]').should("not.exist");

    cy.visit("/#drinks", { keepWelcome: true } as Partial<Cypress.VisitOptions>);
    cy.get("dialog[open]").should("contain.text", "Hey there!");
    cy.get('.station[data-state="open"]').should("not.exist");
  });

  it("fits a phone without sideways scrolling", () => {
    cy.viewport(390, 844);
    visitFirstTime();
    cy.get("dialog[open] .paper-wide").should(($paper) => {
      const box = $paper[0]!.getBoundingClientRect();
      expect(box.left).to.be.at.least(0);
      expect(box.right).to.be.at.most(390);
    });
    cy.get('dialog button[aria-label="Close"]').should("be.visible");
  });

  it("has no detectable accessibility violations while open", () => {
    visitFirstTime();
    cy.get("dialog[open]").should("be.visible");
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

import { logViolations, visitFirstTime } from "../support/helpers";

describe("welcome note", () => {
  it("greets a first-time visitor with a friendly note, over the page", () => {
    visitFirstTime();
    cy.get("dialog[open]")
      .should("be.visible")
      .and("contain.text", "Hey there!")
      .and("contain.text", "hand drew every piece")
      .and("contain.text", "better hand-drawn piece");
    cy.get("dialog[open]").should("have.attr", "aria-labelledby", "welcome-title");
    cy.get("#welcome-title").should("have.text", "Hey there!");
  });

  it("is a paper, like the owner's note", () => {
    visitFirstTime();
    cy.get("dialog[open] .paper-wide").should(($paper) => {
      expect(getComputedStyle($paper[0]!, "::after").backgroundImage).to.contain("horizontal-paper");
    });
  });

  it("closes with its button, stays closed after a reload, and the site is usable", () => {
    visitFirstTime();
    cy.contains("dialog button", "Come on in").click();
    cy.get("dialog[open]").should("not.exist");
    cy.reload();
    cy.get("main").should("be.visible");
    cy.get("dialog[open]").should("not.exist");
    cy.contains("button", "Get my card").should("be.visible").click();
    cy.get("dialog[open]").should("contain.text", "Alondra Franco");
  });

  it("closes with Escape", () => {
    visitFirstTime();
    cy.contains("dialog button", "Come on in").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("closes with a click outside the paper", () => {
    visitFirstTime();
    cy.get("dialog[open]").click("topLeft", { force: true });
    cy.get("dialog[open]").should("not.exist");
  });

  it("does not show to a visitor who has already seen it", () => {
    cy.visit("/");
    cy.get("main").should("be.visible");
    cy.get("dialog[open]").should("not.exist");
  });

  it("comes back if the saved value is not valid", () => {
    cy.visit("/", { onBeforeLoad: (win) => win.localStorage.setItem("portfolio-welcome", "maybe") });
    cy.get("dialog[open]").should("contain.text", "Hey there!");
  });

  it("fits a phone without sideways scrolling", () => {
    cy.viewport(390, 844);
    visitFirstTime();
    cy.get("dialog[open] .paper-wide").should(($paper) => {
      const box = $paper[0]!.getBoundingClientRect();
      expect(box.left).to.be.at.least(0);
      expect(box.right).to.be.at.most(390);
    });
    cy.contains("dialog button", "Come on in").should("be.visible");
  });

  it("has no detectable accessibility violations while open", () => {
    visitFirstTime();
    cy.get("dialog[open]").should("be.visible");
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

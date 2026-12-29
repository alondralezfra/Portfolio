import { logViolations } from "../support/helpers";

describe("When the page breaks", () => {
  // Makes the page throw while it starts up, the way an unexpected bug would.
  const visitBroken = () => {
    cy.on("uncaught:exception", () => false); // React reports the error it caught; the test is about what visitors see
    cy.visit("/", {
      ...({ keepWelcome: true } as object),
      onBeforeLoad: (win) => {
        win.ResizeObserver = class {
          constructor() {
            throw new Error("boom");
          }
        } as unknown as typeof ResizeObserver;
      },
    });
  };

  it("shows a friendly note with a reload button instead of a blank page", () => {
    visitBroken();
    cy.get(".error-page [role=alert]")
      .should("be.visible")
      .and("contain.text", "Oops, something went wrong")
      .within(() => cy.contains("button", "Reload the page").should("be.visible"));
    cy.get(".counter").should("not.exist");
  });

  it("has no detectable accessibility violations", () => {
    visitBroken();
    cy.get(".error-page").should("be.visible");
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
  });

  it("does not show the note when nothing is wrong", () => {
    cy.visit("/");
    cy.get(".counter").should("be.visible");
    cy.get(".error-page").should("not.exist");
  });
});

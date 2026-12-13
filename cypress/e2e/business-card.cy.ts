import { logViolations, visitList } from "../support/helpers";
import { emulateMedia } from "../support/media";

describe("business card", () => {
  beforeEach(() => {
    visitList();
  });

  const openCard = () => cy.contains("button", "Get my card").click();

  it("opens a dialog with the front of the card and closes it with the button, returning focus", () => {
    openCard();
    cy.get("dialog[open]").should("be.visible").and("contain.text", "Alondra Franco");
    cy.contains("dialog button", "Close").click();
    cy.get("dialog[open]").should("not.exist");
    cy.contains("button", "Get my card").should("have.focus");
  });

  it("closes with Escape", () => {
    openCard();
    // A dialog is not typeable itself; the key press goes to a focused control and bubbles up to it.
    cy.contains("dialog button", "Flip card").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("flips like a real card, and just swaps when motion is reduced", () => {
    emulateMedia({ motion: "no-preference" });
    openCard();
    cy.contains("dialog button", "Flip card").click();
    // Each face turns on its own (the one that was in front turns away, the other turns to the front).
    cy.get(".card-front").should(($face) => {
      expect(getComputedStyle($face[0]!).transitionDuration).to.contain("0.6s");
    });
    cy.get(".card-back").should(($face) => {
      expect(getComputedStyle($face[0]!).transitionDuration).to.contain("0.6s");
    });
    cy.contains("dialog a", "LinkedIn").should("be.visible"); // the back is showing once it has turned
    emulateMedia({ motion: "reduce" });
    cy.get(".card-front").should(($face) => {
      expect(getComputedStyle($face[0]!).transitionDuration).to.not.contain("0.6s");
    });
  });

  it("keeps the card the same size when it is flipped", () => {
    openCard();
    cy.get("dialog .card").then(($card) => {
      const front = $card[0]!.getBoundingClientRect();
      cy.contains("dialog button", "Flip card").click();
      cy.contains("dialog a", "LinkedIn").should("be.visible");
      cy.get("dialog .card").should(($flipped) => {
        const back = $flipped[0]!.getBoundingClientRect();
        expect(back.height).to.be.closeTo(front.height, 1);
        expect(back.width).to.be.closeTo(front.width, 1);
      });
    });
  });

  it("flips to the contact links", () => {
    openCard();
    cy.contains("dialog a", "LinkedIn").should("not.be.visible");
    cy.contains("dialog button", "Flip card").click();
    cy.contains("dialog a", "LinkedIn")
      .should("be.visible")
      .and("have.attr", "href", "https://www.linkedin.com/in/alondra-franco-/");
    cy.contains("dialog a", "GitHub").should("have.attr", "href", "https://github.com/alondralezfra");
    cy.contains("dialog a", "alondralezfra@hotmail.com").should("have.attr", "href", "mailto:alondralezfra@hotmail.com");
  });

  it("copies the email and announces it", () => {
    cy.window().then((win) => {
      cy.stub(win.navigator.clipboard, "writeText").as("writeText").resolves();
    });
    openCard();
    cy.contains("dialog button", "Flip card").click();
    cy.contains("dialog button", "Copy email").click();
    cy.get("@writeText").should("have.been.calledWith", "alondralezfra@hotmail.com");
    cy.get("dialog [role=status]").should("contain.text", "copied");
  });

  it("has no detectable accessibility violations while open", () => {
    openCard();
    cy.contains("dialog button", "Flip card").click();
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

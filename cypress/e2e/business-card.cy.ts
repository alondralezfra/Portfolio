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

  it("is the stack of business cards on the counter, named by its caption", () => {
    cy.contains("button", "Get my card").find(".picture-btn-art").should("have.css", "background-image").and("match", /business-card-stack/);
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

  it("puts the name at the top of the front, in the sign's font", () => {
    openCard();
    cy.get(".card-front").then(($face) => {
      const face = $face[0]!.getBoundingClientRect();
      cy.get(".card-front h2").should(($name) => {
        const name = $name[0]!.getBoundingClientRect();
        expect(name.bottom, "the name is in the top third").to.be.lessThan(face.top + face.height / 3);
        expect(name.left + name.width / 2, "centred").to.be.closeTo(face.left + face.width / 2, 2);
        expect(getComputedStyle($name[0]!).fontFamily).to.contain("Playfair Display");
        expect(getComputedStyle($name[0]!).fontWeight).to.eq("700");
      });
    });
  });

  it("keeps everything on the back to the right of the shaded half circle, right-aligned", () => {
    openCard();
    cy.contains("dialog button", "Flip card").click();
    cy.contains("dialog a", "LinkedIn").should("be.visible");
    cy.get(".card-back").should(($face) => {
      const face = $face[0]!.getBoundingClientRect();
      const text = $face[0]!.querySelectorAll("h2, a, button, [role=status]");
      expect(text.length).to.be.greaterThan(4);
      for (const el of text) {
        const box = el.getBoundingClientRect();
        if (box.width === 0) continue; // the status line is empty until something is copied
        // The half circle is widest (about 22% of the card) at the top and bottom corners; nothing may reach into it.
        expect(box.left, `${el.textContent} starts right of the half circle`).to.be.greaterThan(face.left + face.width * 0.25);
        expect(box.right, `${el.textContent} stays on the card`).to.be.at.most(face.right);
      }
      expect(getComputedStyle($face[0]!).textAlign).to.eq("right");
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

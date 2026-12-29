import { logViolations, visitSection } from "../support/helpers";
import { emulateMedia } from "../support/media";

describe("Bread tray", () => {
  const bread = (name: string) => cy.contains("#panel-bread-tray .bread", name);

  beforeEach(() => {
    visitSection("bread-tray");
  });

  it("shows the illustrated tray, with a bread button for every project", () => {
    cy.get("#panel-bread-tray .tray").should("be.visible");
    cy.get("#panel-bread-tray .menu-list").should("not.exist");
    cy.get("#panel-bread-tray .bread:visible").its("length").should("be.greaterThan", 1);
    bread("Formism").should("be.visible");
  });

  it("switches to the plain list and back, and remembers the choice", () => {
    cy.contains("button", "View as list").click();
    cy.get("#panel-bread-tray .menu-list .menu-item").first().should("be.visible");
    cy.get("#panel-bread-tray .tray").should("not.exist");

    visitSection("bread-tray"); // a new visit
    cy.get("#panel-bread-tray .menu-list .menu-item").first().should("be.visible");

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

  it("shows the bread's drawing in the oval of the paper, and keeps the paper's proportions", () => {
    bread("Formism").click();
    cy.get("dialog.item-dialog[open] .paper-item .item-oval img").should("be.visible").and("have.attr", "alt", "");
    cy.get("dialog.item-dialog[open] .paper-item").then(($paper) => {
      const { width, height } = $paper[0]!.getBoundingClientRect();
      expect(width / height).to.be.closeTo(690 / 894, 0.01);
    });
  });

  it("uses the drawn button for the website and code links in the plain list and in the pop-up", () => {
    cy.contains("button", "View as list").click();
    cy.get("#panel-bread-tray .menu-list").within(() => {
      cy.contains("a", "Visit website").should("have.class", "btn");
      cy.contains("a", "View code").should("have.class", "btn");
    });
    cy.contains("button", "View as tray").click();
    bread("Formism").click();
    cy.get("dialog.item-dialog[open]").within(() => {
      cy.contains("a", "Visit website").should("have.class", "btn");
      cy.contains("a", "View code").should("have.class", "btn");
      cy.contains("button", "Close").should("have.class", "btn");
    });
  });

  it("scrolls the oval away with the text when a long write-up is scrolled", () => {
    cy.viewport(390, 700);
    bread("OwlDB").click();
    cy.get("dialog.item-dialog[open] .item-oval").then(($oval) => {
      const before = $oval[0]!.getBoundingClientRect().top;
      cy.get("dialog.item-dialog[open] .item-scroll").scrollTo(0, 150);
      cy.get("dialog.item-dialog[open] .item-oval").should(($after) => {
        expect($after[0]!.getBoundingClientRect().top).to.be.lessThan(before - 100);
      });
    });
  });

  it("closes the dialog with Escape", () => {
    bread("OwlDB").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.contains("dialog.item-dialog button", "Close").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("ripples for a few seconds and then holds still (motion that never stops would need a pause button)", () => {
    emulateMedia({ motion: "no-preference" });
    visitSection("bread-tray");
    cy.get(".bread-art").should("have.length.greaterThan", 1);
    cy.get(".bread-art").each(($art) => {
      const style = getComputedStyle($art[0]!);
      const seconds = (value: string) => parseFloat(value.split(",")[0]!);
      const repeats = Number(style.animationIterationCount.split(",")[0]);
      expect(style.animationName, "the breads sway").to.contain("sway");
      expect(Number.isFinite(repeats), "it repeats a fixed number of times, not forever").to.equal(true);
      expect(seconds(style.animationDuration) * repeats + seconds(style.animationDelay), "total seconds").to.be.at.most(5);
    });

    emulateMedia({ motion: "reduce" });
    cy.get(".bread-art").first().should(($art) => {
      expect(getComputedStyle($art[0]!).animationName).to.equal("none");
    });
  });

  it("has no detectable accessibility violations on the tray or with a bread open", () => {
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
    bread("Formism").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

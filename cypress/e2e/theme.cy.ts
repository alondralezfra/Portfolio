import { logViolations, tab } from "../support/helpers";
import { emulateMedia } from "../support/media";

describe("Theme", () => {
  const LIGHT_BG = "rgb(255, 246, 233)";
  const DARK_BG = "rgb(36, 21, 16)";

  it("is light by default, even when the visitor's system prefers dark", () => {
    emulateMedia({ scheme: "dark" });
    cy.visit("/");
    cy.get("html").should("have.attr", "data-theme", "light");
    cy.get("body").should("have.css", "background-color", LIGHT_BG);
    cy.contains("button", "Dark mode").should("be.visible");
  });

  it("shows the light switch up in light mode and down in dark mode", () => {
    const switchArt = () => cy.contains("button", /Dark mode|Light mode/).find(".picture-btn-art");
    cy.visit("/");
    switchArt().should("have.css", "background-image").and("match", /light-switch-on/);
    cy.contains("button", "Dark mode").click();
    switchArt().should("have.css", "background-image").and("match", /light-switch-off/);
    cy.contains("button", "Light mode").click();
    switchArt().should("have.css", "background-image").and("match", /light-switch-on/);
  });

  it("switches to dark with the header button, and back", () => {
    cy.visit("/");
    cy.contains("button", "Dark mode").click();
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("body").should("have.css", "background-color", DARK_BG);

    cy.contains("button", "Light mode").click();
    cy.get("html").should("have.attr", "data-theme", "light");
    cy.get("body").should("have.css", "background-color", LIGHT_BG);
  });

  it("remembers the choice on the next visit", () => {
    cy.visit("/");
    cy.contains("button", "Dark mode").click();
    cy.visit("/");
    cy.get("html").should("have.attr", "data-theme", "dark");
    cy.get("body").should("have.css", "background-color", DARK_BG);
    cy.contains("button", "Light mode").should("be.visible");
  });

  for (const name of ["Bread Tray", "Drinks", "Our Story"]) {
    it(`has no detectable accessibility violations in dark mode on ${name}`, () => {
      cy.visit("/");
      cy.contains("button", "Dark mode").click();
      tab(name).click();
      cy.injectAxe();
      cy.checkA11y(undefined, undefined, logViolations);
    });
  }
});

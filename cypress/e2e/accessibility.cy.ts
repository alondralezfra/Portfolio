import { logViolations, tab, visitList } from "../support/helpers";

describe("accessibility (axe)", () => {
  beforeEach(() => {
    visitList();
  });

  for (const name of ["Bread Tray", "Drinks", "Our Story"]) {
    it(`has no detectable violations on ${name}`, () => {
      tab(name).click();
      cy.injectAxe();
      cy.checkA11y(undefined, undefined, logViolations);
    });
  }
});

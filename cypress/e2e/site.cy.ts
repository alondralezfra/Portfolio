import { tab, visitList } from "../support/helpers";

// The plain list is still a first-class view; these tests exercise it directly. The tray and the drinks board have their own files.
describe("Portfolio cafe", () => {
  beforeEach(() => {
    visitList();
  });

  it("shows the title and starts on the bread tray", () => {
    cy.get('[data-testid="title"]').should("contain.text", "Alondra");
    tab("Bread Tray").should("have.attr", "aria-selected", "true");
    cy.get("#panel-bread-tray").should("be.visible");
    // The neighbouring sections peek in at the side, so they are not hidden; they are inert instead.
    cy.get("#panel-drinks").should("have.attr", "inert");
  });

  it("switches sections with the tabs and updates the URL hash", () => {
    tab("Drinks").click();
    cy.get("#panel-drinks").should("be.visible");
    cy.get("#panel-bread-tray").should("have.attr", "inert");
    cy.location("hash").should("eq", "#drinks");

    tab("Our Story").click();
    cy.get("#panel-our-story").should("be.visible");
    cy.get(".counter-settings").should("have.class", "is-off"); // still there, but dimmed
  });

  it("opens the section named in the URL hash", () => {
    cy.visit("/#our-story");
    tab("Our Story").should("have.attr", "aria-selected", "true");
  });

  it("moves between tabs with the arrow keys", () => {
    tab("Bread Tray").focus().type("{rightarrow}");
    tab("Drinks").should("have.attr", "aria-selected", "true").and("have.focus");
    tab("Drinks").type("{leftarrow}");
    tab("Bread Tray").should("have.attr", "aria-selected", "true");
  });

  it("changes the level of detail with the sweetness picker", () => {
    cy.get("#panel-bread-tray .menu-item").first().invoke("text").then((medium) => {
      cy.contains("label", "Deep").click();
      cy.get("#panel-bread-tray .menu-item").first().invoke("text").should("not.eq", medium);
      cy.contains("label", "Light").click();
      cy.get("#panel-bread-tray .menu-item").first().invoke("text").should("not.eq", medium);
    });
  });

  it("links to code and websites safely", () => {
    cy.contains("#panel-bread-tray a", "View code")
      .should("have.attr", "href")
      .and("match", /^https:\/\/github\.com\//);
    cy.contains("#panel-bread-tray a", "View code").should("have.attr", "rel", "noopener noreferrer");
  });

  it("links Formism to its live site", () => {
    cy.contains("#panel-bread-tray li", "Formism")
      .contains("a", "Visit website")
      .should("have.attr", "href", "https://formism.app/");
  });

  it("shows the Our Story photos with alt text", () => {
    cy.visit("/#our-story");
    cy.get("#panel-our-story img.photo").should("have.length.at.least", 7);
    // Photos are lazy-loaded, so scroll each into view and wait until it has really loaded.
    cy.get("#panel-our-story img.photo").each(($img) => {
      expect($img.attr("alt")).to.not.be.empty;
      // The browser's own scrolling (Cypress's scrollIntoView does not scroll the page past the sliding strip).
      cy.wrap($img).then(($el) => {
        $el[0]!.scrollIntoView({ block: "center" });
      });
      cy.wrap($img).should(($el) => {
        expect(($el[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0);
      });
    });
  });

  it("keeps the Our Story corkboard inside a 390px phone screen", () => {
    cy.viewport(390, 800);
    cy.visit("/#our-story");
    cy.get("#panel-our-story").should("be.visible");
    cy.document().then((doc) => {
      expect(doc.documentElement.scrollWidth).to.be.at.most(390);
    });
  });

  it("has no console errors on load", () => {
    cy.window().then((win) => {
      cy.spy(win.console, "error").as("consoleError");
    });
    cy.get("@consoleError").should("not.have.been.called");
  });
});

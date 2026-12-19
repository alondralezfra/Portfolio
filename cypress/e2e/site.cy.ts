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

  it("draws the sweetness as one, two and three sugar cubes, and shows which one is chosen", () => {
    cy.get(".counter-settings .sweetness-option").then(($options) => {
      expect([...$options].map((option) => option.querySelectorAll(".sugar-cube").length)).to.deep.equal([1, 2, 3]);
    });
    cy.get(".sugar-cube").first().should("have.css", "background-image").and("match", /sugar-cube/);
    cy.contains("label", "Deep").click();
    // The chosen level is underlined (not only paler or brighter) and its radio is the checked one.
    cy.contains("label", "Deep").find(".sweetness-name").should("have.css", "text-decoration-line", "underline");
    cy.contains("label", "Light").find(".sweetness-name").should("have.css", "text-decoration-line", "none");
    cy.contains("label", "Deep").find("input").should("be.checked");
  });

  it("stands the tabs on the counter as table-tent cards", () => {
    cy.get(".tab").first().then(($tab) => {
      const win = $tab[0]!.ownerDocument.defaultView!;
      expect(win.getComputedStyle($tab[0]!, "::after").backgroundImage).to.match(/table-tent-cards/);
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
    cy.get("#panel-our-story .photo img").should("have.length.at.least", 7);
    // Photos are lazy-loaded, so scroll each into view and wait until it has really loaded.
    cy.get("#panel-our-story .photo img").each(($img) => {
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

  it("crops the photos as the data says: the dancing photo is magnified around its bottom, so the feet show", () => {
    cy.visit("/#our-story");
    cy.get('#panel-our-story .photo img[alt*="teammates"]').should(($img) => {
      const style = getComputedStyle($img[0]!);
      expect(style.transform, "zoomed in").to.equal("matrix(1.2, 0, 0, 1.2, 0, 0)");
      expect(parseFloat(style.transformOrigin.split(" ")[1]!), "around the bottom edge").to.be.closeTo($img[0]!.getBoundingClientRect().height / 1.2, 1);
    });
    // A photo with no crop in the data keeps the default framing.
    cy.get('#panel-our-story .photo img[alt*="mirror selfie"]').should(($img) => {
      expect(getComputedStyle($img[0]!).transform, "not magnified").to.equal("matrix(1, 0, 0, 1, 0, 0)");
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

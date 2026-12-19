import { logViolations, tab } from "../support/helpers";

describe("The counter handle", () => {
  const counter = () => cy.get(".counter");
  const handle = () => cy.get(".counter-handle");

  beforeEach(() => {
    cy.visit("/");
    counter().should("be.visible");
  });

  it("is the wooden plank, washed lighter with the theme's counter colour", () => {
    counter().should("have.css", "background-image").and("match", /sign-wood/).and("match", /linear-gradient/);
  });

  it("tucks the counter away and brings it back with a click", () => {
    counter().should("have.attr", "data-hidden", "false");
    handle().should("have.attr", "aria-label", "Hide the counter").and("have.attr", "aria-expanded", "true").click();

    counter().should("have.attr", "data-hidden", "true");
    handle().should("have.attr", "aria-label", "Show the counter").and("have.attr", "aria-expanded", "false");
    cy.get(".counter-body").should("have.attr", "inert"); // its controls are out of the tab order while it is tucked away
    // Only the handle is left on the screen: the counter itself has slid below the bottom edge.
    cy.window().then((win) => {
      counter().should(($counter) => {
        expect($counter[0]!.getBoundingClientRect().top).to.be.closeTo(win.innerHeight, 2);
      });
      handle().should(($handle) => {
        expect($handle[0]!.getBoundingClientRect().bottom).to.be.closeTo(win.innerHeight, 2);
      });
    });
    // The sections no longer keep room for the whole counter, only for the handle.
    cy.get("html").should(($html) => {
      expect(parseFloat($html[0]!.style.getPropertyValue("--counter-height"))).to.be.lessThan(60);
    });

    handle().click();
    counter().should("have.attr", "data-hidden", "false");
    cy.get(".counter-body").should("not.have.attr", "inert");
    handle().should("have.attr", "aria-label", "Hide the counter");
  });

  it("can be slid down to hide it and up to show it, and the click that follows a slide does not undo it", () => {
    handle().trigger("pointerdown", { clientY: 700 }).trigger("pointerup", { clientY: 780 });
    counter().should("have.attr", "data-hidden", "true");
    handle().trigger("click"); // the click a browser sends after a slide
    counter().should("have.attr", "data-hidden", "true");

    handle().trigger("pointerdown", { clientY: 780 }).trigger("pointerup", { clientY: 700 });
    counter().should("have.attr", "data-hidden", "false");
    handle().trigger("click");
    counter().should("have.attr", "data-hidden", "false");
  });

  it("does not mistake a tap or a small slip for a slide", () => {
    handle().trigger("pointerdown", { clientY: 700 }).trigger("pointerup", { clientY: 710 });
    counter().should("have.attr", "data-hidden", "false");
  });

  it("works from the keyboard, with real key presses", () => {
    // Real presses sent through the browser. Space is used because the browser's Enter press does not activate any button
    // in this test setup (the Dark mode button ignores it too, which shows it is the tool and not the page).
    handle().focus();
    cy.press(Cypress.Keyboard.Keys.SPACE);
    counter().should("have.attr", "data-hidden", "true");
    handle().should("have.focus"); // the handle stays reachable while the rest is tucked away
    cy.press(Cypress.Keyboard.Keys.SPACE);
    counter().should("have.attr", "data-hidden", "false");
  });

  it("has no detectable accessibility violations while tucked away", () => {
    handle().click();
    counter().should("have.attr", "data-hidden", "true");
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

describe("The arrows at the sides", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("are only there where there is a section to go to", () => {
    cy.get(".slide-edge-left").should("not.exist"); // nothing before the first section
    cy.get(".slide-edge-right").should("be.visible").and("have.attr", "title", "Go to Drinks");

    tab("Our Story").click();
    cy.get(".slide-edge-right").should("not.exist"); // nothing after the last
    cy.get(".slide-edge-left").should("be.visible").and("have.attr", "title", "Go to Drinks");
  });

  it("go to the next and the previous section when clicked", () => {
    cy.get(".slide-edge-right").click();
    tab("Drinks").should("have.attr", "aria-selected", "true");
    cy.location("hash").should("eq", "#drinks");
    cy.get(".slide-edge-left").should("be.visible");
    cy.get(".slide-edge-right").should("be.visible");

    cy.get(".slide-edge-right").click();
    tab("Our Story").should("have.attr", "aria-selected", "true");

    cy.get(".slide-edge-left").click();
    tab("Drinks").should("have.attr", "aria-selected", "true");
    cy.get(".slide-edge-left").click();
    tab("Bread Tray").should("have.attr", "aria-selected", "true");
  });

  it("sit over the part of the neighbouring section that peeks in", () => {
    cy.get(".strip").then(($strip) => {
      cy.get("#panel-bread-tray").then(($front) => {
        const view = $strip[0]!.getBoundingClientRect();
        const peek = (view.width - $front[0]!.getBoundingClientRect().width) / 2;
        expect(peek, "there is a neighbour to see").to.be.greaterThan(50);
        cy.get(".slide-edge-right").should(($edge) => {
          const rect = $edge[0]!.getBoundingClientRect();
          expect(rect.width).to.be.at.least(peek - 2);
          expect(rect.right).to.be.closeTo(view.right, 2);
        });
      });
    });
  });

  it("are a shortcut for the tabs, so they stay out of the tab order and away from screen readers", () => {
    cy.get(".slide-edge-right").should("have.attr", "tabindex", "-1").and("have.attr", "aria-hidden", "true");
  });
});

describe("The tabs on the counter", () => {
  // From 1152px wide the card, tabs, settings and light switch share one shelf; the tabs must not wrap onto a second row.
  for (const width of [1152, 1280, 1440]) {
    it(`stay on one row at ${width}px wide`, () => {
      cy.viewport(width, 800);
      cy.visit("/");
      cy.get(".tab").should("have.length", 3).then(($tabs) => {
        const bottoms = [...$tabs].map((tab) => Math.round(tab.getBoundingClientRect().bottom));
        // The tab in front is raised a little, so compare with some slack; a second row would be 50px or more lower.
        expect(Math.max(...bottoms) - Math.min(...bottoms)).to.be.lessThan(12);
      });
    });
  }
});

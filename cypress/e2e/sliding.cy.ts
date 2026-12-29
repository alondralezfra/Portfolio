import { tab } from "../support/helpers";
import { emulateMedia } from "../support/media";

describe("Sliding sections", () => {
  /** The given section is in the middle of the view, which is where each section snaps to. */
  const stripAt = (index: number) =>
    cy.get(".strip > .panel").eq(index).should(($panel) => {
      const strip = Cypress.$(".strip")[0]!.getBoundingClientRect();
      const panel = $panel[0]!.getBoundingClientRect();
      expect((panel.left + panel.right) / 2).to.be.closeTo((strip.left + strip.right) / 2, 3);
    });

  const sceneScroll = (scene: JQuery<HTMLElement>) => parseFloat(scene[0]!.style.getPropertyValue("--scroll") || "0");

  it("lays the three sections side by side, and only the one showing can be reached", () => {
    cy.visit("/");
    cy.get(".strip > .panel").should("have.length", 3);
    cy.get("#panel-bread-tray").should("not.have.attr", "inert");
    cy.get("#panel-drinks").should("have.attr", "inert");
    cy.get("#panel-our-story").should("have.attr", "inert");
  });

  it("starts at the section named in the URL hash, without sliding there", () => {
    cy.visit("/#our-story");
    stripAt(2);
    cy.get("#panel-our-story").should("be.visible").and("not.have.attr", "inert");
  });

  it("slides to a section when its tab is clicked", () => {
    cy.visit("/");
    tab("Drinks").click();
    stripAt(1);
    cy.get("#panel-drinks").should("not.have.attr", "inert");
    cy.get("#panel-bread-tray").should("have.attr", "inert");

    tab("Our Story").click();
    stripAt(2);
    tab("Bread Tray").click();
    stripAt(0);
  });

  it("follows a swipe: scrolling the strip changes the tab, the section and the URL hash", () => {
    cy.visit("/");
    cy.get(".strip").scrollTo("right", { duration: 300 });
    tab("Our Story").should("have.attr", "aria-selected", "true");
    cy.location("hash").should("eq", "#our-story");
    cy.get("#panel-our-story").should("not.have.attr", "inert");
    cy.get("#panel-bread-tray").should("have.attr", "inert");
  });

  it("keeps the tab, the section and the URL hash in step when motion is allowed", () => {
    // Only the resulting state is checked: the browser's own slide animation is not something to wait on.
    emulateMedia({ motion: "no-preference" });
    cy.visit("/");
    tab("Drinks").click();
    tab("Drinks").should("have.attr", "aria-selected", "true");
    cy.location("hash").should("eq", "#drinks");
    cy.get("#panel-drinks").should("not.have.attr", "inert");
    cy.get("#panel-bread-tray").should("have.attr", "inert");
  });

  it("moves the background along with the sections", () => {
    cy.visit("/");
    cy.get(".scene").should("have.attr", "aria-hidden", "true");
    cy.get(".scene").should(($scene) => expect(sceneScroll($scene)).to.be.closeTo(0, 2));
    tab("Our Story").click();
    cy.get(".scene").should(($scene) => {
      expect(sceneScroll($scene)).to.be.greaterThan(100);
      expect(sceneScroll($scene)).to.be.closeTo(Cypress.$(".strip")[0]!.scrollLeft, 3);
    });
  });

  it("shows a peek of the neighbouring sections on both sides, which cannot be used", () => {
    cy.visit("/#drinks");
    stripAt(1);
    cy.get(".strip").then(($strip) => {
      const view = $strip[0]!.getBoundingClientRect();
      const tray = Cypress.$("#panel-bread-tray")[0]!.getBoundingClientRect();
      const story = Cypress.$("#panel-our-story")[0]!.getBoundingClientRect();
      expect(tray.right).to.be.greaterThan(view.left + 20); // part of the tray is on screen...
      expect(tray.left).to.be.lessThan(view.left); // ...and the rest is off to the left
      expect(story.left).to.be.lessThan(view.right - 20);
      expect(story.right).to.be.greaterThan(view.right);
    });
    cy.get("#panel-bread-tray").should("have.attr", "inert");
    cy.get("#panel-our-story").should("have.attr", "inert");
  });

  it("fixes each section to its own spot on the background: both travel exactly the same distance", () => {
    cy.visit("/");
    for (const [name, index] of [["Drinks", 1], ["Our Story", 2], ["Bread Tray", 0]] as const) {
      tab(name).click();
      stripAt(index);
      cy.get(".scene-track").should(($track) => {
        const moved = -new DOMMatrix(getComputedStyle($track[0]!).transform).m41;
        const strip = Cypress.$(".strip")[0]!;
        expect(moved).to.be.closeTo(strip.scrollLeft, 2);
      });
    }
  });

  it("hangs the sign just above the windows drawn on the wall", () => {
    cy.viewport(1440, 900);
    cy.visit("/");
    cy.get(".sign").should(($sign) => {
      const sign = $sign[0]!.getBoundingClientRect();
      const wall = Cypress.$(".scene-track")[0]!.getBoundingClientRect();
      const wallPx = Math.max(wall.width / 11520, wall.height / 2400);
      expect((sign.left + sign.right) / 2).to.be.closeTo(wall.left + 1908 * wallPx, 3);
      expect(sign.bottom, "rests on the windows without covering them").to.be.closeTo(wall.top + 216 * wallPx, 3);
      expect(sign.top).to.be.at.least(0);
    });
    cy.get(".sign").then(($sign) => {
      const before = $sign[0]!.getBoundingClientRect().top;
      cy.scrollTo("bottom", { ensureScrollable: false });
      cy.get(".sign").should(($after) => expect($after[0]!.getBoundingClientRect().top, "stays on the wall").to.equal(before));
    });
  });

  it("blurs the wall, without repeating the drawing or washing it out", () => {
    cy.visit("/");
    cy.get(".scene-track").should("have.css", "background-repeat", "no-repeat").and("have.css", "background-size", "cover");
    cy.get(".scene-track").should("have.css", "filter").and("match", /blur/);
    cy.get(".scene").should(($scene) => expect(getComputedStyle($scene[0]!, "::after").content).to.equal("none"));
  });

  it("shows the settings of the section in front on the counter", () => {
    cy.visit("/");
    cy.get(".counter-settings").within(() => {
      cy.contains("legend", "Sweetness");
      // The explanation is there to read, not only for screen readers: it takes real room on the screen.
      cy.contains("legend", "(level of detail)").find(".sweetness-hint").should(($hint) => {
        const box = $hint[0]!.getBoundingClientRect();
        expect(box.width, "the hint is visible").to.be.greaterThan(40);
        expect(parseFloat(getComputedStyle($hint[0]!).fontSize), "readable").to.be.at.least(12);
      });
      cy.contains("button", "View as list");
    });

    tab("Drinks").click();
    cy.get(".counter-settings").within(() => {
      cy.contains("legend", "Sweetness");
      cy.contains("button", "View as menu board").should("not.exist");
      cy.contains("button", "View as list");
    });

    // Our Story has no use for them: they stay where they are (so the counter keeps its size) but are dimmed and disabled.
    tab("Our Story").click();
    cy.get(".counter-settings").should("have.class", "is-off");
    cy.get(".counter-settings input[type=radio]").each(($radio) => expect($radio).to.be.disabled);
    cy.contains(".counter-settings button", "View as list").should("be.disabled");

    tab("Bread Tray").click();
    cy.get(".counter-settings").should("not.have.class", "is-off");
    cy.contains(".counter-settings button", "View as list").should("be.enabled");
  });

  it("keeps the counter the same size in every section", () => {
    cy.visit("/");
    cy.get(".counter").then(($counter) => {
      const height = $counter[0]!.getBoundingClientRect().height;
      for (const name of ["Drinks", "Our Story", "Bread Tray"]) {
        tab(name).click();
        cy.get(".counter").should(($c) => expect($c[0]!.getBoundingClientRect().height).to.be.closeTo(height, 1));
      }
    });
  });

  it("hangs the sign on the first screen of the wall, while the corner tags and the counter stay in view", () => {
    cy.visit("/");
    cy.get(".sign").should("be.visible");
    tab("Our Story").click();
    stripAt(2);
    cy.get(".sign").should(($sign) => {
      expect($sign[0]!.getBoundingClientRect().right).to.be.lessThan(0); // slid off the left edge with the first screen
    });
    cy.get('[data-testid="title"]').should("exist"); // still in the page for screen readers
    cy.contains("button", "Get my card").should("be.visible");
    cy.contains("button", "Dark mode").should("be.visible");
    cy.get(".counter").should("be.visible");
    tab("Bread Tray").should("be.visible");
  });

  it("slides instantly when the visitor prefers reduced motion", () => {
    emulateMedia({ motion: "reduce" });
    cy.visit("/");
    tab("Our Story").click();
    // No animation: the strip is already there right after the click, not on its way.
    cy.get(".strip > .panel").eq(2).then(($panel) => {
      const strip = Cypress.$(".strip")[0]!.getBoundingClientRect();
      const panel = $panel[0]!.getBoundingClientRect();
      expect((panel.left + panel.right) / 2).to.be.closeTo((strip.left + strip.right) / 2, 3);
    });
  });
});

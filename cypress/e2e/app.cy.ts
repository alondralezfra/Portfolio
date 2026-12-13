import "cypress-axe";
import type { Result } from "axe-core";
import { emulateMedia } from "../support/media";

/** Prints each axe violation (rule, impact and elements) so a CI failure is diagnosable from the log. */
function logViolations(violations: Result[]) {
  for (const v of violations) {
    const nodes = v.nodes.map((n) => n.target.join(" ")).join("\n    ");
    cy.task("log", `AXE ${v.impact}: ${v.id} - ${v.help}\n    ${nodes}`);
  }
}

const tab = (name: string) => cy.contains('[role="tab"]', name);

// The plain list is still a first-class view; these tests exercise it directly. The tray has its own tests below.
describe("Portfolio cafe", () => {
  beforeEach(() => {
    cy.visit("/", { onBeforeLoad: (win) => win.localStorage.setItem("portfolio-view", "list") });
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

  describe("business card", () => {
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

  describe("accessibility (axe)", () => {
    for (const name of ["Bread Tray", "Drinks", "Our Story"]) {
      it(`has no detectable violations on ${name}`, () => {
        tab(name).click();
        cy.injectAxe();
        cy.checkA11y(undefined, undefined, logViolations);
      });
    }
  });
});

describe("Bread tray", () => {
  const bread = (name: string) => cy.contains("#panel-bread-tray .bread", name);

  beforeEach(() => {
    cy.visit("/");
  });

  it("shows the illustrated tray first, with a bread button for every project", () => {
    cy.get("#panel-bread-tray .tray").should("be.visible");
    cy.get("#panel-bread-tray .menu-list").should("not.exist");
    cy.get("#panel-bread-tray .bread:visible").its("length").should("be.greaterThan", 1);
    bread("Formism").should("be.visible");
  });

  it("switches to the plain list and back, and remembers the choice", () => {
    cy.contains("button", "View as list").click();
    cy.get("#panel-bread-tray .menu-list").should("be.visible");
    cy.get("#panel-bread-tray .tray").should("not.exist");

    cy.reload();
    cy.get("#panel-bread-tray .menu-list").should("be.visible");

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

  it("closes the dialog with Escape", () => {
    bread("OwlDB").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.contains("dialog.item-dialog button", "Close").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("lets the visitor pause and resume the sway", () => {
    cy.get(".tray").should("not.have.class", "is-still");
    cy.contains("button", "Pause sway").click();
    cy.get(".tray").should("have.class", "is-still");
    cy.contains("button", "Resume sway").click();
    cy.get(".tray").should("not.have.class", "is-still");
  });

  it("has no detectable accessibility violations on the tray or with a bread open", () => {
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
    bread("Formism").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

describe("Drinks menu board", () => {
  const drink = (name: string) => cy.contains("#panel-drinks .drink", name);

  beforeEach(() => {
    cy.visit("/#drinks");
  });

  it("shows the illustrated menu board first, with an entry for every job", () => {
    cy.get("#panel-drinks .menu-board").should("be.visible");
    cy.get("#panel-drinks .menu-list").should("not.exist");
    cy.get("#panel-drinks .drink").should("have.length.greaterThan", 1);
    drink("Somos").should("contain.text", "Cloud Operations Intern").and("contain.text", "2025");
  });

  it("shares the View as list choice with the Bread Tray and remembers it", () => {
    cy.contains(".counter button", "View as list").click();
    cy.get("#panel-drinks .menu-list").should("be.visible");
    cy.get("#panel-drinks .menu-board").should("not.exist");

    tab("Bread Tray").click();
    cy.get("#panel-bread-tray .menu-list").should("be.visible");

    cy.visit("/#drinks");
    cy.get("#panel-drinks .menu-list").should("be.visible");
    cy.contains(".counter button", "View as menu board").click();
    cy.get("#panel-drinks .menu-board").should("be.visible");
  });

  it("opens a drink in a dialog with the same details, and returns focus on close", () => {
    drink("Somos").click();
    cy.get("dialog.item-dialog[open]")
      .should("be.visible")
      .within(() => {
        cy.contains("h3", "Cloud Operations Intern");
        cy.contains(".eyebrow", "Somos Inc.");
        cy.get(".tech-list").should("exist");
        cy.contains("button", "Close").click();
      });
    cy.get("dialog[open]").should("not.exist");
    drink("Somos").should("have.focus");
  });

  it("closes the dialog with Escape", () => {
    drink("TechWise").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.contains("dialog.item-dialog button", "Close").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
  });

  it("has no detectable accessibility violations on the board or with a drink open", () => {
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
    drink("Texas Capital").click();
    cy.get("dialog.item-dialog[open]").should("be.visible");
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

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

  it("shows the settings of the section in front on the counter", () => {
    cy.visit("/");
    cy.get(".counter-settings").within(() => {
      cy.contains("legend", "Sweetness");
      cy.contains("button", "View as list");
      cy.contains("button", "Pause sway");
    });

    tab("Drinks").click();
    cy.get(".counter-settings").within(() => {
      cy.contains("legend", "Sweetness");
      cy.contains("button", "View as menu board").should("not.exist");
      cy.contains("button", "View as list");
      cy.contains("button", "Pause sway").should("not.exist"); // nothing sways on the menu board
    });

    // Our Story has no use for them: they stay where they are (so the counter keeps its size) but are dimmed and disabled.
    tab("Our Story").click();
    cy.get(".counter-settings").should("have.class", "is-off");
    cy.get(".counter-settings input[type=radio]").each(($radio) => expect($radio).to.be.disabled);
    cy.contains(".counter-settings button", "View as list").should("be.disabled");
    cy.contains(".counter-settings button", "Pause sway").should("be.disabled");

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
    cy.reload();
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

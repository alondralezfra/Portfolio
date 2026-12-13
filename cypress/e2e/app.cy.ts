import "cypress-axe";
import type { Result } from "axe-core";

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
    cy.get("#panel-drinks").should("not.be.visible");
  });

  it("switches sections with the tabs and updates the URL hash", () => {
    tab("Drinks").click();
    cy.get("#panel-drinks").should("be.visible");
    cy.get("#panel-bread-tray").should("not.be.visible");
    cy.location("hash").should("eq", "#drinks");

    tab("Our Story").click();
    cy.get("#panel-our-story").should("be.visible");
    cy.get(".controls").should("not.exist");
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
      cy.wrap($img)
        .scrollIntoView()
        .should(($el) => {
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
    cy.contains("#panel-drinks button", "View as list").click();
    cy.get("#panel-drinks .menu-list").should("be.visible");
    cy.get("#panel-drinks .menu-board").should("not.exist");

    tab("Bread Tray").click();
    cy.get("#panel-bread-tray .menu-list").should("be.visible");

    cy.visit("/#drinks");
    cy.get("#panel-drinks .menu-list").should("be.visible");
    cy.contains("#panel-drinks button", "View as menu board").click();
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

describe("Theme", () => {
  const LIGHT_BG = "rgb(255, 246, 233)";
  const DARK_BG = "rgb(36, 21, 16)";

  /** Makes the browser report the given system colour scheme, as a visitor's OS setting would. */
  const emulateSystemScheme = (value: "light" | "dark") =>
    cy.then(() =>
      Cypress.automation("remote:debugger:protocol", {
        command: "Emulation.setEmulatedMedia",
        params: { features: [{ name: "prefers-color-scheme", value }] },
      }),
    );

  afterEach(() => {
    emulateSystemScheme("light");
  });

  it("is light by default, even when the visitor's system prefers dark", () => {
    emulateSystemScheme("dark");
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

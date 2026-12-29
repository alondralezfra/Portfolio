import { logViolations, tab } from "../support/helpers";
import { emulateMedia } from "../support/media";

describe("The cafe room", () => {
  const object = (id: string) => cy.get(`#object-${id}`);
  /** Where a point of the 5760 x 2400 drawing is on the screen. */
  const onWall = (x: number, y: number) => {
    const wall = Cypress.$(".wall")[0]!.getBoundingClientRect();
    const px = wall.width / 5760;
    return { x: wall.left + x * px, y: wall.top + y * px };
  };

  beforeEach(() => {
    cy.viewport(1440, 800);
    cy.visit("/");
  });

  it("is what a visitor sees first: three objects named after their sections, and nothing open", () => {
    cy.get(".object").should("have.length", 3).and("be.visible");
    object("bread-tray").should("have.attr", "aria-label", "Bread Tray: projects");
    object("drinks").should("have.attr", "aria-label", "Drinks: job experience");
    object("our-story").should("have.attr", "aria-label", "Our Story: about me");
    cy.get('.station[data-state="open"]').should("not.exist");
  });

  it("shows each section's real drawing on the wall, over its object", () => {
    for (const [id, drawing] of [["bread-tray", ".tray"], ["drinks", ".menu-board"], ["our-story", ".story"]] as const) {
      cy.get(`#panel-${id} ${drawing}`).should(($drawing) => {
        const real = $drawing[0]!.getBoundingClientRect();
        const spot = Cypress.$(`#object-${id}`)[0]!.getBoundingClientRect();
        expect((real.left + real.right) / 2).to.be.closeTo((spot.left + spot.right) / 2, 3);
        expect(real.width).to.be.at.most(spot.width + 3);
      });
    }
  });

  it("floats the drawing off the wall to the middle of the screen, and back when clicked beside it", () => {
    emulateMedia({ motion: "no-preference" });
    cy.visit("/");
    const tray = () => cy.get("#panel-bread-tray .tray");
    tray().then(($tray) => {
      const onTheWall = $tray[0]!.getBoundingClientRect().width;
      object("bread-tray").click();
      cy.get("#panel-bread-tray").should("have.attr", "data-flying", "true");
      cy.get("#panel-bread-tray").should("not.have.attr", "data-flying");
      tray().should(($open) => {
        const box = $open[0]!.getBoundingClientRect();
        expect(box.width, "grown").to.be.greaterThan(onTheWall * 2);
        expect((box.left + box.right) / 2, "in the middle").to.be.closeTo(720, 20);
      });
      cy.get("#panel-bread-tray").click(10, 10);
      object("bread-tray").blur(); // the test's click leaves it focused, which keeps it grown
      tray().should(($back) => expect($back[0]!.getBoundingClientRect().width).to.be.closeTo(onTheWall, 2));
    });
  });

  it("grows whatever has the focus a little, including the drawing on the wall", () => {
    object("drinks").focus();
    cy.get("#panel-drinks .station-lift").should("have.css", "scale", "1.08");
    cy.get("#panel-bread-tray .station-lift").should("have.css", "scale", "none");
    cy.contains(".counter .tab", "Drinks").focus().should("have.css", "scale", "1.08");
    cy.contains("button", "Get my card").focus().should("have.css", "scale", "1.08");
  });

  for (const [name, id, drawing] of [["Bread Tray", "bread-tray", ".tray"], ["Drinks", "drinks", ".menu-board"], ["Our Story", "our-story", ".story"]] as const) {
    it(`shows ${name} bigger while the counter is tucked away`, () => {
      const width = () => Cypress.$(`#panel-${id} ${drawing}`)[0]!.getBoundingClientRect().width;
      tab(name).click();
      cy.get(`#panel-${id} ${drawing}`).then(() => {
        const withCounter = width();
        cy.get(".counter-handle").click();
        cy.wrap(null).should(() => expect(width()).to.be.greaterThan(withCounter + 20));
        cy.get(".counter-handle").click();
        cy.wrap(null).should(() => expect(width()).to.be.closeTo(withCounter, 2));
      });
    });
  }

  it("has all three objects on a laptop screen, above the counter", () => {
    cy.get(".object").each(($object) => {
      const box = $object[0]!.getBoundingClientRect();
      expect(box.left).to.be.at.least(0);
      expect(box.right).to.be.at.most(1440);
      expect(box.bottom).to.be.at.most(Cypress.$(".counter")[0]!.getBoundingClientRect().top);
      expect(Math.min(box.width, box.height), "big enough to hit").to.be.at.least(40);
    });
  });

  it("hangs the sign just above the drawn windows, and stands the tray on the counter", () => {
    cy.get(".sign").should(($sign) => {
      const sign = $sign[0]!.getBoundingClientRect();
      expect((sign.left + sign.right) / 2).to.be.closeTo(onWall(1908, 216).x, 3);
      expect(sign.bottom).to.be.closeTo(onWall(1908, 216).y, 3);
    });
    object("bread-tray").should(($tray) => {
      const tray = $tray[0]!.getBoundingClientRect();
      expect((tray.left + tray.right) / 2).to.be.closeTo(onWall(1320, 1040).x, 3);
      expect(tray.bottom).to.be.closeTo(onWall(1320, 1040).y, 3);
    });
  });

  for (const [id, name, content] of [
    ["bread-tray", "Bread Tray", ".tray"],
    ["drinks", "Drinks", ".menu-board"],
    ["our-story", "Our Story", ".story"],
  ] as const) {
    it(`opens ${name} from its object, over the blurred room`, () => {
      object(id).click();
      cy.get(`#panel-${id}`).should("be.visible").and("have.focus");
      cy.get(`#panel-${id} ${content}`).should("be.visible");
      tab(name).should("have.attr", "aria-expanded", "true");
      cy.get(".wall").should("have.css", "filter").and("match", /blur/);
      cy.get(".objects").should("have.attr", "inert");
      cy.injectAxe();
      cy.checkA11y(undefined, undefined, logViolations);
    });
  }

  it("closes with the X, giving focus back to the object", () => {
    object("drinks").focus().click();
    cy.get('#panel-drinks > button[aria-label="Close"]').click();
    cy.get('.station[data-state="open"]').should("not.exist");
    object("drinks").should("have.focus");
    cy.get(".wall").should("have.css", "filter", "none");
  });

  it("closes with Escape, and with a click beside it", () => {
    object("bread-tray").click();
    cy.get("#panel-bread-tray").type("{esc}");
    cy.get('.station[data-state="open"]').should("not.exist");

    object("bread-tray").click();
    cy.get("#panel-bread-tray").click(10, 10);
    cy.get('.station[data-state="open"]').should("not.exist");
  });

  it("keeps the section open when Escape closes a pop-up on top of it", () => {
    object("bread-tray").click();
    cy.contains("#panel-bread-tray .bread", "Formism").click();
    cy.contains("dialog.item-dialog button", "Close").focus().type("{esc}");
    cy.get("dialog[open]").should("not.exist");
    cy.get("#panel-bread-tray").should("be.visible");
  });

  it("closes a section when its card on the counter is pressed again", () => {
    tab("Drinks").click();
    cy.get("#panel-drinks").should("be.visible");
    tab("Drinks").click();
    cy.get('.station[data-state="open"]').should("not.exist");
  });

  it("offers the settings only once a section they apply to is open", () => {
    cy.get(".counter-settings").should("have.class", "is-off");
    object("bread-tray").click();
    cy.get(".counter-settings").should("not.have.class", "is-off");
    cy.contains(".counter-settings button", "View as list").should("be.enabled");
  });

  it("keeps the counter the same size whatever is open", () => {
    cy.get(".counter").then(($counter) => {
      const height = $counter[0]!.getBoundingClientRect().height;
      for (const name of ["Bread Tray", "Drinks", "Our Story"]) {
        tab(name).click();
        cy.get(".counter").should(($c) => expect($c[0]!.getBoundingClientRect().height).to.be.closeTo(height, 1));
      }
    });
  });

  it("shakes the objects now and then, until asked to stop or when motion is reduced", () => {
    const shaking = (name: string) =>
      cy.get("#panel-bread-tray .station-lift").should(($art) => expect(getComputedStyle($art[0]!).animationName).to.equal(name));
    emulateMedia({ motion: "no-preference" });
    shaking("shake");
    cy.contains("button", "Stop shaking").click();
    shaking("none");
    cy.contains("button", "Shake again").click();
    shaking("shake");

    emulateMedia({ motion: "reduce" });
    shaking("none");
    cy.get(".still-toggle").should("not.be.visible");
  });

  it("fills a phone's height and is swiped sideways to the corkboard", () => {
    cy.viewport(390, 844);
    cy.visit("/");
    object("bread-tray").should("be.visible");
    object("drinks").should("be.visible");
    cy.get(".room").should(($room) => {
      expect($room[0]!.scrollWidth).to.be.greaterThan(600);
      expect($room[0]!.scrollLeft, "starts at the counter").to.be.greaterThan(0);
    });
    cy.get(".room").scrollTo("right");
    object("our-story").should(($board) => expect($board[0]!.getBoundingClientRect().right).to.be.at.most(390));
    cy.document().then((doc) => expect(doc.documentElement.scrollWidth).to.be.at.most(390));
  });

  it("has no detectable accessibility violations", () => {
    cy.injectAxe();
    cy.checkA11y(undefined, undefined, logViolations);
  });
});

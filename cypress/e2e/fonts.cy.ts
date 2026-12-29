import { visitFirstTime } from "../support/helpers";

/*
  The site uses exactly three fonts: Fraunces (headings, buttons and plain text), Playfair Display (the sign) and
  Patrick Hand (handwriting on the papers). This walks every visible piece of text and fails on any other font, so a
  forgotten font (the browser's default, or an old one like Nunito) cannot slip back in.
*/
const FONTS = ["Fraunces Variable", "Playfair Display", "Patrick Hand"];

function otherFonts(win: Cypress.AUTWindow): string[] {
  const doc = win.document;
  const found: string[] = [];
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || !(node.textContent ?? "").trim() || ["SCRIPT", "STYLE"].includes(el.tagName)) continue;
    if (el.getBoundingClientRect().width === 0) continue;
    const family = win.getComputedStyle(el).fontFamily.split(",")[0]!.replace(/["']/g, "").trim();
    if (!FONTS.includes(family)) found.push(`${el.tagName.toLowerCase()}.${el.className} "${(node.textContent ?? "").trim().slice(0, 20)}" is ${family}`);
  }
  return found;
}

describe("Fonts", () => {
  const onlyTheThree = () => cy.window().then((win) => expect(otherFonts(win)).to.deep.equal([]));

  beforeEach(() => {
    cy.visit("/");
  });

  it("uses only the three in the room, on the counter and on the tray", () => {
    onlyTheThree();
    cy.contains(".counter .tab", "Bread Tray").click();
    onlyTheThree();
  });

  it("uses only the three in the project pop-up and on the drinks board", () => {
    cy.contains(".counter .tab", "Bread Tray").click();
    cy.contains("#panel-bread-tray .bread", "Formism").click();
    onlyTheThree();
    cy.contains("dialog.item-dialog button", "Close").click();
    cy.contains(".counter .tab", "Drinks").click();
    cy.contains("#panel-drinks .drink", "Somos").click();
    onlyTheThree();
  });

  it("uses only the three in the plain list, Our Story and the business card", () => {
    cy.contains(".counter .tab", "Bread Tray").click();
    cy.contains("button", "View as list").click();
    onlyTheThree();
    cy.contains(".counter .tab", "Our Story").click();
    onlyTheThree();
    cy.contains("button", "Get my card").click();
    onlyTheThree();
  });

  it("loads the three fonts from the site itself, never from another website", () => {
    cy.window().then(async (win) => {
      await win.document.fonts.ready;
      const loaded = new Set([...win.document.fonts].filter((face) => face.status === "loaded").map((face) => face.family.replace(/["']/g, "")));
      expect([...loaded].sort()).to.deep.equal([...FONTS].sort());
      const external = win.performance.getEntriesByType("resource").map((entry) => entry.name).filter((url) => !url.startsWith(win.location.origin));
      expect(external, "requests to other websites").to.deep.equal([]);
    });
  });

  it("uses only the three in the welcome note", () => {
    visitFirstTime();
    cy.get("dialog[open]").should("be.visible").and("contain.text", "Hey there!");
    onlyTheThree();
  });
});

import "./commands";
import "cypress-axe";
import { emulateMedia } from "./media";

// Every test starts with reduced motion (see media.ts); a test can ask for more.
beforeEach(() => {
  emulateMedia();
});

// The welcome note greets every visit and covers the page, so it is closed for each one. A test about the note itself, or
// about a page that cannot show it, visits with `keepWelcome: true`.
Cypress.Commands.overwrite("visit", (visit, url, options = {}) => {
  const { keepWelcome, ...rest } = options;
  visit(url, rest);
  if (!keepWelcome) cy.get('.welcome-dialog[open] button[aria-label="Close"]').click();
});

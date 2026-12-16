import "./commands";
import "cypress-axe";
import { emulateMedia } from "./media";

// Every test starts with reduced motion (see media.ts); a test can ask for more.
beforeEach(() => {
  emulateMedia();
});

// The welcome note covers the page until it is closed, so every visit starts as a returning visitor's does (the note already
// seen). A test about the note itself clears this in its own onBeforeLoad (see `visitFirstTime` in helpers.ts).
Cypress.Commands.overwrite("visit", (visit, url, options = {}) => {
  const onBeforeLoad = options.onBeforeLoad;
  return visit(url, {
    ...options,
    onBeforeLoad(win) {
      win.localStorage.setItem("portfolio-welcome", "seen");
      onBeforeLoad?.(win);
    },
  });
});

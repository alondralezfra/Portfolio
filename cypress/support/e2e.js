import "./commands";
import "cypress-axe";
import { emulateMedia } from "./media";

// Every test starts with reduced motion (see media.ts); a test can ask for more.
beforeEach(() => {
  emulateMedia();
});

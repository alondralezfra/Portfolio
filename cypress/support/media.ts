/**
 * Sets the media features the browser reports, as a visitor's system settings would.
 * Motion is reduced unless a test asks for more, so the sections slide instantly and tests never have to wait on a
 * browser animation (which does not run reliably in an unattended browser window).
 */
export function emulateMedia(options: { scheme?: "light" | "dark"; motion?: "reduce" | "no-preference" } = {}) {
  const features: { name: string; value: string }[] = [{ name: "prefers-reduced-motion", value: options.motion ?? "reduce" }];
  if (options.scheme) features.push({ name: "prefers-color-scheme", value: options.scheme });
  return cy.then(() =>
    Cypress.automation("remote:debugger:protocol", {
      command: "Emulation.setEmulatedMedia",
      params: { features },
    }),
  );
}

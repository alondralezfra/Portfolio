# 0008: Self-host the three fonts

## Context
The fonts came from Google Fonts through a CSS `@import` of `fonts.googleapis.com`. That sends every visitor's address to Google, adds a render-blocking request chain before the page can show its text, and makes the site depend on another company's server staying up and unchanged.

## Decision
The three fonts are npm packages from Fontsource (`@fontsource-variable/fraunces`, `@fontsource/playfair-display`, `@fontsource/patrick-hand`), imported at the top of `styles/styles.css`. Vite copies the font files into the build, so they are served from the site itself. Only the weights the site uses are imported (Fraunces with all its axes, so the look is the same as before: Playfair Display 700 only, Patrick Hand 400). Each package splits the font by alphabet and the browser downloads only the parts a page needs, which for this site is the Latin one. Fraunces' softness is set with `font-variation-settings: "SOFT" 100` on the page body. The family names are now `Fraunces Variable`, `Playfair Display` and `Patrick Hand` in `styles/tokens.css`, and `cypress/e2e/fonts.cy.ts` checks that exactly these three load and that the page makes no request to any other website.

## Consequences
No visitor data goes to Google, text appears sooner, and the site works if Google Fonts is blocked or down. The cost is three small dev dependencies and about 200 KB of font files in the build (a visitor downloads roughly 170 KB of them). Changing a font means changing a package and its token, and the test.

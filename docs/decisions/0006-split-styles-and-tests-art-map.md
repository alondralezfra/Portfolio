# 0006: Split the stylesheet and the browser tests by area, and keep an art map

## Context
`styles/styles.css` had grown to 1200 lines and `cypress/e2e/app.cy.ts` to about 550 lines, both organised only by comments. Fifteen places in the styles named a drawing file directly, so replacing the stand-ins with the real drawings meant hunting through the whole stylesheet.

## Decision
- **The stylesheet is split by area into files in `styles/`** (tokens, base, art, scene, sign, counter, strip, menu-list, buttons, story, papers, story-landscape, dialogs, card, tray, board, motion), joined in `styles/styles.css` by `@import`. The files are the old file cut at its section boundaries, in the same order, because later rules override earlier ones. The split was proven to change nothing: the built stylesheet was byte-for-byte identical before and after.
- **`styles/art.css` is the art map.** Every drawing the styles use has a name there (`--art-sign`, `--art-tab`, `--art-settings`, ...) pointing at its file, and the styles refer only to the names. A stand-in is just a name pointing at a borrowed drawing, marked `TODO(art)`; getting the real drawing means changing one line. `src/content.test.ts` checks that every name used is defined, every name defined is used, every file exists and is used, and that no file path appears anywhere else in the styles.
- **The browser tests are split by feature** into `cypress/e2e/*.cy.ts` (site, business-card, accessibility, bread-tray, drinks, sliding, theme), with shared helpers (`tab`, `logViolations`, `visitList`, and the existing media emulation) in `cypress/support/`. No test was added, removed or changed in the split: 45 before, 45 after.
- **The bread tray drawing is a WebP** (276 KB instead of a 1.4 MB PNG): the largest image on the site, identical to the eye, with its transparent edges kept lossless.

## Consequences
Finding or replacing something takes a small file or a one-line change instead of a search. Order now lives in the `@import` list, so a new file goes in at the right place. A new drawing that arrives as a PNG for a piece that is stored as WebP (the tray) is converted when it is added.

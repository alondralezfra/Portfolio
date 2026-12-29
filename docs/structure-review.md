# Structure review (December 2026)

A look at how the code is organised, tested and prepared for change, done after the cafe, tray, drinks board, sliding
sections and bottom counter were all in place. What is sound, what was fixed in the review, and what is proposed next.
Update the **Status** column as items are done.

## What is sound

- **One source of truth for content.** Everything visitors read is in `src/data/*.json`, typed in `src/model.ts`. The drawn
  views and the plain list are two views over the same data, never separate copies of the content.
- **Logic is pure and tested; components are thin.** All decisions (filter-free menu logic, tray layout, which section is in
  front, which settings apply, view and theme parsing) are plain functions in `src/menu.ts` with unit tests, including
  empty and out-of-range cases. Every exported function there has tests.
- **Strict TypeScript** (`strict`, no unused locals or parameters, no unchecked indexed access): clean.
- **Reuse is real.** One `Dialog` (business card and item popups), one `MenuItemCard` (list and popup), one
  `ViewToggle`, one `paper-label` / paper art mechanism, one `useSlide` for sliding (since replaced by the room, decision 0009).
- **Colours only through tokens** (one documented exception: the dialog backdrop, which cannot read tokens in every browser).
  No dead CSS classes.
- **Accessibility is built in and tested:** axe runs on every section and on open dialogs, in light and dark; hidden
  sections are `inert`; reduced motion is respected and tested; every control is a native element.
- **Decisions are recorded** (`docs/decisions/0001` to `0004`) and the spec describes what the site does now.
- **Drawings are separate from code.** Swapping a drawing is a file swap; the data pairs breads and drinks with their
  drawings by id.

## Fixed in this review

| Finding | Fix |
|---|---|
| **A missing or misnamed drawing does not fail the build.** It only logs a warning and the picture silently disappears. With many drawings to be replaced this was the biggest risk. | `src/content.test.ts` now fails if a project or job has no drawing, a drawing belongs to nothing, a drawing referenced by the styles, the page or the components is missing, or a drawing is left unused. Checked by breaking each case on purpose. |
| Nothing checked the shape of the content (empty fields, duplicate ids, non-https links, story photos missing or without alt text). | The same test file checks it. |
| A stray `basic-paper.png~` (a drawing program's backup) shows up as untracked in every status. | `*~` is now git-ignored. |
| The README's structure listing was out of date. | Updated. |

## Proposed next (all but 8 are done; see the Status column)

Ordered by value for the effort. Each would be its own small change.

| # | Proposal | Why | Effort | Status |
|---|---|---|---|---|
| 1 | **Move visible UI text into data** (`src/data/ui.json`): tab names and hints, "Hobbies", "Photos", "Find me here", "Cafe company card", button labels, `aria-label`s, "Skip to content". | The rules say components never hardcode copy. About 15 strings still are. It also makes every word editable in one place. | Small to medium | done (decision 0005) |
| 2 | **One module for drawings** (`src/art.ts`): the bread and drink lookups are two copies of the same `import.meta.glob` code. | One place to change when a new kind of item gets a drawing (and the new item card will need the same lookup). | Small | done (decision 0005) |
| 3 | **One hook for saved choices** (`useStoredChoice`): the view and the theme repeat the same read, parse, save and "storage may be blocked" code. | Less duplication; a third saved setting would be trivial. The pre-paint script in `index.html` must keep sharing the theme key (documented). | Small | done (decision 0005) |
| 4 | **Split `styles.css`** (1200 lines) into files by area (tokens, base, scene, counter, strip, papers, tray, board, story, dialogs), joined by `@import`. | Easier to find things and to replace one drawing's styles. No behaviour change. | Small | done (decision 0006); the built CSS is byte-identical |
| 5 | **Split `cypress/e2e/app.cy.ts`** (about 45 tests in one file) by feature, with shared helpers (`tab`, `stripAt`, axe logging) in the support folder. | Faster to read and extend; the failing group is obvious. | Medium | done (decision 0006); 45 tests before and after |
| 6 | **Compress the bread tray drawing** (`tray-empty.png`, 1.4 MB, the biggest file by far, the whole rest of the art is 2.2 MB). WebP with transparency would be a fraction of that. | Faster first load, especially on phones. | Small | done: PNG 1.4 MB to WebP 0.3 MB, identical to the eye |
| 7 | **Draw-by-draw art swaps** are one-line changes already; centralising every drawing path as a CSS variable would make them a single edit even when file names change. | Convenience only. Worth doing together with the new sign, counter and cards. | Small | done: `styles/art.css` is the art map (decision 0006) |
| 8 | **Unit tests for the hooks and components** (`useSlide`, `Dialog`, `BreadTray`) with a DOM test setup, in addition to the browser tests. | The browser tests cover the behaviour, but they are slow; fast tests would catch breakage sooner. Needs a new dev dependency (jsdom or happy-dom). | Medium | open, optional |
| 9 | **Delete the merged branches on GitHub** (7 of them). | Tidiness only. Needs your go-ahead. | Tiny | done: GitHub had already removed them |

## Things to keep an eye on (no action needed)

- `view.tsx` is 190 lines and holds all page state (section, sweetness, view, sway, open popups). It is fine today. If
  the page gains more state, extract a `usePageState` hook rather than growing it.
- The pre-paint theme script in `index.html` repeats the theme storage key by necessity (it runs before the app).
- The strip's panel widths and the counter heights are measured in the browser (`useSlide`, a resize observer). They are
  covered by browser tests but not by unit tests.
- The drawings are stretched to fit their text (`background-size: 100% 100%`). A new drawing with strong corner details
  will distort; the art checklist says to draw stretchable papers plain.

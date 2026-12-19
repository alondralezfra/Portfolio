# 0007: One Button component, one ProjectLinks component, three fonts

## Context
Buttons were written out by hand in nine places (`<button className="btn tag">`), with three looks (the orange button, an outlined one and the drawn one), and the website and code links lived in a loose function in `view.tsx` that only the pop-up restyled, so the plain list quietly kept the old look. A change to "the button" meant hunting for every copy.

## Decision
- **Every button is `Button`** (`src/components/Button.tsx`), and a link that looks like a button is `LinkButton` (it opens in a new tab with `rel="noopener noreferrer"`). The only variant is `small`. The look is one `.btn` rule in `styles/buttons.css`, using the drawn button; the old orange and outlined styles and the colour only they used are deleted.
- **The website and code links are `ProjectLinks`** (`src/components/ProjectLinks.tsx`), rendered by both the plain list and the pop-up, so they cannot differ.
- **The site uses three fonts only**: Fraunces (headings, buttons, all plain text), Playfair Display (the sign), Patrick Hand (handwriting on the papers, including the pop-up text). `--font-title`, `--font-display` and `--font-hand` in `styles/tokens.css` are the only places a font family is named, and `cypress/e2e/fonts.cy.ts` fails on any other font in any visible text.

## Consequences
Restyling or replacing the button is one edit. A new place that needs a button uses `Button` instead of copying class names, and a new text style has to pick one of the three fonts or change the test on purpose. The cost is a small amount of indirection for what is a single element.

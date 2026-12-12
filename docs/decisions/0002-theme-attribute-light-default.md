# 0002: Theme chosen by a header button, light by default

## Context
Dark mode used to follow the visitor's system setting through `prefers-color-scheme` media queries. I want the site to open in light mode for everyone (the art is drawn for it) and let visitors choose dark with a button.

## Decision
- The theme is the `data-theme` attribute on `<html>` (`light` or `dark`). Dark tokens and the dark-mode dimming of the art live under `[data-theme="dark"]`; there are no `prefers-color-scheme` rules any more, so the system setting is ignored on purpose.
- A header `ThemeToggle` button flips the attribute and saves the choice in `localStorage` (`portfolio-theme`). The button's text says what it will switch to ("Dark mode" / "Light mode").
- A small inline script in `index.html` applies the saved theme before the first paint so dark mode does not flash. It and `ThemeToggle` share the storage key.
- `parseTheme` in `src/menu.ts` (unit tested) turns any stored value into a theme; unknown or missing means light.

## Consequences
A visitor whose system prefers dark still sees light first and has to press the button once; the choice is then remembered. If storage is blocked the site stays light and the button still works for the visit. The inline script and the component repeat the storage key, which is noted in both places.

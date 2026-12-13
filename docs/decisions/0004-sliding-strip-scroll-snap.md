# 0004: Sliding sections with a scroll-snap strip

## Context
The three sections (Bread Tray, Drinks, Our Story) should sit side by side so a visitor slides between them, with a drawn background that shifts a little each time. Tabs must keep working, and the site must stay usable by keyboard, screen reader and with reduced motion.

## Decision
- The panels live in a flex strip with native horizontal scroll snapping (`scroll-snap-type: x mandatory`, one panel per strip width). Swiping and trackpad scrolling therefore work without gesture code, and a sideways scroll always lands on a section.
- The active section is state in the view (`activeId`, mirrored in the URL hash). The `useSlide` hook keeps strip and state in step: choosing a tab scrolls the strip (instantly under `prefers-reduced-motion`), and a swipe that settles on another section selects that tab. While the strip is travelling to a tab, the sections it passes on the way are not reported.
- Sections that are not in front are `inert` (not `hidden`), so they stay laid out and visible beside the active one but are out of the tab order and the accessibility tree.
- The strip runs the full width of the screen (the content inside keeps a readable width), so sections slide off the screen edge. Each panel snaps to the centre (`scroll-snap-align: center`, with spacer pseudo-elements so the first and last can be centred too) and is narrower than the screen, so the neighbours peek in at the sides, dimmed and a little smaller. The hook works from the panels' real positions (`nearestPanelIndex` in `src/menu.ts`, unit tested, takes panel centres because panels differ in width).
- The strip reports how far it has scrolled through a callback, and the view sets it as `--scroll` (pixels) on the fixed `.scene`. The scene is a track as wide as the strip moved with a transform exactly that far (1:1), so each section is anchored to a spot on the wall and nothing repaints.
- The strip itself is focusable (`tabindex="0"`, labelled, `role="group"`): a scrollable area must be reachable by keyboard even when nothing inside it is focusable, as in Our Story, and the arrow keys then scroll it (the tab follows).
- The sweetness picker moved into the Bread Tray and Drinks panels (one component each, sharing one value) so it slides with its panel instead of popping in and out above the strip.

## Consequences
The page is as tall as the tallest section, so shorter sections leave space below them. Programmatic slides use `scrollTo` with smooth behaviour, which browsers animate at their own speed. The background drawing is repeated sideways for now, to preview the sliding, until a long enough scene is drawn.
End-to-end tests run with reduced motion by default (`cypress/support/media.ts`) so a slide is instant and the tests never wait on a browser animation, which does not run reliably in an unattended window; one test turns motion on and checks only that the tab, section and URL hash follow.

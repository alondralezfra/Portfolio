# Design spec: Panadería-café portfolio

*Status: built: data model, plain list view, tabs, sweetness, business card, Our Story corkboard, the illustrated bread tray, the drinks menu board, and the sliding sections with the drawn background. Still to draw: the rest of the background scene.*

## Concept
A single-page portfolio themed as a Mexican bakery-café (panadería). Visitors "order" from the menu. No avatar, no 3D, no walking around. Interaction is clicking, tabbing and choosing.

## Sections (tab bar)
| Tab | Hint shown | Metaphor | Content |
|---|---|---|---|
| Bread Tray | Projects | Tray of pan dulce | One bread per project |
| Drinks | Job Experience | Coffee and drinks menu | One drink per role |
| Our Story | About me | Corkboard | Owner's note, hobbies, the Valley note, photos |

Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End, roving tabindex). One page; the active tab is mirrored in the URL hash (`#bread-tray`, `#drinks`, `#our-story`) so sections are linkable. Sections that are not showing are `inert` (see Section slide), which removes them from the tab order and the accessibility tree.

## Interactions
- **Sweetness:** a radio group, so it is keyboard- and screen-reader-friendly. *Light* = one-line summary, *Medium* = full description, *Deep* = technical write-up (`details`). 
- **View as list:** on the Bread Tray and on Drinks, a button swaps the illustrated view (tray, menu board) for the plain menu and back. The choice is one setting shared by both tabs, illustrated is the default, and it is saved in `localStorage` (`portfolio-view`: `art` or `list`). The plain menu is always fully readable with links to code and website.
- **Bread tray:** the drawn tray (`tray-empty.webp`) with one drawn bread per project (`src/assets/art/breads/<project id>.png`), each a button labelled with the project's short `name` on a small paper. Breads are placed by `trayLayout` in `src/menu.ts` (spread round the tray's oval like a clock, clockwise from the upper left, with the last bread in the middle from six breads on; the breads are drawn at about a fifth of the tray's width each). Clicking a bread opens a native `<dialog>` on the drawn item paper (`item-paper.png`, kept at its own proportions; the bread's drawing sits in the oval at the top left, measured and sized so it is centred with space all round whatever its size or margin (`fitInOval` in `src/menu.ts`, measured in the browser by `useOvalFit`), the text wraps around it and scrolls inside the paper when long; the oval's ring is its own drawing, `item-oval.png`, inside the scrolling text, so the oval and the drawing scroll away with the text as if the paper were very tall) with the same `MenuItemCard` the list uses (title, details at the chosen sweetness, ingredients, website and code links, and the Close button, all on the drawn button); Escape, the Close button or a backdrop click close it and focus returns to the bread. When the page loads the breads ripple once: each rocks twice and settles, the last a moment after the first, and it is all over in under five seconds (only when motion is welcome, `prefers-reduced-motion: no-preference`). It is that short on purpose: motion that lasts longer would need a pause button. The tray and breads are decorative images (`alt=""`); the labels carry the meaning. A project without a drawing still shows its label. Dimmed with a CSS filter in dark mode. On very narrow screens the breads and labels are small; the plain list is one tap away.
- **Drinks menu board:** the drawn board (`menu-board-empty.png`, a `border-image` so the frame stays crisp at any height) with one entry per job: the drawn drink (`src/assets/art/drinks/<job id>.png`), the short company `name` in handwriting, the role and the dates. Each entry is a button that opens the same `ItemDialog` as the tray (with the drink in the paper's oval) (title, company, details at the chosen sweetness, ingredients), with Escape, Close or backdrop click to close and focus returned to the drink. The drawings are decorative (`alt=""`); the entry text carries the meaning, and hover and focus also underline the name. Dimmed with a CSS filter in dark mode. One centered board, about the size of the tray, on every screen size (it scales down well on phones).
- **If the page breaks:** an `ErrorBoundary` around the whole page shows a note on the wide paper ("Oops, something went wrong", a short explanation and a Reload the page button, text in `ui.json` under `error`) instead of a blank screen. It only catches errors while the page is drawing; React logs the error to the console. Tested in `cypress/e2e/error.cy.ts` by making the page throw on purpose.
- **Theme toggle:** a button on the counter (bottom bar), opposite the business card button, switches light and dark (see Palette). Light is the default.
- **Welcome note:** the first time someone opens the site, a native `<dialog>` on the wide paper (`horizontal-paper.png`, dimmed in dark mode like the other papers) greets them: "Hey there!", a thank-you, that I hand drew every piece in about 3 hours with no drawing experience (so it looks a little chopped in places) and am gradually replacing each piece with a better one. It closes with the Come on in button, Escape or a click outside the paper, and focus is trapped while it is open (the browser does that for a dialog). Closing it is remembered (`localStorage` `portfolio-welcome`: `seen`), so it shows once per browser; with storage blocked it shows on each visit. There is no button to bring it back. The words are in `ui.json` under `welcome`, so the note is easy to reword when the drawings are replaced.
- **Business card:** a button on the counter (bottom bar) opens a native `<dialog>` (focus trapped and restored by the browser, Escape and backdrop click close it) with a flippable cafe company card. Front: name, role, tagline. Back: email (mailto link plus Copy email button with a status message), LinkedIn and GitHub. Flipping turns the card over in 3D (each face rotates around the vertical axis in 0.6 seconds; the face turned away is inert, and invisible once it is edge-on halfway); with `prefers-reduced-motion` it is an instant swap. Phone number and resume are deliberately not on the card. Content in `src/data/contact.json`.

## Our Story (corkboard)
The board is `corkboard-empty.png` drawn as a decorative `::before` layer behind the content, using `border-image` so the outline stays crisp at any height (dimmed with a CSS filter in dark mode). Everything pinned to it is a drawn paper with real HTML on top:
- **Vertical paper** (`basic-paper.png`) for each hobby and loose photo: photo on top and text below, flipping to text on top and photo below on every other one. Captions are in a handwriting font (Caveat).
- **Wide paper** (`horizontal-paper.png`) for the owner's text (the owner photo sits on its own vertical paper beside it) and for the Valley note. Long paragraphs stay in the body font for readability.
- Tape or a tack pins each paper (alternating on the vertical ones). Pins and paper art are CSS pseudo-elements, so they are invisible to assistive tech and the tab order. The paper art is dimmed darker than the cork in dark mode so text keeps AA contrast.
- Section headings sit on a slim drawn paper (`section-header-paper.png`), dimmed in dark mode like the other papers.
- **Handwriting:** all paper text, including the owner and Valley paragraphs and the section headings, uses Patrick Hand (the pop-up's text too). Photos have a near-black outline (`--color-ink`) to match the hand-drawn art.
- **Shape:** at 72rem (1152px) wide and up, the board is a horizontal rectangle (about 1.4:1, like the drawing): owner and hobbies across the top, the Valley note and photos below, in two equal halves, with the page area widened while Our Story is open. Below that width everything stacks in one column, because a landscape board would be unreadably small on a phone.

**Photo crops:** each photo can say which part of the picture shows and how much it is magnified, in `story.json` (`crop`: `x` and `y`, the point of the photo to keep in view as percentages with 0 the left or top edge and 100 the right or bottom edge, and `zoom`, 1 to 3, magnifying around that same point). The frame clips the picture, so its pen outline never changes. Today: dancing is zoomed 1.2x and anchored to the bottom so the feet show, euphonium and guitar are moved down, and graduation is zoomed 1.3x about its centre. Photos with no crop use the default (centred, a little towards the top).

Pinned items in logical DOM order: owner's note with origin (born in Reynosa, Tamaulipas; raised in McAllen, Texas), hobby cards with a photo and short description (dancing, euphonium, guitar), the Valley note (northern Mexico and the Rio Grande Valley), and loose photos. Photos live in `public/images/story/`; `story.json` stores the path (e.g. `images/story/cat_selfie.jpeg`) and the Photo component adds the site base path. Each photo needs alt text. Present: owner, the three hobbies and four loose photos, resized to at most 1200px on the long side. The culture note text is a draft marked `TODO` for me to edit.

## Content model
Page text (every label, button, heading and spoken-only phrase, plus the site title) is in `src/data/ui.json`, typed in `src/ui.ts`; components never hardcode a word (decision 0005). Content and page text are checked by `src/content.test.ts` (no empty text, every project and job has a drawing, story photos exist and have alt text).

`src/data/projects.json`, `experiences.json`, `story.json`. Every project and job: `id`, `title` (projects and jobs also have a short `name` for the tray and the menu board), `summary`, `description`, `details[]`, `duration`, `tech[]`, plus `website`/`code` (projects) or `company` (jobs). Deep write-ups are drafted from the existing descriptions and my notes, for me to edit; they contain no figures that weren't already in the descriptions.

## Palette
| Role | Name | Light | Dark | Contrast on background (light) |
|---|---|---|---|---|
| Background | Cream | `#FFF6E9` | `#241510` | n/a |
| Surface | Tortilla | `#F3E0C2` | `#3B2A22` | text on it 11.4:1 |
| Text | Cocoa | `#3B2218` | `#FFF1DC` | 13.7:1 |
| Accent 1 | Cempasúchil | `#B8470B` | `#F2A35C` | 5.0:1 |
| Accent 2 | Rosa mexicano | `#B0185F` | `#FF8FC0` | 6.2:1 |
| Accent 3 | Talavera | `#1F4E8C` | `#8DB8F2` | 7.8:1 |

Light is the default for everyone, even when the visitor's system prefers dark. A button on the counter ("Dark mode" / "Light mode") switches the theme and the choice is remembered (decision 0002); dark values apply under `[data-theme="dark"]`. Dark contrast is checked by axe in the e2e tests but the ratios have not been measured by hand yet.

## Fonts
Fraunces (a soft, retro serif that feels like a bakery label) for headings, tabs, buttons and all plain text (the plain list, dates, roles and the rest); Playfair Display bold (an elegant serif, upright) for the sign only; Patrick Hand (neat, friendly handwriting) for the text on the papers, including the project and job pop-up. There are only these three fonts; Nunito, the old body font, is gone. All are free fonts, self-hosted from npm packages (decision 0008) so visitors' browsers never contact Google, chosen with me for "cute but mature" (they replace Fredoka, Pacifico and Caveat). Patrick Hand has one weight and runs larger than Caveat did, so the handwriting sizes were brought down. The drawn sign and the drawn button of the tabs and tags are shown in the colours they were drawn in (an earlier warming filter made the button look orange, so it was removed), and are dimmed in dark mode.

## Art
Every drawing the styles use has a name in `styles/art.css` (`--art-sign`, `--art-tab`, ...), pointing at its file; a stand-in is a name pointing at a borrowed drawing, marked `TODO(art)`. The palette tokens are in `styles/tokens.css`. The full list of drawings still to make, the stand-ins in the site today and every drawing already in it is in [art-checklist.md](art-checklist.md). How the code is organised and what is proposed next is in [structure-review.md](structure-review.md).

Real art is hand-drawn digitally by me as transparent PNG (about 2x display size; I optimise before committing). Confirm usage rights in writing for anything not mine, and add alt text for every non-decorative image. Files go in `src/assets/art/` (referenced from the stylesheet so the build hashes them and handles the site base path), lowercase-hyphen names, with a little transparent padding so shadows are not clipped.

**Pieces, drawn separately so text, photos and links stay real HTML on top of the art:**
- Background: one scene as wide as all three sections (see Background below).
- Empty furniture: `tray-empty`, `menu-board-empty`, `corkboard-empty`.
- Items, one file per data id: a bread per project and a drink per job (for example `formism.png`), wired to the data by id.
- Corkboard parts: tacks, tape and paper drawings (vertical, wide and a slim header paper). The text and photos stay real HTML on top of the paper art.

**Dark mode:** same art, dimmed and warmed in CSS (no separate night art).

**The cafe's furniture (stand-ins until drawn):** the page chrome is part of the room, not a web page on top of it.
- **Sign:** the title ("Café Alondra Franco") hangs on the wall in the first screen, so it slides away with it (it stays in the page for screen readers). There is no tagline. The text is real; it sits on the drawn wooden plank (`sign-wood.png`), dimmed in dark mode; the lettering is slightly faded and blended with the plank so the grain shows through, like paint on wood (in light mode only).
- **Counter:** the one thing that is not part of the wall, fixed along the bottom of the screen. On a wide screen it is one shelf: Get my card on the left, the three section tabs, then the **settings paper**, then Dark mode on the right. On a narrower screen the settings paper sits in a row above the tabs, and on a phone the two tags sit in a row between them. Each tag and tab is the drawn button (`tag-paper.png`); the tab in front is raised and underlined (never colour alone). Stand-ins for the drawn counter, table-tent cards, a stack of cards and a wall light switch.
- **Settings paper:** the settings of the section in front share one paper so it is clear they are a group: **Sweetness** (the label "Sweetness" with its short explanation "(level of detail)" on the left, one above the other, and Light, Medium and Deep in three rows to its right on a wide screen; on a narrower one the explanation follows the label on the same line and the options sit in one row. The one-line description of each level is kept for screen readers), **View as list** or the illustrated view. Bread Tray and Drinks use them. On Our Story they do not apply, so they stay exactly where they are (the counter never changes size) but the whole paper is pale and the controls are disabled. Drawn on `settings-paper.png` (mid-brown, so its text is light in light mode); the radios are plain until the sugar cubes are drawn.
- **Sweetness rows** are 2rem tall (tighter than the 40px used for other controls, a choice made on purpose; still well above the 24px WCAG minimum).
- **Counter handle:** a small arrow tab on the top edge of the counter tucks the whole counter away (it slides down and only the tab is left at the bottom of the screen) and brings it back. It works with a click, with Enter or Space, or by sliding the tab down to hide and up to show (a drag of at least 24px, `swipeDirection`). The arrow points the way the counter will go. While tucked away the counter's controls are inert; the tab stays reachable. The sections keep room for the handle only. Not remembered between visits.
- **Side arrows:** over the part of the neighbouring sections that peeks in at each side there is a click target with a small arrow; clicking it goes to that section. They only appear where there is a section to go to. They are a mouse and touch shortcut for the tabs, so they are out of the tab order and hidden from screen readers (`tabindex="-1"`, `aria-hidden`).
- **Business card:** sits on the wide paper as a stand-in for the drawn card; its buttons are small paper tags. Both faces share one spot, so the card keeps its size when flipped, and the paper is on each face so it turns with the text.
- **Sections:** no visible titles; the tabs name them (each section keeps a visually hidden heading for screen readers). They start just under the sign.
- Every stand-in is marked `TODO(art)` in the code. All controls stay real buttons and radios with real text; the drawings are decoration.

**Tab icon:** the latte drawing, cut out and squared as `src/assets/art/latte-icon.png` and linked from `index.html`. Browsers fix the size of a tab icon (about 16 to 32 pixels), so the way to make it bigger is to make the drawing fill more of the square: it is the whole cup without its handle, filling the full height of the square with a 1% margin (an earlier version zoomed in further and cut off the bottom of the cup, so the cup is kept whole).

**Section slide:** the three sections sit side by side in a strip (native scroll snapping, decision 0004), each snapping to the middle of the screen with its neighbours peeking in at the sides, dimmed and slightly smaller (the neighbour is about a third visible on a laptop-sized screen). Bread Tray and Drinks are about 64% of the screen wide (a little wider on phones, so the content stays readable); Our Story is about 92% so the corkboard keeps its landscape layout. The tabs slide the strip to a section, and swiping or trackpad scrolling slides it too; the tab, URL hash and section always agree. Under `prefers-reduced-motion` a tab click is an instant swap. Neighbouring sections are `inert`: visible but not usable, and out of the tab order and the accessibility tree, so only the one in front is reachable by keyboard and screen reader. Tab keyboard behaviour does not change (the strip itself is also a labelled tab stop, so its arrow keys scroll it), and the plain list view stays the real content.

**Background:** a drawn scene fixed behind everything, as wide as the strip, that moves exactly as far as the strip scrolls (`--scroll`, in pixels, set on `.scene` from the strip's scroll), so each section looks fixed to its own spot on the wall and sliding feels like moving along the cafe. It is moved with a transform, so it never repaints the image. The sections run the full width of the screen, so they slide off its edge. The drawing (`src/assets/art/background.webp`, a 150 KB copy of the 16000 by 10000 original) is repeated side by side across the track for now, to preview the sliding; the ceiling band (`--color-wall`, `--color-band`) is drawn in CSS underneath. When a long enough scene is drawn, replace the repeat with that one image. A wash of the page colour sits on top so the section in front stays the focus (lighter in light mode, darker in dark mode; the art is also dimmed in dark). Separate far and near layers at different speeds are not built; with the background anchored to the sections they are not needed.

## Build order
- [x] Data model, plain list view, tab bar, sweetness, Our Story layout (placeholders)
- [x] Business card dialog
- [x] Corkboard art (board, tacks, tape) on Our Story
- [x] Illustrated bread tray over the same data, plus the View as list toggle
- [x] Drinks menu board over the same data
- [ ] Our Story copy, art (photos are in)
- [ ] Measure dark-theme contrast; visual pass at phone and desktop widths

## Open questions
- Final copy for the owner's note and the Valley note.

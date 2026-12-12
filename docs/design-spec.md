# Design spec: Panadería-café portfolio

*Status: foundation built (data model, plain list view, tabs, filter, sweetness). Illustrated tray, business card and real art are not built yet.*

## Concept
A single-page portfolio themed as a Mexican bakery-café (panadería). Visitors "order" from the menu. No avatar, no 3D, no walking around. Interaction is clicking, tabbing and choosing.

## Sections (tab bar)
| Tab | Hint shown | Metaphor | Content |
|---|---|---|---|
| Bread Tray | Projects | Tray of pan dulce | One bread per project |
| Drinks | Job Experience | Coffee and drinks menu | One drink per role |
| Our Story | About me | Corkboard | Owner's note, hobbies, the Valley note, photos |

Tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End, roving tabindex). One page; the active tab is mirrored in the URL hash (`#bread-tray`, `#drinks`, `#our-story`) so sections are linkable. Inactive panels use `hidden`, which removes them from the tab order.

## Interactions
- **Brew your stack:** ingredient chips (every technology used) are toggle buttons. A dish shows when it uses *all* selected ingredients. A polite live region announces the count. Applies to Bread Tray and Drinks.
- **Sweetness:** a radio group, so it is keyboard- and screen-reader-friendly. *Light* = one-line summary, *Medium* = full description, *Deep* = technical write-up (`details`). Applies to Bread Tray and Drinks.
- **View as list (planned):** when the illustrated tray exists, a global toggle swaps the tray and drinks board for the plain menu. Today the plain menu is the only view, and it is always fully readable with links to code and website.
- **Conchas tray (planned):** the tray of illustrated breads, gently swaying (CSS transform, off under `prefers-reduced-motion`, paused on hover and focus). Opening a bread shows the same content as the list item.
- **Business card:** a header button opens a native `<dialog>` (focus trapped and restored by the browser, Escape and backdrop click close it) with a flippable cafe company card. Front: name, role, tagline. Back: email (mailto link plus Copy email button with a status message), LinkedIn and GitHub. Flipping is an instant swap, so it is already reduced-motion safe. Phone number and resume are deliberately not on the card. Content in `src/data/contact.json`.

## Our Story (corkboard)
The board is `corkboard-empty.png` drawn as a decorative `::before` layer behind the content, using `border-image` so the outline stays crisp at any height (dimmed with a CSS filter in dark mode). Everything pinned to it is a drawn paper with real HTML on top:
- **Vertical paper** (`basic-paper.png`) for each hobby and loose photo: photo on top and text below, flipping to text on top and photo below on every other one. Captions are in a handwriting font (Caveat).
- **Wide paper** (`horizontal-paper.png`) for the owner's text (the owner photo sits on its own vertical paper beside it) and for the Valley note. Long paragraphs stay in the body font for readability.
- Tape or a tack pins each paper (alternating on the vertical ones). Pins and paper art are CSS pseudo-elements, so they are invisible to assistive tech and the tab order. The paper art is dimmed darker than the cork in dark mode so text keeps AA contrast.
- Section headings sit on a slim drawn paper (`section-header-paper.png`), dimmed in dark mode like the other papers.
- **Handwriting:** all paper text, including the owner and Valley paragraphs and the section headings, uses Caveat. Photos have a near-black outline (`--color-ink`) to match the hand-drawn art.
- **Shape:** at 72rem (1152px) wide and up, the board is a horizontal rectangle (about 1.4:1, like the drawing): owner and hobbies across the top, the Valley note and photos below, in two equal halves, with the page area widened while Our Story is open. Below that width everything stacks in one column, because a landscape board would be unreadably small on a phone.

Pinned items in logical DOM order: owner's note with origin (born in Reynosa, Tamaulipas; raised in McAllen, Texas), hobby cards with a photo and short description (dancing, euphonium, guitar), the Valley note (northern Mexico and the Rio Grande Valley), and loose photos. Photos live in `public/images/story/`; `story.json` stores the path (e.g. `images/story/cat_selfie.jpeg`) and the Photo component adds the site base path. Each photo needs alt text. Present: owner, the three hobbies and four loose photos, resized to at most 1200px on the long side. The culture note text is a draft marked `TODO` for me to edit.

## Content model
`src/data/projects.json`, `experiences.json`, `story.json`. Every project and job: `id`, `title`, `summary`, `description`, `details[]`, `duration`, `tech[]`, plus `website`/`code` (projects) or `company` (jobs). Deep write-ups are drafted from the existing descriptions and my notes, for me to edit; they contain no figures that weren't already in the descriptions.

## Palette
| Role | Name | Light | Dark | Contrast on background (light) |
|---|---|---|---|---|
| Background | Cream | `#FFF6E9` | `#241510` | n/a |
| Surface | Tortilla | `#F3E0C2` | `#3B2A22` | text on it 11.4:1 |
| Text | Cocoa | `#3B2218` | `#FFF1DC` | 13.7:1 |
| Accent 1 | Cempasúchil | `#B8470B` | `#F2A35C` | 5.0:1 |
| Accent 2 | Rosa mexicano | `#B0185F` | `#FF8FC0` | 6.2:1 |
| Accent 3 | Talavera | `#1F4E8C` | `#8DB8F2` | 7.8:1 |

Dark values follow the system setting (`prefers-color-scheme`). Dark contrast has not been measured yet.

## Art
Real art is hand-drawn digitally by me as transparent PNG (about 2x display size; I optimise before committing). Confirm usage rights in writing for anything not mine, and add alt text for every non-decorative image. Files go in `src/assets/art/` (referenced from the stylesheet so the build hashes them and handles the site base path), lowercase-hyphen names, with a little transparent padding so shadows are not clipped.

**Pieces, drawn separately so text, photos and links stay real HTML on top of the art:**
- Background in layers, each as wide as the whole scene: `bg-far` (wall, windows, shelves; blurred and lightened in CSS so the active section stays the focus) and `bg-near` (counter, plants, hanging lights).
- Empty furniture: `tray-empty`, `menu-board-empty`, `corkboard-empty`.
- Items, one file per data id: a bread per project and a drink per job (for example `formism.png`), wired to the data by id.
- Corkboard parts: tacks, tape and paper drawings (vertical, wide and a slim header paper). The text and photos stay real HTML on top of the paper art.

**Dark mode:** same art, dimmed and warmed in CSS (no separate night art).

**Section slide (planned):** the tabs stay the control. Changing tab slides the scene sideways, with the layers moving at different speeds. Under `prefers-reduced-motion` it is an instant swap. Only the active panel is focusable, the URL hash and tab keyboard behaviour do not change, and the plain list view stays the real content. Swipe and previous/next arrows are a possible later step, not part of the first version.

## Build order
- [x] Data model, plain list view, tab bar, Brew your stack, sweetness, Our Story layout (placeholders)
- [x] Business card dialog
- [x] Corkboard art (board, tacks, tape) on Our Story
- [ ] Illustrated tray and drinks board over the same data, plus the View as list toggle
- [ ] Our Story copy, art (photos are in)
- [ ] Measure dark-theme contrast; visual pass at phone and desktop widths

## Open questions
- Brew your stack uses AND (a dish must use every selected ingredient). Switch to OR if too many selections return nothing.
- Final copy for the owner's note and the Valley note.

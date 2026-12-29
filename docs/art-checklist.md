# Art checklist

Everything still to draw, everything currently standing in for a drawing, and every drawing that is already in the site.
Update this file as drawings arrive (tick the box, move it from "stand-in" to "done").

## How to hand a drawing over

- **Transparent PNG** (or WebP) with the drawing only. Leave a little transparent padding so nothing is clipped.
- **About 2x the size it is shown at** (sizes are suggested below). I shrink and compress them.
- **Light-mode colours only.** Dark mode is the same drawing dimmed in CSS, so there is nothing to draw twice. Avoid pure white details that should stay bright at night.
- **Name it as suggested and drop it in the repo root**; I move it to `src/assets/art/`. If a drawing **replaces** an existing one, say which, and keep the file name: then it is a swap with no code change. Every piece of the site has a name in `styles/art.css` that points at its drawing; for a new drawing I change that one line, and a stand-in becomes real.
- **Papers that stretch** (anything holding text): draw a simple wavy outline with a flat inside. They are stretched to fit their text, so avoid corner decorations or patterns that would distort.
- Anything that carries meaning (a bread, a drink) is described in words in the data, so the drawing itself stays decorative.
- A test (`src/content.test.ts`) fails if a drawing is missing, misnamed or left unused, so mistakes show up straight away.

## 1. Still to draw

Ordered by how much of the site they change. "Stand-in" is what is shown until the drawing exists. The numbers are kept so older notes still make sense: 1 (item card), 3 (sign), 5 (table-tent cards), 6 (sugar cube), 7 (light switch), 8 (card stack), 9 (settings paper) and 10 (business card) are drawn and now in section 3.

| # | Drawing | Where it goes | Suggested file(s) and size | Stand-in today |
|---|---|---|---|---|
| 2 | **Background panels 2 and 3** | The wall behind the later sections. | `bckgroun-2.png` and `bckgroun-3.png`, each 3840 x 2400. See "Drawing the background in panels" below. Optional: a far layer (wall, windows) and a near layer (counter, plants) | Plain wall and floor |
| 4 | **Counter** | The strip fixed along the bottom of the screen that everything else stands on. | `counter.png`, wide and repeatable sideways, about 2400 x 300 | The wooden sign's plank, lightened |
| 11 | **Counter handle** (arrow tab) | The little tab on the counter's top edge that tucks the counter away and brings it back. An arrow that can point down (hide) and up (show). | `counter-handle.png`, about 300 x 160; the arrow can be drawn once and flipped | A tab with an arrow made of CSS |
| 12 | **Side arrows** | Small arrows at the left and right edges that go to the neighbouring section. | `arrow-right.png` (it is flipped for the left), about 200 x 200 | A round button with an arrow made of CSS |

Optional, later (nice to have, not needed for the plan above): a small menu card or notebook for "View as list"; a
frames for the Our Story photos; an "unavailable" look for the settings on Our Story (today they are
just pale).

## 2. Stand-ins to replace

These borrow a drawing meant for something else. Each one is marked `TODO(art)` in the code.

| Stands in for | Uses today | Replace with (number above) |
|---|---|---|
| The sign | `sign-wood.png` (drawn; done) | 3 |
| The counter | a plain CSS strip | 4 |
| The settings group | `settings-paper.png` (drawn; done) | 9 |

## 3. Already in the site

These are real drawings. Any of them can be replaced at any time by dropping in a new file with the same name.

| Drawing | File (in `src/assets/art/`) | Used for | Shown at about |
|---|---|---|---|
| Breads (7): Formism, OrionTrading, React Portfolio, M3ssag1n8, OwlDB, Powerpuff, Active | `breads/<project id>.png` | The bread tray, one per project (the file name is the project's id in `projects.json`) | 200 px |
| Drinks (3): Texas Capital, Somos, TechWise (the latte with its handle) | `drinks/<job id>.png` | The menu board, one per job | 120 px |
| Bread tray | `tray-empty.webp` | Behind the breads (kept as WebP, a fifth of the size of the PNG; I convert a new PNG when it arrives) | 900 px wide |
| Drinks menu board | `menu-board-empty.png` | Behind the drinks (the frame stretches) | 540 px wide |
| Corkboard | `corkboard-empty.png` | Behind Our Story (the frame stretches) | 1200 px wide |
| Vertical paper | `basic-paper.png` | Behind each hobby and photo card | 250 px wide |
| Wide paper | `horizontal-paper.png` | Owner text, Valley note and the welcome note | any width |
| Slim paper | `section-header-paper.png` | Section headings on the corkboard and the labels under the breads | any width |
| Button | `tag-paper.png` | Every button (the one `Button` component) | about 150 px wide |
| Table-tent cards | `table-tent-cards.png` | The three tabs; the label is typed on the card's front face (the folded side is on the left) | about 160 px wide |
| Sugar cube | `sugar-cube.png` | Sweetness: one cube for Light, two for Medium, three for Deep | 21 px |
| Light switch | `light-switch-on.png`, `light-switch-off.png` | Dark mode: up (on) while the site is light, down (off) while it is dark | about 44 px wide |
| Card stack | `business-card-stack.png` | Get my card, on the counter | about 44 px wide |
| Business card | `business-card-front.png`, `business-card-back.png` | The card that flips. Front: the latte, with the name typed at the top. Back: the shaded half circle on the left stays empty, the contact details are typed to its right | about 490 px wide |
| Settings paper | `settings-paper.png` | The paper behind Sweetness and View as list | any width |
| Item paper | `item-paper.png` and `item-oval.png` | The project and job pop-up. The pink ring of the oval is its own drawing, so it scrolls away with the text; the bread or drink drawing is fitted into it automatically | 690 x 894, kept at its proportions |
| Sign | `sign-wood.png` | The wooden plank behind "Café Alondra Franco" | about 540 px wide |
| Tacks (pink, green, blue) | `tack-pink.png`, `tack-green.png`, `tack-blue.png` | Pinning papers | 40 px |
| Tape | `tape.png` | Taping photo cards | 90 px |
| Background | `background.webp` | The wall: three panels joined left to right | 11520 x 2400 |
| Latte (browser tab icon) | `latte-icon.png` | The tab icon: the whole cup without its handle, filling the tiny square. Made from the same latte drawing that is the TechWise drink | 16 to 32 px |

The 7 breads and 3 drinks are the only drawings tied to content: **a new project or job needs its own drawing**, named
after its id, or the content test will fail.

Photos (not drawings) are in `public/images/story/` (8 files, resized to 1200 px). Replace them the same way, keeping
the file name, or tell me the new name and alt text.

## Drawing the background in panels

A 3 x 16000 x 10000 file is far larger than visitors ever see and too heavy to draw in Krita. A section is about one screen wide (up to about 1920 CSS px), so a panel of 3840 x 2400 is sharp at 2x. The scene is scaled to the height of the screen, so the height decides how sharp it looks.

1. Make a small master sketch of the whole wall (for example 3000 x 600) to plan what crosses each border.
2. Draw each panel in its own 3840 x 2400 file, in 8-bit RGB, merging finished layers as you go.
3. Draw anything that crosses a border at the same height and colour in both neighbouring files.
4. Send me the panel that changed (`background-1.png`, `bckgroun-2.png` or `bckgroun-3.png`); I join all three, left to right, into `background.webp`. Keep your own copies of all three: only the joined image is in the repository.

## 4. Order I suggest

1. **Counter** (4): it makes the page feel like the room, and replaces the most visible stand-in.
2. **Long background** (2): the biggest drawing, and the one that makes sliding feel real.
3. **Counter handle and side arrows** (11, 12): the last two stand-ins made of CSS.

Each drawing is a small, separate change on my side, so they can arrive in any order.

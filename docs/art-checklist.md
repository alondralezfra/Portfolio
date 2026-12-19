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

Ordered by how much of the site they change. "Stand-in" is what is shown until the drawing exists. The numbers are kept so older notes still make sense: 1 (item card), 3 (sign) and 9 (settings paper) are drawn and now in section 3.

| # | Drawing | Where it goes | Suggested file(s) and size | Stand-in today |
|---|---|---|---|---|
| 2 | **Long background scene** | The wall behind everything; moves exactly as far as the sections do. | `background.webp`, as wide as 3 screens (for example 3 x 16000 x 10000), same height as now. Optional: a far layer (wall, windows) and a near layer (counter, plants) | The current drawing repeated sideways |
| 4 | **Counter** | The strip fixed along the bottom of the screen that everything else stands on. | `counter.png`, wide and repeatable sideways, about 2400 x 300 | A flat tan strip with a dark top edge |
| 5 | **Table-tent cards** for the 3 tabs | Bread Tray, Drinks, Our Story standing on the counter. The one in front is raised. | `tab-card.png` (one blank card, about 600 x 300; the label is typed on it). Optional: `tab-card-selected.png` | The slim paper |
| 6 | **Sugar cube** | Sweetness: 1 cube for Light, 2 for Medium, 3 for Deep. One drawing, used 1 to 3 times. | `sugar-cube.png`, about 200 x 200. Optional: a sugar bowl or jar | Plain radio buttons |
| 7 | **Wall light switch** | Dark mode. Switch up for light, down for dark. | `light-switch-on.png` and `light-switch-off.png`, about 300 x 400 | A paper tag saying Dark mode / Light mode |
| 8 | **Card stack** | Get my card: a little stack of business cards on the counter. | `card-stack.png`, about 500 x 300 | A paper tag saying Get my card |
| 10 | **The business card itself** | The card that flips: one drawing for the front, one for the back. | `business-card-front.png` and `business-card-back.png`, same size, about 1400 x 800, stretchable | The wide paper, twice |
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
| The tabs | `tag-paper.png` (the drawn button; still a stand-in for the table-tent cards) | 5 |
| All the little tags (Get my card, Dark mode, View as list, Copy email, Flip card, Close) | `tag-paper.png` (the drawn button) | 8 and 7 for two of them; the rest stay paper tags (that drawing stays, it is not only a stand-in) |
| The counter | a plain CSS strip | 4 |
| The settings group | `settings-paper.png` (drawn; done) | 9 |
| The business card faces | `horizontal-paper.png` | 10 |
| The sweetness choice | plain radio buttons | 6 |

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
| Wide paper | `horizontal-paper.png` | Owner text, Valley note (and the stand-ins above) | any width |
| Slim paper | `section-header-paper.png` | Section headings on the corkboard and the labels under the breads | any width |
| Button | `tag-paper.png` | Every button and every tab (the one `Button` component, and the tabs) | about 150 px wide |
| Settings paper | `settings-paper.png` | The paper behind Sweetness and View as list | any width |
| Item paper | `item-paper.png` and `item-oval.png` | The project and job pop-up. The pink ring of the oval is its own drawing, so it scrolls away with the text; the bread or drink drawing is fitted into it automatically | 690 x 894, kept at its proportions |
| Sign | `sign-wood.png` | The wooden plank behind "Café Alondra Franco" | about 540 px wide |
| Tacks (pink, green, blue) | `tack-pink.png`, `tack-green.png`, `tack-blue.png` | Pinning papers | 40 px |
| Tape | `tape.png` | Taping photo cards | 90 px |
| Background | `background.webp` | The wall (repeated sideways until a long one exists) | the height of the screen |
| Latte (browser tab icon) | `latte-icon.png` | The tab icon: the whole cup without its handle, filling the tiny square. Made from the same latte drawing that is the TechWise drink | 16 to 32 px |

The 7 breads and 3 drinks are the only drawings tied to content: **a new project or job needs its own drawing**, named
after its id, or the content test will fail.

Photos (not drawings) are in `public/images/story/` (8 files, resized to 1200 px). Replace them the same way, keeping
the file name, or tell me the new name and alt text.

## 4. Order I suggest

1. **Counter and table-tent cards** (4, 5): they make the page feel like the room, and replace the most visible stand-ins.
2. **Long background** (2): the biggest drawing, and the one that makes sliding feel real.
3. **Sugar cubes, light switch, card stack** (6, 7, 8): small objects that finish the counter.
4. **The business card** (10).

Each drawing is a small, separate change on my side, so they can arrive in any order.

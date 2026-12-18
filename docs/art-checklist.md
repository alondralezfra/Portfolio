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

Ordered by how much of the site they change. "Stand-in" is what is shown until the drawing exists.

| # | Drawing | Where it goes | Suggested file(s) and size | Stand-in today |
|---|---|---|---|---|
| 1 | **Item card** (the popup when a bread or drink is pressed) | A card with the picture of the item and its description and ingredient list, like a real cafe's. See the details below. | `item-card.png` (portrait, about 1200 x 1500, stretchable) | A plain bordered box |
| 2 | **Long background scene** | The wall behind everything; moves exactly as far as the sections do. | `background.webp`, as wide as 3 screens (for example 3 x 16000 x 10000), same height as now. Optional: a far layer (wall, windows) and a near layer (counter, plants) | The current drawing repeated sideways |
| 3 | **Sign: "Café Alondra Franco"** | Hangs on the wall in the first screen; slides away with it. | `sign.png`, about 1600 x 500 | The slim paper with the title typed on it |
| 4 | **Counter** | The strip fixed along the bottom of the screen that everything else stands on. | `counter.png`, wide and repeatable sideways, about 2400 x 300 | A flat tan strip with a dark top edge |
| 5 | **Table-tent cards** for the 3 tabs | Bread Tray, Drinks, Our Story standing on the counter. The one in front is raised. | `tab-card.png` (one blank card, about 600 x 300; the label is typed on it). Optional: `tab-card-selected.png` | The slim paper |
| 6 | **Sugar cube** | Sweetness: 1 cube for Light, 2 for Medium, 3 for Deep. One drawing, used 1 to 3 times. | `sugar-cube.png`, about 200 x 200. Optional: a sugar bowl or jar | Plain radio buttons |
| 7 | **Wall light switch** | Dark mode. Switch up for light, down for dark. | `light-switch-on.png` and `light-switch-off.png`, about 300 x 400 | A paper tag saying Dark mode / Light mode |
| 8 | **Card stack** | Get my card: a little stack of business cards on the counter. | `card-stack.png`, about 500 x 300 | A paper tag saying Get my card |
| 9 | **Settings paper or chalkboard** | The group holding Sweetness and View as list. | `settings-paper.png`, stretchable, about 1400 x 1000 | The wide paper |
| 10 | **The business card itself** | The card that flips: one drawing for the front, one for the back. | `business-card-front.png` and `business-card-back.png`, same size, about 1400 x 800, stretchable | The wide paper, twice |
| 11 | **Counter handle** (arrow tab) | The little tab on the counter's top edge that tucks the counter away and brings it back. An arrow that can point down (hide) and up (show). | `counter-handle.png`, about 300 x 160; the arrow can be drawn once and flipped | A tab with an arrow made of CSS |
| 12 | **Side arrows** | Small arrows at the left and right edges that go to the neighbouring section. | `arrow-right.png` (it is flipped for the left), about 200 x 200 | A round button with an arrow made of CSS |

Optional, later (nice to have, not needed for the plan above): a small menu card or notebook for "View as list"; a
frames for the Our Story photos; an "unavailable" look for the settings on Our Story (today they are
just pale).

### The item card in detail (number 1)

The popup for a bread or a drink. Today it is a plain box with the title, dates, description, an ingredient list and links.

- **What goes on it:** the picture of the item (I reuse the bread or drink drawing you already made, shown larger, so there is
  nothing extra to draw for it), the name, the dates or role, the description, and the ingredients as a list, like a recipe
  or a cafe label. The website and code buttons and a Close tag sit with it.
- **What to draw:** the card itself, with an empty inside. A **portrait card, about 4:5**, with a wavy outline. It must be
  **stretchable downwards**: the "Deep" level of detail is a lot of text, so the card grows (or scrolls) to fit. Keep the
  bottom and the middle of the card plain, and put any decoration (a ribbon, a stamp, a ruled "Ingredients" area, a pin)
  near the top or the corners, where it does not stretch.
- **Optional extras:** a separate small paper for the ingredient list (like a label stuck on the card), and a stamp or
  ribbon for the item's name. If you draw these, give each its own file.
- It is the same card for breads and for drinks. If you want a different card for each, draw two: `item-card-bread.png`
  and `item-card-drink.png`.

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
| Slim paper | `section-header-paper.png` | Section headings on the corkboard, tabs, tags, sign | any width |
| Tacks (pink, green, blue) | `tack-pink.png`, `tack-green.png`, `tack-blue.png` | Pinning papers | 40 px |
| Tape | `tape.png` | Taping photo cards | 90 px |
| Background | `background.webp` | The wall (repeated sideways until a long one exists) | the height of the screen |
| Latte (browser tab icon) | `latte-icon.png` | The tab icon: the whole cup without its handle, filling the tiny square. Made from the same latte drawing that is the TechWise drink | 16 to 32 px |

The 7 breads and 3 drinks are the only drawings tied to content: **a new project or job needs its own drawing**, named
after its id, or the content test will fail.

Photos (not drawings) are in `public/images/story/` (8 files, resized to 1200 px). Replace them the same way, keeping
the file name, or tell me the new name and alt text.

## 4. Order I suggest

1. **Item card** (1): it changes the most-used popup.
2. **Sign, counter and table-tent cards** (3, 4, 5): they make the page feel like the room, and replace the most visible stand-ins.
3. **Long background** (2): the biggest drawing, and the one that makes sliding feel real.
4. **Sugar cubes, light switch, card stack** (6, 7, 8): small objects that finish the counter.
5. **Settings paper and the business card** (9, 10).

Each drawing is a small, separate change on my side, so they can arrive in any order.

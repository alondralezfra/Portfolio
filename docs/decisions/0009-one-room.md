# 0009: One room with clickable objects

## Context
The goal is for the site to feel like standing in the cafe. The three sliding sections (decision 0004) made the drawing a backdrop.

## Decision
- One fixed drawing with three real buttons placed in its own pixels (CSS `calc`, no script and no game engine). This supersedes decision 0004.
- Each section is one element that is either shrunk onto the wall or open in the middle of the screen, moved with the Web Animations API (`useFloat`), so the wall shows the real drawing, not a copy.
- The welcome note and the room are what every visit starts with: nothing is remembered or read from the URL.
- An open section is a non-modal panel, not a `<dialog>`, so the counter (sweetness, View as list, the other sections) stays usable. The room behind it is `inert`.
- The cards on the counter are toggle buttons (`aria-expanded`), no longer ARIA tabs: tabs always have one selected, and the room has none.

## Consequences
- Sections cannot be linked to.
- No arrow keys between the counter cards; Tab moves between them.
- A new drawing that moves the furniture needs new numbers in `styles/room.css`.
- On a tall phone the corkboard is off screen until swiped to; its card on the counter still opens it.

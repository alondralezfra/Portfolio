# Portfolio Website

My personal portfolio, themed as a panadería-café, built with **React + TypeScript** and Vite.

Website: https://alondrafranco.com/

## What it is
- A drawn **cafe room**: the real tray, menu board and corkboard sit on the wall and float towards you when clicked. Click the pastry tray (**Bread Tray**, projects), the drinks menu (**Drinks**, job experience) or the corkboard (**Our Story**, about me) to open it, or use the cards on the counter.
- **Sweetness:** switch each dish between a light summary, a full description and a deep technical write-up.
- Light by default, with a Dark mode / Light mode button that remembers the choice.
- A drawn bread tray of projects: click a bread for its details and links, with a View as list button for the plain, fully readable menu. The drinks are a drawn menu board with the same options.
- A friendly welcome note on a drawn paper greets every visit and says what to click (closed with its X, Escape or a click outside).

Design and decisions: [docs/design-spec.md](docs/design-spec.md). How changes are made here: [CLAUDE.md](CLAUDE.md).

## Structure
```
src/
├── main.tsx          entry point
├── view.tsx          the page: the room, the open section, the bottom counter
├── useFloat.ts       floats a section between the wall and the middle of the screen
├── useStoredChoice.ts a choice the browser remembers (the view, the theme); storage.ts is its tested core
├── model.ts          typed content (state)
├── ui.ts             typed page text (every label and heading, from data/ui.json)
├── art.ts            finds the drawing for a project or job by its id
├── menu.ts           pure logic: levels, tray layout, sections, view and theme (unit tested)
├── useOvalFit.ts     measures a drawing so the pop-up can centre it in its oval
├── components/       Room, Station (an open section), SectionNav, CloseButton, Button (the one button), ProjectLinks, SectionSettings, SweetnessPicker, ViewToggle,
│                     MenuList, MenuItemCard, BreadTray, DrinksBoard, ItemDialog, Dialog, BusinessCard,
│                     WelcomeNote, ThemeToggle, PictureButton (the card stack and light switch), OurStory
├── data/             projects.json, experiences.json, story.json, contact.json, ui.json (page text)
├── assets/art/       the drawings (breads/ and drinks/ are named after their project and job ids)
└── content.test.ts   checks that data, drawings, photos and the art map stay in step
styles/               all styling, split by area (styles.css lists the files in order); colours only through tokens.css,
                      and styles/art.css names every drawing the styles use
public/images/story/  the Our Story photos
cypress/e2e/          browser and accessibility tests, one file per feature (shared helpers in cypress/support/)
docs/                 design spec, decisions, art checklist, structure review
```

## Commands
```sh
npm install
npm run dev            # http://localhost:5173/
npm run verify:quick   # unit tests + type-check + build
npm run verify         # full gate: also end-to-end + accessibility tests (CI runs this on pull requests)
```

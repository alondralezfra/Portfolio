# Portfolio Website

My personal portfolio, themed as a panadería-café, built with **React + TypeScript** and Vite.

Website: https://alondralezfra.github.io/Portfolio/

## What it is
- **Bread Tray** (projects), **Drinks** (job experience) and **Our Story** (about me), side by side: use the accessible tab bar or swipe to slide between them over a drawn background.
- **Sweetness:** switch each dish between a light summary, a full description and a deep technical write-up.
- Light by default, with a Dark mode / Light mode button that remembers the choice.
- A drawn bread tray of projects: click a bread for its details and links, with a View as list button for the plain, fully readable menu. The drinks are a drawn menu board with the same options.

Design and decisions: [docs/design-spec.md](docs/design-spec.md). How changes are made here: [CLAUDE.md](CLAUDE.md).

## Structure
```
src/
├── main.tsx          entry point
├── view.tsx          page: tabs, controls, panels
├── model.ts          typed content (state)
├── menu.ts           pure logic: levels, tray layout, view and theme (unit tested)
├── components/       Tabs, SweetnessPicker, MenuList, MenuItemCard, BreadTray, DrinksBoard, ItemDialog, ViewToggle, Dialog, BusinessCard, OurStory
└── data/             projects.json, experiences.json, story.json
```

## Commands
```sh
npm install
npm run dev            # http://localhost:5173/Portfolio/
npm run verify:quick   # unit tests + type-check + build
npm run verify         # full gate: also end-to-end + accessibility tests (CI runs this on pull requests)
```

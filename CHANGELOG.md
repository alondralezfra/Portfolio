# Changelog

## Unreleased
- Remade the site as a panadería-café: tab bar (Bread Tray, Drinks, Our Story), "Brew your stack" ingredient filter, sweetness (level of detail) picker, plain readable menu lists, and an Our Story corkboard with placeholder photos.
- Added Texas Capital Bancshares experience and the Dance 360 project; added `summary` and drafted `details` write-ups to every project and job.
- Removed the fluid-simulation background and creature background.
- Added Vitest unit tests, Cypress end-to-end tests with axe accessibility checks, `npm run verify`, a Stop hook, and a CI workflow for pull requests.
- Wrapped the tab bar in a labelled `nav` landmark (axe accessibility fix) and made the accessibility test print each violation in the log.
- Added the cafe company card: a header button opens a flippable dialog with email (with copy button), LinkedIn and GitHub.
- Synced details with the resume: job title "Full-Stack Engineer", OwlDB dates Aug-Oct 2025, OrionTrading pagination and filtering.
- Added the real Our Story photos (owner, dancing, euphonium, guitar and four loose photos) under `public/images/story/`, resized to at most 1200px.
- Renamed the Dance 360 project to Formism and linked its live site, https://formism.app/, and its renamed code repository.
- Our Story is now a drawn corkboard: the board art sits behind the content, notes are pinned with tacks and photos with tape or tacks (decorative CSS layers, dimmed in dark mode). Art lives in `src/assets/art/`.
- Our Story now uses drawn papers: hobby and photo cards are vertical papers (photo and text alternate top and bottom, captions in a handwriting font), and the owner text and Valley note sit on a wide paper beside the owner's photo.
- Our Story section headings now sit on a slim drawn paper.
- Our Story polish: paragraphs and section headings are handwritten, photos have a near-black outline (`--color-ink`), and on screens 72rem and wider the corkboard is a horizontal rectangle with smaller papers (stacked on narrower screens).
- Added the illustrated bread tray: a drawn tray with a drawn bread per project, each opening a dialog with the same details and links as the list. Includes a View as list button (the choice is saved), breads that gently sway (reduced-motion safe, with a Pause sway button) and a short `name` per project for the labels.
- Extracted a shared `Dialog` (now used by the business card too) and `MenuItemCard` (used by the list and the tray's dialog), and a reusable `paper-label` style.
- Light mode is now the default even when the visitor's system is in dark mode, and a header button switches between light and dark (saved, no flash on load). Dark mode now follows a `data-theme` attribute instead of `prefers-color-scheme` (decision 0002).
- Trimmed the project list to the seven featured projects.
- Removed the "Brew your stack" ingredient filter (component, logic, styles and its unit and e2e tests) because it was too much on the page; dishes still list their ingredients (decision 0003). Sweetness stays.
- Added the drinks menu board: a drawn board with a drawn drink per job (company, role and dates), each opening the same dialog as the bread tray. The View as list choice is now shared by Bread Tray and Drinks (saved value `art` or `list`, replacing `tray`), jobs have a short `name`, and the dialog and the list toggle are shared components.

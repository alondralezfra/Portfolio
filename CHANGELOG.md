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

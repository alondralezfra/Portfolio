# 0005: Page text in data, one module for drawings, one hook for remembered choices

## Context
The structure review (docs/structure-review.md) found three kinds of repetition: about 15 words of page text hardcoded in components (against the rule that components never hardcode copy), the same `import.meta.glob` code for breads and for drinks, and the same read, parse, save and "storage may be blocked" code for the view and the theme.

## Decision
- **Page text** (labels, buttons, headings, spoken-only text, and the site title) lives in `src/data/ui.json`, typed by `Ui` in `src/ui.ts`. Components import `ui` directly; there is no provider or prop drilling because the text is static. Pure logic never holds display text: `settingsFor` returns a key (`"tray"`, `"menuBoard"`) and the text is looked up in `ui`. Tests check that nothing is empty and that every section, level and view has its text.
- **Drawings looked up by id** (the tray, a bread per project, a drink per job) come from `src/art.ts`. An item without a drawing gets `undefined` and still shows its label. Drawings used by the stylesheet stay referenced there; `src/content.test.ts` checks that every drawing exists and is used, wherever it is used.
- **Remembered choices** use `useStoredChoice(key, parse)`, built on the pure, tested `readChoice` and `writeChoice` in `src/storage.ts`. `parse` decides the default, so an old or edited value is harmless. The key names live in `STORAGE_KEYS`; the script in `index.html` that sets the theme before the first paint cannot import them, so a test checks it uses the same theme key.

## Consequences
Every word the page shows is editable in one file, and a second language would be a second file. Adding a new kind of item with a drawing, or a third remembered setting, is a one-line change. The theme is now saved only when it is changed (it used to be saved on every load), which is why the first visit stores nothing; the page still starts light.

# 0003: Remove the "Brew your stack" filter

## Context
Decision 0001 added an ingredient filter ("Brew your stack"): chips for every technology, narrowing the menu to dishes that use all of the selected ones. With the illustrated tray and a long list of chips above it, it crowded the page and pushed the art below the first screen. It was judged too much for what the site needs.

## Decision
Remove the filter completely: the component, the filter, ingredient-collecting and match-announcing logic, their unit tests, the e2e tests and the styles. The sweetness (level of detail) control from 0001 stays. Each dish still lists its ingredients (`tech`) in its card.

## Consequences
Visitors can no longer narrow dishes by technology; every dish is always shown, so the "no matches" message and the breads' hide-when-filtered behaviour are gone too. The `tech` data and the ingredient lists stay, so a filter could return later as its own change. This supersedes the filter part of 0001.

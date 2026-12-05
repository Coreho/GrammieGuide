---
id: TASK-96
title: Show thumbnails that match each game in the Games section
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-05T00:50:00Z'
updated_date: '2026-12-05T00:59:00Z'
labels:
  - games
  - ui
dependencies: []
priority: medium
ordinal: 78000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Games hub shows every game as a card with a small line-art symbol (a grid, a jigsaw outline, a note, a gamepad). Give each card a thumbnail that looks like the game itself, so she can recognise a game by its picture before reading the name.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each built-in game card shows a picture drawn from that game's own art: Matching Pairs shows its cards, Picture Puzzle its meadow picture in jigsaw pieces, Tic-Tac-Toe a board with suns and blossoms, Melody Chimes its colored pads
- [x] #2 An installed game card shows the game's own Windows icon, read in main from the saved path only; a missing or unreadable path falls back to the gamepad symbol
- [x] #3 Thumbnails are decorative (aria-hidden) and card labels, descriptions and click behavior are unchanged
- [x] #4 Unit and e2e tests cover the icon channel and the thumbnails
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Built-in thumbnails: GameThumbnail component in GamesOverlay reusing each game's own SVG art (MotifIllustration, PuzzleSceneElements + jigsaw path, Sun/Blossom pieces, tile colors), shown in a wider 3:2 well on the hub card.
2. Installed icons: launcher-only games:installedIcons channel; main reads app.getFileIcon(appPath, large) for saved installed games only (Games tile visible), returns { [id]: dataUrl }; failures omitted.
3. Hub renders the icon when present, else gamepad.
4. Unit test for the icon service (injected getFileIcon), e2e check of thumbnails in games.spec.ts.
5. Update CLAUDE.md/README.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Probed Electron on Windows: app.getFileIcon gives 32-48px for .exe/.lnk and returns a generic 32px icon for a path that doesn't exist, and nativeImage.createThumbnailFromPath fails for .exe, so main stats the file first and the card shows the icon at 64px. Hub grid rows changed to minmax(min-content, 1fr): at font step 4 the cards' text spilled out of their cards (the wider thumbnail made that worse); now rows grow and the hub scrolls. Verified: npm test (1705 passed), lint, typecheck/build, games e2e (3 passed, with a real notepad.exe icon), screenshots in .impeccable/review/games at normal and largest text.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Games hub cards now show a 3:2 thumbnail of each game, drawn from the game's own art: two matched sunflower cards beside a face-down card, the meadow puzzle with one jigsaw piece lifted out, a sun/blossom board with a winning line, and the four colored chime pads. Installed games show their own Windows icon through a new launcher-only games:installedIcons channel (same gating as games:openInstalled; local saved paths only, checked to exist), falling back to the gamepad symbol. Hub rows now grow to fit their text at large font sizes. Not yet seen on the real kiosk.
<!-- SECTION:FINAL_SUMMARY:END -->

# Quickstart: Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Feature**: [spec.md](./spec.md)

## Prerequisites

- Node.js 20 or newer for the built-in test runner and single-file build.
- npm for installing the development-only `esbuild` dependency.
- A current Safari, Chromium-based browser or Firefox for manual browser verification.

## Build and Test

```sh
npm install
npm test
npm run build:single
```

Expected results:

- `npm test` runs all `node:test` pure-logic tests successfully.
- `npm run build:single` writes `dist/semaphore-hero.html`; the artifact contains all required runtime code, styles, data and licensed artwork and needs no server or network.

## Open and Verify

1. Open `dist/semaphore-hero.html` directly in a browser using its `file://` URL.
2. Set the viewport to 390×844 CSS pixels and inspect the browser console; there must be no application errors or unintended warnings.
3. In Xem, enter `Bi Trí Dũng` with strip-diacritics selected and verify B-I, a word rest, T-R-I, a word rest, D-U-N-G.
4. Change speed and repetition; verify estimated duration updates immediately. Exercise play, pause, previous/next, stop, replay, mute and text visibility.
5. Clear input and start; verify five localized phrases. Change language and difficulty and verify generated phrases match the selection.
6. Complete a five-phrase Đố round, test the two-replay limit and score deduction, then reload the same file URL to verify Top 10 and settings when browser storage is available.
7. Open Bảng tra, compare all cells with the approved mapping in `data/semaphore.js`, and test representative letters and SỐ/CHỮ/HỦY/NGHỈ.
8. Open Run, start the courier shift, test keyboard movement/jumping, pause/resume and touch controls; switch languages and tabs to verify labels and automatic pause/resume.
9. Enable reduced motion in system/browser settings and verify the character still presents every pose without smooth arm tweening.
10. Repeat with network access disabled; all modes must remain available. Record browser name/version, viewport, storage result and console outcome.

## Storage Limitation

Browsers do not guarantee persistent `localStorage` for `file://` documents. If the browser rejects it, the application must remain playable, show the localized warning and retain data only for the current page session; do not report persistence as verified in that case.

## Verification Record — 2026-12-19

- **Browser**: Google Chrome 159.0.8154.108 on macOS, opened the generated HTML directly with `file://`; the interactive browser window was tested at 390×844 CSS pixels, with an isolated Chrome profile used for the longer quiz/storage checks.
- **Learning**: `Bi Trí Dũng` showed B-I, T-R-I and D-U-N-G in order, with the character returning to rest between signals and words; timing/repeat estimates updated when settings changed. Blank input generated five phrases.
- **Quiz**: Completed a five-phrase round, tested two replays and the blocked third replay, received a score, and confirmed the local Top 10 remained after reload; a seeded 11-entry table was trimmed and rendered as the best ten.
- **Settings, skins and chart**: Language, difficulty, character, gender variant and speed restored after reload; generating English hard phrases filled five lines. All 29 unique signal entries were present; J is displayed as `J / CHỮ` without duplicating its pose. The optional lotus badge is off on every default skin and renders only when explicitly enabled in skin data.
- **Arcade style and clock guide**: Chrome at 390×844 rendered the canvas with pixelated nearest-neighbor styling and no horizontal overflow. Selecting B displayed left arm 6:00 and right arm 9:00, highlighted both dial positions, and localized the guide and selected-position text in Vietnamese and English.
- **Accessibility and resilience**: Reduced-motion preference was active; all visible controls measured at least 44×44 CSS pixels, keyboard focus showed a 3px outline, mute avoided AudioContext creation, and unavailable audio/storage warnings did not block playback.
- **Offline and console**: With network disabled, core play completed with no external requests and no application console errors or warnings.
- **Automated checks**: `npm test` passed 28/28 tests; `npm run build:single` succeeded and regenerated `dist/semaphore-hero.html`.

## Urban Night-City Refresh Verification — 2026-12-20

- **Browser**: Google Chrome 159.0.8154.108; loaded the generated single-file HTML through `file://` with a 390×844 CSS viewport.
- **Visual and responsive check**: Xem, Bảng tra and Đố displayed the OpenGame city artwork and rooftop hero scene; document width stayed at 390 CSS pixels in every view.
- **Offline and attribution**: No HTTP(S) resource requests, JavaScript console errors or warnings were observed. The generated HTML contains the OpenGame Apache 2.0 license and attribution notice.

## OpenGame Gameplay Integration Verification — 2026-12-20

- **Browser**: Google Chrome 159.0.8154.108; opened `dist/semaphore-hero.html` through `file://` at a 390×844 CSS viewport.
- **Gameplay**: `Skyline Courier` loaded its bundled WebP art, started a shift, responded to keyboard movement, and updated the distance/delivery/time HUD. The pause button worked; switching away paused the running game and returning resumed it.
- **Localization and isolation**: Menu, HUD and pause controls switched between Vietnamese and English. The iframe generated no JavaScript errors, the page width remained 390 CSS pixels, and no HTTP(S) resources were requested.
- **Automated checks**: `npm test` passed 31/31; `npm run build:single` regenerated the standalone HTML successfully.
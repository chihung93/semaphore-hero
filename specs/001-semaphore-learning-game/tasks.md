---
description: "Dependency-ordered implementation tasks for Semaphore Hero"
---

# Tasks: Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Input**: Design documents from `specs/001-semaphore-learning-game/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Tests**: Pure-logic tests are required by the specification and constitution; write and observe each test failing before implementing its corresponding logic.

**Organization**: Tasks are grouped by user story to enable independently testable delivery.

## Format: `[ID] [P?] [Story?] Description`

- `[P]`: Different files and no dependency on an incomplete task.
- `[Story]`: User story label; required for story-phase tasks.
- Every task names the exact project file(s) it changes or validates.

## Path Conventions

- Single static web application: `src/`, `data/`, `skins/`, `tests/`, `scripts/` at repository root.
- Generated release: `dist/semaphore-hero.html`.

## Phase 1: Setup

**Purpose**: Establish a dependency-light JavaScript project and the source/build skeleton.

- [x] T001 Create `package.json` with ESM mode, Node.js 20+ `node:test` and `build:single` scripts, and development-only `esbuild`; generate `package-lock.json`.
- [x] T002 [P] Create the app shell and responsive style entry points in `index.html`, `src/main.js`, and `src/styles.css`.
- [x] T003 [P] Create not-implemented ESM exports in `src/core/normalize.js`, `src/core/encode.js`, `src/core/schedule.js`, `src/core/score.js`, `src/core/random.js`, `logic.js`, and an empty `data/semaphore.js` export so RED tests can execute against real imports.
- [x] T004 Create `scripts/build-single.js` to bundle the ESM entry with `esbuild`, inline the generated IIFE, CSS and discovered `skins/*/skin.json` data into the HTML, and target `dist/semaphore-hero.html` without runtime file imports.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the verified signal source, localization source and safe local-storage boundary before story work.

- [x] T005 [P] Write and run a failing mapping test in `tests/core/semaphore.test.js` for required token coverage, pair uniqueness, ordered pairs and positions in range; do not copy the full mapping into the test.
- [x] T006 Implement the confirmed mapping in `data/semaphore.js`; satisfy `Semaphore Signal.token`, `Semaphore Signal.kind`, `Semaphore Signal.leftPosition`, and `Semaphore Signal.rightPosition` constraints in [data-model.md#semaphore-signal](./data-model.md#semaphore-signal), then rerun the mapping test.
- [x] T007 [P] Add the complete Vietnamese/English UI message catalog for all four views, validation, storage warnings and character-name keys in `data/i18n.json`.
- [x] T008 [P] Implement guarded JSON read/write and in-memory fallback in `src/ui/storage.js`; catch storage access, serialization and quota failures without logging application errors.

**Checkpoint**: The signal map has one authoritative source, the UI copy has one bilingual source, and the project/test/build skeleton is ready.

---

## Phase 3: User Story 1 — Luyện đọc Semaphore (Priority: P1) 🎯 MVP

**Goal**: Enter phrases or use five samples, encode and play them with timing, repeats, progress and accessible controls.

**Independent Test**: Enter `Bi Trí Dũng` in strip mode and observe B-I, a word rest, T-R-I, a word rest, D-U-N-G; change speed/repeats and verify the estimate; exercise playback controls and an empty-input five-phrase round.

### Tests for User Story 1

> Write these tests first and verify RED before implementing the corresponding pure functions.

- [x] T009 [P] [US1] Write failing strip/Telex, Unicode, `Đ`, syllable-tone and unsupported-character tests in `tests/core/normalize.test.js`; run the targeted test and record RED.
- [x] T010 [P] [US1] Write failing letter/space/digit-mode cases including `A1B` and zero mapped through K in `tests/core/encode.test.js`; run the targeted test and record RED.
- [x] T011 [P] [US1] Write failing duration, word-rest, repeat-order and `formatDuration` boundary/localization tests in `tests/core/schedule.test.js`; run the targeted test and record RED.
- [x] T012 [P] [US1] Write failing seeded-reproducibility, no-duplicate and language/difficulty selection tests in `tests/core/random.test.js`; run the targeted test and record RED.

### Implementation for User Story 1

- [x] T013 [P] [US1] Implement `normalize` in `src/core/normalize.js` per [data-model.md#pure-logic-contracts](./data-model.md#pure-logic-contracts), preserving `Practice Phrase.text` per [data-model.md#practice-phrase](./data-model.md#practice-phrase), then make its RED tests pass.
- [x] T014 [P] [US1] Implement `encode` in `src/core/encode.js` using [data-model.md#semaphore-signal](./data-model.md#semaphore-signal): `Semaphore Signal.token`, `Semaphore Signal.kind`, `Semaphore Signal.leftPosition`, and `Semaphore Signal.rightPosition`; include spaces and numeric-mode transitions, then make its RED tests pass.
- [x] T015 [US1] Implement `schedule` and localized `formatDuration` in `src/core/schedule.js`; resolve `Playback Frame.phraseIndex`, `Playback Frame.repeatIndex`, `Playback Frame.charIndex`, `Playback Frame.token`, `Playback Frame.leftPosition`, `Playback Frame.rightPosition`, `Playback Frame.startMs`, `Playback Frame.durationMs`, `Playback Frame.frameKind`, and `Session.totalMs` per [data-model.md#playback-frame-and-session](./data-model.md#playback-frame-and-session), then make its RED tests pass.
- [x] T016 [P] [US1] Implement seeded, without-replacement `pickRandomPhrases` in `src/core/random.js`, respecting `Practice Phrase.id`, `Practice Phrase.lang`, `Practice Phrase.level`, and `Practice Phrase.text` per [data-model.md#practice-phrase](./data-model.md#practice-phrase), then make its RED tests pass.
- [x] T017 [US1] Add at least 20 age-appropriate phrases per language and difficulty to `data/phrases.vi.json` and `data/phrases.en.json`; validate `Practice Phrase.id`, `Practice Phrase.lang`, `Practice Phrase.level`, and `Practice Phrase.text` per [data-model.md#practice-phrase](./data-model.md#practice-phrase).
- [x] T018 [US1] Add the original default hero skin in `skins/flag-hero/skin.json` and a data-driven skin resolver in `src/render/skins.js`; conform to `Character Skin.id`, `Character Skin.role`, `Character Skin.nameKey`, `Character Skin.genderVariant`, `Character Skin.palette`, `Character Skin.clothing`, `Character Skin.flagColors`, `Character Skin.flagSplit`, and `Character Skin.badge` in [data-model.md#character-skin](./data-model.md#character-skin).
- [x] T019 [US1] Draw the hero, body, arms and red/white flags on Canvas and implement smooth pose tweening in `src/render/renderer.js` and `src/render/tween.js`; keep pose lookup data-driven through `data/semaphore.js`.
- [x] T020 [US1] Implement Xem playback state, pause/resume, previous/next, stop, phrase replay, progress and remaining time in `src/ui/player.js`; resolve `Session.remainingMs`, `Session.state`, and all `Playback Frame` fields per [data-model.md#playback-frame-and-session](./data-model.md#playback-frame-and-session).
- [x] T021 [US1] Implement speed, repeat-count, repeat-mode, diacritic, current-text and mute controls in `src/ui/settings.js`; honor `Player Settings.secondsPerSignal`, `Player Settings.repeatCount`, `Player Settings.repeatMode`, `Player Settings.diacritics`, `Player Settings.showCurrentText`, and `Player Settings.muted` per [data-model.md#player-settings](./data-model.md#player-settings), with immediate estimate updates.
- [x] T022 [US1] Synthesize a short flag-swish effect and user-controlled mute in `src/audio/sfx.js`; initialize/resume audio only from a user action and keep playback working if audio is unavailable.
- [x] T023 [US1] Implement the translator in `src/ui/i18n.js` and connect phrase input, blank-input five-sample selection, warnings, player, settings and view navigation in `src/main.js`; build and smoke-test the P1 viewer in `dist/semaphore-hero.html`.

**Checkpoint**: US1 runs independently with one default original character, 120+ curated sample phrases, working pure-logic tests and the Xem flow.

---

## Phase 4: User Story 2 — Thử thách và ghi nhận kết quả (Priority: P2)

**Goal**: Hide the answer during signalling, accept typed responses, score accuracy and speed, limit paid replays and persist the Top 10 locally.

**Independent Test**: Complete a five-phrase round, submit correct and incorrect answers, use two replays on a phrase and verify the third is blocked; confirm results and Top 10 after reloading the same file URL when browser storage is available.

### Tests for User Story 2

> Write the scoring tests first and verify RED before implementing the score function.

- [x] T024 [P] [US2] Write failing score tests for perfect, wrong/missing/extra, empty, accented, zero-length and replay-limit cases in `tests/core/score.test.js`; run the targeted test and record RED.

### Implementation for User Story 2

- [x] T025 [US2] Implement `scoreAnswer` in `src/core/score.js` using `Quiz Attempt.correctChars`, `Quiz Attempt.totalChars`, `Quiz Attempt.elapsedMs`, `Quiz Attempt.expectedMs`, `Quiz Attempt.replays`, and `Quiz Attempt.score` per [data-model.md#quiz-attempt-and-score](./data-model.md#quiz-attempt-and-score); implement the documented transparent score formula and make RED tests pass.
- [x] T026 [US2] Implement the hidden-answer quiz, answer submission, per-phrase timing and maximum-two replay flow in `src/ui/quiz.js`; keep expected text hidden until submission and display replay penalties.
- [x] T027 [US2] Store and rank local results in `src/ui/quiz.js` through `src/ui/storage.js`; resolve `Local Top-10 Entry.score`, `Local Top-10 Entry.correctChars`, `Local Top-10 Entry.totalChars`, `Local Top-10 Entry.elapsedMs`, `Local Top-10 Entry.phraseCount`, and `Local Top-10 Entry.playedAt` per [data-model.md#local-top-10-entry](./data-model.md#local-top-10-entry), retaining only the best ten.

**Checkpoint**: US2 completes a five-phrase quiz round, gives the score and shows the local Top 10 or a localized storage warning.

---

## Phase 5: User Story 3 — Khám phá ký hiệu và cá nhân hóa buổi học (Priority: P3)

**Goal**: Select language, difficulty and character; fill the input with random phrases; explore the approved reference chart; persist settings.

**Independent Test**: Change language/difficulty/character, generate sample phrases into the input, select chart cells, reload and verify settings; manually compare every displayed chart signal against the approved table.

### Implementation for User Story 3

- [x] T028 [P] [US3] Add original GĐPT character data and design notes in `skins/gdpt-oanh-vu/skin.json`, `skins/gdpt-thieu/skin.json`, `skins/gdpt-huynh-truong/skin.json`, and `design/character-guidelines.md`; satisfy `Character Skin.id`, `Character Skin.role`, `Character Skin.nameKey`, `Character Skin.genderVariant`, `Character Skin.palette`, `Character Skin.clothing`, `Character Skin.flagColors`, `Character Skin.flagSplit`, and `Character Skin.badge` per [data-model.md#character-skin](./data-model.md#character-skin). Keep the lotus emblem optional/off by default and do not add a scarf.
- [x] T029 [US3] Implement language/difficulty/character selection and guarded settings persistence in `src/ui/settings.js` using `Player Settings.language`, `Player Settings.difficulty`, `Player Settings.characterId`, `Player Settings.genderVariant`, `Player Settings.secondsPerSignal`, `Player Settings.repeatCount`, `Player Settings.repeatMode`, `Player Settings.diacritics`, `Player Settings.showCurrentText`, and `Player Settings.muted` per [data-model.md#player-settings](./data-model.md#player-settings).
- [x] T030 [P] [US3] Implement the 26-letter plus SỐ/CHỮ/HỦY/NGHỈ reference grid in `src/ui/chart.js`, reading every pose from `data/semaphore.js` and animating the selected signal with `src/render/renderer.js`.
- [x] T031 [US3] Cross-check every letter and control cell in `src/ui/chart.js` against the user-approved table in `semaphore-speckit.md` and the sole mapping in `data/semaphore.js`; correct any mismatch without adding a second mapping.
- [x] T032 [US3] Implement the “create random” action in `src/ui/settings.js` to fill the multiline input with five phrases for the selected `Player Settings.language` and `Player Settings.difficulty`, reusing `src/core/random.js` and the `Practice Phrase` fields defined in [data-model.md#practice-phrase](./data-model.md#practice-phrase).

**Checkpoint**: US3 can change language/level/skin, generate an editable list, use the reference chart and restore settings when browser storage permits.

---

## Phase 6: Polish & Cross-Cutting Validation

**Purpose**: Verify the integrated app against the constitution and acceptance criteria.

- [x] T033 Verify all primary controls and layouts at exactly 390×844 CSS pixels in a real browser; record browser/version, findings and fixes in `specs/001-semaphore-learning-game/quickstart.md`.
- [x] T034 Run `npm run build:single`, open `dist/semaphore-hero.html` directly via `file://`, and verify the single-file artifact has no external runtime requests or missing bundled data.
- [x] T035 Verify `prefers-reduced-motion`, 44×44 CSS-pixel minimum touch targets, keyboard/focus access, muted/unavailable audio and storage-denied fallback in the browser; record outcomes in `specs/001-semaphore-learning-game/quickstart.md`.
- [x] T036 Run the full `npm test` suite and `npm run build:single`, test core play with network disabled, inspect the browser console for errors/unintended warnings, and record the result in `specs/001-semaphore-learning-game/quickstart.md`.
- [x] T037 Integrate OpenGame's actual `Skyline Courier` template, SDK and artwork as a sandboxed offline Run view through `src/ui/runner.js`, `scripts/opengame-embed.js`, `scripts/build-single.js`, `index.html` and `data/i18n.json`.
- [x] T038 Test the template embed and localization bridge in `tests/scripts/opengame-embed.test.js`; verify build, movement, language, pause/resume, 390×844 layout and offline behavior, then update the OpenGame notice and feature docs.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts first; creates package scripts, ESM scaffolding and the build entry point.
- **Foundational (Phase 2)**: Depends on Setup; verifies the semaphore mapping and creates shared localization/storage boundaries.
- **User Story 1 (Phase 3)**: Depends on Foundational; MVP for entering and viewing phrases.
- **User Stories 2 and 3 (Phases 4 and 5)**: Each depends on US1 playback/core; after US1 they can proceed in parallel if quiz and reference/settings work stay in their separate files and shared i18n/storage contracts are not changed.
- **Polish (Phase 6)**: Depends on US1, US2 and US3 integration.

### User Story Dependencies

- **US1 (P1)**: Starts after Setup and Foundational; no dependency on quiz or reference views.
- **US2 (P2)**: Starts after US1 supplies encoding, player and renderer; it remains independently testable as a complete quiz round.
- **US3 (P3)**: Starts after US1 supplies signal data, renderer and random phrase logic; it remains independently testable as settings and chart exploration.

### Parallel Opportunities

- Setup shell tasks T002 and T003 can run in parallel after T001.
- Foundational mapping test T005, localization T007 and storage adapter T008 touch separate files; mapping implementation T006 follows T005.
- US1 test tasks T009–T012 can run in parallel. After they demonstrate RED, normalization and seeded random implementation (T013, T016) can proceed independently; encoding must precede schedule integration.
- US2 and US3 can proceed in parallel after US1, respecting separate UI modules and the established shared data contracts.

## Parallel Example: User Story 1

```text
T009 -> tests/core/normalize.test.js
T010 -> tests/core/encode.test.js
T011 -> tests/core/schedule.test.js
T012 -> tests/core/random.test.js
```

## Implementation Strategy

### MVP First

Complete Setup and Foundational, then complete US1 and validate it independently. This provides the phrase viewer, timing, controls and five-sample empty-input flow before adding quiz and reference features.

### Incremental Delivery

1. Deliver and browser-verify US1.
2. Add US2 quiz/scoring/Top 10 and verify an entire five-phrase round.
3. Add US3 localization/character selection/reference chart/random-fill and verify independently.
4. Run all Phase 6 browser, offline, storage and console checks.

## Completion Summary

- Task count: 38.
- By user story: US1 = 15; US2 = 4; US3 = 5.
- Setup = 4; Foundational = 4; Polish = 6.
- Parallel work: setup shell, isolated foundational files, US1 pure-logic tests, and US2/US3 after US1.
- Independent test criteria: stated under each user-story phase.
- Suggested MVP: Setup + Foundational + US1.
- Format validation: every task uses a checkbox and sequential ID; story-phase tasks have a story label; tasks name file paths.
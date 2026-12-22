# UI Contract: Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Feature**: [spec.md](../spec.md)

This document defines user-visible behavior and controls. All displayed copy is supplied by `data/i18n.json` in Vietnamese and English; labels below identify concepts, not hard-coded strings.

## Global Shell

- Present four discoverable views: Xem (learning), Đố (quiz), Bảng tra (reference), and Run (the standalone OpenGame activity).
- Provide language selection, character selection, and a clearly visible settings area.
- Keep primary actions available at 390×844; interactive targets are at least 44×44 CSS pixels.
- Use semantic buttons, labels for inputs, keyboard-operable controls and visible focus. Do not rely on color alone to explain score or state.
- The character and current signal are shown on a responsive Canvas with a textual status equivalent for assistive technology.
- The visual direction is a child-appropriate urban action-game poster: rainlit neon rooftops, a layered 2.5D city backdrop, dark asphalt surfaces and high-contrast amber/cyan accents, inspired by OpenGame's `Skyline Courier` template. GTA is a mood reference only; do not use its logo, characters, artwork or interface. Heroes remain original, and any third-party art must be permissively licensed, attributed and bundled for offline use.

## Xem View

- Multiline input accepts one phrase per line. Blank lines are ignored. Empty input starts five localized sample phrases.
- Controls: start/resume, pause, previous signal, next signal, stop, replay current/last phrase, mute toggle, current-text visibility toggle.
- Settings: difficulty, 0.5–3.0 seconds per signal (default 1.2), repeat count 1–10, per-phrase/whole-list repeat mode, Vietnamese strip/Telex mode, and character.
- Show estimated total duration before play. Recompute it immediately when input or timing/repeat settings change.
- During play show remaining time and phrase, signal and repetition progress. A word boundary returns both flags to rest for the long-rest interval.
- After a phrase, show the full phrase and allow replay. The current signal's text can be hidden without hiding controls or progress.

## Đố View

- Show the character and signals but no expected phrase/current letter while an answer is being entered.
- Accept a text answer and submit it for scoring. Show feedback after submission, not while the hidden phrase is being signalled.
- Offer at most two replays per phrase; identify that each replay reduces score.
- A round contains five phrases when no user list is supplied. At round completion show total score, per-phrase correctness and speed, and the local Top 10.

## Bảng Tra View

- Show all 26 letters and the SỐ, CHỮ, HỦY, NGHỈ signals using the approved authoritative mapping.
- Selecting a cell animates the character into that signal; the selected token is named in accessible text.
- Include an eight-position clock-face guide using the position-to-time mapping in `data/semaphore.js`; identify the selected signal's left and right arm times in text as well as by highlighting the dial.
- The chart view must not duplicate or redefine signal positions in UI logic.

## Run View

- Embed the actual OpenGame `Skyline Courier` rooftop-delivery gameplay, rather than only its city artwork or a replacement mini-game.
- Keep the game in a sandboxed iframe; bundle the template, SDK and licensed artwork into the single-file build and do not request runtime network resources.
- Use the global Vietnamese/English selection for the game menu, HUD, controls and status messages.
- Pause the game when the Run view is hidden, and resume it when the player returns if it had been playing; preserve a player-initiated pause.
- Retain the template's keyboard and touch controls, timer, three deliveries and wall-jump mechanics. Keep its score/state separate from Semaphore quiz results.

## Motion, Sound, and Persistence

- Animate arms smoothly unless `prefers-reduced-motion: reduce` is active; then snap to the same target pose while retaining signal order and progress.
- Initialize/resume sound only following a user action. A mute control remains visible and sound failure does not block play.
- Store settings and Top 10 locally. If browser storage is unavailable, continue in memory and show a localized non-blocking warning.
- All visible messages, validation errors, warnings, score feedback and control labels are localized in Vietnamese/English.
# Implementation Plan: Semaphore Hero

> **Cập nhật 2026-12-23:** Chế độ Đố và Run đã được gỡ khỏi trò chơi. Các nội dung về Đố, điểm số và Run/Skyline Courier bên dưới chỉ còn giá trị lịch sử.

**Branch**: `001-semaphore-learning-game` | **Date**: 2026-12-19 | **Spec**: [spec.md](./spec.md)

## Summary

Xây dựng game học Semaphore chạy ngoại tuyến, gồm Xem, Đố, Bảng tra và một chế độ Run riêng dùng gameplay thật của template OpenGame `Skyline Courier`. Mã nguồn dùng HTML5, CSS và JavaScript ES modules thuần; logic tách biệt để kiểm thử; bản phát hành gộp thành một HTML tự chứa có thể mở bằng `file://`. Template/SDK/artwork được ghi công, nhúng offline và chạy trong iframe sandbox.

## Technical Context

**Language/Version**: JavaScript ES2022 modules for the browser; Node.js 20+ for tests/build tooling.

**Primary Dependencies**: Browser-native Canvas 2D, Web Audio and Web Storage; `esbuild` is a development/build dependency only. The licensed OpenGame template, SDK and WebP assets are bundled locally; no runtime network dependency is introduced.

**Storage**: Versioned `localStorage` entries for settings and Top 10 scores, accessed through a guarded adapter with in-memory fallback and a user-visible persistence warning when storage is unavailable.

**Testing**: Node.js built-in `node:test` for pure logic; manual browser verification of the generated HTML, mobile layout, audio, storage and console.

**Target Platform**: Current evergreen Safari (including iOS), Chromium and Firefox; primary mobile viewport 390×844; distributable opened directly from `file://`.

**Project Type**: Static, client-side web application; no backend.

**Performance Goals**: Target smooth 60 fps Canvas animation on a representative phone; recalculate time estimates in the same interaction; no unnecessary animation when the document is hidden or reduced motion is requested.

**Constraints**: Core play must work offline. The release HTML must inline JavaScript, CSS, symbol data, localization and runtime artwork. Touch targets are at least 44×44 CSS pixels. Respect `prefers-reduced-motion`; use original characters and only appropriately licensed, attributed artwork; do not use an unapproved GĐPT emblem.

**Scale/Scope**: Four views (Xem, Đố, Bảng tra, Run), five base Semaphore character choices with data-driven GĐPT appearance variants, five-phrase practice/quiz rounds and at least 20 source phrases for each of two languages across three difficulty levels. Run is an isolated optional arcade activity and does not change Semaphore scoring or settings.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Simple, Offline-First Delivery — PASS**: Source modules may be split for clarity; release bundler produces one HTML with no runtime imports, server or network dependency.
- **II. Mobile-First and Accessible Play — PASS**: Design and manual verification target 390×844, minimum 44×44 CSS-pixel controls, and a reduced-motion mode that preserves essential progress and controls.
- **III. Test-First, Separated Logic — PASS**: Write failing `node:test` cases before each pure-logic implementation; keep core functions independent of DOM/Canvas.
- **IV. One Authoritative Data Source — PASS**: Keep the approved signal mapping only in `data/semaphore.js`, UI strings only in `data/i18n.json`, and phrase/skin content in data files.
- **V. Original Characters and Respect for Rights — PASS**: Draw original characters from geometric Canvas primitives; the optional lotus emblem is off by default and gated by permission.
- **VI. Child-Suitable, Positive Content — PASS**: Curate phrase banks and neutral feedback for the confirmed Thiếu focus and Oanh Vũ audience.
- **VII. Data-Driven Extension — PASS**: New phrases and skin variants are represented by data, not renderer special cases.
- **VIII. Clean Console and Browser Verification — PASS WITH GATE**: Before completion, open the built HTML as `file://`, verify at 390×844 and inspect console; record browser/version. File-scheme storage is not guaranteed by browsers, so catch failures and verify the fallback path.

**Post-design recheck — PASS**: Phase 1 keeps the same eight gates: pure logic remains independently testable; signal/UI data have single authoritative sources; runtime assets are inline; no server or external service is introduced; character/phrase additions remain data-driven. Browser, reduced-motion, console and storage-fallback checks remain mandatory implementation exit gates, not claims of verification at planning time.

## Project Structure

### Documentation (this feature)

```text
specs/001-semaphore-learning-game/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── contracts/
│   └── ui-contract.md   # User-facing interaction contract
├── quickstart.md        # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)
```text
index.html
package.json                     # type=module; test/build scripts and dev dependency
package-lock.json                # Reproducible build-tool install
logic.js                         # Re-exports pure functions for tests/consumers
src/
├── main.js                      # UI wiring and application startup
├── core/
│   ├── normalize.js
│   ├── encode.js
│   ├── schedule.js
│   ├── score.js
│   └── random.js
├── render/
│   ├── renderer.js
│   ├── tween.js
│   └── skins.js
├── ui/
│   ├── settings.js
│   ├── player.js
│   ├── quiz.js
│   ├── chart.js
│   ├── runner.js
│   ├── storage.js
│   └── i18n.js
├── audio/
│   └── sfx.js
└── styles.css
data/
├── semaphore.js                 # Sole authoritative signal mapping
├── i18n.json                    # Sole authoritative UI copy (vi, en)
├── phrases.vi.json              # easy, medium, hard; at least 20 each
└── phrases.en.json              # easy, medium, hard; at least 20 each
skins/
├── flag-hero/skin.json
├── swift-sparrow-hero/skin.json
├── gdpt-oanh-vu/skin.json
├── gdpt-thieu/skin.json
└── gdpt-huynh-truong/skin.json
design/
└── character-guidelines.md
tests/
├── core/
│   ├── normalize.test.js
│   ├── encode.test.js
│   ├── schedule.test.js
│   ├── score.test.js
│   └── random.test.js
└── scripts/
    └── opengame-embed.test.js
scripts/
├── build-single.js
└── opengame-embed.js
assets/opengame/skyline-courier/
├── template-source.html
├── sdk.js
├── assets/
└── LICENSE-OpenGame.txt
dist/
└── semaphore-hero.html         # Generated, self-contained release
```

**Structure Decision**: Dùng một ứng dụng tĩnh duy nhất, không tách backend/frontend. `src/core/` chứa logic thuần; renderer, giao diện và âm thanh phụ thuộc vào core chứ không định nghĩa lại dữ liệu. `data/semaphore.js` và `data/i18n.json` là nguồn sự thật duy nhất tương ứng. `src/ui/runner.js` điều khiển một iframe sandbox; `scripts/opengame-embed.js` nhúng source/SDK/assets có attribution để tránh runtime request. `contracts/ui-contract.md` mô tả cả ba view Semaphore và hoạt động Run riêng.

## Complexity Tracking

Không có vi phạm hiến chương cần ngoại lệ. `esbuild` chỉ dùng lúc phát triển/đóng gói; JavaScript chạy trong trò chơi không phụ thuộc thư viện đó.

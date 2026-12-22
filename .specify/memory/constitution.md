<!--
Sync Impact Report
- Version: initial constitution → 1.0.0
- Principles added: I–VIII (all eight project principles)
- Sections added: Technical Constraints; Development and Quality Gates
- Sections removed: none
- Follow-up TODO: confirm the original ratification date
-->

# Semaphore Hero Constitution

## Core Principles

### I. Simple, Offline-First Delivery
Semaphore Hero MUST be a static HTML5 application using vanilla JavaScript ES modules,
Canvas 2D, and Web Audio. It MUST NOT require a server, network access, or a heavyweight
framework to play. The release MUST also be buildable as one self-contained HTML file that
works when opened directly with `file://`; the build MUST package module code and required
data so the delivered file does not depend on external files or module loading across the
`file://` origin boundary.

### II. Mobile-First and Accessible Play
The interface MUST prioritize a 390×844 mobile viewport, provide touch targets of at least
44×44 CSS pixels, and use large, legible text appropriate for children. Motion MUST respect
`prefers-reduced-motion`, with essential information and controls remaining available when
animation is reduced or disabled.

### III. Test-First, Separated Logic
Every pure-logic change—including text normalization, Semaphore encoding, timing, scoring,
and random selection—MUST follow RED → GREEN → REFACTOR: add a failing test first, implement
the smallest passing change, then improve the design without changing behavior. Pure logic
MUST remain separable from rendering and interface code so it can be tested independently.

### IV. One Authoritative Data Source
The Semaphore symbol table MUST exist only in `data/semaphore.js`; other code MUST consume
that data rather than copy or redefine the mapping. All user-facing interface strings MUST
come only from `data/i18n.json`, which MUST provide Vietnamese (`vi`) and English (`en`).
Translations or symbol changes MUST update their authoritative data source, not scattered
UI literals.

### V. Original Characters and Respect for Rights
The project MUST NOT use copyrighted cartoon characters, logos, or names. Characters MUST
be original creations. Any Gia Đình Phật Tử (GĐPT) badge or logo MUST be optional and disabled
by default unless permission to use it has been obtained.

### VI. Child-Suitable, Positive Content
All text, examples, characters, and interactions MUST be safe and suitable for children,
encouraging and respectful, and consistent with the positive spirit and values of GĐPT.
Content MUST support learning without shaming or humiliating a player for mistakes.

### VII. Data-Driven Extension
Adding a character or practice phrase MUST be possible by adding or updating data files,
without changing game logic. Data formats MUST be sufficiently clear and consistent for the
application to load new entries without special-case code.

### VIII. Clean Console and Browser Verification
Completed work MUST leave no application errors or unintended warnings in the browser
console. Every task MUST be checked in a browser before it is considered complete, including
the single-file `file://` build and mobile layout when relevant. Verification MUST record
the browser and viewport used and cover the changed behavior.

## Technical Constraints

- The source application MUST remain static and client-side; no server or network service
  may be required for core gameplay.
- Source modules MAY be split for maintainability, but the distributable single HTML file
  MUST include all code, interface strings, symbol data, and other required assets inline.
- The project MUST prefer simple browser-native APIs and avoid dependencies that undermine
  offline use, small size, direct-file execution, or maintainability.
- The interface MUST remain usable at the target mobile viewport and adapt to other screen
  sizes without making essential controls inaccessible.

## Development and Quality Gates

- Pure-logic tests MUST be added and observed failing before the corresponding implementation
  is written; relevant tests MUST pass after implementation.
- Before a task is complete, verify the changed flow in a browser, inspect the console, and
  check the relevant mobile layout. For changes to packaging or runtime loading, open the
  generated single HTML file directly using `file://`.
- Review changes against all eight principles, with particular attention to duplicate symbol
  mappings or UI strings, external runtime dependencies, child suitability, and rights.
- If a task cannot be browser-tested in its environment, report the limitation explicitly;
  do not claim the task is fully verified.

## Governance

This constitution is the highest-level project standard and applies to specifications,
plans, implementation, and review. Every change MUST be checked for compliance with these
principles and quality gates. A conflict or exception MUST be documented with its rationale
and approved before implementation; exceptions MUST be as narrow and temporary as possible.

Amendments MUST update this document and explain their impact. Version numbers follow
Semantic Versioning: MAJOR for incompatible changes to existing principles, MINOR for added
principles or materially expanded requirements, and PATCH for clarifications that do not
change requirements. The amendment date MUST be updated for every amendment, and the original
ratification date MUST be preserved once confirmed. Unclear requirements MUST be resolved
before dependent work proceeds.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): confirm original adoption date | **Last Amended**: 2026-12-19

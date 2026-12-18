# ADR 0002: Manifest-Driven Shell & Course-Isolated Interactive Modules

- **Status**: Accepted
- **Date**: 2026-12-18

## Context
Duplicating `<header class="topbar">`, `<aside class="side-rail">`, 1,497 inline UI `<svg>` icons, and `data-unit-list` / `data-chapter-spec` metadata across 67 static HTML files accounted for ~28% of all HTML lines and caused live metadata drift (e.g., T-SQL Chapter 2 declared 6 units in `src/index.html` and the course hub after splitting into 13 sub-lessons). Meanwhile, `src/assets/js/labs.js` (2,162 lines) and `src/assets/js/animations.js` (1,211 lines) mixed platform runtime logic with all courses' interactive data in global monoliths, and runtime JS patches (`initOverviewStepper`, `initPredictBoxes`) mutated static HTML after load.

## Decision
1. **Single-Source Manifest (`src/assets/js/courses.js`)**: Store all course metadata, `storageKey` namespaces, live chapters, collapsible sidebar groups, sub-lesson routes, and exercise/quiz counts in one classic-script manifest (`window.LM_COURSES`).
2. **Synchronous Shell & Same-Document SVG Sprite (`src/assets/js/app.js`)**: Mount `.read-progress`, `<header class="topbar">`, `.rail-scrim`, `<aside class="side-rail">`, and one hidden `<svg><defs><symbol>` sprite synchronously when `app.js` loads at the end of `<body>` (100% `file://`-safe, zero CORS).
3. **Pure CSS Counters for Steppers & Predict Cards**: Replace `initOverviewStepper()` and `initPredictBoxes()` DOM-rewriting bandaids with CSS `counter-increment` and pseudo-elements (`::before`/`::after`) in `src/assets/css/styles.css`.
4. **Course-Isolated Labs & Animations**: Keep `src/assets/js/labs.js` (~100 lines, including `registerLookupLab`) and `src/assets/js/animations.js` (~190 lines, declarative `els` maps with initial-state snapshotting) strictly course-agnostic and self-booting on `DOMContentLoaded`. Store course-specific labs and animations in `src/modules/<slug>/labs.js` and `src/modules/<slug>/animations.js`.
5. **Zero External Font CDN**: Drop external Google Fonts `<link>` tags across all 66 pages in favor of native system sans-serif and monospace stacks.
6. **Permanent Verifier (`scripts/audit.py`)**: Enforce manifest-to-disk parity, link integrity, CSS variables, lab/animation registrations, non-spoiler feedback, zero emojis, and zero book callbacks via one stdlib-only command.

## Consequences
- Net removal of ~6,900+ lines of duplicated HTML chrome, boilerplate JS, dead CSS, and external CDN links without adding a build tool or breaking `file://` offline execution.
- Existing browser `localStorage` keys (`tsql4e_progress_v1`, `fde1e_progress_v1`, `color-scheme`) remain unchanged.
- Adding a new chapter or sub-lesson requires updating one entry in `courses.js` rather than hand-editing 10–15 sibling HTML files.

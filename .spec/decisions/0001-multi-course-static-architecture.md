# ADR 0001: Multi-Course Static Architecture with Shared Root Runtime

- **Status**: Accepted
- **Date**: 2026-12-17

## Context
The project started as a single-book interactive course inside `T-SQL Fundamentals/` with its own `assets/` folder and a single hardcoded `localStorage` key (`tsql4e_progress_v1`). Adding a second course (*Fundamentals of Data Engineering*) and supporting future technical books requires a unified root workspace without introducing build-step friction, breaking `file://` offline execution, or colliding `ch01`..`ch12` progress records across courses.

## Decision
1. **Promote `assets/` and main catalog `index.html` to workspace root (`learning_modules/`)**: All courses share one CSS token stylesheet (`assets/styles.css`), one UI/progress engine (`assets/app.js`), and one interactive lab registry (`assets/labs.js`) referenced via relative paths (`../assets/*` from course hubs, `../../../assets/*` from chapter pages).
2. **Isolate progress via `body[data-storage-key]`**: Each course specifies its own storage namespace (`tsql4e_progress_v1` for *T-SQL Fundamentals* to preserve existing learner state; `fde1e_progress_v1` for *Fundamentals of Data Engineering*).
3. **Keep plain IIFE scripts instead of ES Modules**: Browsers block `<script type="module">` imports over `file://` due to CORS origin `null` rules. Classic ordered scripts (`labs.js` then `app.js`) keep 100% offline `file://` compatibility.

## Consequences
- Zero duplication of CSS tokens, quiz/carousel logic, or theme toggles across books.
- Existing `T-SQL Fundamentals` browser progress remains intact without migration scripts.
- Adding a new book requires only creating `<Course Name>/index.html` with a unique `data-storage-key` and registering a `<article class="course-card">` entry in root `index.html`.

# Completed Plan: Dead-Code Cleanup & `app.js` Modularization

- **Completed**: 2027-01-01
- **Scope**: Removed ~2,058 lines of verified dead JS code, split `src/assets/js/app.js` (1,951 lines) into 4 cohesive buildless modules, unified JSON `localStorage` helpers across `practice.js` and `projects.js`, updated all 89 HTML pages under `src/`, and updated `scripts/audit.py`, `.spec/architecture.md`, and `.agents/AGENTS.md`.

## Dead Code Removed
- Deleted `src/modules/tsql-fundamentals/labs.js` (1,252 lines; 19/19 registered labs unused, zero HTML references).
- Removed 11 unused legacy animations (761 lines) from `src/modules/tsql-fundamentals/animations.js`, leaving the 8 active `m1`-`m3` animations (`1,281 -> 520` lines).
- Removed unused `fde-ch2-undercurrent-triage` (43 lines) from `src/modules/fundamentals-of-data-engineering/labs.js` (`281 -> 238` lines).
- Removed `LEGACY_RAIL_KEY` (`tsql4e_rail_collapsed`) migration constant.
- Deleted `src/assets/js/app.js` after migrating all script tags.

## Modular JS Architecture (`src/assets/js/`)
- `core.js`: utilities, inline SVG sprite, unified `loadJson`/`saveJson` + progress helpers, `mountShell`, `breadcrumbBarHtml`, theme toggle, T-SQL syntax highlighter/copy, and ARIA tabs. Exports `window.LM`.
- `views.js`: root platform catalog (`src/index.html`) and course syllabus hubs (`src/modules/*/index.html`).
- `quiz.js`: MCQ, click-to-fill, FLIP drag-to-reorder, Quick Check carousels, and Predict boxes (`LM.bindQuizOptionReset`, `LM.evaluateQuizCard`, `LM.resetQuizCards`).
- `lesson.js`: rail/header chrome, `.read-progress`, chapter mastery/completion tracking, and scroll-gated `.lesson-step` reveal with `.scroll-cue`.

## Shared Storage Adapter
- `src/practice/practice.js` and `src/projects/projects.js` now reuse `LM.loadJson` / `LM.saveJson` from `core.js` instead of duplicating `try/catch JSON.parse` wrappers (preserving the one-time `xenon_practice_v1` migration check in `projects.js`).

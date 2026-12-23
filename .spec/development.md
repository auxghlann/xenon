# Development & Testing Guide (`development.md`)

## 1. Environment Setup
- **Prerequisites**: Any modern evergreen browser (Chromium, Edge, Firefox, Safari) for `file://` usage; Python 3.10+ for `scripts/audit.py` and local HTTP serving during Playwright verification.
- **Source Material**: Reference PDFs reside externally in `C:/Users/Khester Mesa/Downloads/books/` and are never copied into this repository or cited in UI copy.

## 2. Commands
| Action | Command | Purpose |
| :--- | :--- | :--- |
| Open Offline | Open `index.html` (or `src/index.html`) in browser | Verify zero-server `file://` execution |
| Static Audit | `python scripts/audit.py` | Verify manifest-to-disk parity, relative links, CSS vars, lab/animation registrations, non-spoiler feedback, zero CDN fonts, zero emojis, and zero book callbacks |
| Dev Server | `python -m http.server 8778 --bind 127.0.0.1` | Temporary local server for Playwright MCP testing (terminate after verification) |

## 3. Testing & Verification Strategy
- **Static HTML & Manifest Audit (`python scripts/audit.py`)**:
  1. Every course hub and chapter nav link in `src/assets/js/courses.js` resolves on disk, with zero unindexed HTML files in chapter directories.
  2. Every relative `href` and `src` across `index.html` and `src/**/*.html` resolves on disk.
  3. Every page with `[data-lab]` loads `assets/js/labs.js` + its course's `../../labs.js` and references a registered lab ID; every page with `[data-anim]` loads `assets/js/animations.js` + its course's `../../animations.js` and references a registered animation ID.
  4. Every `[data-predict]` block has 1 true option, >=1 false option, `data-feedback` on every option, and precedes teaching content (not `Go deeper`, `Practical Take`, `Conclusion`, `Quick Check`, or `unit-pager`); every incorrect MCQ `.quiz-option` has non-spoiler `data-feedback`, and every `data-quiz-type="text"` card has `data-wrong-hint`.
  5. Every problem script listed in `src/practice/problems/index.js` and every dataset file referenced in `src/practice/problems/*.js` resolves on disk with zero unindexed problem files.
  6. Zero undefined `var(--...)` references in `styles.css` partials, zero external Google Fonts links, zero emojis, and zero forbidden book/author/page callbacks.
- **Interactive Browser Audit (Playwright MCP)**:
  1. Test root `index.html` redirect -> `src/index.html` catalog -> course hubs -> overview pure-CSS vertical stepper -> subtopic navigation and cross-course `localStorage` isolation.
  2. Verify desktop in-sidebar collapse/expand (`[data-rail-collapse]` inside `.side-rail`) and mobile slide-over drawer (`[data-rail-toggle]` at `<= 64rem`), in both light and dark modes.
  3. Click wrong and right `[data-predict-opt]` buttons, verify Quick Check carousels, test FLIP drag-to-reorder animations (pointer drag + keyboard arrows + reset), step course-isolated `[data-lab]` controls, and advance/reset `[data-anim]` stages.
  4. Measure live SVG `<text>` bounding boxes (`getBBox()`) against `viewBox` limits to confirm zero clipped labels.
  5. Verify `0` console errors and `0px` horizontal overflow (`scrollWidth - clientWidth === 0`) at `1440x900` desktop and `375x812` mobile, then clear `localStorage`, stop the HTTP server, and delete `.playwright-mcp/`.

## 4. Definition of Done
1. New or modified modules follow `learning-module-designer` chunking, visuals, and interactivity rules, and register cleanly in `src/assets/js/courses.js`.
2. `python scripts/audit.py` and Playwright desktop + mobile verification pass with zero errors.
3. Living `.spec/` documentation stays synchronized whenever courses, shared runtime features, or directory conventions change (`saw-update-spec`).

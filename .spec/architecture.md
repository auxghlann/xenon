# System Architecture (`architecture.md`)

## 1. Overview
`learning_modules` is a static, offline-capable (`file://` and HTTP) multi-course interactive learning platform modeled after technical documentation and hands-on learning portals (Microsoft Learn / IBM SkillsBuild). Each course maps a technical curriculum into focused subtopic HTML pages with inline theme-aware SVG diagrams, in-chunk prediction prompts, interactive domain labs, step-through animated visuals, single-block Quick Check carousels, and chapter mastery assessments.

## 2. Components & Boundaries
- **Root Entry & Docs (`index.html`, `README.md`)**: Minimal offline-compatible redirector (`index.html` -> `src/index.html`) plus repository overview.
- **Platform Catalog (`src/index.html`)**: Top-level library catalog (`body[data-platform-catalog="true"]`) with a dark Xenon-blue hero banner, search and status filter toolbar, and fully clickable `<article class="course-card" data-course="...">` cards showing circular SVG progress rings and remaining duration hydrated from `courses.js` and each course's isolated `localStorage` namespace.
- **Shared Platform Runtime (`src/assets/`)**:
  - `src/assets/css/styles.css` (entrypoint importing 8 flat sibling partials in cascade order: `base.css`, `shell.css`, `content.css`, `visuals.css`, `labs.css`, `assessments.css`, `pages.css`, `practice.css`): Deep Xenon-blue primary accent (`#0b3d6d` light / `#6ca6d9` dark) aligned with `--hero-*` page banners, distinct semantic card palettes inside learning modules (`amber` Predict, `teal` Go deeper, `green` Practical Take, `slate` Key terms, deep blue Quick Check), `light-dark()` custom properties, native system font stacks (zero external font CDN requests), responsive module card grids (`.chapter-index` / `.chapter-row`), pure CSS counter-driven vertical overview steppers (`.subtopic-row`) and `A/B/C` Predict cards (`.predict-btn`), single-block Quick Check carousels, compact quiz tables (`.quiz-table-wrap` / `.quiz-data-table`), DataCamp-style click-to-fill and drag-to-reorder challenges, Practice/Projects layouts, and semantic SVG classes.
  - `src/assets/js/courses.js`: Single source of truth (`window.LM_COURSES`) for all courses, `storageKey` namespaces, live chapters, `estMinutes`, collapsible sidebar groups, sub-lesson metadata, and exercise/quiz counts.
  - `src/assets/js/core.js`: Shared offline-first platform core exporting `window.LM` (`escapeHtml`, `iconUse`, `progressRingHtml`, `formatDuration`, `getCourseContext`, `getStorageKey`, `loadJson`, `saveJson`, `loadState`, `saveState`, `ensureChapterState`, `calcChapterProgress`, `initCodeBlocks`, `initTabs`, `breadcrumbBarHtml`). Synchronously mounts the persistent `xenon` (`Xe`) global `<header class="topbar">` (`Courses` + `Practice` + `Projects` nav items + theme toggle), Jakob's Law `<nav class="breadcrumb-bar">`, `.rail-scrim`, `<aside class="side-rail">`, and inline `<svg class="sr-only">` icon sprite before `DOMContentLoaded`; handles theme persistence, T-SQL syntax highlighting/copy, and ARIA tabs.
  - `src/assets/js/views.js`: Root platform catalog (`src/index.html`) search/filter hydration and course hub syllabus dashboards (`src/modules/*/index.html`).
  - `src/assets/js/quiz.js`: Assessment engine covering MCQ, DataCamp-style click-to-fill, FLIP drag-to-reorder, Quick Check carousels, and Predict boxes (`LM.bindQuizOptionReset`, `LM.evaluateQuizCard`, `LM.resetQuizCards`).
  - `src/assets/js/lesson.js`: Lesson chrome (rail collapse/drawer, auto-hiding topbar, `.read-progress`), chapter completion/mastery quiz tracking, and scroll-gated progressive lesson reveal (`hidden="until-found"` `.lesson-step` blocks with `.scroll-cue` boundary stops).
  - `src/assets/js/spec-view.js`: Shared single-column 3-tab spec renderer (`Problem Statement`, `Schema & Seed SQL` / `Schema & Dataset`, `Expected Output`) used by both `src/practice/` and `src/projects/`, parsing `` `code` ``, `**bold**`, and `*italic*` inline markup in statements, requirements, schemas, and progressive hints.
  - `src/assets/js/labs.js`: ~100-line course-agnostic lab runner (`window.LM.labs`) providing `register`, `registerLookupLab`, `bindPressGroup`, and `renderTable`, self-booting on `DOMContentLoaded`.
  - `src/assets/js/animations.js`: ~214-line course-agnostic step-through SVG animation runner (`window.LM.anims`) supporting declarative per-step `els` state maps (with automatic initial-state snapshotting on reset/step-back), optional `apply()` callbacks, keyboard arrow navigation, offscreen auto-pause, and `prefers-reduced-motion` compliance, self-booting on `DOMContentLoaded`.
- **Course Modules (`src/modules/<course-slug>/`)**:
  - `src/modules/tsql-fundamentals/`: 10-module rebuilt track (`tsql4e_progress_v1`), Modules 1-8 live (`ch01`: 5 lessons, `ch02`: 6 lessons, `ch03`: 5 lessons, `ch04`: 6 lessons, `ch05`: 7 lessons, `ch06`: 6 lessons, `ch07`: 7 lessons, `ch08`: 7 lessons; all legacy `ch04`-`ch07` files and unused `labs.js` removed) and Modules 9-10 marked `Planned` on the syllabus, with active `m1`-`m3` animations in `animations.js`.
  - `src/modules/fundamentals-of-data-engineering/`: 10-module rebuilt track (`fde1e_progress_v1`) anchored on Meridian Commerce, Modules 1-2 live (`ch01`: 5 lessons, `ch02`: 6 lessons) and Modules 3-10 marked `Planned` on the syllabus, with course-isolated `labs.js` and `animations.js`.
  - `src/modules/dimensional-modeling/`: Two-tier 16-module track (`dwt3e_progress_v1`) anchored on Northstar Retail & Subscriptions (10 Core Modules + 6 Applied Case Study Modules), Modules 1-2 live (`ch01`: 5 lessons, `ch02`: 6 lessons) and Modules 3-16 marked `Planned` on the syllabus, with course-isolated `labs.js` and `animations.js`.
- **Practice Workbench (`src/practice/`)**:
  - Course-agnostic query problem catalog (`index.html`, `practice.js`, lightweight manifest `problems/index.js`, and lazy-loaded per-problem modules `problems/01`–`05*.js`) plus static datasets (`datasets/*.sql`) with an inline search/sort/filter toolbar (`Match All/Any` popover), circular solved ring, random picker, `#<slug>` routing, and isolated `xenon_practice_v1` solved-status persistence.
  - Zero in-browser code execution, test runners, grading, or leaderboards.
- **Projects Catalog (`src/projects/`)**:
  - End-to-end case-study card grid (`index.html`, `projects.js`, manifest `catalog/index.js`, and lazy-loaded `catalog/01`–`02*.js`) plus CSV datasets (`datasets/*.csv`), using `spec-view.js` and isolated `xenon_projects_v1` persistence (with one-time migration from `xenon_practice_v1`).
- **Project-Scoped Skill (`.agents/skills/learning-module-designer/`)**: Stores curriculum authoring guidelines, canonical `.lede`/anti-cramming/output-table contracts (`references/module-html-templates.md`), Practice/Projects standards (`references/practice-and-projects.md`), quality checklist, and UI minimalism/icon-label standards (`references/ui-minimalism-and-icons.md`).
- **Verification Tooling (`scripts/audit.py`)**: Zero-dependency Python verifier checking manifest-to-disk parity, relative `href`/`src` links, CSS variables, course lab/animation registrations, `src/practice/` dataset links, non-spoiler quiz/predict feedback, zero external CDN links, zero emojis, and zero forbidden book callbacks.

## 3. Tech Stack
| Layer | Technology | Version | Notes |
| :--- | :--- | :--- | :--- |
| Markup | Semantic HTML5 + Inline SVG | Living Standard | Lean lesson bodies; chrome and `<symbol>` icon sprite mounted from `courses.js` |
| Styling | Vanilla CSS (`light-dark()`, CSS Grid/`subgrid`, CSS Counters) | Baseline 2024+ | Zero preprocessor, framework, or external font dependencies |
| Runtime | Vanilla ES2022 JavaScript (IIFE) | Baseline | Classic scripts execute offline over `file://` without ES module CORS issues |
| Persistence | Browser `localStorage` | Web Storage API | Isolated per course via `body[data-storage-key]` and `LM_COURSES`; degrades gracefully in memory |

## 4. Security & Trust Boundaries
- **Execution Boundary**: 100% client-side static HTML/CSS/JS with zero network calls at runtime.
- **DOM Hygiene**: Dynamic text rendered in `app.js` and `animations.js` escapes strings via `LM.escapeHtml()` before DOM insertion.
- **No Secrets**: Repository contains zero credentials, API keys, or `.env` files.

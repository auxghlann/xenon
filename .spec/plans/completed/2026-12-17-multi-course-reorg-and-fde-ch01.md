# Multi-Course Reorganization & Lean SAW Initialization Plan

## Context & Goal

Promote `C:/Users/Khester Mesa/Documents/learning_modules` from a single-book subfolder into a multi-course offline-capable (`file://` and local HTTP) interactive learning web application:

1. Move shared static runtime (`assets/`) and a new multi-course library catalog (`index.html`) to the workspace root (`learning_modules/`).
2. Migrate `T-SQL Fundamentals/` cleanly to consume the root `assets/` without losing existing `localStorage` progress (`tsql4e_progress_v1`), interactive labs, or navigation.
3. Add `Fundamentals of Data Engineering/` grounded internally in `C:/Users/Khester Mesa/Downloads/books/Fundamentals of Data Engineering Plan and Build Robust Data Systems (Joe Reis, Matt Housley).pdf` (11 chapters across 3 parts + 2 appendices; zero book/author citations in learner-facing UI).
4. Initialize lean SAW Harness context (`--minimal`, omitting `api.md` and `data-model.md`) at `learning_modules/` and populate `.agents/AGENTS.md` and `.spec/` with verified project facts.

---

## Target Directory Structure

```text
learning_modules/
├── .agents/
│   └── AGENTS.md                                 # Project-specific rules, pedagogy & UI invariants
├── .spec/
│   ├── README.md                                 # Spec index (<!-- saw-harness: 2.0.0 -->, lean table)
│   ├── architecture.md                           # Multi-course shell, shared assets, localStorage model
│   ├── development.md                            # Local HTTP preview, static/Playwright audit commands, DoD
│   ├── decisions/
│   │   ├── README.md
│   │   ├── ADR-TEMPLATE.md
│   │   └── 0001-multi-course-static-architecture.md
│   └── plans/
│       ├── README.md
│       ├── PLAN-TEMPLATE.md
│       └── completed/
├── index.html                                    # Root Platform Library (lists all courses + live progress)
├── assets/                                       # Shared CSS & JS runtime (moved from T-SQL Fundamentals/assets/)
│   ├── styles.css
│   ├── app.js
│   └── labs.js
├── T-SQL Fundamentals/
│   ├── index.html                                # T-SQL Course Hub (12 modules; Ch 1-4 active)
│   └── chapters/
│       ├── ch01/ ... ch04/                       # Updated relative links to ../../../assets/* & root library
└── Fundamentals of Data Engineering/
    ├── index.html                                # New Course Hub (11 modules mapped from source outline)
    └── chapters/                                 # Course module directory ready for Ch 01..11 authoring
```

---

## Ordered Tasks

### Task 1: Lean SAW Project Initialization (`saw-init-project --minimal`)
- **Files**:
  - `C:/Users/Khester Mesa/Documents/learning_modules/.agents/AGENTS.md`
  - `C:/Users/Khester Mesa/Documents/learning_modules/.spec/README.md`
  - `C:/Users/Khester Mesa/Documents/learning_modules/.spec/architecture.md`
  - `C:/Users/Khester Mesa/Documents/learning_modules/.spec/development.md`
  - `C:/Users/Khester Mesa/Documents/learning_modules/.spec/decisions/0001-multi-course-static-architecture.md`
- **Contract**:
  - Run `init_project.py -t "C:/Users/Khester Mesa/Documents/learning_modules" --minimal` so `api.md` and `data-model.md` are excluded.
  - Prune `api.md` and `data-model.md` rows from `.spec/README.md` while keeping `<!-- saw-harness: 2.0.0 -->` in both `.agents/AGENTS.md` and `.spec/README.md`.
  - Populate `.agents/AGENTS.md` strictly with project-specific invariants (zero external runtime dependencies, `file://` compatibility, `learning-module-designer` chunking/Predict cards, zero book/author callbacks in UI, zero emojis, balanced MCQ option lengths, script load order `labs.js` before `app.js`).
  - Document the shared runtime, course routing, `localStorage` isolation keys, and verification commands in `.spec/architecture.md`, `.spec/development.md`, and ADR `0001`.
- **Verification**:
  - Both `.agents/AGENTS.md` and `.spec/README.md` start with `<!-- saw-harness: 2.0.0 -->`, contain zero `> [!TODO]` placeholders for known facts, and omit unused `api.md`/`data-model.md` references.

### Task 2: Shared Runtime Upgrade & Asset Migration to Root
- **Files**:
  - Move `T-SQL Fundamentals/assets/{styles.css,app.js,labs.js}` -> `learning_modules/assets/{styles.css,app.js,labs.js}` (and remove old `T-SQL Fundamentals/assets/` directory).
- **Contract**:
  - **Per-course `localStorage` isolation (`assets/app.js`)**: Resolve storage key dynamically from `document.body.dataset.storageKey` with fallback `"tsql4e_progress_v1"` so existing T-SQL progress is 100% preserved while `Fundamentals of Data Engineering` uses `"fde1e_progress_v1"`.
  - **Dynamic chapter totals (`assets/app.js`)**: Replace hardcoded `/12` in `initHubDashboard()` with `rows.length` so T-SQL reports `X/12` and Data Engineering reports `X/11`.
  - **Root Platform Catalog hydration (`assets/app.js` + `assets/styles.css`)**: Add `initPlatformCatalog()` (`body[data-platform-catalog="true"]`) reading each course card's `data-storage-key`, `data-course-dir`, `data-total-chapters`, and `data-available-units` to render live unit/chapter completion percentages and a smart `Start` / `Resume` link. Style the catalog grid using semantic `<article>` cards with CSS Grid + `subgrid` alignment (`Modern Web Guidance` `card` and `css-layout` patterns).
  - **Generic code copy (`assets/app.js`)**: Support `[data-copy-code]` in addition to `[data-copy-sql]` for non-SQL snippets in future modules.
- **Verification**:
  - `T-SQL Fundamentals/assets/` no longer exists; `learning_modules/assets/` serves both courses without console errors.

### Task 3: Migrate `T-SQL Fundamentals` Relative Paths & Topbar Breadcrumbs
- **Files**:
  - `T-SQL Fundamentals/index.html` (1 file)
  - `T-SQL Fundamentals/chapters/ch01/*.html` through `ch04/*.html` (25 files)
- **Contract**:
  - In `T-SQL Fundamentals/index.html`: update `assets/*` -> `../assets/*`, add `data-storage-key="tsql4e_progress_v1"`, and add a topbar link/breadcrumb back to `../index.html` (`All Courses`).
  - In all 25 chapter/subtopic HTML files: update `../../assets/*` -> `../../../assets/*`, add `data-storage-key="tsql4e_progress_v1"` on `<body>`, and add an `All Courses` link (`../../../index.html`) in the topbar/rail footer while keeping `../../index.html` pointing to the T-SQL Course Hub.
  - Leave `T-SQL Fundamentals/learning-module-designer.skill` untouched unless you want it deleted.
- **Verification**:
  - Automated link checker confirms 0 broken `href`/`src` attributes across all 26 T-SQL HTML files.

### Task 4: Create Root Platform `index.html` & `Fundamentals of Data Engineering` Course Hub
- **Files**:
  - `C:/Users/Khester Mesa/Documents/learning_modules/index.html`
  - `C:/Users/Khester Mesa/Documents/learning_modules/Fundamentals of Data Engineering/index.html`
  - `C:/Users/Khester Mesa/Documents/learning_modules/Fundamentals of Data Engineering/chapters/` (directory)
- **Contract**:
  - `learning_modules/index.html`: Main learning library landing page featuring theme toggle, aggregate study overview, and aligned `<article>` course cards for **T-SQL Fundamentals** (12 modules, 4 active, 11 labs) and **Fundamentals of Data Engineering** (11 modules, ready to author).
  - `Fundamentals of Data Engineering/index.html`: Dedicated Course Hub (`data-page-hub="true"`, `data-storage-key="fde1e_progress_v1"`) mapping all 11 chapters from the source book outline (*1. Data Engineering Described*, *2. The Data Engineering Lifecycle*, *3. Designing Good Data Architecture*, *4. Choosing Technologies Across the Data Engineering Lifecycle*, *5. Data Generation in Source Systems*, *6. Storage*, *7. Ingestion*, *8. Queries, Modeling, and Transformation*, *9. Serving Data for Analytics, Machine Learning, and Reverse ETL*, *10. Security and Privacy*, *11. The Future of Data Engineering*) with module filters, progress meter, and zero book/author callbacks.
- **Verification**:
  - Both hubs render cleanly in light/dark themes, track progress independently in `localStorage`, and link bidirectionally without 404s.

### Task 5: Static & Playwright End-to-End Verification
- **Files**: All HTML, CSS, JS, and `.spec/` files under `learning_modules/`.
- **Contract & Verification**:
  - Static Python audit across all HTML files: 0 broken relative `href`/`src` paths, 0 emojis, 0 book/author callbacks, valid script load order (`labs.js` before `app.js`).
  - Playwright verification over local HTTP (`127.0.0.1`): verify root `index.html` -> `T-SQL Fundamentals/index.html` -> subtopic lesson + interactive lab -> back to `All Courses` -> `Fundamentals of Data Engineering/index.html`, confirm cross-course `localStorage` isolation, `0` console errors, and `0px` horizontal overflow at `1440px` and `375px`, then shut down server and clean up temporary Playwright files.

---

## Edge Cases & Risks

1. **Cross-course `localStorage` collision (`ch01`..`ch11`)**: Mitigated by `data-storage-key` per course (`tsql4e_progress_v1` vs. `fde1e_progress_v1`), preserving existing T-SQL progress while isolating Data Engineering progress. Tested in Playwright by marking a T-SQL unit complete and verifying Data Engineering stays at `0%`.
2. **Spaces in folder names (`T-SQL Fundamentals`, `Fundamentals of Data Engineering`)**: Mitigated by URL-encoding folder segments (`T-SQL%20Fundamentals/index.html`, `Fundamentals%20of%20Data%20Engineering/index.html`) in root `index.html` links while keeping intra-course relative paths (`chapters/ch01/...`, `../../../assets/...`) folder-name agnostic. Tested via static path resolver and Playwright navigation.
3. **Resume URL resolution from root catalog vs. course hub**: `state.lastUrl` stores course-relative paths (`chapters/ch02/01-...html`); `T-SQL Fundamentals/index.html` uses `state.lastUrl` directly, while root `learning_modules/index.html` prefixes each card's `data-course-dir` (`T-SQL%20Fundamentals/` + `state.lastUrl`). Tested in Playwright.

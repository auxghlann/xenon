# Practice Problems and Case Study Projects Template

Use this guide when adding items to `src/practice/` or `src/projects/`. Both surfaces share the single-column 3-tab spec renderer (`src/assets/js/spec-view.js`) and run completely offline with **zero code execution, zero automated grading, and zero leaderboards**.

## 1. Practice vs. Projects Split
| Surface | Location | Storage Key | Layout | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Practice** | `src/practice/` (`problems/index.js` + `problems/<nn>-<slug>.js`) | `xenon_practice_v1` | Filterable table + inline search/sort/filter toolbar (`Match All/Any` popover) + circular solved ring + random picker | Focused single-query SQL or transformation problems |
| **Projects** | `src/projects/` (`catalog/index.js` + `catalog/<nn>-<slug>.js`) | `xenon_projects_v1` | Responsive card grid (no SaaS `Premium` badges, lock icons, or AI banners) + topic tabs + difficulty/status/sort controls | Realistic end-to-end ETL / modeling case studies (`raw -> stg -> dim/fct`) |

Rules for both:
- Broad `topic` values only (`SQL`, `Data Engineering`). Do not use narrow concepts like `Aggregations` or `Datetime` as the topic column (put specific skills in `prerequisites`).
- Never prefix titles with `#`.
- Keep catalog status indicators **read-only**: items become checked only when the learner clicks `Mark solved` inside the problem/project spec view.
- Use plain document titles (`<title>Practice</title>`, `<title>Projects</title>`).
- Keep problems course-agnostic (treat modules as optional prerequisites, never mirror textbook chapters).

## 2. Dataset Sizing Rule
- **Under 20 rows**: embed self-contained copyable DDL + `INSERT INTO` SQL via `inlineSql` (tab label renders as `Schema & Seed SQL`).
- **20+ rows or multi-file sources**: store static `.sql` / `.csv` files under `datasets/` and link them via `datasets[]` (tab label renders as `Schema & Dataset`).

## 3. `spec-view.js` Item Contract
Every lazy-loaded JS module calls `window.LM_PRACTICE.register(...)` or `window.LM_PROJECTS.register(...)` with:
- `id` (slug), `num` (`"01"`, Practice), `title`, `topic`, `difficulty` (`Easy` | `Medium` | `Hard`), `estMinutes`, `summary`, `prerequisites[]`
- `statement`: plain descriptive prose explaining the goal and edge cases (no raw SQL formulas)
- `constraints[]`: explicit business rules
- `inputSchemas[]`: `{ name, note, columns: [{ name, type, desc }] }` (always document schemas clearly)
- `inlineSql` + `inlineSqlLabel` **or** `datasets[]` (`{ label, file, meta }`)
- `outputGrain`: one clear sentence stating table grain
- `outputSchema[]`: `{ col, type, rule }` (for Projects, use Target Table / Role / Contract)
- `expectedResult`: `{ title, cols[], rows[][] }` (exact sample output or ETL reconciliation checkpoints)
- `hints[]`: `{ title, body }` ordered progressively from concept to SQL detail

## 4. Inline Rich-Text Formatting Rule
`formatRichText()` in `src/assets/js/spec-view.js` parses `` `code` ``, `**bold**`, and `*italic*`. Apply it consistently across `statement`, `constraints`, `inputSchemas[].note`, `columns[].desc`, `outputGrain`, `outputSchema[].rule`, and **especially `hints[].body`**:
- Wrap SQL keywords, table/column names, expressions, and literal values in backticks (`` `WHERE` ``, `` `s.status = 'DELIVERED'` ``, `` `NULL` ``).
- Use `**bold**` sparingly for the single critical pitfall or rule in a hint.
- Use `*italic*` for light contrast (*not*, *SQL Server*, *month 0*).
- Do not use em-dashes (`—`) in titles or hints; use `·` or `:`.

## 5. Verification
- Run `python scripts/audit.py` to confirm manifest registration and dataset file resolution.
- Open the new item in Playwright, expand every progressive hint, and verify `<code>`, `<strong>`, and `<em>` elements render with zero raw backticks and zero console errors.

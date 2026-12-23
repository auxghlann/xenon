# Module HTML Templates and Authoring Gate

Use these exact class names and attributes so components wire cleanly to `assessments.css`, `visuals.css`, `app.js`, and `animations.js`. Never invent ad-hoc class names (for example, `.predict-head`, `.predict-opt`, `.svg-figure`, or `.svg-caption`).

## 0. Canonical Intro (`.lede`), Module Overview Pager, and Anti-Leak Rules
Use the same plain, direct voice on every module and lesson across all sessions (matching Modules 1 to 3):
- **Lesson `.lede` (1 to 2 sentences):** State plainly what the lesson introduces or covers. Prefer `"This lesson introduces..."`, `"This lesson covers..."`, or `"Building on Lesson X.Y, this lesson..."`.
  - Good: `This lesson covers how AND, OR, and NOT combine multiple tests in WHERE, how operator precedence changes results without parentheses, and how De Morgan's rules negate filters safely.`
  - Bad: `Real reporting queries rarely return raw transaction rows one by one.` / `Most subtle reporting bugs happen when dates cross a boundary.`
- **Module overview (`index.html`) `.lede` (2 sentences):** State the core topic and what the module builds across its lessons. Keep the Previous pager card pointed to the course catalog (`<a class="pager-card" href="../../index.html"><span class="pager-dir">Course</span><span class="pager-title">All Modules</span></a>`).
- **Zero authoring-rule leaks:** Never mention repo/schema hygiene to learners. Ban phrases like `"so its setup script never collides with earlier modules"`, `"so scripts do not collide"`, `"dedicated table"`, `"fresh tables"`, or `"not worked inside the lessons"`. Just introduce the table naturally (e.g., `"Every example in Module 4 uses the 12-row dbo.StoreSales table below."`).

## 1. Predict Before Checking Card
- **Forward-building placement (mandatory):** Every `.predict-box` must sit **immediately before** the subsection (`<h2>`, worked SQL, diagram, or row-evaluation table) that directly explains and proves the concept it asks about. Never place a `.predict-box` right before `Go deeper`, `Practical Take`, `Conclusion`, or `Quick Check`, and never place it before an unrelated `<h2>`. If a question only recaps content already taught, move it into the `.quick-check` carousel instead.
- **Novel scenario + concept alignment:** Test the **same core concept/misconception** as the upcoming subsection and Quick Check using a **fresh mini-scenario** (different table name, entity, or numbers), never reusing the worked lesson table and never duplicating a Quick Check prompt verbatim. Render compact sample rows via `.table-wrapper.quiz-table-wrap > table.data-table.quiz-data-table` (no inline tuples).
```html
<div class="predict-box" data-predict>
  <div class="predict-kicker">Predict Before Checking</div>
  <p class="predict-prompt">Short question with inline <code>code</code>?</p>
  <div class="predict-options" role="group" aria-label="Descriptive label">
    <button type="button" class="predict-btn" data-predict-opt data-correct="true" data-feedback="Explain why this holds.">Option A</button>
    <button type="button" class="predict-btn" data-predict-opt data-correct="false" data-feedback="Explain why this misconception fails without naming the answer.">Option B</button>
  </div>
  <div class="predict-feedback" data-predict-feedback hidden></div>
</div>
```

## 2. Inline Theme-Aware SVG Diagram
```html
<figure class="diagram-figure">
  <div class="diagram-head">
    <span class="diagram-title">Figure N.M · One-line takeaway</span>
  </div>
  <div class="diagram-canvas">
    <svg class="diagram-svg" viewBox="0 0 760 180" role="img" aria-labelledby="svg-t-nm svg-d-nm">
      <title id="svg-t-nm">Short accessible title</title>
      <desc id="svg-d-nm">One-sentence description of what the diagram shows.</desc>
      <!-- Uniform .svg-box for peers; .svg-seq-1..5 for stages; ok/err strictly for pass/fail.
           Right-align outcome text inside cards with text-anchor="end" to prevent overlap. -->
    </svg>
  </div>
  <figcaption class="diagram-caption">Interpret the visual instead of repeating its labels.</figcaption>
</figure>
```
Verify `<text>` bounding boxes (`getBBox()`) fit inside `viewBox` with zero clipping.

## 3. Step-Through Animation (`[data-anim]`)
- Load `assets/js/animations.js` followed by the course's `../../animations.js` after `app.js`.
- Register animations via `window.LM.anims.register("anim-<course>-<id>", { title, viewBox, svgBody, phasePrefix, phaseCount, steps })`.
- Mount with `<div data-anim="anim-<course>-<id>"></div>`. Mark dynamic `<text>` nodes with `data-dyn`.

## 4. Quick Check Carousel and Knowledge Check Cards
- Lesson Quick Check (`section.quick-check`): include `.quick-check-head`, `[data-qc-score]`, 2 `.quiz-card.qc-card` items, and `.quiz-summary-bar` with `[data-qc-grade]` (renders icon + `Check` label via `app.js`) and `[data-qc-reset]` (icon-only).
- Module Knowledge Check (`[data-quiz-grade]`): place icon + `Check` label on the primary grade button and icon-only `i-reset` on `[data-quiz-reset]`.
- Mix predict-output MCQs, click-to-fill code blanks (`data-quiz-type="fill"` with `.fill-code`, `.fill-slot[data-answer]`, `.fill-bank`, `.fill-chip[data-token]`), and drag-to-reorder lines (`data-quiz-type="reorder"` with `ol.reorder-list[data-reorder-list] > li.reorder-item[data-order]`).
- Attach non-spoiler `data-feedback` to every incorrect `.quiz-option`.

## 5. Conclusion and Key Terms
Place formal definitions strictly inside `.subtopic-conclusion`, never mid-body:
```html
<div class="subtopic-conclusion">
  <h2>Conclusion</h2>
  <p>Plain recap of the concept.</p>
  <p>Smooth bridge sentence to the next lesson.</p>
  <details class="disclosure is-key-terms">
    <summary>Key terms</summary>
    <div class="disclosure-body">
      <ul><li><strong>Term</strong>: Concise definition.</li></ul>
    </div>
  </details>
</div>
```

## 6. Depth, Pacing, and Accuracy Gate
- **Do not shy away from explaining things:** Balance technical depth, plain English, and length. Whenever introducing a new keyword, operator, or technical concept, define it clearly and explain *why* it works before showing edge cases or traps.
- **Hard anti-cramming cap:** One lesson covers one core concept or one tight family of 3 to 5 closely related keywords/functions. If a lesson covers 3 unrelated features (such as `APPLY`, Views, and TVFs) or 8+ functions, **split it into multiple lessons** so every topic gets its own worked example, output table, and unhurried explanation.
- **Complete worked outputs + intermediate row-evaluation tables:** Never show a query without its result table (compact 4 to 5 row preview with `...`, or full table for tiny exact outputs). Include **intermediate row-evaluation tables** whenever compound predicates, `NULL` skipping, `GROUP BY` bucketing, `HAVING` vs `WHERE`, joins, `NOT IN`/`EXISTS`, or window frames transform rows.
- **Novel-scenario Quick Checks and Knowledge Checks:** Never reuse the exact sample table, rows, numbers, or predicates already worked in the lesson body. Introduce a fresh mini-table or new scenario inside the question so retrieval tests real transfer of understanding, and render sample rows as compact HTML tables (`.table-wrapper.quiz-table-wrap > table.data-table.quiz-data-table`), never inline `(1, 'A', ...)` tuples. (Do not announce `"on six fresh tables"` in the `.lede`; simply say what concepts the Knowledge Check tests.)
- Drop optional `Go deeper` disclosures that add trivia without supporting a lesson objective.
- Give each rebuilt module a **distinct sample table name** (for example, `dbo.Orders`, `dbo.Shipments`) so copy-paste DDL scripts never collide in one database.
- Run and verify every example query, novel-scenario question, and distractor row count in SQLite (or the target SQL engine) before writing HTML. Note dialect differences explicitly where SQLite differs from SQL Server.
- Never include `<footer class="colophon">` or em-dashes (`—`).

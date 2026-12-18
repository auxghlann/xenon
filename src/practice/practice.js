/* xenon Practice Workbench Controller (Option A: Catalog Table + Linear Spec)
 * Zero code execution, zero test runner, zero leaderboards.
 * Isolated persistence under xenon_practice_v1 (solved status only).
 */
(function () {
  "use strict";

  const PRACTICE = window.LM_PRACTICE;
  const LM = window.LM;
  if (!PRACTICE || !LM) return;

  const PROBLEMS = PRACTICE.problems;
  const STORAGE_KEY = PRACTICE.storageKey || "xenon_practice_v1";
  const esc = LM.escapeHtml;

  const filters = {
    search: "",
    format: "all",
    topic: "all",
    difficulty: "all",
    status: "all"
  };

  /* ------------------------------------------------------------------
   * 1. Isolated Solved-State Persistence
   * ------------------------------------------------------------------ */
  function loadSolved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed.solved === "object" && parsed.solved ? parsed.solved : {};
    } catch {
      return {};
    }
  }

  let solvedMap = loadSolved();

  function saveSolved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ solved: solvedMap }));
    } catch {
      /* Storage blocked; keep solved state in memory */
    }
  }

  function isSolved(id) {
    return Boolean(solvedMap[id]);
  }

  function toggleSolved(id) {
    if (solvedMap[id]) delete solvedMap[id];
    else solvedMap[id] = true;
    saveSolved();
  }

  function solvedCount() {
    return PROBLEMS.filter((p) => isSolved(p.id)).length;
  }

  /* ------------------------------------------------------------------
   * 2. Route Resolution (#slug or ?p=slug; file:// & HTTP safe)
   * ------------------------------------------------------------------ */
  function getActiveProblemId() {
    const hash = (window.location.hash || "").replace(/^#/, "").trim();
    if (hash && PROBLEMS.some((p) => p.id === hash)) return hash;
    try {
      const q = new URLSearchParams(window.location.search).get("p");
      if (q && PROBLEMS.some((p) => p.id === q)) return q;
    } catch {
      /* Ignore URL parsing fallback */
    }
    return null;
  }

  function navigateTo(problemId) {
    if (problemId) {
      window.location.hash = problemId;
    } else if (window.location.hash) {
      try {
        window.history.pushState(null, "", window.location.pathname + window.location.search);
        render();
      } catch {
        window.location.hash = "";
      }
    } else if (window.location.search.includes("p=")) {
      window.location.href = "index.html";
    } else {
      render();
    }
  }

  /* ------------------------------------------------------------------
   * 3. Helpers & Shared Fragments
   * ------------------------------------------------------------------ */
  function diffClass(diff) {
    return diff === "Easy" ? "is-easy" : diff === "Medium" ? "is-medium" : "is-hard";
  }

  function uniqueTopics() {
    return Array.from(new Set(PROBLEMS.map((p) => p.topic)));
  }

  function filteredProblems() {
    const q = filters.search.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      if (filters.format !== "all" && p.format !== filters.format) return false;
      if (filters.topic !== "all" && p.topic !== filters.topic) return false;
      if (filters.difficulty !== "all" && p.difficulty !== filters.difficulty) return false;
      if (filters.status === "solved" && !isSolved(p.id)) return false;
      if (filters.status === "unsolved" && isSolved(p.id)) return false;
      if (q) {
        const hay = `${p.num} ${p.title} ${p.summary} ${p.topic} ${p.format} ${(p.prerequisites || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function setBreadcrumb(problem) {
    const slot = document.getElementById("practice-breadcrumb-slot");
    if (!slot) return;
    if (!problem) {
      slot.innerHTML = "";
      return;
    }
    slot.innerHTML = LM.breadcrumbBarHtml(
      [
        { label: "Practice", href: "index.html" },
        { label: `${problem.num}. ${problem.title}` }
      ],
      true
    );
    const backLink = slot.querySelector('a[href="index.html"]');
    if (backLink) {
      backLink.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(null);
      });
    }
  }

  /* ------------------------------------------------------------------
   * 4. Catalog Table View (Option A)
   * ------------------------------------------------------------------ */
  function renderCatalog(main) {
    setBreadcrumb(null);
    document.title = "Practice — xenon";
    main.className = "hub-main";

    const solved = solvedCount();
    const pct = PROBLEMS.length ? Math.round((solved / PROBLEMS.length) * 100) : 0;
    const topics = uniqueTopics();
    const list = filteredProblems();

    main.innerHTML = `
      <section class="hub-hero" aria-labelledby="practice-title">
        <div class="hub-hero-top">
          <div class="hub-hero-copy">
            <h1 id="practice-title">Practice</h1>
            <p class="lede">Query problems and data engineering case studies designed for your own local SQL and ETL tools.</p>
          </div>
          <div class="hub-progress-card">
            <div class="hub-progress-head">
              <strong>Progress</strong>
              <span>${solved}/${PROBLEMS.length} solved &middot; ${pct}%</span>
            </div>
            <div class="meter-track" aria-hidden="true">
              <div class="meter-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
      </section>

      <div class="practice-filters" role="region" aria-label="Filter practice problems">
        <input type="search" class="practice-search" data-filter="search" placeholder="Search problems, topics, skills..." value="${esc(filters.search)}" aria-label="Search problems">
        <select class="practice-select" data-filter="format" aria-label="Filter by format">
          <option value="all"${filters.format === "all" ? " selected" : ""}>All Formats</option>
          <option value="Query"${filters.format === "Query" ? " selected" : ""}>Query</option>
          <option value="Case Study"${filters.format === "Case Study" ? " selected" : ""}>Case Study</option>
        </select>
        <select class="practice-select" data-filter="topic" aria-label="Filter by topic">
          <option value="all"${filters.topic === "all" ? " selected" : ""}>All Topics</option>
          ${topics.map((t) => `<option value="${esc(t)}"${filters.topic === t ? " selected" : ""}>${esc(t)}</option>`).join("")}
        </select>
        <select class="practice-select" data-filter="difficulty" aria-label="Filter by difficulty">
          <option value="all"${filters.difficulty === "all" ? " selected" : ""}>All Levels</option>
          <option value="Easy"${filters.difficulty === "Easy" ? " selected" : ""}>Easy</option>
          <option value="Medium"${filters.difficulty === "Medium" ? " selected" : ""}>Medium</option>
          <option value="Hard"${filters.difficulty === "Hard" ? " selected" : ""}>Hard</option>
        </select>
        <select class="practice-select" data-filter="status" aria-label="Filter by status">
          <option value="all"${filters.status === "all" ? " selected" : ""}>All Status</option>
          <option value="unsolved"${filters.status === "unsolved" ? " selected" : ""}>Unsolved</option>
          <option value="solved"${filters.status === "solved" ? " selected" : ""}>Solved</option>
        </select>
      </div>

      ${list.length ? `
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th class="practice-status-col">Status</th>
                <th>Problem</th>
                <th>Format</th>
                <th>Topic</th>
                <th>Difficulty</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((p) => {
                const done = isSolved(p.id);
                const statusText = done ? "Solved" : "Unsolved";
                return `
                  <tr class="practice-row" data-open-id="${esc(p.id)}">
                    <td class="practice-status-cell">
                      <span class="practice-status-indicator${done ? " is-checked" : ""}" role="img" aria-label="${statusText}" title="${statusText}">
                        <svg class="practice-check-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#${done ? "i-check" : "i-circle"}"/></svg>
                      </span>
                    </td>
                    <td>
                      <a class="practice-title-link" href="#${esc(p.id)}" data-open-link="${esc(p.id)}">${esc(p.num)}. ${esc(p.title)}</a>
                      <div class="practice-row-sub">${esc(p.summary)}</div>
                    </td>
                    <td><span class="practice-badge${p.format === "Case Study" ? " is-case" : ""}">${esc(p.format)}</span></td>
                    <td>${esc(p.topic)}</td>
                    <td><span class="practice-badge ${diffClass(p.difficulty)}">${esc(p.difficulty)}</span></td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>` : `<div class="practice-empty">No problems match the current filters.</div>`}
    `;

    bindCatalogEvents(main);
  }

  function bindCatalogEvents(main) {
    main.querySelectorAll("[data-filter]").forEach((el) => {
      const ev = el.tagName === "INPUT" ? "input" : "change";
      el.addEventListener(ev, () => {
        filters[el.dataset.filter] = el.value;
        renderCatalog(main);
        if (el.tagName === "INPUT") {
          const next = main.querySelector('[data-filter="search"]');
          if (next) {
            next.focus();
            next.selectionStart = next.selectionEnd = next.value.length;
          }
        }
      });
    });

    main.querySelectorAll("[data-open-id]").forEach((row) => {
      row.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        navigateTo(row.dataset.openId);
      });
    });
  }

  /* ------------------------------------------------------------------
   * 5. Two-Column Sticky Spec View
   * ------------------------------------------------------------------ */
  function renderInlineSqlSection(p) {
    if (p.datasetMode !== "inline" || !p.inlineSql) return "";
    return `
      <section class="practice-section" id="sql-seed" aria-labelledby="sec-seed">
        <h2 id="sec-seed">Input Schema &amp; Seed SQL</h2>
        <p class="practice-note">Copy and run this self-contained DDL and seed script in your local SQL engine (SQL Server, PostgreSQL, DuckDB, or SQLite).</p>
        <figure class="code-figure">
          <div class="code-header">
            <span class="code-label">${esc(p.inlineSqlLabel || "SQL Seed")}</span>
            <button type="button" class="btn btn-sm" data-copy-sql>Copy SQL</button>
          </div>
          <pre><code class="lang-tsql">${esc(p.inlineSql)}</code></pre>
        </figure>
      </section>`;
  }

  function renderStickyContract(p, done, isCase) {
    let datasetHtml = "";
    if (p.datasets && p.datasets.length) {
      const metaSummary = p.datasets.map((d) => `${d.label.replace(/^Download\s+/i, "")} (${d.meta})`).join(" · ");
      datasetHtml += `
        <h3 class="practice-contract-subhead">Dataset Files</h3>
        <p class="practice-dl-meta-list">${esc(metaSummary)}</p>
        <div class="practice-dl-actions">
          ${p.datasets.map((d) => `<a class="btn btn-primary btn-sm" href="${esc(d.file)}" download>${esc(d.label)}</a>`).join("")}
        </div>`;
    } else if (p.datasetMode === "inline") {
      datasetHtml += `
        <h3 class="practice-contract-subhead">Dataset</h3>
        <p class="practice-dl-meta-list">${esc(p.inlineSqlLabel || p.datasetLabel)}</p>
        <div class="practice-dl-actions">
          <a class="btn btn-sm" href="#sql-seed" data-scroll-seed>Jump to SQL Seed</a>
        </div>`;
    }

    let inputHtml = "";
    if (p.inputSchemas && p.inputSchemas.length) {
      inputHtml = `
        <h3 class="practice-contract-subhead">Input Tables</h3>
        ${p.inputSchemas.map((s) => `
          <div class="practice-schema-card">
            <h4>${esc(s.name)}</h4>
            <div class="practice-schema-cols"><code>${esc(s.cols)}</code></div>
            ${s.note ? `<p class="practice-schema-note">${esc(s.note)}</p>` : ""}
          </div>`).join("")}`;
    }

    return `
      <aside class="practice-sticky-col" aria-label="Dataset and output contract">
        <div class="practice-contract-box">
          <div class="practice-contract-head">
            <strong>Artifacts &amp; Contract</strong>
            <button type="button" class="btn btn-sm practice-solve-btn${done ? " is-solved" : ""}" data-toggle-solve="${esc(p.id)}" aria-pressed="${done ? "true" : "false"}">
              ${done ? "Solved" : "Mark as Solved"}
            </button>
          </div>
          ${datasetHtml}
          ${inputHtml}
          <h3 class="practice-contract-subhead">${isCase ? "Target Model Contract" : "Expected Output Schema"}</h3>
          <p class="practice-note" style="font-size:0.8rem"><strong>Grain:</strong> ${esc(p.outputGrain)}</p>
          <div class="table-wrapper practice-contract-table">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${isCase ? "Target Table" : "Column"}</th>
                  <th>Contract / Rule</th>
                </tr>
              </thead>
              <tbody>
                ${p.outputSchema.map((o) => `
                  <tr>
                    <td>
                      <code>${esc(o.col)}</code>
                      <div class="practice-contract-type">${esc(o.type)}</div>
                    </td>
                    <td>${esc(o.rule)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </aside>`;
  }

  function renderDetail(main, problem) {
    setBreadcrumb(problem);
    document.title = `${problem.num}. ${problem.title} — Practice — xenon`;
    main.className = "practice-spec";

    const done = isSolved(problem.id);
    const idx = PROBLEMS.findIndex((x) => x.id === problem.id);
    const prev = idx > 0 ? PROBLEMS[idx - 1] : null;
    const next = idx >= 0 && idx < PROBLEMS.length - 1 ? PROBLEMS[idx + 1] : null;
    const isCase = problem.format === "Case Study";

    main.innerHTML = `
      <div class="practice-two-col">
        <div class="practice-main-col">
          <header class="practice-spec-head">
            <h1>${esc(problem.num)}. ${esc(problem.title)}</h1>
            <div class="practice-meta-row">
              <span class="practice-badge${isCase ? " is-case" : ""}">${esc(problem.format)}</span>
              <span class="practice-badge">${esc(problem.topic)}</span>
              <span class="practice-badge ${diffClass(problem.difficulty)}">${esc(problem.difficulty)}</span>
            </div>
            ${problem.prerequisites && problem.prerequisites.length ? `
              <div class="practice-prereq-list">
                <span>Prerequisites:</span>
                ${problem.prerequisites.map((pr) => `<span class="practice-badge">${esc(pr)}</span>`).join("")}
              </div>` : ""}
          </header>

          <section class="practice-section" aria-labelledby="sec-statement">
            <h2 id="sec-statement">Problem Statement</h2>
            <p>${esc(problem.statement)}</p>
            <ul>
              ${problem.constraints.map((c) => `<li>${esc(c)}</li>`).join("")}
            </ul>
          </section>

          ${renderInlineSqlSection(problem)}

          ${problem.expectedResult ? `
            <section class="practice-section" aria-labelledby="sec-expected">
              <h2 id="sec-expected">${esc(problem.expectedResult.title)}</h2>
              <div class="table-wrapper">
                <table class="data-table">
                  <thead>
                    <tr>${problem.expectedResult.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
                  </thead>
                  <tbody>
                    ${problem.expectedResult.rows.map((r) => `
                      <tr>${r.map((v) => `<td>${isCase ? esc(v) : `<code>${esc(v)}</code>`}</td>`).join("")}</tr>`).join("")}
                  </tbody>
                </table>
              </div>
            </section>` : ""}

          <section class="practice-section" aria-labelledby="sec-hints">
            <h2 id="sec-hints">Progressive Hints</h2>
            <div class="practice-hints">
              ${problem.hints.map((h) => `
                <details class="disclosure">
                  <summary>${esc(h.title)}</summary>
                  <div class="disclosure-body"><p>${esc(h.body)}</p></div>
                </details>`).join("")}
            </div>
          </section>
        </div>

        ${renderStickyContract(problem, done, isCase)}
      </div>

      <nav class="unit-pager" aria-label="Problem navigation">
        ${prev
          ? `<a class="pager-card is-prev" href="#${esc(prev.id)}">
               <span class="pager-dir">Previous problem</span>
               <span class="pager-title">${esc(prev.num)}. ${esc(prev.title)}</span>
             </a>`
          : `<a class="pager-card is-prev" href="index.html" data-back-catalog>
               <span class="pager-dir">Catalog</span>
               <span class="pager-title">All Practice Problems</span>
             </a>`}
        ${next
          ? `<a class="pager-card is-next" href="#${esc(next.id)}">
               <span class="pager-dir">Next problem</span>
               <span class="pager-title">${esc(next.num)}. ${esc(next.title)}</span>
             </a>`
          : `<a class="pager-card is-next" href="index.html" data-back-catalog>
               <span class="pager-dir">Catalog</span>
               <span class="pager-title">Back to Practice Catalog</span>
             </a>`}
      </nav>
    `;

    // Highlight inline SQL seed & wire Copy button via shared platform runtime
    if (LM.initCodeBlocks) LM.initCodeBlocks(main);

    const solveBtn = main.querySelector("[data-toggle-solve]");
    if (solveBtn) {
      solveBtn.addEventListener("click", () => {
        toggleSolved(problem.id);
        renderDetail(main, problem);
      });
    }

    const scrollSeed = main.querySelector("[data-scroll-seed]");
    if (scrollSeed) {
      scrollSeed.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById("sql-seed");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    main.querySelectorAll("[data-back-catalog]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(null);
      });
    });
  }

  /* ------------------------------------------------------------------
   * 6. Render Entry & History Listeners
   * ------------------------------------------------------------------ */
  function render() {
    const main = document.getElementById("main-content");
    if (!main) return;
    const activeId = getActiveProblemId();
    const problem = activeId ? PROBLEMS.find((p) => p.id === activeId) : null;
    if (problem) {
      renderDetail(main, problem);
      window.scrollTo(0, 0);
    } else {
      renderCatalog(main);
    }
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("popstate", render);
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      solvedMap = loadSolved();
      render();
    }
  });

  document.addEventListener("DOMContentLoaded", render);
})();

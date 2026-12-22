/* Shared Single-Column 3-Tab Spec Renderer (Practice + Projects)
 * Zero code execution, zero external dependencies, offline file:// compatible.
 */
(function () {
  "use strict";

  function getLM() {
    return window.LM || {};
  }

  function esc(str) {
    return getLM().escapeHtml ? getLM().escapeHtml(str) : String(str);
  }

  function formatRichText(str) {
    const codeSpans = [];
    const escaped = esc(str).replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeSpans.push(`<code>${code}</code>`) - 1;
      return `\u0000CODE${idx}\u0000`;
    });
    const formatted = escaped
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return formatted.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)]);
  }

  function renderSchemaTabPanel(p) {
    let html = "";
    if (p.datasets && p.datasets.length) {
      const metaSummary = p.datasets.map((d) => `${d.label.replace(/^Download\s+/i, "")} (${d.meta})`).join(" · ");
      html += `
        <div class="practice-dl-banner">
          <div>
            <strong>Dataset Files</strong>
            <div class="practice-dl-meta-list" style="margin:0.15rem 0 0">${esc(metaSummary)}</div>
          </div>
          <div class="practice-dl-actions" style="margin:0">
            ${p.datasets.map((d) => `<a class="btn btn-primary btn-sm" href="${esc(d.file)}" download>${esc(d.label)}</a>`).join("")}
          </div>
        </div>`;
    }

    if (p.inputSchemas && p.inputSchemas.length) {
      html += `<h2 class="practice-subhead" style="margin-top:0">Schema Documentation</h2>`;
      html += p.inputSchemas.map((s) => `
        <div class="practice-schema-block">
          <h3 class="practice-schema-title">${esc(s.name)}</h3>
          ${s.note ? `<p class="practice-note">${formatRichText(s.note)}</p>` : ""}
          ${s.columns && s.columns.length ? `
            <div class="table-wrapper" style="margin-block:0">
              <table class="data-table">
                <thead>
                  <tr><th>Column</th><th>Type</th><th>Description</th></tr>
                </thead>
                <tbody>
                  ${s.columns.map((c) => `
                    <tr>
                      <td><code>${esc(c.name)}</code></td>
                      <td><code>${esc(c.type)}</code></td>
                      <td>${formatRichText(c.desc)}</td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>` : ""}
        </div>`).join("");
    }

    if (p.inlineSql) {
      html += `
        <h2 class="practice-subhead">Seed SQL</h2>
        <p class="practice-note">Copy and run this self-contained DDL and seed script in your local SQL engine.</p>
        <figure class="code-figure" style="margin-block:0">
          <div class="code-header">
            <span class="code-label">${esc(p.inlineSqlLabel || "SQL Seed")}</span>
            <button type="button" class="btn btn-sm" data-copy-sql aria-label="Copy SQL" title="Copy SQL"></button>
          </div>
          <pre><code class="lang-tsql">${esc(p.inlineSql)}</code></pre>
        </figure>`;
    }
    return html;
  }

  function renderOutputTabPanel(p, isCase) {
    let html = `
      <h2 class="practice-subhead" style="margin-top:0">${isCase ? "Target Model Contract" : "Expected Output Schema"}</h2>
      <p class="practice-note"><strong>Grain:</strong> ${formatRichText(p.outputGrain)}</p>
      <div class="table-wrapper" style="margin-block:0 var(--sp-6)">
        <table class="data-table">
          <thead>
            <tr>
              <th>${isCase ? "Target Table" : "Column"}</th>
              <th>${isCase ? "Role" : "Type"}</th>
              <th>Contract / Rule</th>
            </tr>
          </thead>
          <tbody>
            ${p.outputSchema.map((o) => `
              <tr>
                <td><code>${esc(o.col)}</code></td>
                <td><code>${esc(o.type)}</code></td>
                <td>${formatRichText(o.rule)}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;

    if (p.expectedResult) {
      html += `
        <h2 class="practice-subhead">${esc(p.expectedResult.title)}</h2>
        <p class="practice-note">${isCase ? "Verify your local ETL pipeline output against these checkpoints." : "Your query should reproduce these exact rows and ordering."}</p>
        <div class="table-wrapper" style="margin-block:0">
          <table class="data-table">
            <thead>
              <tr>${p.expectedResult.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${p.expectedResult.rows.map((r) => `
                <tr>${r.map((v) => `<td>${isCase ? formatRichText(v) : `<code>${esc(v)}</code>`}</td>`).join("")}</tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    }
    return html;
  }

  function renderSpec(main, item, opts) {
    const LM = getLM();
    const list = opts.items || [];
    const isCase = Boolean(opts.isProject || item.format === "Case Study");
    const noun = isCase ? "project" : "problem";
    const backLabel = isCase ? "Projects" : "Practice";
    const done = Boolean(opts.isSolved(item.id));
    const idx = list.findIndex((x) => x.id === item.id);
    const prev = idx > 0 ? list[idx - 1] : null;
    const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    const schemaTabLabel = item.inlineSql ? "Schema & Seed SQL" : "Schema & Dataset";
    const titlePrefix = item.num ? `${item.num}. ` : "";

    document.title = `${titlePrefix}${item.title} — ${backLabel} — xenon`;
    main.className = "practice-spec";

    const slot = document.getElementById(opts.breadcrumbSlotId);
    if (slot && LM.breadcrumbBarHtml) {
      slot.innerHTML = LM.breadcrumbBarHtml([{ label: backLabel, href: "#" }, { label: `${titlePrefix}${item.title}` }], true);
    }

    main.innerHTML = `
      <header class="practice-spec-head">
        <div>
          <h1>${esc(titlePrefix)}${esc(item.title)}</h1>
          <div class="practice-meta-row">
            <span class="practice-badge">${esc(item.topic)}</span>
            <span class="practice-badge is-${item.difficulty.toLowerCase()}">${esc(item.difficulty)}</span>
            ${item.estMinutes ? `<span class="practice-badge">~${esc(item.estMinutes)} min</span>` : ""}
          </div>
          ${item.prerequisites && item.prerequisites.length ? `
            <div class="practice-prereq-list">
              <span>Skills:</span>
              ${item.prerequisites.map((pr) => `<span class="practice-badge">${esc(pr)}</span>`).join("")}
            </div>` : ""}
        </div>
        <button type="button" class="btn btn-sm practice-solve-btn${done ? " is-solved" : ""}" data-toggle-solve aria-pressed="${done ? "true" : "false"}">
          ${LM.iconUse ? LM.iconUse(done ? "i-check" : "i-circle", "ui-icon-sm") : ""}<span>${done ? "Solved" : "Mark solved"}</span>
        </button>
      </header>

      <div class="tabs practice-tabs">
        <div class="tablist" role="tablist" aria-label="${backLabel} sections">
          <button type="button" id="tab-statement" role="tab" aria-selected="true" aria-controls="panel-statement">Problem Statement</button>
          <button type="button" id="tab-schema" role="tab" aria-selected="false" aria-controls="panel-schema">${schemaTabLabel}</button>
          <button type="button" id="tab-output" role="tab" aria-selected="false" aria-controls="panel-output">Expected Output</button>
        </div>
        <div class="tab-panels">
          <section id="panel-statement" role="tabpanel" aria-labelledby="tab-statement" class="practice-tab-panel">
            <div class="practice-prose">
              <p>${formatRichText(item.statement)}</p>
              <h2 class="practice-subhead">Requirements</h2>
              <ul>
                ${item.constraints.map((c) => `<li>${formatRichText(c)}</li>`).join("")}
              </ul>
            </div>
            <div class="practice-hints-block">
              <h2 class="practice-subhead">Progressive Hints</h2>
              <div class="practice-hints">
                ${item.hints.map((h) => `
                  <details class="disclosure">
                    <summary>${esc(h.title)}</summary>
                    <div class="disclosure-body"><p>${formatRichText(h.body)}</p></div>
                  </details>`).join("")}
              </div>
            </div>
          </section>

          <section id="panel-schema" role="tabpanel" aria-labelledby="tab-schema" class="practice-tab-panel" hidden="until-found">
            ${renderSchemaTabPanel(item)}
          </section>

          <section id="panel-output" role="tabpanel" aria-labelledby="tab-output" class="practice-tab-panel" hidden="until-found">
            ${renderOutputTabPanel(item, isCase)}
          </section>
        </div>
      </div>

      <nav class="unit-pager" aria-label="${backLabel} navigation">
        ${prev
          ? `<a class="pager-card is-prev" href="#${esc(prev.id)}"><span class="pager-dir">Previous ${noun}</span><span class="pager-title">${esc(prev.num ? prev.num + ". " : "")}${esc(prev.title)}</span></a>`
          : `<a class="pager-card is-prev" href="#"><span class="pager-dir">${backLabel}</span><span class="pager-title">All ${backLabel}</span></a>`}
        ${next
          ? `<a class="pager-card is-next" href="#${esc(next.id)}"><span class="pager-dir">Next ${noun}</span><span class="pager-title">${esc(next.num ? next.num + ". " : "")}${esc(next.title)}</span></a>`
          : `<a class="pager-card is-next" href="#"><span class="pager-dir">${backLabel}</span><span class="pager-title">Back to ${backLabel}</span></a>`}
      </nav>
    `;

    if (LM.initTabs) LM.initTabs(main);
    if (LM.initCodeBlocks) LM.initCodeBlocks(main);

    const solveBtn = main.querySelector("[data-toggle-solve]");
    if (solveBtn) {
      solveBtn.addEventListener("click", () => {
        const nowSolved = opts.onToggleSolved(item.id);
        solveBtn.classList.toggle("is-solved", nowSolved);
        solveBtn.setAttribute("aria-pressed", nowSolved ? "true" : "false");
        solveBtn.innerHTML = `${LM.iconUse ? LM.iconUse(nowSolved ? "i-check" : "i-circle", "ui-icon-sm") : ""}<span>${nowSolved ? "Solved" : "Mark solved"}</span>`;
      });
    }
  }

  window.LM_SPEC = { renderSpec, formatRichText };
})();

/* xenon Practice Workbench Controller (Query Problems Only)
 * Inline search/sort/filter toolbar + circular solved ring + random picker.
 * Isolated persistence under xenon_practice_v1.
 */
(function () {
  "use strict";

  const PRACTICE = window.LM_PRACTICE;
  const LM = window.LM;
  const SPEC = window.LM_SPEC;
  if (!PRACTICE || !LM || !SPEC) return;

  const PROBLEMS = PRACTICE.catalog || [];
  const STORAGE_KEY = PRACTICE.storageKey || "xenon_practice_v1";
  const esc = LM.escapeHtml;
  let renderToken = 0;
  let openPopover = null; // "filter" | "sort" | null

  const DIFF_RANK = { Easy: 1, Medium: 2, Hard: 3 };

  const state = {
    search: "",
    matchMode: "all", // "all" | "any"
    sort: "num-asc", // "num-asc" | "title-asc" | "diff-asc" | "diff-desc" | "status"
    rules: {
      status: { op: "is", value: "" },
      difficulty: { op: "is", value: "" },
      topic: { op: "is", value: "" }
    }
  };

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
    } catch { /* ignore */ }
  }

  function activeRuleCount() {
    return Object.values(state.rules).filter((r) => Boolean(r.value)).length;
  }

  function evalRule(key, rule, p, done) {
    if (!rule.value) return null;
    let actual = "";
    if (key === "status") actual = done ? "solved" : "unsolved";
    else if (key === "difficulty") actual = p.difficulty;
    else if (key === "topic") actual = p.topic;
    const eq = actual.toLowerCase() === rule.value.toLowerCase();
    return rule.op === "is_not" ? !eq : eq;
  }

  function getFilteredAndSorted() {
    const q = state.search.trim().toLowerCase();
    const list = PROBLEMS.filter((p) => {
      const done = Boolean(solvedMap[p.id]);
      if (q) {
        const hay = `${p.num} ${p.title} ${p.summary} ${p.topic} ${(p.prerequisites || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const checks = Object.entries(state.rules)
        .map(([k, r]) => evalRule(k, r, p, done))
        .filter((v) => v !== null);
      if (!checks.length) return true;
      return state.matchMode === "any" ? checks.some(Boolean) : checks.every(Boolean);
    });

    list.sort((a, b) => {
      if (state.sort === "title-asc") return a.title.localeCompare(b.title);
      if (state.sort === "diff-asc") return (DIFF_RANK[a.difficulty] || 0) - (DIFF_RANK[b.difficulty] || 0);
      if (state.sort === "diff-desc") return (DIFF_RANK[b.difficulty] || 0) - (DIFF_RANK[a.difficulty] || 0);
      if (state.sort === "status") return Number(Boolean(solvedMap[b.id])) - Number(Boolean(solvedMap[a.id]));
      return Number(a.num) - Number(b.num);
    });
    return list;
  }

  function clearBreadcrumb() {
    const slot = document.getElementById("practice-breadcrumb-slot");
    if (slot) slot.innerHTML = "";
  }

  function popoverHtml(topics) {
    const ruleRow = (key, label, iconId, options) => {
      const r = state.rules[key];
      return `
        <div class="pf-row">
          <span class="pf-label">${LM.iconUse(iconId, "ui-icon-sm")}<span>${label}</span></span>
          <select class="pf-op" data-rule-op="${key}" aria-label="${label} operator">
            <option value="is"${r.op === "is" ? " selected" : ""}>is</option>
            <option value="is_not"${r.op === "is_not" ? " selected" : ""}>is not</option>
          </select>
          <select class="pf-val" data-rule-val="${key}" aria-label="${label} value">
            <option value="">Any</option>
            ${options.map((o) => `<option value="${esc(o.value)}"${r.value === o.value ? " selected" : ""}>${esc(o.label)}</option>`).join("")}
          </select>
        </div>`;
    };

    return `
      <div class="pf-popover" data-popover="filter" role="dialog" aria-label="Filter problems">
        <div class="pf-head">
          <span>Match</span>
          <select class="pf-op" data-match-mode aria-label="Match mode">
            <option value="all"${state.matchMode === "all" ? " selected" : ""}>All</option>
            <option value="any"${state.matchMode === "any" ? " selected" : ""}>Any</option>
          </select>
          <span>filters below</span>
        </div>
        <div class="pf-body">
          ${ruleRow("status", "Status", "i-check", [
            { value: "unsolved", label: "Unsolved" },
            { value: "solved", label: "Solved" }
          ])}
          ${ruleRow("difficulty", "Difficulty", "i-layers", [
            { value: "Easy", label: "Easy" },
            { value: "Medium", label: "Medium" },
            { value: "Hard", label: "Hard" }
          ])}
          ${ruleRow("topic", "Topic", "i-database", topics.map((t) => ({ value: t, label: t })))}
        </div>
        <div class="pf-foot">
          <button type="button" class="btn btn-ghost btn-sm" data-filter-reset>
            ${LM.iconUse("i-reset", "ui-icon-sm")}<span>Reset</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm" data-popover-close>Done</button>
        </div>
      </div>`;
  }

  function sortPopoverHtml() {
    const opts = [
      ["num-asc", "Default order"],
      ["title-asc", "Title (A-Z)"],
      ["diff-asc", "Difficulty (Easy first)"],
      ["diff-desc", "Difficulty (Hard first)"],
      ["status", "Solved first"]
    ];
    return `
      <div class="pf-popover is-compact" data-popover="sort" role="menu" aria-label="Sort problems">
        ${opts.map(([v, label]) => `
          <button type="button" class="pf-sort-opt${state.sort === v ? " is-active" : ""}" data-sort-val="${v}" role="menuitemradio" aria-checked="${state.sort === v}">
            <span>${label}</span>
            ${state.sort === v ? LM.iconUse("i-check-sm", "ui-icon-sm") : ""}
          </button>`).join("")}
      </div>`;
  }

  function renderCatalog(main) {
    clearBreadcrumb();
    document.title = "Practice";
    main.className = "hub-main";

    const solved = PROBLEMS.filter((p) => solvedMap[p.id]).length;
    const pct = PROBLEMS.length ? Math.round((solved / PROBLEMS.length) * 100) : 0;
    const topics = Array.from(new Set(PROBLEMS.map((p) => p.topic)));
    const list = getFilteredAndSorted();
    const ruleCount = activeRuleCount();

    main.innerHTML = `
      <section class="hub-hero is-compact" aria-labelledby="practice-title">
        <div class="hub-hero-copy">
          <h1 id="practice-title">Practice</h1>
          <p class="lede">Sharpen what you learn with focused problems you solve in your own tools.</p>
        </div>
      </section>

      <div class="ptoolbar" role="region" aria-label="Search, sort, and filter problems">
        <div class="ptoolbar-left">
          <label class="ptoolbar-search">
            ${LM.iconUse("i-search", "ui-icon-sm")}
            <input type="search" data-search-input placeholder="Search problems..." value="${esc(state.search)}" aria-label="Search problems">
          </label>
          <div class="ptoolbar-anchor">
            <button type="button" class="ptoolbar-icon-btn${openPopover === "sort" ? " is-active" : ""}" data-toggle-popover="sort" aria-expanded="${openPopover === "sort"}" aria-label="Sort problems" title="Sort problems">
              ${LM.iconUse("i-sort", "ui-icon-sm")}
            </button>
            ${openPopover === "sort" ? sortPopoverHtml() : ""}
          </div>
          <div class="ptoolbar-anchor">
            <button type="button" class="ptoolbar-icon-btn${openPopover === "filter" || ruleCount > 0 ? " is-active" : ""}" data-toggle-popover="filter" aria-expanded="${openPopover === "filter"}" aria-label="Filter problems" title="Filter problems">
              ${LM.iconUse("i-filter", "ui-icon-sm")}
              ${ruleCount > 0 ? `<span class="ptoolbar-dot" aria-label="${ruleCount} active">${ruleCount}</span>` : ""}
            </button>
            ${openPopover === "filter" ? popoverHtml(topics) : ""}
          </div>
        </div>

        <div class="ptoolbar-right">
          <span class="ptoolbar-progress" aria-label="${solved} of ${PROBLEMS.length} solved">
            ${LM.progressRingHtml(pct, 20, 2.5)}
            <span><strong>${solved}/${PROBLEMS.length}</strong> Solved</span>
          </span>
          <button type="button" class="ptoolbar-icon-btn" data-random-problem aria-label="Pick random problem" title="Pick random problem">
            ${LM.iconUse("i-shuffle", "ui-icon-sm")}
          </button>
        </div>
      </div>

      ${list.length ? `
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th class="practice-status-col">Status</th>
                <th>Problem</th>
                <th>Topic</th>
                <th>Difficulty</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((p) => {
                const done = Boolean(solvedMap[p.id]);
                const statusText = done ? "Solved" : "Unsolved";
                return `
                  <tr class="practice-row" data-open-id="${esc(p.id)}">
                    <td class="practice-status-cell">
                      <span class="practice-status-indicator${done ? " is-checked" : ""}" role="img" aria-label="${statusText}" title="${statusText}">
                        ${LM.iconUse(done ? "i-check" : "i-circle", "practice-check-icon")}
                      </span>
                    </td>
                    <td>
                      <a class="practice-title-link" href="#${esc(p.id)}">${esc(p.num)}. ${esc(p.title)}</a>
                      <div class="practice-row-sub">${esc(p.summary)}</div>
                    </td>
                    <td>${esc(p.topic)}</td>
                    <td><span class="practice-badge is-${p.difficulty.toLowerCase()}">${esc(p.difficulty)}</span></td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>` : `<div class="practice-empty">No problems match the current filters.</div>`}
    `;

    bindCatalogEvents(main);
  }

  function bindCatalogEvents(main) {
    const search = main.querySelector("[data-search-input]");
    if (search) {
      search.addEventListener("input", () => {
        state.search = search.value;
        openPopover = null;
        renderCatalog(main);
        const next = main.querySelector("[data-search-input]");
        if (next) {
          next.focus();
          next.selectionStart = next.selectionEnd = next.value.length;
        }
      });
    }

    main.querySelectorAll("[data-toggle-popover]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const name = btn.dataset.togglePopover;
        openPopover = openPopover === name ? null : name;
        renderCatalog(main);
      });
    });

    const closeBtn = main.querySelector("[data-popover-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        openPopover = null;
        renderCatalog(main);
      });
    }

    const matchSel = main.querySelector("[data-match-mode]");
    if (matchSel) {
      matchSel.addEventListener("change", () => {
        state.matchMode = matchSel.value;
        renderCatalog(main);
      });
    }

    main.querySelectorAll("[data-rule-op]").forEach((sel) => {
      sel.addEventListener("change", () => {
        state.rules[sel.dataset.ruleOp].op = sel.value;
        renderCatalog(main);
      });
    });

    main.querySelectorAll("[data-rule-val]").forEach((sel) => {
      sel.addEventListener("change", () => {
        state.rules[sel.dataset.ruleVal].value = sel.value;
        renderCatalog(main);
      });
    });

    const resetBtn = main.querySelector("[data-filter-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.matchMode = "all";
        Object.keys(state.rules).forEach((k) => {
          state.rules[k] = { op: "is", value: "" };
        });
        renderCatalog(main);
      });
    }

    main.querySelectorAll("[data-sort-val]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sort = btn.dataset.sortVal;
        openPopover = null;
        renderCatalog(main);
      });
    });

    const randBtn = main.querySelector("[data-random-problem]");
    if (randBtn) {
      randBtn.addEventListener("click", () => {
        const unsolved = PROBLEMS.filter((p) => !solvedMap[p.id]);
        const pool = unsolved.length ? unsolved : PROBLEMS;
        if (!pool.length) return;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        window.location.hash = pick.id;
      });
    }

    main.querySelectorAll("[data-open-id]").forEach((row) => {
      row.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        window.location.hash = row.dataset.openId;
      });
    });
  }

  document.addEventListener("click", (e) => {
    if (!openPopover) return;
    if (e.target.closest(".pf-popover") || e.target.closest("[data-toggle-popover]")) return;
    openPopover = null;
    const main = document.getElementById("main-content");
    if (main && !window.location.hash.replace(/^#/, "").trim()) renderCatalog(main);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openPopover) {
      openPopover = null;
      const main = document.getElementById("main-content");
      if (main && !window.location.hash.replace(/^#/, "").trim()) renderCatalog(main);
    }
  });

  function render() {
    const main = document.getElementById("main-content");
    if (!main) return;
    const token = ++renderToken;
    const activeId = (window.location.hash || "").replace(/^#/, "").trim();
    const meta = activeId ? PROBLEMS.find((p) => p.id === activeId) : null;
    if (meta) {
      openPopover = null;
      PRACTICE.load(meta.id)
        .then((problem) => {
          if (token !== renderToken) return;
          SPEC.renderSpec(main, problem, {
            items: PROBLEMS,
            isProject: false,
            breadcrumbSlotId: "practice-breadcrumb-slot",
            isSolved: (id) => Boolean(solvedMap[id]),
            onToggleSolved: (id) => {
              if (solvedMap[id]) delete solvedMap[id];
              else solvedMap[id] = true;
              saveSolved();
              return Boolean(solvedMap[id]);
            }
          });
          window.scrollTo(0, 0);
        })
        .catch(() => {
          if (token !== renderToken) return;
          clearBreadcrumb();
          main.className = "practice-spec";
          main.innerHTML = `<div class="practice-empty">Failed to load problem specification. <a href="#">Return to Practice</a>.</div>`;
        });
    } else {
      renderCatalog(main);
    }
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      solvedMap = loadSolved();
      render();
    }
  });

  document.addEventListener("DOMContentLoaded", render);
})();

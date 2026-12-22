/* xenon Projects Card Grid Controller
 * End-to-end data engineering & SQL case studies moved out of Practice table.
 * One-time solved-state migration from xenon_practice_v1 -> xenon_projects_v1.
 */
(function () {
  "use strict";

  const PROJECTS = window.LM_PROJECTS;
  const LM = window.LM;
  const SPEC = window.LM_SPEC;
  if (!PROJECTS || !LM || !SPEC) return;

  const ITEMS = PROJECTS.catalog || [];
  const STORAGE_KEY = PROJECTS.storageKey || "xenon_projects_v1";
  const LEGACY_KEY = PROJECTS.legacyPracticeKey || "xenon_practice_v1";
  const esc = LM.escapeHtml;
  let renderToken = 0;

  const DIFF_RANK = { Easy: 1, Medium: 2, Hard: 3 };

  const state = {
    topic: "all",
    difficulty: "all",
    status: "all",
    sort: "default" // "default" | "diff-asc" | "diff-desc" | "time-asc"
  };

  function loadSolved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed.solved === "object" && parsed.solved ? parsed.solved : {};
      }
      // One-time migration for case studies previously solved under xenon_practice_v1
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (!legacyRaw) return {};
      const legacy = JSON.parse(legacyRaw);
      const migrated = {};
      if (legacy && legacy.solved) {
        ITEMS.forEach((p) => {
          if (legacy.solved[p.id]) migrated[p.id] = true;
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ solved: migrated }));
      return migrated;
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

  function clearBreadcrumb() {
    const slot = document.getElementById("projects-breadcrumb-slot");
    if (slot) slot.innerHTML = "";
  }

  function getFiltered() {
    const list = ITEMS.filter((p) => {
      const done = Boolean(solvedMap[p.id]);
      if (state.topic !== "all" && p.topic !== state.topic) return false;
      if (state.difficulty !== "all" && p.difficulty !== state.difficulty) return false;
      if (state.status === "solved" && !done) return false;
      if (state.status === "unsolved" && done) return false;
      return true;
    });

    list.sort((a, b) => {
      if (state.sort === "diff-asc") return (DIFF_RANK[a.difficulty] || 0) - (DIFF_RANK[b.difficulty] || 0);
      if (state.sort === "diff-desc") return (DIFF_RANK[b.difficulty] || 0) - (DIFF_RANK[a.difficulty] || 0);
      if (state.sort === "time-asc") return (a.estMinutes || 0) - (b.estMinutes || 0);
      return 0;
    });
    return list;
  }

  function renderGrid(main) {
    clearBreadcrumb();
    document.title = "Projects";
    main.className = "hub-main";

    const topics = Array.from(new Set(ITEMS.map((p) => p.topic)));
    const list = getFiltered();
    const solved = ITEMS.filter((p) => solvedMap[p.id]).length;
    const pct = ITEMS.length ? Math.round((solved / ITEMS.length) * 100) : 0;

    main.innerHTML = `
      <section class="hub-hero is-compact" aria-labelledby="projects-title">
        <div class="hub-hero-copy">
          <h1 id="projects-title">Projects</h1>
          <p class="lede">Apply your skills to realistic, end-to-end case studies from raw requirements to final output.</p>
        </div>
      </section>

      <div class="proj-tabs" role="tablist" aria-label="Project categories">
        <button type="button" class="proj-tab" data-topic="all" aria-selected="${state.topic === "all"}">All</button>
        ${topics.map((t) => `<button type="button" class="proj-tab" data-topic="${esc(t)}" aria-selected="${state.topic === t}">${esc(t)}</button>`).join("")}
      </div>

      <div class="proj-toolbar">
        <div class="proj-toolbar-left">
          <select class="practice-select" data-proj-filter="difficulty" aria-label="Filter by difficulty">
            <option value="all"${state.difficulty === "all" ? " selected" : ""}>Difficulty</option>
            <option value="Easy"${state.difficulty === "Easy" ? " selected" : ""}>Easy</option>
            <option value="Medium"${state.difficulty === "Medium" ? " selected" : ""}>Medium</option>
            <option value="Hard"${state.difficulty === "Hard" ? " selected" : ""}>Hard</option>
          </select>
          <select class="practice-select" data-proj-filter="status" aria-label="Filter by status">
            <option value="all"${state.status === "all" ? " selected" : ""}>Status</option>
            <option value="unsolved"${state.status === "unsolved" ? " selected" : ""}>Unsolved</option>
            <option value="solved"${state.status === "solved" ? " selected" : ""}>Solved</option>
          </select>
          <button type="button" class="ptoolbar-icon-btn" data-proj-sort aria-label="Cycle sort order" title="Sort: ${esc(state.sort)}">
            ${LM.iconUse("i-sort", "ui-icon-sm")}
          </button>
        </div>
        <span class="ptoolbar-progress" aria-label="${solved} of ${ITEMS.length} completed">
          ${LM.progressRingHtml(pct, 20, 2.5)}
          <span><strong>${solved}/${ITEMS.length}</strong> Completed</span>
        </span>
      </div>

      ${list.length ? `
        <div class="proj-grid">
          ${list.map((p) => {
            const done = Boolean(solvedMap[p.id]);
            const shownTags = (p.prerequisites || []).slice(0, 3);
            const extraCount = Math.max(0, (p.prerequisites || []).length - 3);
            return `
              <article class="proj-card" data-open-id="${esc(p.id)}">
                <div class="proj-card-top">
                  <span class="proj-icon-tile" aria-hidden="true">
                    ${LM.iconUse(p.icon || "i-layers", "ui-icon")}
                  </span>
                  <span class="practice-status-indicator${done ? " is-checked" : ""}" role="img" aria-label="${done ? "Completed" : "Not completed"}" title="${done ? "Completed" : "Not completed"}">
                    ${LM.iconUse(done ? "i-check" : "i-circle", "practice-check-icon")}
                  </span>
                </div>

                <h2 class="proj-card-title">
                  <a href="#${esc(p.id)}">${esc(p.title)}</a>
                </h2>
                <p class="proj-card-summary">${esc(p.summary)}</p>

                <div class="proj-tag-list">
                  ${shownTags.map((t) => `<span class="practice-badge">${esc(t)}</span>`).join("")}
                  ${extraCount > 0 ? `<span class="practice-badge">+${extraCount}</span>` : ""}
                </div>

                <div class="proj-card-meta">
                  <span class="proj-diff is-${p.difficulty.toLowerCase()}">${esc(p.difficulty)}</span>
                  <span class="proj-time">${LM.iconUse("i-clock", "ui-icon-sm")}<span>${esc(p.estMinutes || 60)} min</span></span>
                </div>
              </article>`;
          }).join("")}
        </div>` : `<div class="practice-empty">No projects match the current filters.</div>`}
    `;

    main.querySelectorAll("[data-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.topic = btn.dataset.topic;
        renderGrid(main);
      });
    });

    main.querySelectorAll("[data-proj-filter]").forEach((sel) => {
      sel.addEventListener("change", () => {
        state[sel.dataset.projFilter] = sel.value;
        renderGrid(main);
      });
    });

    const sortBtn = main.querySelector("[data-proj-sort]");
    if (sortBtn) {
      const order = ["default", "diff-asc", "diff-desc", "time-asc"];
      sortBtn.addEventListener("click", () => {
        const nextIdx = (order.indexOf(state.sort) + 1) % order.length;
        state.sort = order[nextIdx];
        renderGrid(main);
      });
    }

    main.querySelectorAll("[data-open-id]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        window.location.hash = card.dataset.openId;
      });
    });
  }

  function render() {
    const main = document.getElementById("main-content");
    if (!main) return;
    const token = ++renderToken;
    const activeId = (window.location.hash || "").replace(/^#/, "").trim();
    const meta = activeId ? ITEMS.find((p) => p.id === activeId) : null;
    if (meta) {
      PROJECTS.load(meta.id)
        .then((project) => {
          if (token !== renderToken) return;
          SPEC.renderSpec(main, project, {
            items: ITEMS,
            isProject: true,
            breadcrumbSlotId: "projects-breadcrumb-slot",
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
          main.innerHTML = `<div class="practice-empty">Failed to load project specification. <a href="#">Return to Projects</a>.</div>`;
        });
    } else {
      renderGrid(main);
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

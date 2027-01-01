/* xenon Catalog & Course Hub Views
 * Hydrates root platform catalog (src/index.html) and course syllabus hubs.
 * Depends on: src/assets/js/courses.js, src/assets/js/core.js
 */
(function () {
  "use strict";

  const LM = window.LM;
  if (!LM) return;
  const {
    escapeHtml,
    iconUse,
    progressRingHtml,
    formatDuration,
    getCourseContext,
    getStorageKey,
    loadState,
    calcChapterProgress
  } = LM;

  /* ------------------------------------------------------------------
   * 10. Course Hub Dashboard (modules/<slug>/index.html)
   * ------------------------------------------------------------------ */
  function initHubDashboard() {
    if (!document.body.dataset.pageHub) return;
    const { course } = getCourseContext();
    const state = loadState();
    const rows = Array.from(document.querySelectorAll(".chapter-row[data-chapter-id]"));

    let totalUnitsDone = 0;
    let totalUnitsAvailable = 0;
    let readyCount = 0;
    let modulesCompleted = 0;
    let totalMinutes = 0;
    let remainingMinutes = 0;

    rows.forEach((row) => {
      const cid = row.dataset.chapterId;
      const manifestCh = course && window.LM_COURSES.getChapter(course, cid);
      const built = Boolean(manifestCh) || row.dataset.status === "ready";
      const spec = manifestCh
        ? {
            unitIds: window.LM_COURSES.getUnitIds(manifestCh),
            exerciseCount: manifestCh.exerciseCount,
            quizCount: manifestCh.quizCount
          }
        : {
            totalUnits: Number(row.dataset.unitCount || 0),
            exerciseCount: Number(row.dataset.exerciseCount || 0)
          };

      const ch = state.chapters[cid];
      const prog = calcChapterProgress(ch, spec);
      if (built) {
        readyCount += 1;
        totalUnitsAvailable += prog.totalUnits;
        totalUnitsDone += prog.doneUnits;
        const chMins = (manifestCh && manifestCh.estMinutes) || Math.max(20, prog.totalUnits * 8);
        totalMinutes += chMins;
        const fracDone = prog.totalUnits > 0 ? prog.doneUnits / prog.totalUnits : prog.pct / 100;
        remainingMinutes += chMins * (1 - fracDone);
        if (prog.pct === 100) modulesCompleted += 1;
      }

      row.dataset.progressState =
        prog.pct === 100 ? "completed" : prog.pct > 0 ? "in-progress" : built ? "ready" : "planned";

      const ringEl = row.querySelector("[data-row-ring]");
      if (built && ringEl) {
        const inner = prog.pct >= 100 ? iconUse("i-check-sm", "ui-icon-sm") : `${prog.pct}%`;
        ringEl.innerHTML =
          progressRingHtml(prog.pct, 38, 3.2) +
          `<span class="chapter-ring-val${prog.pct >= 100 ? " is-complete" : ""}">${inner}</span>`;
        ringEl.setAttribute("aria-label", `${prog.pct}% complete`);
      }

      const chevEl = row.querySelector("[data-card-chevron]");
      if (chevEl) chevEl.innerHTML = iconUse("i-next", "ui-icon-sm");
    });

    const overallPct = totalUnitsAvailable > 0 ? Math.round((totalUnitsDone / totalUnitsAvailable) * 100) : 0;
    const modulesLeft = Math.max(0, readyCount - modulesCompleted);

    const elRing = document.querySelector("[data-hub-ring]");
    const elPct = document.querySelector("[data-hub-pct]");
    const elLeft = document.querySelector("[data-hub-modules-left]");
    const elTime = document.querySelector("[data-hub-time-left]");

    if (elRing) elRing.innerHTML = progressRingHtml(overallPct, 52, 4);
    if (elPct) elPct.textContent = `${overallPct}%`;
    if (elLeft) {
      elLeft.textContent =
        modulesLeft === 0
          ? "Completed"
          : `${modulesLeft} ${modulesLeft === 1 ? "module" : "modules"} left`;
    }
    if (elTime) {
      const label = overallPct >= 100 ? "Completed" : formatDuration(remainingMinutes || totalMinutes);
      elTime.innerHTML = `${iconUse("i-clock", "ui-icon-sm")}<span>${escapeHtml(label)}</span>`;
    }

    const resumeLink = document.querySelector("[data-hub-resume]");
    if (resumeLink) {
      let label = "Start Module 1";
      if (state.lastUrl) {
        resumeLink.setAttribute("href", state.lastUrl);
        label = `Resume ${state.lastLabel || state.lastChapter.toUpperCase()}`;
      } else if (state.lastChapter) {
        const targetRow = rows.find((r) => r.dataset.chapterId === state.lastChapter && r.dataset.status === "ready");
        const href = targetRow && targetRow.querySelector("a.chapter-title-link")?.getAttribute("href");
        if (href) {
          resumeLink.setAttribute("href", href);
          label = `Resume ${state.lastChapter.toUpperCase()}`;
        }
      }
      resumeLink.innerHTML = `${iconUse("i-play", "ui-icon-sm")}<span>${escapeHtml(label)}</span>`;
    }

    const filterBtns = Array.from(document.querySelectorAll("[data-hub-filter]"));
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.hubFilter;
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        rows.forEach((row) => {
          const st = row.dataset.progressState;
          const built = row.dataset.status === "ready";
          const show =
            mode === "available" ? built :
            mode === "in-progress" ? st === "in-progress" :
            mode === "completed" ? st === "completed" : true;
          row.hidden = !show;
        });
      });
    });

    const resetBtn = document.querySelector("[data-hub-reset]");
    if (resetBtn) {
      resetBtn.innerHTML = iconUse("i-reset", "ui-icon-sm");
      resetBtn.addEventListener("click", () => {
        if (!window.confirm("Reset all saved unit progress, quiz scores, and exercise checkmarks for this course?")) return;
        try { localStorage.removeItem(getStorageKey()); } catch { /* ignore */ }
        window.location.reload();
      });
    }
  }

  /* ------------------------------------------------------------------
   * 11. Root Platform Library Catalog (src/index.html)
   * ------------------------------------------------------------------ */
  function initPlatformCatalog() {
    if (!document.body.dataset.platformCatalog || !window.LM_COURSES) return;

    const cards = Array.from(document.querySelectorAll(".course-card[data-course]"));

    cards.forEach((card) => {
      const course = window.LM_COURSES.getCourse(card.dataset.course);
      if (!course) return;

      const state = loadState(course.storageKey);
      let unitsAvail = 0;
      let unitsDone = 0;
      let totalMinutes = 0;
      let remainingMinutes = 0;

      course.chapters.forEach((chSpec) => {
        const unitIds = window.LM_COURSES.getUnitIds(chSpec);
        const prog = calcChapterProgress(state.chapters[chSpec.id], {
          unitIds,
          exerciseCount: chSpec.exerciseCount,
          quizCount: chSpec.quizCount
        });
        const chMins = chSpec.estMinutes || Math.max(20, unitIds.length * 8);
        unitsAvail += prog.totalUnits;
        unitsDone += prog.doneUnits;
        totalMinutes += chMins;
        const fracDone = prog.totalUnits > 0 ? prog.doneUnits / prog.totalUnits : prog.pct / 100;
        remainingMinutes += chMins * (1 - fracDone);
      });

      const coursePct = unitsAvail > 0 ? Math.round((unitsDone / unitsAvail) * 100) : 0;
      const countEl = card.querySelector("[data-course-count]");
      const ringEl = card.querySelector("[data-course-ring]");
      const pctEl = card.querySelector("[data-course-pct]");
      const timeEl = card.querySelector("[data-course-time-left]");
      const chevEl = card.querySelector("[data-card-chevron]");

      if (countEl) countEl.textContent = `${course.totalChapters} chapters`;
      if (ringEl) ringEl.innerHTML = progressRingHtml(coursePct, 52, 4);
      if (pctEl) pctEl.textContent = `${coursePct}%`;
      if (timeEl) {
        const label = coursePct >= 100 ? "Completed" : formatDuration(remainingMinutes || totalMinutes);
        timeEl.innerHTML = `${iconUse("i-clock", "ui-icon-sm")}<span>${escapeHtml(label)}</span>`;
      }
      if (chevEl) chevEl.innerHTML = iconUse("i-next", "ui-icon-sm");

      card.dataset.progressState =
        coursePct >= 100 ? "completed" : coursePct > 0 ? "in-progress" : "not-started";
      card.dataset.searchText = `${course.title} ${card.querySelector(".course-card-overview")?.textContent || ""}`.toLowerCase();
    });

    document.querySelectorAll("[data-icon-slot]").forEach((slot) => {
      slot.innerHTML = iconUse(slot.dataset.iconSlot, "ui-icon-sm");
    });

    const searchInput = document.querySelector("[data-course-search]");
    const filterBtns = Array.from(document.querySelectorAll("[data-course-filter]"));
    const emptyEl = document.querySelector("[data-course-empty]");
    let activeFilter = "all";

    function applyCourseFilters() {
      const q = (searchInput && searchInput.value || "").trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const st = card.dataset.progressState || "not-started";
        const matchStatus = activeFilter === "all" || st === activeFilter;
        const matchQuery = !q || (card.dataset.searchText || "").includes(q);
        const show = matchStatus && matchQuery;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (emptyEl) emptyEl.hidden = visible > 0;
    }

    if (searchInput) searchInput.addEventListener("input", applyCourseFilters);
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.courseFilter || "all";
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        applyCourseFilters();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHubDashboard();
    initPlatformCatalog();
  });
})();

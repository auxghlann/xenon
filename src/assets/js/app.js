/* Interactive Learning Modules — Shared Platform Runtime
 * Zero external dependencies. 100% offline-compatible via file://.
 */
(function () {
  "use strict";

  const SCHEME_KEY = "color-scheme";
  const RAIL_KEY = "lm_rail_collapsed";
  const LEGACY_RAIL_KEY = "tsql4e_rail_collapsed";

  /* ------------------------------------------------------------------
   * 0. Shared Utilities & Sprite Icons
   * ------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function iconUse(id, cls) {
    return `<svg class="${cls || "ui-icon-sm"}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#${id}"/></svg>`;
  }

  const ICON_SPRITE = `<svg class="sr-only" aria-hidden="true" width="0" height="0"><defs>
    <symbol id="i-book" viewBox="0 0 24 24"><path stroke-width="2" d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path stroke-width="1.8" d="M4 6h16M4 12h16M4 18h16"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path stroke-width="1.8" d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle stroke-width="1.8" cx="12" cy="12" r="4"/><path stroke-width="1.8" d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></symbol>
    <symbol id="i-collapse" viewBox="0 0 24 24"><path stroke-width="2" d="m11 17-5-5 5-5m7 10-5-5 5-5"/></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24"><path stroke-width="2" d="m6 9 6 6 6-6"/></symbol>
    <symbol id="i-circle" viewBox="0 0 24 24"><circle stroke-width="1.8" cx="12" cy="12" r="8"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><circle stroke-width="2" cx="12" cy="12" r="9"/><path stroke-width="2" d="m9 12 2 2 4-4"/></symbol>
    <symbol id="i-check-sm" viewBox="0 0 24 24"><path stroke-width="2.4" d="m5 12 5 5L20 7"/></symbol>
    <symbol id="i-prev" viewBox="0 0 24 24"><path stroke-width="2" d="m15 18-6-6 6-6"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path stroke-width="2" d="m9 18 6-6-6-6"/></symbol>
    <symbol id="i-copy" viewBox="0 0 24 24"><rect stroke-width="1.9" x="9" y="9" width="11" height="11" rx="2"/><path stroke-width="1.9" d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><polygon fill="currentColor" stroke-width="1.6" points="6 4 20 12 6 20 6 4"/></symbol>
    <symbol id="i-pause" viewBox="0 0 24 24"><rect fill="currentColor" stroke-width="1.5" x="6" y="4" width="4" height="16" rx="1"/><rect fill="currentColor" stroke-width="1.5" x="14" y="4" width="4" height="16" rx="1"/></symbol>
    <symbol id="i-reset" viewBox="0 0 24 24"><path stroke-width="2" d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path stroke-width="2" d="M3 3v5h5"/></symbol>
    <symbol id="i-sort" viewBox="0 0 24 24"><path stroke-width="2" d="m7 4-4 4m4-4 4 4M7 4v16m10 0-4-4m4 4 4-4m-4 4V4"/></symbol>
    <symbol id="i-filter" viewBox="0 0 24 24"><path stroke-width="2" d="M3 5h18l-7 8v6l-4-2v-4L3 5Z"/></symbol>
    <symbol id="i-shuffle" viewBox="0 0 24 24"><path stroke-width="2" d="M16 3h5v5M4 20 21 3m0 13v5h-5m-1-6 6 6M4 4l5 5"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24"><circle stroke-width="2" cx="11" cy="11" r="7"/><path stroke-width="2" d="m20 20-3.5-3.5"/></symbol>
    <symbol id="i-grip" viewBox="0 0 24 24"><circle fill="currentColor" cx="9" cy="6" r="1.4"/><circle fill="currentColor" cx="15" cy="6" r="1.4"/><circle fill="currentColor" cx="9" cy="12" r="1.4"/><circle fill="currentColor" cx="15" cy="12" r="1.4"/><circle fill="currentColor" cx="9" cy="18" r="1.4"/><circle fill="currentColor" cx="15" cy="18" r="1.4"/></symbol>
    <symbol id="i-database" viewBox="0 0 24 24"><ellipse stroke-width="1.9" cx="12" cy="5" rx="8" ry="3"/><path stroke-width="1.9" d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/></symbol>
    <symbol id="i-workflow" viewBox="0 0 24 24"><rect stroke-width="1.9" x="3" y="4" width="6" height="6" rx="1"/><rect stroke-width="1.9" x="15" y="14" width="6" height="6" rx="1"/><path stroke-width="1.9" d="M9 7h4a2 2 0 0 1 2 2v5"/></symbol>
    <symbol id="i-layers" viewBox="0 0 24 24"><path stroke-width="1.9" d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path stroke-width="1.9" d="m3 12 9 4.5 9-4.5m-18 4.5 9 4.5 9-4.5"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle stroke-width="1.9" cx="12" cy="12" r="9"/><path stroke-width="1.9" d="M12 7v5l3 2"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path stroke-width="2" d="M18 6 6 18M6 6l12 12"/></symbol>
  </defs></svg>`;

  function progressRingHtml(pct, size, stroke) {
    const s = size || 44;
    const sw = stroke || 3.5;
    const r = (s - sw) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct || 0));
    const offset = c * (1 - clamped / 100);
    return (
      `<svg class="progress-ring${clamped >= 100 ? " is-complete" : ""}" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" aria-hidden="true">` +
        `<circle class="progress-ring-track" cx="${s / 2}" cy="${s / 2}" r="${r}" stroke-width="${sw}"/>` +
        `<circle class="progress-ring-fill" cx="${s / 2}" cy="${s / 2}" r="${r}" stroke-width="${sw}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 ${s / 2} ${s / 2})"/>` +
      `</svg>`
    );
  }

  function formatDuration(totalMinutes) {
    const mins = Math.max(0, Math.round(totalMinutes || 0));
    if (mins === 0) return "Completed";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} hr ${m} min left`;
    if (h > 0) return `${h} hr left`;
    return `${m} min left`;
  }

  function getCourseContext() {
    const courses = window.LM_COURSES;
    if (!courses) return { course: null, chapter: null };
    const course = courses.getCourse(document.body.dataset.course);
    const chapter = courses.getChapter(course, document.body.dataset.chapter);
    return { course, chapter };
  }

  function getStorageKey(customKey) {
    if (customKey) return customKey;
    const ds = document.body && document.body.dataset;
    if (ds && ds.storageKey) return ds.storageKey;
    const { course } = getCourseContext();
    return (course && course.storageKey) || "tsql4e_progress_v1";
  }

  /* ------------------------------------------------------------------
   * 1. Storage & Shared Progress Math (Single Implementation)
   * ------------------------------------------------------------------ */
  function loadState(customKey) {
    const empty = { chapters: {}, lastChapter: null, lastUrl: null, lastLabel: null };
    try {
      const raw = localStorage.getItem(getStorageKey(customKey));
      if (!raw) return empty;
      const p = JSON.parse(raw);
      return {
        chapters: p && typeof p.chapters === "object" ? p.chapters : {},
        lastChapter: p && p.lastChapter ? p.lastChapter : null,
        lastUrl: p && p.lastUrl ? p.lastUrl : null,
        lastLabel: p && p.lastLabel ? p.lastLabel : null
      };
    } catch {
      return empty;
    }
  }

  function saveState(state, customKey) {
    try {
      localStorage.setItem(getStorageKey(customKey), JSON.stringify(state));
    } catch {
      /* Storage blocked; UI still works in memory */
    }
  }

  function ensureChapterState(state, chapterId) {
    if (!state.chapters[chapterId]) {
      state.chapters[chapterId] = {
        units: {},
        exercises: {},
        quizBest: null,
        quizTotal: 0,
        updatedAt: null
      };
    }
    return state.chapters[chapterId];
  }

  function calcChapterProgress(chState, spec) {
    const unitIds = spec.unitIds || [];
    const totalUnits = unitIds.length || spec.totalUnits || 0;
    const totalEx = spec.exerciseCount || 0;
    const expectedQuiz = spec.quizCount || 8;

    const uDone = chState
      ? unitIds.length
        ? unitIds.filter((id) => Boolean(chState.units && chState.units[id])).length
        : Math.min(Object.values(chState.units || {}).filter(Boolean).length, totalUnits)
      : 0;
    const eDone = chState
      ? Math.min(Object.values(chState.exercises || {}).filter(Boolean).length, totalEx)
      : 0;
    const effQuizTotal = (chState && chState.quizTotal) || expectedQuiz;
    const quizPass =
      chState && effQuizTotal > 0 && chState.quizBest !== null && chState.quizBest >= Math.ceil(effQuizTotal * 0.7)
        ? 1
        : 0;

    const denom = totalUnits + totalEx + (effQuizTotal > 0 ? 1 : 0);
    const pct = denom > 0 ? Math.min(100, Math.round(((uDone + eDone + quizPass) / denom) * 100)) : 0;

    return { doneUnits: uDone, totalUnits, doneEx: eDone, totalEx, effQuizTotal, quizPass, pct };
  }

  /* ------------------------------------------------------------------
   * 1b. Manifest-Driven Navigation Shell & SVG Sprite
   * ------------------------------------------------------------------ */
  function railStatusDots() {
    return `<span class="rail-dot">${iconUse("i-circle", "ui-icon-sm icon-circle")}${iconUse("i-check", "ui-icon-sm icon-check")}</span>`;
  }

  function themeToggleHtml() {
    return `<button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="Toggle color theme" title="Toggle color theme">${iconUse("i-moon", "ui-icon icon-moon")}${iconUse("i-sun", "ui-icon icon-sun")}</button>`;
  }

  function globalHeaderHtml(root, hasRail, activeNav) {
    const coursesHref = `${root}/index.html`;
    const practiceHref = `${root}/practice/index.html`;
    const projectsHref = `${root}/projects/index.html`;
    const isPractice = activeNav === "practice";
    const isProjects = activeNav === "projects";
    const isCourses = !isPractice && !isProjects;
    const mobileBtn = hasRail
      ? `<button type="button" class="icon-btn rail-open-mobile" data-rail-toggle aria-expanded="false" aria-controls="module-rail" aria-label="Open navigation" title="Open navigation">${iconUse("i-menu", "ui-icon")}</button>`
      : "";
    return (
      `<header class="topbar">` +
        `<div class="topbar-left">` +
          mobileBtn +
          `<a class="brand-mark" href="${coursesHref}" aria-label="xenon home">` +
            `<span class="brand-tile" aria-hidden="true">Xe</span>` +
            `<span class="brand-wordmark">xenon</span>` +
          `</a>` +
          `<nav class="topbar-nav" aria-label="Primary">` +
            `<a class="topbar-nav-link" href="${coursesHref}"${isCourses ? ' aria-current="page"' : ""}>Courses</a>` +
            `<a class="topbar-nav-link" href="${practiceHref}"${isPractice ? ' aria-current="page"' : ""}>Practice</a>` +
            `<a class="topbar-nav-link" href="${projectsHref}"${isProjects ? ' aria-current="page"' : ""}>Projects</a>` +
          `</nav>` +
        `</div>` +
        `<div class="topbar-right">${themeToggleHtml()}</div>` +
      `</header>`
    );
  }

  function breadcrumbBarHtml(crumbs, isHub, withProgress) {
    if (!crumbs || !crumbs.length) return "";
    const items = crumbs
      .map((c, idx) => {
        const isLast = idx === crumbs.length - 1;
        return isLast || !c.href
          ? `<li class="breadcrumb-item"><span aria-current="page">${escapeHtml(c.label)}</span></li>`
          : `<li class="breadcrumb-item"><a href="${c.href}">${escapeHtml(c.label)}</a></li>`;
      })
      .join("");
    const progHtml = withProgress
      ? `<div class="read-progress" aria-hidden="true"><div class="read-progress-fill"></div></div>`
      : "";
    return (
      `<nav class="breadcrumb-bar${isHub ? " is-hub" : ""}" aria-label="Breadcrumb">` +
        `<ol class="breadcrumb-list">${items}</ol>` +
        progHtml +
      `</nav>`
    );
  }

  function mountShell() {
    const body = document.body;
    if (!body || body.dataset.shellMounted) return;
    body.dataset.shellMounted = "1";

    body.insertAdjacentHTML("afterbegin", ICON_SPRITE);

    const root = body.dataset.root || ".";
    const isCatalog = body.dataset.platformCatalog === "true";
    const isPractice = body.dataset.pagePractice === "true";
    const isProjects = body.dataset.pageProjects === "true";
    const isHub = body.dataset.pageHub === "true";
    const { course, chapter } = getCourseContext();

    if (isCatalog) {
      const headerHtml =
        `<a class="skip-link" href="#main-content">Skip to learning tracks</a>` +
        globalHeaderHtml(root, false, "courses");
      const main = document.getElementById("main-content");
      if (main && !document.querySelector(".topbar")) main.insertAdjacentHTML("beforebegin", headerHtml);
      return;
    }

    if (isPractice || isProjects) {
      const slotId = isProjects ? "projects-breadcrumb-slot" : "practice-breadcrumb-slot";
      const headerHtml =
        `<a class="skip-link" href="#main-content">Skip to ${isProjects ? "projects" : "practice problems"}</a>` +
        globalHeaderHtml(root, false, isProjects ? "projects" : "practice") +
        `<div id="${slotId}"></div>`;
      const main = document.getElementById("main-content");
      if (main && !document.querySelector(".topbar")) main.insertAdjacentHTML("beforebegin", headerHtml);
      return;
    }

    if (isHub && course) {
      const headerHtml =
        `<a class="skip-link" href="#main-content">Skip to curriculum</a>` +
        globalHeaderHtml(root, false) +
        breadcrumbBarHtml(
          [{ label: "Courses", href: `${root}/index.html` }, { label: course.title }],
          true
        );
      const main = document.getElementById("main-content");
      if (main && !document.querySelector(".topbar")) main.insertAdjacentHTML("beforebegin", headerHtml);
      return;
    }

    if (!course || !chapter) return;

    const currentUnit = body.dataset.unit || "overview";
    const flatNav = window.LM_COURSES.flattenNav(chapter);
    const activeItem = flatNav.find((it) => it.id === currentUnit);
    const crumbLabel = currentUnit === "overview" ? "Overview" : (activeItem && (activeItem.label || activeItem.crumb)) || currentUnit;
    const unitIds = window.LM_COURSES.getUnitIds(chapter);

    // Build sidebar nav list
    const overviewActive = currentUnit === "overview";
    let navHtml =
      `<li>` +
        `<a class="rail-link${overviewActive ? " is-active" : ""}" href="index.html"${overviewActive ? ' aria-current="page"' : ""}>` +
          `<span class="rail-dot">${iconUse("i-book")}</span>` +
          `<span>Overview</span>` +
        `</a>` +
      `</li>`;

    chapter.nav.forEach((entry) => {
      if (entry.group) {
        const groupIds = entry.items.map((it) => it.id);
        const hasCurrent = entry.items.some((it) => it.id === currentUnit);
        const subsHtml = entry.items
          .map((sub) => {
            const act = sub.id === currentUnit;
            return (
              `<li><a class="rail-link is-sub${act ? " is-active" : ""}" href="${sub.href}" data-rail-unit="${sub.id}"${act ? ' aria-current="page"' : ""}>` +
                `${railStatusDots()}<span>${escapeHtml(sub.label)}</span>` +
              `</a></li>`
            );
          })
          .join("");
        navHtml +=
          `<li>` +
            `<details class="rail-group" data-rail-group="${groupIds.join(",")}"${hasCurrent ? " open" : ""}>` +
              `<summary class="rail-group-summary">` +
                `${railStatusDots()}` +
                `<span class="rail-group-title">${escapeHtml(entry.group)}</span>` +
                `<span class="rail-group-count" data-rail-group-count>0/${groupIds.length}</span>` +
                `${iconUse("i-chevron", "ui-icon-sm rail-chevron")}` +
              `</summary>` +
              `<ul class="rail-sub-list">${subsHtml}</ul>` +
            `</details>` +
          `</li>`;
      } else {
        const act = entry.id === currentUnit;
        navHtml +=
          `<li>` +
            `<a class="rail-link${act ? " is-active" : ""}" href="${entry.href}" data-rail-unit="${entry.id}"${act ? ' aria-current="page"' : ""}>` +
              `${railStatusDots()}<span>${escapeHtml(entry.label)}</span>` +
            `</a>` +
          `</li>`;
      }
    });

    // Build previous/next module cards only (icon + clickable card feel; no All Chapters / All Courses)
    const chIdx = course.chapters.findIndex((c) => c.id === chapter.id);
    const prevCh = chIdx > 0 ? course.chapters[chIdx - 1] : null;
    const nextCh = chIdx >= 0 && chIdx < course.chapters.length - 1 ? course.chapters[chIdx + 1] : null;
    let footerLinksHtml = "";
    if (prevCh) {
      footerLinksHtml +=
        `<a class="rail-mod-link is-prev" href="../${prevCh.id}/index.html" title="${escapeHtml(prevCh.title)}">` +
          `${iconUse("i-prev", "ui-icon-sm rail-mod-icon")}` +
          `<span class="rail-mod-text"><small>Previous</small><strong>${escapeHtml(prevCh.title)}</strong></span>` +
        `</a>`;
    }
    if (nextCh) {
      footerLinksHtml +=
        `<a class="rail-mod-link is-next" href="../${nextCh.id}/index.html" title="${escapeHtml(nextCh.title)}">` +
          `<span class="rail-mod-text"><small>Next</small><strong>${escapeHtml(nextCh.title)}</strong></span>` +
          `${iconUse("i-next", "ui-icon-sm rail-mod-icon")}` +
        `</a>`;
    }

    const crumbs = [
      { label: "Courses", href: `${root}/index.html` },
      { label: course.title, href: "../../index.html" },
      overviewActive
        ? { label: `Module ${chapter.num}` }
        : { label: `Module ${chapter.num}`, href: "index.html" }
    ];
    if (!overviewActive) crumbs.push({ label: crumbLabel });

    const chromeHtml =
      `<a class="skip-link" href="#main-content">Skip to lesson content</a>` +
      globalHeaderHtml(root, true) +
      breadcrumbBarHtml(crumbs, false, true) +
      `<div class="rail-scrim" aria-hidden="true"></div>`;

    const railHtml =
      `<aside id="module-rail" class="side-rail" aria-label="Module ${chapter.num} navigation">` +
        `<div class="rail-toolbar">` +
          `<button type="button" class="icon-btn rail-collapse-btn" data-rail-collapse aria-expanded="true" aria-controls="module-rail" aria-label="Collapse sidebar" title="Collapse sidebar">` +
            `${iconUse("i-collapse", "ui-icon")}` +
          `</button>` +
        `</div>` +
        `<div class="rail-header">` +
          `<div class="rail-chapter-title">${escapeHtml(chapter.title)}</div>` +
          `<div class="rail-progress-row">` +
            `<span data-chapter-count>0/${unitIds.length} units</span>` +
            `<span data-chapter-pct>0%</span>` +
          `</div>` +
          `<div class="meter-track" aria-hidden="true"><div class="meter-fill" data-chapter-meter></div></div>` +
        `</div>` +
        `<nav aria-label="Module ${chapter.num} subtopics">` +
          `<ul class="rail-nav-list">${navHtml}</ul>` +
        `</nav>` +
        (footerLinksHtml ? `<div class="rail-footer-links">${footerLinksHtml}</div>` : "") +
      `</aside>`;

    const main = document.getElementById("main-content");
    if (main && !document.querySelector(".workspace-shell")) {
      const shell = document.createElement("div");
      shell.className = "workspace-shell";
      main.parentNode.insertBefore(shell, main);
      shell.insertAdjacentHTML("beforebegin", chromeHtml);
      shell.insertAdjacentHTML("beforeend", railHtml);
      shell.appendChild(main);
    }
  }

  /* ------------------------------------------------------------------
   * 2. Dark Mode Two-State Toggle
   * ------------------------------------------------------------------ */
  function getSystemScheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function getStoredScheme() {
    try {
      const v = localStorage.getItem(SCHEME_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch {
      return null;
    }
  }

  function applySchemeMeta(stored) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = stored || "light dark";
  }

  function initThemeToggle() {
    const btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const system = getSystemScheme();
      const target = (getStoredScheme() || system) === "dark" ? "light" : "dark";
      try {
        if (target === system) {
          localStorage.removeItem(SCHEME_KEY);
          applySchemeMeta(null);
        } else {
          localStorage.setItem(SCHEME_KEY, target);
          applySchemeMeta(target);
        }
      } catch {
        applySchemeMeta(target);
      }
    });

    window.addEventListener("storage", (e) => {
      if (e.key === SCHEME_KEY) {
        applySchemeMeta(e.newValue === "light" || e.newValue === "dark" ? e.newValue : null);
      }
    });
  }

  /* ------------------------------------------------------------------
   * 3. Lightweight Single-Pass T-SQL Syntax Highlighter & Copy
   * ------------------------------------------------------------------ */
  const KW_SET = new Set([
    "SELECT", "FROM", "WHERE", "GROUP", "BY", "HAVING", "ORDER", "USE",
    "CREATE", "ALTER", "DROP", "TABLE", "IF", "EXISTS", "CONSTRAINT",
    "PRIMARY", "KEY", "UNIQUE", "INDEX", "FOREIGN", "REFERENCES", "ON",
    "DELETE", "UPDATE", "CASCADE", "SET", "DEFAULT", "NO", "ACTION",
    "CHECK", "NOT", "NULL", "ADD", "FOR", "AND", "OR", "IN", "IS", "AS",
    "INSERT", "INTO", "VALUES", "MERGE", "OUTPUT", "TOP", "OFFSET",
    "FETCH", "NEXT", "ROWS", "ONLY", "OVER", "PARTITION", "RANGE",
    "BEGIN", "END", "TRY", "CATCH", "TRAN", "TRANSACTION", "COMMIT",
    "ROLLBACK", "DECLARE", "WITH", "UNION", "ALL", "INTERSECT", "EXCEPT",
    "APPLY", "CROSS", "INNER", "LEFT", "RIGHT", "FULL", "OUTER", "JOIN",
    "CASE", "WHEN", "THEN", "ELSE", "GRANT", "REVOKE", "TRUNCATE",
    "NOCHECK", "GO", "DISTINCT", "BETWEEN", "LIKE", "ASC", "DESC",
    "USING", "MATCHED", "TARGET", "SOURCE", "SYSTEM_TIME", "PERIOD",
    "GENERATED", "ALWAYS", "ROW", "START", "HIDDEN", "NODE", "EDGE",
    "MATCH", "SHORTEST_PATH", "PROC", "PROCEDURE", "FUNCTION", "RETURNS",
    "RETURN", "VIEW", "SCHEMA", "EXEC", "EXECUTE", "THROW", "WHILE",
    "BREAK", "CONTINUE", "CURSOR", "OPEN", "CLOSE", "DEALLOCATE"
  ]);

  const TYPE_SET = new Set([
    "INT", "INTEGER", "BIGINT", "SMALLINT", "TINYINT", "VARCHAR", "NVARCHAR",
    "CHAR", "NCHAR", "DATE", "DATETIME", "DATETIME2", "DATETIMEOFFSET",
    "TIME", "MONEY", "SMALLMONEY", "DECIMAL", "NUMERIC", "FLOAT", "REAL",
    "BIT", "UNIQUEIDENTIFIER", "VARBINARY", "SYSNAME"
  ]);

  const FN_SET = new Set([
    "SYSDATETIME", "SYSUTCDATETIME", "GETDATE", "CURRENT_TIMESTAMP",
    "YEAR", "MONTH", "DAY", "COUNT", "SUM", "AVG", "MIN", "MAX",
    "COALESCE", "ISNULL", "NULLIF", "GREATEST", "LEAST", "DATEDIFF",
    "DATEADD", "DATETRUNC", "DATE_BUCKET", "DATEPART", "DATENAME",
    "STRING_SPLIT", "STRING_AGG", "SUBSTRING", "LEN", "DATALENGTH",
    "CHARINDEX", "REPLACE", "TRIM", "UPPER", "LOWER", "CONCAT",
    "CAST", "CONVERT", "TRY_CAST", "TRY_CONVERT", "PARSE", "FORMAT",
    "ROW_NUMBER", "RANK", "DENSE_RANK", "NTILE", "LAG", "LEAD",
    "FIRST_VALUE", "LAST_VALUE", "GENERATE_SERIES", "XACT_STATE",
    "ERROR_NUMBER", "ERROR_MESSAGE", "ERROR_SEVERITY", "ERROR_STATE",
    "ERROR_LINE", "ERROR_PROCEDURE", "SCOPE_IDENTITY", "OBJECT_ID"
  ]);

  function highlightTSQL(src) {
    const tokenRe = /(--[^\n]*|\/\*[\s\S]*?\*\/|N?'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let last = 0;
    let m;
    while ((m = tokenRe.exec(src)) !== null) {
      if (m.index > last) out += escapeHtml(src.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith("--") || tok.startsWith("/*")) {
        out += `<span class="tok-cmt">${escapeHtml(tok)}</span>`;
      } else if (tok.startsWith("'") || tok.startsWith("N'")) {
        out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="tok-num">${escapeHtml(tok)}</span>`;
      } else {
        const up = tok.toUpperCase();
        const cls = KW_SET.has(up) ? "tok-kw" : TYPE_SET.has(up) ? "tok-type" : FN_SET.has(up) ? "tok-fn" : "";
        out += cls ? `<span class="${cls}">${escapeHtml(tok)}</span>` : escapeHtml(tok);
      }
      last = tokenRe.lastIndex;
    }
    if (last < src.length) out += escapeHtml(src.slice(last));
    return out;
  }

  function initCodeBlocks(scope) {
    const root = scope || document;
    root.querySelectorAll("pre > code.lang-tsql").forEach((codeEl) => {
      if (codeEl.dataset.codeInit) return;
      codeEl.dataset.codeInit = "1";
      const raw = codeEl.textContent;
      codeEl.dataset.rawSql = raw;
      codeEl.innerHTML = highlightTSQL(raw);
    });

    root.querySelectorAll("[data-copy-sql]").forEach((btn) => {
      if (btn.dataset.copyInit) return;
      btn.dataset.copyInit = "1";
      btn.classList.add("icon-btn-sm");
      btn.setAttribute("aria-label", "Copy SQL");
      btn.setAttribute("title", "Copy SQL");
      btn.innerHTML = iconUse("i-copy", "ui-icon-sm");
      btn.addEventListener("click", async () => {
        const figure = btn.closest(".code-figure");
        const codeEl = figure ? figure.querySelector("pre > code") : null;
        if (!codeEl) return;
        const text = codeEl.dataset.rawSql || codeEl.textContent;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.cssText = "position:fixed;opacity:0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          btn.innerHTML = iconUse("i-check-sm", "ui-icon-sm");
          btn.classList.add("is-copied");
          btn.setAttribute("aria-label", "Copied");
          btn.setAttribute("title", "Copied");
          setTimeout(() => {
            btn.innerHTML = iconUse("i-copy", "ui-icon-sm");
            btn.classList.remove("is-copied");
            btn.setAttribute("aria-label", "Copy SQL");
            btn.setAttribute("title", "Copy SQL");
          }, 1500);
        } catch {
          btn.setAttribute("title", "Copy failed");
        }
      });
    });
  }

  /* ------------------------------------------------------------------
   * 4. Accessible ARIA Tabs (with hidden="until-found" & beforematch)
   * ------------------------------------------------------------------ */
  function initTabs(scope) {
    const root = scope || document;
    root.querySelectorAll(".tabs").forEach((tabsRoot) => {
      if (tabsRoot.dataset.tabsInit) return;
      tabsRoot.dataset.tabsInit = "1";
      const tablist = tabsRoot.querySelector('[role="tablist"]');
      if (!tablist) return;
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
      const panels = Array.from(tabsRoot.querySelectorAll(':scope > .tab-panels > [role="tabpanel"]'));

      function selectTab(targetTab, focusIt) {
        tabs.forEach((t, idx) => {
          const isSel = t === targetTab;
          t.setAttribute("aria-selected", String(isSel));
          t.tabIndex = isSel ? 0 : -1;
          const panel = panels[idx];
          if (panel) {
            if (isSel) panel.removeAttribute("hidden");
            else panel.setAttribute("hidden", "until-found");
          }
        });
        if (focusIt) targetTab.focus();
      }

      tabs.forEach((tab, idx) => {
        tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
        tab.addEventListener("click", () => selectTab(tab, false));
        tab.addEventListener("keydown", (e) => {
          let nextIdx = idx;
          if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
          else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === "Home") nextIdx = 0;
          else if (e.key === "End") nextIdx = tabs.length - 1;
          else return;
          e.preventDefault();
          selectTab(tabs[nextIdx], true);
        });
      });

      panels.forEach((panel, idx) => {
        panel.addEventListener("beforematch", () => {
          if (tabs[idx]) selectTab(tabs[idx], false);
        });
      });
    });
  }

  /* ------------------------------------------------------------------
   * 5. Collapsible Desktop + Mobile Side-Rail & Reading Progress
   * ------------------------------------------------------------------ */
  function initNavigationChrome() {
    const rail = document.querySelector(".side-rail");
    const openBtn = document.querySelector("[data-rail-toggle]");
    const collapseBtn = document.querySelector("[data-rail-collapse]");
    const scrim = document.querySelector(".rail-scrim");
    const mobileMq = window.matchMedia("(max-width: 64rem)");
    const isMobile = () => mobileMq.matches;

    function syncDesktopCollapsed(collapsed, persist) {
      document.body.classList.toggle("rail-collapsed", collapsed);
      if (collapseBtn) {
        const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
        collapseBtn.setAttribute("aria-expanded", String(!collapsed));
        collapseBtn.setAttribute("aria-label", label);
        collapseBtn.title = label;
        const txt = collapseBtn.querySelector("[data-rail-label]");
        if (txt) txt.textContent = collapsed ? "Expand" : "Collapse";
      }
      if (persist) {
        try { localStorage.setItem(RAIL_KEY, collapsed ? "1" : "0"); } catch { /* ignore */ }
      }
    }

    function setMobileOpen(open) {
      if (!rail) return;
      rail.classList.toggle("is-open", open);
      if (scrim) scrim.classList.toggle("is-open", open);
      if (openBtn) {
        const label = open ? "Close navigation" : "Open navigation";
        openBtn.setAttribute("aria-expanded", String(open));
        openBtn.setAttribute("aria-label", label);
        openBtn.title = label;
      }
      if (open) {
        const first = rail.querySelector(".rail-link, a");
        if (first) first.focus();
      }
    }

    function applyViewportMode() {
      if (!rail) return;
      setMobileOpen(false);
      if (isMobile()) {
        document.body.classList.remove("rail-collapsed");
      } else {
        let saved = false;
        try {
          const val = localStorage.getItem(RAIL_KEY) ?? localStorage.getItem(LEGACY_RAIL_KEY);
          saved = val === "1";
        } catch {
          saved = false;
        }
        syncDesktopCollapsed(saved, false);
      }
    }

    if (rail) {
      applyViewportMode();
      mobileMq.addEventListener("change", applyViewportMode);
      if (collapseBtn) {
        collapseBtn.addEventListener("click", () => {
          syncDesktopCollapsed(!document.body.classList.contains("rail-collapsed"), true);
        });
      }
      if (openBtn) {
        openBtn.addEventListener("click", () => setMobileOpen(!rail.classList.contains("is-open")));
      }
      if (scrim) scrim.addEventListener("click", () => setMobileOpen(false));
      rail.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => { if (isMobile()) setMobileOpen(false); });
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isMobile() && rail.classList.contains("is-open")) {
          setMobileOpen(false);
          if (openBtn) openBtn.focus();
        }
      });
    }

    const bar = document.querySelector(".read-progress-fill");
    const topbar = document.querySelector(".topbar");
    const crumbBar = document.querySelector(".breadcrumb-bar");
    const isLessonPage = Boolean(rail);

    const syncCrumbHeight = () => {
      if (crumbBar && isLessonPage) {
        document.documentElement.style.setProperty("--crumb-h", `${Math.round(crumbBar.getBoundingClientRect().height)}px`);
      }
    };

    if (bar || isLessonPage) {
      let lastY = window.scrollY;
      let ticking = false;
      const updateScroll = () => {
        ticking = false;
        const y = window.scrollY;
        if (bar) {
          const docH = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
          bar.style.width = pct.toFixed(1) + "%";
        }
        if (isLessonPage && topbar) {
          const topbarFocused = topbar.contains(document.activeElement);
          if (y < 40 || topbarFocused) {
            document.body.classList.remove("header-hidden");
          } else if (y > lastY + 8 && y > 80) {
            document.body.classList.add("header-hidden");
          } else if (y < lastY - 8) {
            document.body.classList.remove("header-hidden");
          }
        }
        lastY = y;
      };
      window.addEventListener("scroll", () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateScroll);
        }
      }, { passive: true });
      window.addEventListener("resize", syncCrumbHeight, { passive: true });
      syncCrumbHeight();
      updateScroll();
    }
  }

  /* ------------------------------------------------------------------
   * 6. Shared Non-Spoiler Quiz Evaluator & Reset
   * ------------------------------------------------------------------ */
  function bindQuizOptionReset(card) {
    if (card.dataset.optionResetBound) return;
    card.dataset.optionResetBound = "1";
    const type = card.dataset.quizType || "mcq";
    if (type === "fill") initFillCard(card);
    else if (type === "reorder") initReorderCard(card);
    card.querySelectorAll('input[type="radio"], input[type="text"]').forEach((inp) => {
      inp.addEventListener("change", () => {
        card.querySelectorAll(".quiz-option").forEach((lbl) => {
          lbl.classList.remove("is-picked-ok", "is-picked-wrong");
        });
      });
    });
  }

  function initFillCard(card) {
    const slots = Array.from(card.querySelectorAll(".fill-slot"));
    const chips = Array.from(card.querySelectorAll(".fill-chip"));
    if (!slots.length || !chips.length) return;
    let activeSlot = slots[0];

    function syncActive() {
      slots.forEach((s) => s.classList.toggle("is-active", s === activeSlot));
    }

    function clearSlot(slot) {
      const tokIdx = slot.dataset.chipIdx;
      if (tokIdx !== undefined && tokIdx !== "") {
        const chip = chips[Number(tokIdx)];
        if (chip) {
          chip.disabled = false;
          chip.classList.remove("is-used");
        }
      }
      slot.textContent = "___";
      slot.dataset.filled = "";
      slot.dataset.chipIdx = "";
      slot.classList.remove("is-filled", "is-ok", "is-wrong");
    }

    slots.forEach((slot) => {
      if (!slot.textContent.trim()) slot.textContent = "___";
      slot.setAttribute("aria-label", slot.getAttribute("aria-label") || "Code blank slot");
      slot.addEventListener("click", () => {
        if (slot.dataset.filled) clearSlot(slot);
        activeSlot = slot;
        syncActive();
      });
    });

    chips.forEach((chip, ci) => {
      chip.addEventListener("click", () => {
        if (chip.disabled) return;
        const target =
          (activeSlot && !activeSlot.dataset.filled ? activeSlot : null) ||
          slots.find((s) => !s.dataset.filled);
        if (!target) return;
        target.textContent = chip.dataset.token || chip.textContent.trim();
        target.dataset.filled = chip.dataset.token || chip.textContent.trim();
        target.dataset.chipIdx = String(ci);
        target.classList.add("is-filled");
        target.classList.remove("is-ok", "is-wrong");
        chip.disabled = true;
        chip.classList.add("is-used");
        activeSlot = slots.find((s) => !s.dataset.filled) || null;
        syncActive();
      });
    });

    card._resetFill = () => {
      slots.forEach(clearSlot);
      activeSlot = slots[0] || null;
      syncActive();
    };
    syncActive();
  }

  function initReorderCard(card) {
    const list = card.querySelector("[data-reorder-list]");
    if (!list) return;
    const items = () => Array.from(list.querySelectorAll(".reorder-item"));
    const prefersReduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const initItems = items();
    initItems.forEach((el, i) => {
      el.dataset.initPos = String(i);
      if (!el.querySelector(".reorder-handle")) {
        el.insertAdjacentHTML("afterbegin", `<span class="reorder-handle" aria-hidden="true">${iconUse("i-grip", "ui-icon-sm")}</span>`);
      }
      el.setAttribute("tabindex", "0");
    });

    let dragEl = null;
    let startPageY = 0;
    let startOffsetTop = 0;
    let settleTimer = null;

    function clearFeedback() {
      items().forEach((el) => el.classList.remove("is-ok", "is-wrong"));
    }

    function flipAnimate(mutate, skipEl) {
      const all = items();
      const reduce = prefersReduced();
      const firstTops = new Map();
      if (!reduce) {
        all.forEach((el) => {
          if (el !== skipEl) firstTops.set(el, el.getBoundingClientRect().top);
        });
      }
      const changed = mutate();
      if (!changed || reduce) return changed;

      const moved = [];
      all.forEach((el) => {
        if (el === skipEl) return;
        const first = firstTops.get(el);
        const last = el.getBoundingClientRect().top;
        const dy = first - last;
        if (Math.abs(dy) > 0.5) {
          el.style.transition = "none";
          el.style.transform = `translate3d(0, ${dy}px, 0)`;
          moved.push(el);
        }
      });
      if (!moved.length) return changed;
      void list.offsetHeight;
      moved.forEach((el) => {
        el.style.transition = "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)";
        el.style.transform = "";
      });
      setTimeout(() => {
        moved.forEach((el) => {
          if (el !== dragEl) el.style.transition = "";
        });
      }, 220);
      return changed;
    }

    function moveItemBy(el, delta) {
      flipAnimate(() => {
        const all = items();
        const idx = all.indexOf(el);
        const nextIdx = idx + delta;
        if (nextIdx < 0 || nextIdx >= all.length) return false;
        if (delta < 0) list.insertBefore(el, all[nextIdx]);
        else list.insertBefore(el, all[nextIdx].nextSibling);
        return true;
      });
      clearFeedback();
      el.focus();
    }

    list.addEventListener("keydown", (e) => {
      const el = e.target.closest(".reorder-item");
      if (!el) return;
      if (e.key === "ArrowUp") { e.preventDefault(); moveItemBy(el, -1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); moveItemBy(el, 1); }
    });

    list.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".reorder-item");
      if (!el || e.button > 0) return;
      if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
      dragEl = el;
      startPageY = e.pageY;
      startOffsetTop = dragEl.offsetTop;
      dragEl.style.transition = "none";
      dragEl.style.transform = prefersReduced() ? "" : "translate3d(0, 0, 0) scale(1.015)";
      dragEl.classList.add("is-dragging");
      try { dragEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      e.preventDefault();
    });

    list.addEventListener("pointermove", (e) => {
      if (!dragEl) return;
      const el = dragEl;
      const dragCenter = startOffsetTop + el.offsetHeight / 2 + (e.pageY - startPageY);
      const siblings = items().filter((x) => x !== el);
      let targetBefore = null;
      for (const sib of siblings) {
        if (dragCenter < sib.offsetTop + sib.offsetHeight / 2) {
          targetBefore = sib;
          break;
        }
      }
      const needsMove = targetBefore
        ? el.nextElementSibling !== targetBefore
        : list.lastElementChild !== el;
      if (needsMove) {
        flipAnimate(() => {
          if (targetBefore) list.insertBefore(el, targetBefore);
          else list.appendChild(el);
          return true;
        }, el);
        clearFeedback();
      }
      if (!prefersReduced()) {
        const dy = (e.pageY - startPageY) - (el.offsetTop - startOffsetTop);
        el.style.transform = `translate3d(0, ${dy}px, 0) scale(1.015)`;
      }
    });

    const endDrag = () => {
      if (!dragEl) return;
      const el = dragEl;
      dragEl = null;
      el.classList.remove("is-dragging");
      if (prefersReduced()) {
        el.style.transition = "";
        el.style.transform = "";
        return;
      }
      el.classList.add("is-settling");
      el.style.transition = "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "translate3d(0, 0, 0) scale(1)";
      settleTimer = setTimeout(() => {
        el.classList.remove("is-settling");
        el.style.transition = "";
        el.style.transform = "";
        settleTimer = null;
      }, 200);
    };
    list.addEventListener("pointerup", endDrag);
    list.addEventListener("pointercancel", endDrag);

    card._resetReorder = () => {
      if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
      flipAnimate(() => {
        const cur = items();
        const sorted = cur.slice().sort((a, b) => Number(a.dataset.initPos) - Number(b.dataset.initPos));
        const changed = sorted.some((el, i) => cur[i] !== el);
        sorted.forEach((el) => {
          el.classList.remove("is-ok", "is-wrong", "is-dragging", "is-settling");
          el.style.transition = "";
          el.style.transform = "";
          list.appendChild(el);
        });
        return changed;
      });
    };
  }

  function resetQuizCards(cards) {
    cards.forEach((card) => {
      card.querySelectorAll('input[type="radio"]').forEach((r) => { r.checked = false; });
      card.querySelectorAll('input[type="text"]').forEach((t) => { t.value = ""; });
      card.querySelectorAll(".quiz-option").forEach((lbl) => {
        lbl.classList.remove("is-picked-ok", "is-picked-wrong");
      });
      if (typeof card._resetFill === "function") card._resetFill();
      if (typeof card._resetReorder === "function") card._resetReorder();
      const fb = card.querySelector(".quiz-feedback");
      if (fb) fb.remove();
    });
  }

  function evaluateQuizCard(card) {
    bindQuizOptionReset(card);
    const type = card.dataset.quizType || "mcq";
    const expected = (card.dataset.answer || "").trim();
    const explanation = card.dataset.explanation || "";

    card.querySelectorAll(".quiz-option").forEach((lbl) => {
      lbl.classList.remove("is-picked-ok", "is-picked-wrong");
    });

    let fb = card.querySelector(".quiz-feedback");
    if (!fb) {
      fb = document.createElement("div");
      fb.className = "quiz-feedback";
      card.appendChild(fb);
    }

    let isCorrect = false;
    let answered = false;
    let chosenLabel = null;
    let customWrong = null;

    if (type === "mcq") {
      const chosen = card.querySelector('input[type="radio"]:checked');
      if (chosen) {
        answered = true;
        chosenLabel = chosen.closest(".quiz-option");
        isCorrect = chosen.value.trim().toLowerCase() === expected.toLowerCase();
      }
    } else if (type === "text") {
      const input = card.querySelector('input[type="text"]');
      if (input && input.value.trim().length > 0) {
        answered = true;
        const accepted = expected.split("|").map((s) => s.trim().toLowerCase().replace(/\s+/g, " "));
        const given = input.value.trim().toLowerCase().replace(/\s+/g, " ").replace(/;$/, "");
        isCorrect = accepted.includes(given);
      }
    } else if (type === "fill") {
      const slots = Array.from(card.querySelectorAll(".fill-slot"));
      const allFilled = slots.length > 0 && slots.every((s) => Boolean(s.dataset.filled));
      if (!allFilled) {
        fb.className = "quiz-feedback is-wrong";
        fb.innerHTML = "<strong>Fill all blanks first.</strong> Click a token below to fill each blank slot, then check your answer.";
        return { answered: false, isCorrect: false };
      }
      answered = true;
      let wrongCount = 0;
      slots.forEach((slot) => {
        const val = (slot.dataset.filled || "").trim().toLowerCase();
        const accepted = (slot.dataset.answer || "").split("|").map((s) => s.trim().toLowerCase());
        const ok = accepted.includes(val);
        slot.classList.toggle("is-ok", ok);
        slot.classList.toggle("is-wrong", !ok);
        if (!ok) wrongCount += 1;
      });
      isCorrect = wrongCount === 0;
      if (!isCorrect) {
        customWrong =
          card.dataset.wrongHint ||
          `${wrongCount} blank${wrongCount === 1 ? "" : "s"} ${wrongCount === 1 ? "does" : "do"} not match. Click a highlighted blank to return its token and try another choice.`;
      }
    } else if (type === "reorder") {
      const listItems = Array.from(card.querySelectorAll(".reorder-item"));
      if (listItems.length) {
        answered = true;
        let wrongCount = 0;
        listItems.forEach((el, idx) => {
          const ok = Number(el.dataset.order) === idx + 1;
          el.classList.toggle("is-ok", ok);
          el.classList.toggle("is-wrong", !ok);
          if (!ok) wrongCount += 1;
        });
        isCorrect = wrongCount === 0;
        if (!isCorrect) {
          customWrong =
            card.dataset.wrongHint ||
            `${wrongCount} line${wrongCount === 1 ? " is" : "s are"} out of position. Drag the highlighted line${wrongCount === 1 ? "" : "s"} into valid SQL order and check again.`;
        }
      }
    }

    if (!answered) {
      fb.className = "quiz-feedback is-wrong";
      fb.innerHTML = "<strong>Select an answer first.</strong> Choose one of the options above, then check your answer.";
      return { answered: false, isCorrect: false };
    }

    if (isCorrect) {
      if (chosenLabel) chosenLabel.classList.add("is-picked-ok");
      fb.className = "quiz-feedback is-correct";
      fb.innerHTML = `<strong>Correct.</strong> ${escapeHtml(explanation)}`;
    } else {
      if (chosenLabel) chosenLabel.classList.add("is-picked-wrong");
      const wrongReason =
        customWrong ||
        (chosenLabel && chosenLabel.dataset.feedback) ||
        card.dataset.wrongHint ||
        "That option does not hold for this scenario. Re-check the conditions in the prompt and try another option.";
      fb.className = "quiz-feedback is-wrong";
      fb.innerHTML = `<strong>Why this choice is wrong:</strong> ${escapeHtml(wrongReason)}`;
    }

    return { answered: true, isCorrect };
  }

  /* ------------------------------------------------------------------
   * 7. Multi-Page Chapter & Subtopic Progress Engine
   * ------------------------------------------------------------------ */
  function initChapterModule() {
    const { chapter } = getCourseContext();
    const chapterId = (chapter && chapter.id) || document.body.dataset.chapter;
    if (!chapterId) return;

    const unitIds = chapter ? window.LM_COURSES.getUnitIds(chapter) : [];
    const totalEx = chapter ? chapter.exerciseCount : 0;
    const expectedQuiz = chapter ? chapter.quizCount : 8;
    const currentUnit = document.body.dataset.unit || "overview";

    const state = loadState();
    state.lastChapter = chapterId;
    if (chapter) {
      const flatNav = window.LM_COURSES.flattenNav(chapter);
      const item = flatNav.find((it) => it.id === currentUnit);
      state.lastUrl = `chapters/${chapterId}/${item ? item.href : "index.html"}`;
      state.lastLabel = item ? item.pageLabel : `CH ${String(chapter.num).padStart(2, "0")} Overview`;
    }
    const ch = ensureChapterState(state, chapterId);
    saveState(state);

    const exerciseChecks = Array.from(document.querySelectorAll("[data-exercise-check]"));
    const quizCards = Array.from(document.querySelectorAll(".quiz-card:not(.qc-card)"));

    function computeProgress() {
      const prog = calcChapterProgress(ch, { unitIds, exerciseCount: totalEx, quizCount: expectedQuiz });

      const pctEl = document.querySelector("[data-chapter-pct]");
      const countEl = document.querySelector("[data-chapter-count]");
      const meterEl = document.querySelector("[data-chapter-meter]");
      if (pctEl) pctEl.textContent = prog.pct + "%";
      if (countEl) countEl.textContent = `${prog.doneUnits}/${prog.totalUnits} units`;
      if (meterEl) meterEl.style.width = prog.pct + "%";

      document.querySelectorAll("[data-rail-unit]").forEach((link) => {
        const key = link.dataset.railUnit;
        if (key === "quiz-practice") {
          const allEx = prog.totalEx === 0 || prog.doneEx >= prog.totalEx;
          link.classList.toggle("is-done", prog.quizPass === 1 && allEx);
        } else {
          link.classList.toggle("is-done", Boolean(ch.units[key]));
        }
      });

      document.querySelectorAll("[data-rail-group]").forEach((group) => {
        const ids = (group.dataset.railGroup || "").split(",").map((s) => s.trim()).filter(Boolean);
        const doneCount = ids.filter((id) => Boolean(ch.units[id])).length;
        const allDone = ids.length > 0 && doneCount === ids.length;
        const hasActive = Boolean(group.querySelector('.rail-link[aria-current="page"], .rail-link.is-active'));
        group.classList.toggle("is-done", allDone);
        group.classList.toggle("has-active", hasActive);
        const countBadge = group.querySelector("[data-rail-group-count]");
        if (countBadge) countBadge.textContent = `${doneCount}/${ids.length}`;
      });

      let currentMarked = false;
      document.querySelectorAll("[data-subtopic-status]").forEach((badge) => {
        if (!badge.dataset.defaultCta) badge.dataset.defaultCta = badge.textContent.trim() || "Start";
        const key = badge.dataset.subtopicStatus;
        const row = badge.closest(".subtopic-row");
        let isStepDone = false;
        let ctaLabel = badge.dataset.defaultCta;

        if (key === "quiz-practice") {
          const allEx = prog.totalEx === 0 || prog.doneEx >= prog.totalEx;
          if (prog.quizPass === 1 && allEx) {
            isStepDone = true;
            ctaLabel = "Completed";
          } else if (ch.quizBest !== null || prog.doneEx > 0) {
            ctaLabel = `Quiz ${ch.quizBest ?? 0}/${prog.effQuizTotal} · ${prog.doneEx}/${prog.totalEx} ex`;
          }
        } else if (key.includes(",")) {
          const groupIds = key.split(",").map((s) => s.trim()).filter(Boolean);
          const groupDone = groupIds.filter((id) => Boolean(ch.units[id])).length;
          if (groupIds.length > 0 && groupDone === groupIds.length) {
            isStepDone = true;
            ctaLabel = "Completed";
          } else if (groupDone > 0) {
            ctaLabel = `${groupDone}/${groupIds.length} cleared`;
          }
        } else if (ch.units[key]) {
          isStepDone = true;
          ctaLabel = "Completed";
        }

        if (row) {
          row.classList.toggle("is-step-done", isStepDone);
          const isCurrent = !isStepDone && !currentMarked;
          if (isCurrent) currentMarked = true;
          row.classList.toggle("is-step-current", isCurrent);
        }

        badge.textContent = ctaLabel;
        badge.classList.toggle("is-complete", isStepDone);
      });
    }

    // Auto-complete the current lesson when navigating forward via Next
    document.querySelectorAll(".unit-pager .pager-card.is-next").forEach((nextLink) => {
      const completeUid = nextLink.dataset.completeUnit || (currentUnit !== "overview" ? currentUnit : "");
      if (!completeUid || completeUid === "quiz-practice") return;
      nextLink.addEventListener("click", () => {
        ch.units[completeUid] = true;
        ch.updatedAt = new Date().toISOString();
        saveState(state);
        computeProgress();
      });
    });

    exerciseChecks.forEach((cb) => {
      const eid = cb.dataset.exerciseCheck;
      cb.checked = Boolean(ch.exercises[eid]);
      cb.addEventListener("change", () => {
        ch.exercises[eid] = cb.checked;
        ch.updatedAt = new Date().toISOString();
        saveState(state);
        computeProgress();
      });
    });

    const gradeBtn = document.querySelector("[data-quiz-grade]");
    const resetQuizBtn = document.querySelector("[data-quiz-reset]");
    const scoreOutput = document.querySelector("[data-quiz-score]");

    if (quizCards.length) {
      ch.quizTotal = quizCards.length;
      if (ch.quizBest !== null && scoreOutput) {
        scoreOutput.textContent = `Best score: ${ch.quizBest} / ${quizCards.length}`;
      }
    }

    quizCards.forEach(bindQuizOptionReset);

    if (gradeBtn) {
      gradeBtn.addEventListener("click", () => {
        let correct = 0;
        quizCards.forEach((card) => {
          if (evaluateQuizCard(card).isCorrect) correct += 1;
        });
        if (ch.quizBest === null || correct > ch.quizBest) ch.quizBest = correct;
        ch.quizTotal = quizCards.length;
        ch.updatedAt = new Date().toISOString();
        saveState(state);

        if (scoreOutput) {
          const pct = Math.round((correct / quizCards.length) * 100);
          scoreOutput.textContent = `Score: ${correct} / ${quizCards.length} (${pct}%) — Best: ${ch.quizBest} / ${quizCards.length}`;
        }
        computeProgress();
      });
    }

    if (resetQuizBtn) {
      resetQuizBtn.addEventListener("click", () => {
        resetQuizCards(quizCards);
        if (scoreOutput) {
          scoreOutput.textContent =
            ch.quizBest !== null
              ? `Quiz cleared. Best recorded score: ${ch.quizBest} / ${quizCards.length}`
              : "Answer the questions above and select Check answers.";
        }
      });
    }

    computeProgress();
  }

  /* ------------------------------------------------------------------
   * 8. Per-Subtopic Quick Checks (Single-Block Carousel)
   * ------------------------------------------------------------------ */
  function initQuickChecks() {
    document.querySelectorAll(".quick-check").forEach((block) => {
      const cards = Array.from(block.querySelectorAll(".qc-card"));
      const head = block.querySelector(".quick-check-head");
      const summaryBar = block.querySelector(".quiz-summary-bar");
      const gradeBtn = block.querySelector("[data-qc-grade]");
      const resetBtn = block.querySelector("[data-qc-reset]");
      const scoreEl = block.querySelector("[data-qc-score]");
      if (!cards.length || !gradeBtn || !summaryBar) return;

      let activeIndex = 0;
      const results = new Array(cards.length).fill(null);

      const stage = document.createElement("div");
      stage.className = "qc-stage";
      cards[0].parentNode.insertBefore(stage, cards[0]);
      cards.forEach((card) => stage.appendChild(card));

      const headMeta = document.createElement("div");
      headMeta.className = "qc-head-meta";

      const counterEl = document.createElement("span");
      counterEl.className = "qc-counter";

      const stepsWrap = document.createElement("div");
      stepsWrap.className = "qc-steps";
      stepsWrap.setAttribute("role", "group");
      stepsWrap.setAttribute("aria-label", "Quick check questions");

      const stepButtons = cards.map((_, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "qc-step-btn";
        b.textContent = String(i + 1);
        b.setAttribute("aria-label", `Question ${i + 1} of ${cards.length}`);
        b.addEventListener("click", () => goTo(i));
        stepsWrap.appendChild(b);
        return b;
      });

      if (scoreEl) {
        scoreEl.textContent = "";
        headMeta.appendChild(scoreEl);
      }
      headMeta.append(counterEl, stepsWrap);
      if (head) head.appendChild(headMeta);

      const navGroup = document.createElement("div");
      navGroup.className = "qc-nav-group";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "btn btn-sm icon-action-btn";
      prevBtn.setAttribute("aria-label", "Previous question");
      prevBtn.title = "Previous question";
      prevBtn.innerHTML = iconUse("i-prev", "ui-icon-sm");

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn btn-sm icon-action-btn";
      nextBtn.setAttribute("aria-label", "Next question");
      nextBtn.title = "Next question";
      nextBtn.innerHTML = iconUse("i-next", "ui-icon-sm");

      navGroup.append(prevBtn, nextBtn);

      const actionGroup = document.createElement("div");
      actionGroup.className = "qc-action-group";
      gradeBtn.setAttribute("aria-label", "Check answer");
      gradeBtn.title = "Check answer";
      gradeBtn.innerHTML = `${iconUse("i-check-sm", "ui-icon-sm")}<span>Check</span>`;
      actionGroup.appendChild(gradeBtn);
      if (resetBtn) {
        resetBtn.classList.add("icon-action-btn");
        resetBtn.setAttribute("aria-label", "Reset quick check");
        resetBtn.title = "Reset quick check";
        resetBtn.innerHTML = iconUse("i-reset", "ui-icon-sm");
        actionGroup.appendChild(resetBtn);
      }

      summaryBar.replaceChildren(navGroup, actionGroup);

      function updateMeta() {
        counterEl.textContent = `${activeIndex + 1} / ${cards.length}`;
        prevBtn.disabled = activeIndex === 0;
        nextBtn.disabled = activeIndex === cards.length - 1;

        stepButtons.forEach((btn, i) => {
          if (i === activeIndex) btn.setAttribute("aria-current", "step");
          else btn.removeAttribute("aria-current");
          btn.classList.toggle("is-correct", results[i] === true);
          btn.classList.toggle("is-wrong", results[i] === false);
        });

        const checkedCount = results.filter((r) => r !== null).length;
        const correctCount = results.filter((r) => r === true).length;
        if (scoreEl) scoreEl.textContent = checkedCount > 0 ? `${correctCount} / ${cards.length} correct` : "";
      }

      function goTo(idx) {
        activeIndex = Math.max(0, Math.min(cards.length - 1, idx));
        cards.forEach((card, i) => { card.hidden = i !== activeIndex; });
        updateMeta();
      }

      cards.forEach(bindQuizOptionReset);

      prevBtn.addEventListener("click", () => goTo(activeIndex - 1));
      nextBtn.addEventListener("click", () => goTo(activeIndex + 1));
      gradeBtn.addEventListener("click", () => {
        const res = evaluateQuizCard(cards[activeIndex]);
        if (!res.answered) return;
        results[activeIndex] = res.isCorrect;
        updateMeta();
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          results.fill(null);
          resetQuizCards(cards);
          goTo(0);
        });
      }

      goTo(0);
    });
  }

  /* ------------------------------------------------------------------
   * 9. In-Chunk Prediction-Before-Reveal Prompts (Pure CSS Counters)
   * ------------------------------------------------------------------ */
  function initPredictBoxes() {
    document.querySelectorAll("[data-predict]").forEach((box) => {
      const btns = Array.from(box.querySelectorAll("[data-predict-opt]"));
      const fb = box.querySelector("[data-predict-feedback]");
      if (!btns.length || !fb) return;

      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const isCorrect = btn.dataset.correct === "true";
          const msg = btn.dataset.feedback || "";
          btns.forEach((b) => {
            b.classList.remove("is-chosen-ok", "is-chosen-bad");
            b.setAttribute("aria-pressed", String(b === btn));
          });
          btn.classList.add(isCorrect ? "is-chosen-ok" : "is-chosen-bad");
          fb.hidden = false;
          fb.className = "predict-feedback " + (isCorrect ? "is-ok" : "is-bad");
          fb.innerHTML = `<strong>${isCorrect ? "Spot on." : "Why that falls short:"}</strong> ${escapeHtml(msg)}`;
        });
      });
    });
  }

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

  /* ------------------------------------------------------------------
   * Export Shared Helpers & Boot
   * ------------------------------------------------------------------ */
  window.LM = Object.assign(window.LM || {}, {
    escapeHtml,
    iconUse,
    progressRingHtml,
    formatDuration,
    calcChapterProgress,
    resetQuizCards,
    loadState,
    saveState,
    initCodeBlocks,
    initTabs,
    breadcrumbBarHtml
  });

  // Mount navigation shell synchronously before first paint when loaded at end of <body>
  if (document.body) mountShell();

  document.addEventListener("DOMContentLoaded", () => {
    mountShell();
    initThemeToggle();
    initCodeBlocks();
    initTabs();
    initNavigationChrome();
    initChapterModule();
    initQuickChecks();
    initPredictBoxes();
    initHubDashboard();
    initPlatformCatalog();
  });
})();

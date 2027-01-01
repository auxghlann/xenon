/* xenon Shared Platform Core
 * Utilities, SVG sprite, storage adapter, shell mounting, theme, code highlighting, ARIA tabs.
 * Zero external dependencies. 100% offline-compatible via file://.
 */
(function () {
  "use strict";

  const SCHEME_KEY = "color-scheme";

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
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Storage blocked; UI still works in memory */
    }
  }

  function loadState(customKey) {
    const p = loadJson(getStorageKey(customKey), null);
    return {
      chapters: p && typeof p.chapters === "object" && p.chapters ? p.chapters : {},
      lastChapter: p && p.lastChapter ? p.lastChapter : null,
      lastUrl: p && p.lastUrl ? p.lastUrl : null,
      lastLabel: p && p.lastLabel ? p.lastLabel : null
    };
  }

  function saveState(state, customKey) {
    saveJson(getStorageKey(customKey), state);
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

  window.LM = Object.assign(window.LM || {}, {
    escapeHtml,
    iconUse,
    progressRingHtml,
    formatDuration,
    getCourseContext,
    getStorageKey,
    loadJson,
    saveJson,
    loadState,
    saveState,
    ensureChapterState,
    calcChapterProgress,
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
  });
})();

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
    <symbol id="i-prev" viewBox="0 0 24 24"><path stroke-width="2" d="m15 18-6-6 6-6"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path stroke-width="2" d="m9 18 6-6-6-6"/></symbol>
  </defs></svg>`;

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
    const isPractice = activeNav === "practice";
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
            `<a class="topbar-nav-link" href="${coursesHref}"${isPractice ? "" : ' aria-current="page"'}>Courses</a>` +
            `<a class="topbar-nav-link" href="${practiceHref}"${isPractice ? ' aria-current="page"' : ""}>Practice</a>` +
          `</nav>` +
        `</div>` +
        `<div class="topbar-right">${themeToggleHtml()}</div>` +
      `</header>`
    );
  }

  function breadcrumbBarHtml(crumbs, isHub) {
    if (!crumbs || !crumbs.length) return "";
    const items = crumbs
      .map((c, idx) => {
        const isLast = idx === crumbs.length - 1;
        return isLast || !c.href
          ? `<li class="breadcrumb-item"><span aria-current="page">${escapeHtml(c.label)}</span></li>`
          : `<li class="breadcrumb-item"><a href="${c.href}">${escapeHtml(c.label)}</a></li>`;
      })
      .join("");
    return (
      `<nav class="breadcrumb-bar${isHub ? " is-hub" : ""}" aria-label="Breadcrumb">` +
        `<ol class="breadcrumb-list">${items}</ol>` +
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

    if (isPractice) {
      const headerHtml =
        `<a class="skip-link" href="#main-content">Skip to practice problems</a>` +
        globalHeaderHtml(root, false, "practice") +
        `<div id="practice-breadcrumb-slot"></div>`;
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
    const crumbLabel = currentUnit === "overview" ? "Overview" : (activeItem && activeItem.crumb) || currentUnit;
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

    // Build consistent prev/next chapter + hub + catalog footer links
    const chIdx = course.chapters.findIndex((c) => c.id === chapter.id);
    const prevCh = chIdx > 0 ? course.chapters[chIdx - 1] : null;
    const nextCh = chIdx >= 0 && chIdx < course.chapters.length - 1 ? course.chapters[chIdx + 1] : null;
    let footerLinksHtml = "";
    if (prevCh) footerLinksHtml += `<a href="../${prevCh.id}/index.html">${escapeHtml(prevCh.title)}</a>`;
    if (nextCh) footerLinksHtml += `<a href="../${nextCh.id}/index.html">${escapeHtml(nextCh.title)}</a>`;
    footerLinksHtml += `<a href="../../index.html">All Chapters</a><a href="${root}/index.html">All Courses</a>`;

    const crumbs = [
      { label: "Courses", href: `${root}/index.html` },
      { label: course.title, href: "../../index.html" },
      overviewActive
        ? { label: `Chapter ${chapter.num}` }
        : { label: `Chapter ${chapter.num}`, href: "index.html" }
    ];
    if (!overviewActive) crumbs.push({ label: crumbLabel });

    const chromeHtml =
      `<a class="skip-link" href="#main-content">Skip to lesson content</a>` +
      `<div class="read-progress" aria-hidden="true"><div class="read-progress-fill"></div></div>` +
      globalHeaderHtml(root, true) +
      breadcrumbBarHtml(crumbs, false) +
      `<div class="rail-scrim" aria-hidden="true"></div>`;

    const railHtml =
      `<aside id="module-rail" class="side-rail" aria-label="Chapter ${chapter.num} navigation">` +
        `<div class="rail-toolbar">` +
          `<button type="button" class="rail-collapse-btn" data-rail-collapse aria-expanded="true" aria-controls="module-rail" aria-label="Collapse sidebar" title="Collapse sidebar">` +
            `${iconUse("i-collapse")}<span data-rail-label>Collapse</span>` +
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
        `<nav aria-label="Chapter ${chapter.num} subtopics">` +
          `<ul class="rail-nav-list">${navHtml}</ul>` +
        `</nav>` +
        `<div class="rail-footer-links">${footerLinksHtml}</div>` +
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
      btn.addEventListener("click", async () => {
        const figure = btn.closest(".code-figure");
        const codeEl = figure ? figure.querySelector("pre > code") : null;
        if (!codeEl) return;
        const text = codeEl.dataset.rawSql || codeEl.textContent;
        const orig = btn.textContent;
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
          btn.textContent = "Copied";
          btn.setAttribute("aria-live", "polite");
          setTimeout(() => { btn.textContent = orig; }, 1600);
        } catch {
          btn.textContent = "Copy failed";
          setTimeout(() => { btn.textContent = orig; }, 1600);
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
    if (bar) {
      const updateBar = () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        bar.style.width = pct.toFixed(1) + "%";
      };
      window.addEventListener("scroll", updateBar, { passive: true });
      updateBar();
    }
  }

  /* ------------------------------------------------------------------
   * 6. Shared Non-Spoiler Quiz Evaluator & Reset
   * ------------------------------------------------------------------ */
  function bindQuizOptionReset(card) {
    if (card.dataset.optionResetBound) return;
    card.dataset.optionResetBound = "1";
    card.querySelectorAll('input[type="radio"], input[type="text"]').forEach((inp) => {
      inp.addEventListener("change", () => {
        card.querySelectorAll(".quiz-option").forEach((lbl) => {
          lbl.classList.remove("is-picked-ok", "is-picked-wrong");
        });
      });
    });
  }

  function resetQuizCards(cards) {
    cards.forEach((card) => {
      card.querySelectorAll('input[type="radio"]').forEach((r) => { r.checked = false; });
      card.querySelectorAll('input[type="text"]').forEach((t) => { t.value = ""; });
      card.querySelectorAll(".quiz-option").forEach((lbl) => {
        lbl.classList.remove("is-picked-ok", "is-picked-wrong");
      });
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
    const quizCards = Array.from(document.querySelectorAll(".quiz-card[data-quiz-id]"));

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

      document.querySelectorAll("[data-sublink-unit]").forEach((sublink) => {
        sublink.classList.toggle("is-done", Boolean(ch.units[sublink.dataset.sublinkUnit]));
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
      prevBtn.className = "btn btn-sm qc-nav-btn";
      prevBtn.innerHTML = `${iconUse("i-prev")}<span>Previous</span>`;

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn btn-sm qc-nav-btn";
      nextBtn.innerHTML = `<span>Next</span>${iconUse("i-next")}`;

      navGroup.append(prevBtn, nextBtn);

      const actionGroup = document.createElement("div");
      actionGroup.className = "qc-action-group";
      gradeBtn.textContent = "Check answer";
      actionGroup.appendChild(gradeBtn);
      if (resetBtn) actionGroup.appendChild(resetBtn);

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
    let chaptersCompleted = 0;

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
        totalUnitsAvailable += prog.totalUnits;
        totalUnitsDone += prog.doneUnits;
      }

      let label = built ? "Ready" : "Planned";
      let statusClass = built ? "is-ready" : "";
      if (built && ch) {
        if (prog.pct === 100) {
          chaptersCompleted += 1;
          label = "Completed";
          statusClass = "is-complete";
        } else if (prog.pct > 0) {
          label = `${prog.pct}% complete`;
          statusClass = "is-ready";
        }
      }

      row.dataset.progressState =
        prog.pct === 100 ? "completed" : prog.pct > 0 ? "in-progress" : built ? "ready" : "planned";

      const badge = row.querySelector("[data-row-status]");
      if (badge) {
        badge.textContent = label;
        badge.className = "status-tag " + statusClass;
      }

      const quizNote = row.querySelector("[data-row-quiz]");
      if (quizNote && ch && ch.quizBest !== null && ch.quizTotal > 0) {
        quizNote.textContent = `Best quiz: ${ch.quizBest}/${ch.quizTotal}`;
      }
    });

    const elCompleted = document.querySelector("[data-hub-completed]");
    const elUnits = document.querySelector("[data-hub-units]");
    const elPct = document.querySelector("[data-hub-pct]");
    const elMeter = document.querySelector("[data-hub-meter]");
    const overallPct = totalUnitsAvailable > 0 ? Math.round((totalUnitsDone / totalUnitsAvailable) * 100) : 0;

    if (elCompleted) elCompleted.textContent = `${chaptersCompleted}/${rows.length}`;
    if (elUnits) elUnits.textContent = `${totalUnitsDone}/${totalUnitsAvailable}`;
    if (elPct) elPct.textContent = `${overallPct}%`;
    if (elMeter) elMeter.style.width = `${overallPct}%`;

    const resumeLink = document.querySelector("[data-hub-resume]");
    if (resumeLink && state.lastUrl) {
      resumeLink.setAttribute("href", state.lastUrl);
      resumeLink.textContent = `Resume ${state.lastLabel || state.lastChapter.toUpperCase()}`;
    } else if (resumeLink && state.lastChapter) {
      const targetRow = rows.find((r) => r.dataset.chapterId === state.lastChapter && r.dataset.status === "ready");
      const href = targetRow && targetRow.querySelector("a.chapter-title-link")?.getAttribute("href");
      if (href) {
        resumeLink.setAttribute("href", href);
        resumeLink.textContent = `Resume ${state.lastChapter.toUpperCase()}`;
      }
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
    let platformUnitsDone = 0;
    let platformUnitsAvail = 0;

    cards.forEach((card) => {
      const course = window.LM_COURSES.getCourse(card.dataset.course);
      if (!course) return;

      const state = loadState(course.storageKey);
      let unitsAvail = 0;
      let unitsDone = 0;
      let chaptersMastered = 0;

      course.chapters.forEach((chSpec) => {
        const unitIds = window.LM_COURSES.getUnitIds(chSpec);
        const prog = calcChapterProgress(state.chapters[chSpec.id], {
          unitIds,
          exerciseCount: chSpec.exerciseCount,
          quizCount: chSpec.quizCount
        });
        unitsAvail += prog.totalUnits;
        unitsDone += prog.doneUnits;
        if (prog.pct === 100) chaptersMastered += 1;
      });

      platformUnitsAvail += unitsAvail;
      platformUnitsDone += unitsDone;

      const coursePct = unitsAvail > 0 ? Math.round((unitsDone / unitsAvail) * 100) : 0;
      const unitsEl = card.querySelector("[data-course-units]");
      const chEl = card.querySelector("[data-course-chapters]");
      const pctEl = card.querySelector("[data-course-pct]");
      const meterEl = card.querySelector("[data-course-meter]");
      const badgeEl = card.querySelector("[data-course-badge]");
      const resumeEl = card.querySelector("[data-course-resume]");

      if (unitsEl) unitsEl.textContent = `${unitsDone}/${unitsAvail} active units`;
      if (chEl) chEl.textContent = `${chaptersMastered}/${course.totalChapters} chapters mastered`;
      if (pctEl) pctEl.textContent = `${coursePct}%`;
      if (meterEl) meterEl.style.width = `${coursePct}%`;

      if (badgeEl) {
        if (unitsAvail > 0 && coursePct === 100 && chaptersMastered === course.chapters.length) {
          badgeEl.textContent = "Active modules complete";
          badgeEl.className = "status-tag is-complete";
        } else if (unitsDone > 0 || state.lastUrl) {
          badgeEl.textContent = "In progress";
          badgeEl.className = "status-tag is-ready";
        } else {
          badgeEl.textContent = `${course.chapters.length} of ${course.totalChapters} Modules Live`;
          badgeEl.className = "status-tag is-ready";
        }
      }

      if (resumeEl && state.lastUrl) {
        resumeEl.setAttribute("href", `modules/${course.id}/${state.lastUrl}`);
        resumeEl.textContent = `Resume ${state.lastLabel || "lesson"}`;
      }
    });

    const platUnitsEl = document.querySelector("[data-platform-units]");
    const platCoursesEl = document.querySelector("[data-platform-courses]");
    const platPctEl = document.querySelector("[data-platform-pct]");
    const platMeterEl = document.querySelector("[data-platform-meter]");
    const platPct = platformUnitsAvail > 0 ? Math.round((platformUnitsDone / platformUnitsAvail) * 100) : 0;
    const courseCount = window.LM_COURSES.list.length;

    if (platUnitsEl) platUnitsEl.textContent = `${platformUnitsDone}/${platformUnitsAvail}`;
    if (platCoursesEl) platCoursesEl.textContent = `${courseCount} ${courseCount === 1 ? "course" : "courses"}`;
    if (platPctEl) platPctEl.textContent = `${platPct}%`;
    if (platMeterEl) platMeterEl.style.width = `${platPct}%`;
  }

  /* ------------------------------------------------------------------
   * Export Shared Helpers & Boot
   * ------------------------------------------------------------------ */
  window.LM = Object.assign(window.LM || {}, {
    escapeHtml,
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

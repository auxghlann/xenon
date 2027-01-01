/* xenon Lesson Runtime
 * Sidebar/header chrome, chapter progress tracking, and scroll-gated lesson pacing.
 * Depends on: src/assets/js/core.js (and quiz.js on pages containing mastery quizzes)
 */
(function () {
  "use strict";

  const LM = window.LM;
  if (!LM) return;
  const RAIL_KEY = "lm_rail_collapsed";
  const {
    escapeHtml,
    iconUse,
    getCourseContext,
    loadState,
    saveState,
    ensureChapterState,
    calcChapterProgress
  } = LM;

  const bindQuizOptionReset = (...args) => LM.bindQuizOptionReset && LM.bindQuizOptionReset(...args);
  const evaluateQuizCard = (...args) => LM.evaluateQuizCard && LM.evaluateQuizCard(...args);
  const resetQuizCards = (...args) => LM.resetQuizCards && LM.resetQuizCards(...args);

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
          const val = localStorage.getItem(RAIL_KEY);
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
   * 9b. Scroll-Gated Progressive Lesson Reveal (Scroll-Down to Uncover)
   * ------------------------------------------------------------------ */
  function initScrollReveal() {
    const container = document.querySelector(".lesson-unit-single");
    if (!container) return;

    const kids = Array.from(container.children);
    const firstH2Idx = kids.findIndex((el) => el.matches("h2.unit-subhead"));
    if (firstH2Idx < 0) return;

    const h2Count = kids.filter((el) => el.matches("h2.unit-subhead")).length;
    if (h2Count < 2) return;

    const prefersReduced = () =>
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isFinalMarker = (el) =>
      el.classList.contains("subtopic-conclusion") ||
      el.classList.contains("quick-check") ||
      el.classList.contains("unit-pager");

    // Partition body children after Intro into sequential .lesson-step containers
    const groups = [];
    let current = null;
    for (let i = firstH2Idx; i < kids.length; i++) {
      const el = kids[i];
      if (el.matches("h2.unit-subhead")) {
        current = { title: el.textContent.trim().replace(/^\d+\.\s*/, ""), els: [el] };
        groups.push(current);
      } else if (isFinalMarker(el)) {
        let finalGroup = groups.find((g) => g.isFinal);
        if (!finalGroup) {
          const title = el.classList.contains("subtopic-conclusion")
            ? "Conclusion & Quick Check"
            : el.classList.contains("quick-check")
              ? "Quick Check"
              : "Lesson Navigation";
          finalGroup = { title, els: [], isFinal: true };
          groups.push(finalGroup);
        }
        finalGroup.els.push(el);
        current = finalGroup;
      } else if (current) {
        current.els.push(el);
      }
    }

    if (groups.length < 2) return;

    // Wrap each group into a .lesson-step element (preserves live DOM nodes & listeners)
    const steps = groups.map((g, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "lesson-step";
      wrap.dataset.stepIndex = String(idx);
      wrap.dataset.stepTitle = g.title;
      const firstEl = g.els[0];
      container.insertBefore(wrap, firstEl);
      g.els.forEach((el) => wrap.appendChild(el));
      if (idx === 0) {
        wrap.classList.add("is-revealed");
      } else {
        wrap.setAttribute("hidden", "until-found");
      }
      return wrap;
    });

    // Subtle visual scroll hint placed directly after the last revealed step (not an explicit Next button)
    const cue = document.createElement("div");
    cue.className = "scroll-cue";
    cue.setAttribute("role", "button");
    cue.setAttribute("tabindex", "0");
    container.appendChild(cue);

    let revealedCount = 1;
    let atBottomSince = 0;
    let lastRevealAt = 0;
    let touchStartY = null;
    let touchStartedAtBottom = false;

    const isAtBottom = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      return docHeight <= window.innerHeight + 24 || scrollBottom >= docHeight - 28;
    };

    const syncCue = () => {
      if (revealedCount >= steps.length) {
        cue.hidden = true;
        return;
      }
      cue.hidden = false;
      const dots = steps
        .map((_, idx) => {
          const cls =
            idx < revealedCount
              ? "scroll-cue-dot is-done"
              : idx === revealedCount
                ? "scroll-cue-dot is-next"
                : "scroll-cue-dot";
          return `<span class="${cls}" aria-hidden="true"></span>`;
        })
        .join("");

      cue.setAttribute(
        "aria-label",
        `Scroll down to continue (section ${revealedCount + 1} of ${steps.length})`
      );
      cue.innerHTML =
        `<span class="scroll-cue-dots" aria-hidden="true">${dots}</span>` +
        `<span class="scroll-cue-label">Scroll down to continue</span>` +
        `${iconUse("i-chevron", "ui-icon scroll-cue-chevron")}`;

      // Keep cue directly below the last revealed step
      steps[revealedCount - 1].insertAdjacentElement("afterend", cue);
    };

    const revealUpTo = (targetIdx, scrollToNew) => {
      if (targetIdx < revealedCount) return;
      const clamped = Math.min(targetIdx, steps.length - 1);
      const firstNew = steps[revealedCount];
      const reduce = prefersReduced();

      for (let i = revealedCount; i <= clamped; i++) {
        const s = steps[i];
        s.removeAttribute("hidden");
        if (!reduce) {
          s.classList.add("is-entering");
          s.classList.remove("is-revealed");
        } else {
          s.classList.add("is-revealed");
        }
      }

      revealedCount = clamped + 1;
      lastRevealAt = Date.now();
      atBottomSince = 0;
      cue.classList.remove("is-armed");
      syncCue();

      if (!reduce) {
        void firstNew.offsetHeight;
        for (let i = 0; i < revealedCount; i++) {
          steps[i].classList.remove("is-entering");
          steps[i].classList.add("is-revealed");
        }
      }

      if (scrollToNew && firstNew) {
        requestAnimationFrame(() => {
          const rect = firstNew.getBoundingClientRect();
          if (rect.top > window.innerHeight * 0.55) {
            const topOffset = parseFloat(getComputedStyle(document.documentElement).fontSize) * 6.5 || 104;
            const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const targetY = Math.min(maxY, Math.max(window.scrollY, rect.top + window.scrollY - topOffset));
            window.scrollTo({ top: targetY, behavior: reduce ? "auto" : "smooth" });
          }
        });
      }

      // Trigger read-progress recalculation after document height grows
      window.dispatchEvent(new Event("scroll"));
    };

    const canRevealFromGesture = (allowImmediate) => {
      if (revealedCount >= steps.length) return false;
      const now = Date.now();
      if (now - lastRevealAt < 650) return false;
      if (!isAtBottom()) return false;
      if (!allowImmediate && (!atBottomSince || now - atBottomSince < 180)) return false;
      return true;
    };

    const trackBottom = () => {
      if (revealedCount >= steps.length) {
        cue.classList.remove("is-armed");
        return;
      }
      if (isAtBottom()) {
        if (!atBottomSince) atBottomSince = Date.now();
        cue.classList.add("is-armed");
      } else {
        atBottomSince = 0;
        cue.classList.remove("is-armed");
      }
    };

    // Wheel down past the bottom acts as reveal-next (stops cleanly at each boundary)
    window.addEventListener(
      "wheel",
      (e) => {
        if (revealedCount >= steps.length || e.deltaY <= 8) return;
        const shortDoc = document.documentElement.scrollHeight <= window.innerHeight + 24;
        if (canRevealFromGesture(shortDoc)) {
          e.preventDefault();
          revealUpTo(revealedCount, true);
        }
      },
      { passive: false }
    );

    // Touch swipe up at bottom acts as reveal-next
    window.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartY = e.touches[0].clientY;
        touchStartedAtBottom = isAtBottom();
      },
      { passive: true }
    );
    window.addEventListener(
      "touchend",
      (e) => {
        if (touchStartY === null || !e.changedTouches.length) return;
        const dy = touchStartY - e.changedTouches[0].clientY;
        touchStartY = null;
        if (dy > 36 && touchStartedAtBottom && canRevealFromGesture(true)) {
          revealUpTo(revealedCount, true);
        }
      },
      { passive: true }
    );

    // Keyboard down keys at bottom act as reveal-next (when not focused in an input/control)
    window.addEventListener("keydown", (e) => {
      if (revealedCount >= steps.length) return;
      if (e.key !== "ArrowDown" && e.key !== "PageDown" && e.key !== " ") return;
      const t = e.target;
      if (t && (t.matches("input, textarea, select, button, a, summary") || t.isContentEditable)) return;
      const shortDoc = document.documentElement.scrollHeight <= window.innerHeight + 24;
      if (canRevealFromGesture(shortDoc)) {
        e.preventDefault();
        revealUpTo(revealedCount, true);
      }
    });

    // Clicking or activating the visual cue also unlocks the next section (accessibility fallback)
    cue.addEventListener("click", () => {
      if (revealedCount < steps.length) revealUpTo(revealedCount, true);
    });
    cue.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (revealedCount < steps.length) revealUpTo(revealedCount, true);
      }
    });

    // Ctrl+F Find-in-page auto-reveals matched step and prior steps
    steps.forEach((step, idx) => {
      step.addEventListener("beforematch", () => {
        if (idx >= revealedCount) revealUpTo(idx, false);
      });
    });

    // Hash link navigation auto-reveals up to target step
    const revealHashTarget = () => {
      const id = window.location.hash ? window.location.hash.slice(1) : "";
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      const step = target.closest(".lesson-step");
      if (!step) return;
      const idx = Number(step.dataset.stepIndex);
      if (!Number.isNaN(idx) && idx >= revealedCount) revealUpTo(idx, false);
    };

    window.addEventListener("scroll", trackBottom, { passive: true });
    window.addEventListener("resize", trackBottom, { passive: true });
    window.addEventListener("hashchange", revealHashTarget);

    syncCue();
    trackBottom();
    revealHashTarget();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigationChrome();
    initChapterModule();
    initScrollReveal();
  });
})();

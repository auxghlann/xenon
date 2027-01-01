/* xenon Quiz & Assessment Engine
 * Handles MCQ, DataCamp-style click-to-fill, FLIP drag-to-reorder, Quick Checks, and Predict boxes.
 * Depends on: src/assets/js/core.js
 */
(function () {
  "use strict";

  const LM = window.LM;
  if (!LM) return;
  const { escapeHtml, iconUse } = LM;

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

  window.LM = Object.assign(window.LM || {}, {
    bindQuizOptionReset,
    evaluateQuizCard,
    resetQuizCards
  });

  document.addEventListener("DOMContentLoaded", () => {
    initQuickChecks();
    initPredictBoxes();
  });
})();

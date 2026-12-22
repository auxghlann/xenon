/* Interactive Step-Through Animated Visuals — Course-Agnostic Runner
 * Compositor-safe transform/opacity transitions, light/dark SVG tokens, WCAG 2.2.2 Play/Pause.
 * Course modules register animations via window.LM.anims.register(id, config).
 */
(function () {
  "use strict";

  const registry = new Map();
  const INTERVAL_MS = 2200;

  function esc(str) {
    if (window.LM && typeof window.LM.escapeHtml === "function") return window.LM.escapeHtml(str);
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function register(id, config) {
    registry.set(id, config);
  }

  function iconBtnHtml(symbol, label, attr, extraCls) {
    return `<button type="button" class="btn btn-sm icon-action-btn${extraCls ? " " + extraCls : ""}" ${attr} aria-label="${esc(label)}" title="${esc(label)}"><svg class="ui-icon-sm" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#${symbol}"/></svg></button>`;
  }

  function setPlayIcon(btn, playing) {
    const label = playing ? "Pause animation" : "Play animation";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    btn.innerHTML = `<svg class="ui-icon-sm" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#${playing ? "i-pause" : "i-play"}"/></svg>`;
  }

  function setEl(svg, name, opts) {
    const el = svg.querySelector(`[data-el="${name}"]`);
    if (!el) return;
    el.classList.toggle("is-dim", Boolean(opts.dim));
    el.classList.toggle("is-hidden", Boolean(opts.hidden));
    el.classList.toggle("is-dropped", Boolean(opts.dropped));
    el.classList.toggle("is-highlight", Boolean(opts.highlight));
    if (opts.tx !== undefined || opts.ty !== undefined) {
      el.style.transform = `translate(${opts.tx || 0}px, ${opts.ty || 0}px)`;
    } else if (!opts.dropped) {
      el.style.transform = "";
    }
    if (opts.boxClass) {
      const rect = el.querySelector("rect");
      if (rect) rect.setAttribute("class", opts.boxClass);
    }
    if (opts.text !== undefined) {
      const t = el.querySelector("[data-dyn]");
      if (t) t.textContent = opts.text;
    }
  }

  function mountStage(host, cfg) {
    const steps = cfg.steps || [];
    if (!steps.length) return;

    let idx = 0;
    let timer = null;
    const isReduced = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    host.classList.add("is-paused");
    host.setAttribute("tabindex", "0");
    host.setAttribute("aria-label", `${cfg.title} interactive animation. Use Previous, Next, or arrow keys to step through.`);

    const dotsHtml = steps
      .map(
        (s, i) =>
          `<button type="button" class="anim-dot" data-anim-jump="${i}" aria-label="Step ${i + 1}: ${esc(s.label)}"${i === 0 ? ' aria-current="step"' : ""}>${i + 1}</button>`
      )
      .join("");

    host.innerHTML =
      `<div class="anim-head">` +
        `<div class="anim-head-copy">` +
          `<h3 class="anim-title">${esc(cfg.title)}</h3>` +
        `</div>` +
        `<div class="anim-head-nav">` +
          `<span class="anim-step-label" data-anim-counter>Step 1 / ${steps.length}</span>` +
          `<div class="anim-step-dots" role="group" aria-label="Jump to animation step">${dotsHtml}</div>` +
        `</div>` +
      `</div>` +
      `<div class="anim-canvas">` +
        `<svg class="anim-svg" viewBox="${cfg.viewBox}" role="img" aria-label="${esc(cfg.title)}">${cfg.svgBody}</svg>` +
      `</div>` +
      `<div class="anim-footer">` +
        `<p class="anim-narration" data-anim-narration aria-live="polite"></p>` +
        `<div class="anim-controls">` +
          `<div class="anim-btn-group">` +
            `${iconBtnHtml("i-play", "Play animation", "data-anim-play", "btn-primary")}` +
            `${iconBtnHtml("i-prev", "Previous step", "data-anim-prev", "")}` +
            `${iconBtnHtml("i-next", "Next step", "data-anim-next", "")}` +
            `${iconBtnHtml("i-reset", "Reset animation", "data-anim-reset", "btn-ghost")}` +
          `</div>` +
        `</div>` +
      `</div>`;

    const svg = host.querySelector(".anim-svg");
    const counterEl = host.querySelector("[data-anim-counter]");
    const narrationEl = host.querySelector("[data-anim-narration]");
    const playBtn = host.querySelector("[data-anim-play]");
    const prevBtn = host.querySelector("[data-anim-prev]");
    const nextBtn = host.querySelector("[data-anim-next]");
    const resetBtn = host.querySelector("[data-anim-reset]");
    const dotBtns = Array.from(host.querySelectorAll("[data-anim-jump]"));

    // Snapshot initial SVG defaults so declarative steps never leak stale state when stepping back
    const defaults = new Map();
    svg.querySelectorAll(".anim-node[data-el]").forEach((el) => {
      const rect = el.querySelector("rect");
      const dyn = el.querySelector("[data-dyn]");
      defaults.set(el.dataset.el, {
        boxClass: rect ? rect.getAttribute("class") : null,
        text: dyn ? dyn.textContent : undefined
      });
    });

    function resetDefaults() {
      defaults.forEach((def, name) => {
        setEl(svg, name, { boxClass: def.boxClass, text: def.text });
      });
    }

    function setPlaying(playing) {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (playing) {
        host.classList.remove("is-paused");
        setPlayIcon(playBtn, true);
        if (idx === steps.length - 1) goTo(0);
        const delay = isReduced() ? INTERVAL_MS + 900 : INTERVAL_MS;
        timer = window.setInterval(() => {
          if (idx < steps.length - 1) goTo(idx + 1);
          else setPlaying(false);
        }, delay);
      } else {
        host.classList.add("is-paused");
        setPlayIcon(playBtn, false);
      }
    }

    function goTo(nextIdx) {
      idx = Math.max(0, Math.min(steps.length - 1, nextIdx));
      const step = steps[idx];
      counterEl.textContent = `Step ${idx + 1} / ${steps.length}`;
      narrationEl.innerHTML = `<strong>${esc(step.label)}:</strong> ${esc(step.text)}`;
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === steps.length - 1;
      dotBtns.forEach((btn, i) => {
        if (i === idx) btn.setAttribute("aria-current", "step");
        else btn.removeAttribute("aria-current");
      });

      if (step.els || cfg.phasePrefix) {
        resetDefaults();
        if (cfg.phasePrefix && cfg.phaseCount) {
          for (let i = 0; i < cfg.phaseCount; i++) {
            setEl(svg, `${cfg.phasePrefix}${i}`, { dim: i !== idx, highlight: i === idx });
          }
        }
        if (step.els) {
          Object.entries(step.els).forEach(([name, opts]) => setEl(svg, name, opts));
        }
      }
      if (typeof cfg.apply === "function") {
        cfg.apply(svg, idx, setEl);
      }
    }

    playBtn.addEventListener("click", () => setPlaying(!timer));
    prevBtn.addEventListener("click", () => { setPlaying(false); goTo(idx - 1); });
    nextBtn.addEventListener("click", () => { setPlaying(false); goTo(idx + 1); });
    resetBtn.addEventListener("click", () => { setPlaying(false); goTo(0); });
    dotBtns.forEach((btn) => {
      btn.addEventListener("click", () => { setPlaying(false); goTo(Number(btn.dataset.animJump)); });
    });

    host.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); setPlaying(false); goTo(idx + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); setPlaying(false); goTo(idx - 1); }
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => { entries.forEach((entry) => { if (!entry.isIntersecting && timer) setPlaying(false); }); },
        { threshold: 0.1 }
      );
      obs.observe(host);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && timer) setPlaying(false);
    });

    goTo(0);
  }

  function initAll() {
    document.querySelectorAll("[data-anim]").forEach((host) => {
      const id = host.getAttribute("data-anim");
      const cfg = registry.get(id);
      if (cfg && !host.dataset.animMounted) {
        host.dataset.animMounted = "true";
        mountStage(host, cfg);
      }
    });
  }

  window.LM = window.LM || {};
  window.LM.anims = { register, setEl, initAll };

  document.addEventListener("DOMContentLoaded", initAll);
})();

/* Interactive Labs — Course-Agnostic Platform Engine
 * Course modules register labs via window.LM.labs.register / registerLookupLab.
 */
(function () {
  "use strict";

  const registry = new Map();

  function register(name, fn) {
    registry.set(name, fn);
  }

  function bindPressGroup(root, dataAttr, onSelect) {
    const btns = Array.from(root.querySelectorAll(`[data-${dataAttr}]`));
    const prop = dataAttr.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());

    function setActive(val) {
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[prop] === String(val))));
    }

    btns.forEach((b) => b.addEventListener("click", () => {
      setActive(b.dataset[prop]);
      onSelect(b.dataset[prop]);
    }));

    return { btns, setActive };
  }

  function renderTable(tbody, rows, rowHtml) {
    if (tbody) tbody.innerHTML = rows.map(rowHtml).join("");
  }

  /* Declarative helper for button-group or multi-select lookup labs */
  function registerLookupLab(name, spec) {
    register(name, (root) => {
      const outs = {};
      root.querySelectorAll("[data-out]").forEach((el) => { outs[el.dataset.out] = el; });

      function applyEntry(entry, key) {
        if (!entry) return;
        Object.entries(spec.fields || {}).forEach(([outKey, src]) => {
          const el = outs[outKey];
          if (!el) return;
          const val = typeof src === "function" ? src(entry, key) : entry[src];
          el.textContent = val != null ? String(val) : "";
        });
        Object.entries(spec.classes || {}).forEach(([outKey, src]) => {
          const el = outs[outKey];
          if (!el) return;
          const cls = typeof src === "function" ? src(entry, key) : entry[src];
          if (cls) el.className = cls;
        });
        if (spec.table) {
          const headEl = spec.table.head ? outs[spec.table.head] : null;
          const bodyEl = spec.table.body ? outs[spec.table.body] : null;
          const cols = spec.table.cols ? entry[spec.table.cols] : null;
          if (headEl && cols) headEl.innerHTML = `<tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>`;
          if (bodyEl && entry[spec.table.rows]) {
            renderTable(bodyEl, entry[spec.table.rows], spec.table.rowHtml);
          }
        }
      }

      if (spec.selects) {
        const sels = spec.selects.map((f) => root.querySelector(`[data-field="${f}"]`));
        if (sels.some((s) => !s)) return;
        const update = () => {
          const vals = sels.map((s) => s.value);
          applyEntry(spec.resolve(vals), vals);
        };
        sels.forEach((s) => s.addEventListener("change", update));
        update();
        return;
      }

      if (spec.renderButtons && outs[spec.renderButtons.listOut]) {
        const listEl = outs[spec.renderButtons.listOut];
        listEl.innerHTML = spec.cases
          .map((c) => `<button type="button" class="scenario-btn" data-${spec.btnAttr}="${c.id}" aria-pressed="false">${c.label}</button>`)
          .join("");
      }

      const group = bindPressGroup(root, spec.btnAttr, (key) => {
        const entry = Array.isArray(spec.cases)
          ? spec.cases.find((c) => c.id === key) || spec.cases[0]
          : spec.cases[key] || spec.cases[spec.initial];
        applyEntry(entry, key);
      });
      if (!group.btns.length) return;

      const initKey = spec.initial || (Array.isArray(spec.cases) ? spec.cases[0].id : Object.keys(spec.cases)[0]);
      group.setActive(initKey);
      const initEntry = Array.isArray(spec.cases)
        ? spec.cases.find((c) => c.id === initKey) || spec.cases[0]
        : spec.cases[initKey];
      applyEntry(initEntry, initKey);
    });
  }

  function initAll() {
    document.querySelectorAll("[data-lab]").forEach((root) => {
      if (root.dataset.labMounted) return;
      const fn = registry.get(root.dataset.lab);
      if (fn) {
        root.dataset.labMounted = "1";
        fn(root);
      }
    });
  }

  window.LM = window.LM || {};
  window.LM.labs = { register, registerLookupLab, bindPressGroup, renderTable, initAll };

  document.addEventListener("DOMContentLoaded", initAll);
})();

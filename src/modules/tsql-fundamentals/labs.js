/* T-SQL Fundamentals — Interactive Labs (Chapters 1–7)
 * Depends on: src/assets/js/labs.js
 */
(function () {
  "use strict";

  const { register, registerLookupLab, bindPressGroup, renderTable } = window.LM.labs;

  /* ==================================================================
   * CHAPTER 1 — LAB 1A: Three-Valued Logic (3VL) & WHERE vs CHECK
   * ================================================================== */
  function evalPredicate(lhs, op, rhs) {
    if (lhs === "NULL" || rhs === "NULL") return "UNKNOWN";
    const a = Number(lhs);
    const b = Number(rhs);
    if (op === ">") return a > b ? "TRUE" : "FALSE";
    if (op === "=") return a === b ? "TRUE" : "FALSE";
    if (op === "<>") return a !== b ? "TRUE" : "FALSE";
    if (op === "<") return a < b ? "TRUE" : "FALSE";
    return "UNKNOWN";
  }

  function evalLogic(p1, comb, p2) {
    if (comb === "NONE") return p1;
    if (comb === "NOT") return p1 === "TRUE" ? "FALSE" : p1 === "FALSE" ? "TRUE" : "UNKNOWN";
    if (comb === "AND") return p1 === "FALSE" || p2 === "FALSE" ? "FALSE" : p1 === "TRUE" && p2 === "TRUE" ? "TRUE" : "UNKNOWN";
    if (comb === "OR") return p1 === "TRUE" || p2 === "TRUE" ? "TRUE" : p1 === "FALSE" && p2 === "FALSE" ? "FALSE" : "UNKNOWN";
    return "UNKNOWN";
  }

  register("ch1-3vl", (root) => {
    const selLhs = root.querySelector('[data-field="lhs"]');
    const selOp = root.querySelector('[data-field="op"]');
    const selRhs = root.querySelector('[data-field="rhs"]');
    const selComb = root.querySelector('[data-field="comb"]');
    const selP2 = root.querySelector('[data-field="p2"]');
    const p2Wrap = root.querySelector("[data-p2-wrap]");

    const outExpr = root.querySelector('[data-out="expr"]');
    const outTruth = root.querySelector('[data-out="truth"]');
    const outTruthNote = root.querySelector('[data-out="truth-note"]');
    const outWhere = root.querySelector('[data-out="where"]');
    const outWhereNote = root.querySelector('[data-out="where-note"]');
    const outCheck = root.querySelector('[data-out="check"]');
    const outCheckNote = root.querySelector('[data-out="check-note"]');

    function update() {
      const lhs = selLhs.value;
      const op = selOp.value;
      const rhs = selRhs.value;
      const comb = selComb.value;
      const p2 = selP2.value;

      p2Wrap.hidden = comb === "NONE" || comb === "NOT";

      const baseTruth = evalPredicate(lhs, op, rhs);
      const finalTruth = evalLogic(baseTruth, comb, p2);

      let exprText = `(${lhs} ${op} ${rhs})`;
      if (comb === "NOT") exprText = `NOT ${exprText}`;
      else if (comb === "AND" || comb === "OR") exprText = `${exprText} ${comb} ${p2}`;

      outExpr.textContent = exprText;
      outTruth.textContent = finalTruth;
      outTruth.className = "result-value " + (
        finalTruth === "TRUE" ? "is-true" : finalTruth === "FALSE" ? "is-false" : "is-unknown"
      );

      if (finalTruth === "UNKNOWN") {
        outTruthNote.textContent =
          comb === "NOT"
            ? "NOT(UNKNOWN) still evaluates to UNKNOWN. Negating a missing value does not make it true."
            : "Comparing a NULL marker with standard comparison operators (=, <>, <, >) yields UNKNOWN, never TRUE or FALSE.";
      } else if (finalTruth === "TRUE") {
        outTruthNote.textContent =
          comb === "OR" && baseTruth === "UNKNOWN"
            ? "In 3VL, UNKNOWN OR TRUE evaluates to TRUE because one branch is guaranteed true."
            : "The predicate holds for the given values.";
      } else {
        outTruthNote.textContent =
          comb === "AND" && baseTruth === "UNKNOWN"
            ? "In 3VL, UNKNOWN AND FALSE evaluates to FALSE because the conjunction cannot succeed."
            : "The predicate does not hold for the given values.";
      }

      const wherePass = finalTruth === "TRUE";
      outWhere.textContent = wherePass ? "ROW RETURNED" : "ROW FILTERED OUT";
      outWhere.className = "result-value " + (wherePass ? "is-accept" : "is-reject");
      outWhereNote.textContent = wherePass
        ? "WHERE accepts rows only when the predicate evaluates to TRUE."
        : `WHERE discards rows whose predicate evaluates to ${finalTruth}.`;

      const checkPass = finalTruth !== "FALSE";
      outCheck.textContent = checkPass ? "ROW ACCEPTED" : "ROW REJECTED";
      outCheck.className = "result-value " + (checkPass ? "is-accept" : "is-reject");
      outCheckNote.textContent =
        finalTruth === "UNKNOWN"
          ? "Critical T-SQL rule: CHECK constraints reject ONLY FALSE. UNKNOWN is accepted unless the column is also NOT NULL."
          : checkPass
            ? "CHECK accepts the modification because the predicate evaluated to TRUE."
            : "CHECK rejects the INSERT/UPDATE because the predicate evaluated to FALSE.";
    }

    [selLhs, selOp, selRhs, selComb, selP2].forEach((el) => el.addEventListener("change", update));
    update();
  });

  /* ==================================================================
   * CHAPTER 1 — LAB 1B: Normalization Step-Through
   * ================================================================== */
  const NORM_STAGES = {
    "1nf": {
      title: "Stage 1 (Before 2NF): Single Combined Orders Relation",
      status: "Violates 2NF and 3NF",
      statusClass: "is-reject",
      diagnosis:
        "The composite primary key is (orderid, productid). However, orderdate, customerid, and companyname depend only on orderid — part of the candidate key, not the whole key. Repeating customer and order header details on every line item causes update, insert, and delete anomalies.",
      relations: [
        {
          name: "Orders",
          attrs: [
            { name: "orderid", tag: "PK", cls: "is-pk" },
            { name: "productid", tag: "PK", cls: "is-pk" },
            { name: "qty", tag: "Full dep on PK", cls: "" },
            { name: "orderdate", tag: "Partial dep (orderid)", cls: "is-violation" },
            { name: "customerid", tag: "Partial dep (orderid)", cls: "is-violation" },
            { name: "companyname", tag: "Partial + Transitive", cls: "is-violation" }
          ]
        }
      ]
    },
    "2nf": {
      title: "Stage 2 (After 2NF / Before 3NF): Split Orders and OrderDetails",
      status: "Satisfies 2NF — Violates 3NF",
      statusClass: "is-unknown",
      diagnosis:
        "Splitting line items into OrderDetails removes partial dependencies: every nonkey attribute now depends on the entire primary key of its table. However, inside Orders, companyname depends on customerid (another nonkey attribute) — a transitive dependency.",
      relations: [
        {
          name: "Orders",
          attrs: [
            { name: "orderid", tag: "PK", cls: "is-pk" },
            { name: "orderdate", tag: "Dep on orderid", cls: "" },
            { name: "customerid", tag: "Dep on orderid", cls: "" },
            { name: "companyname", tag: "Transitive via customerid", cls: "is-violation" }
          ]
        },
        {
          name: "OrderDetails",
          attrs: [
            { name: "orderid", tag: "PK / FK", cls: "is-pk" },
            { name: "productid", tag: "PK", cls: "is-pk" },
            { name: "qty", tag: "Full dep on PK", cls: "" }
          ]
        }
      ]
    },
    "3nf": {
      title: "Stage 3 (After 3NF): Customers, Orders, and OrderDetails",
      status: "Satisfies 1NF, 2NF, and 3NF",
      statusClass: "is-accept",
      diagnosis:
        "Moving companyname into a dedicated Customers relation eliminates the transitive dependency. Every nonkey attribute now depends on the key, the whole key, and nothing but the key — modifying a customer's company name updates exactly one row.",
      relations: [
        {
          name: "Customers",
          attrs: [
            { name: "customerid", tag: "PK", cls: "is-pk" },
            { name: "companyname", tag: "Dep on customerid", cls: "" }
          ]
        },
        {
          name: "Orders",
          attrs: [
            { name: "orderid", tag: "PK", cls: "is-pk" },
            { name: "orderdate", tag: "Dep on orderid", cls: "" },
            { name: "customerid", tag: "FK -> Customers", cls: "is-fk" }
          ]
        },
        {
          name: "OrderDetails",
          attrs: [
            { name: "orderid", tag: "PK / FK -> Orders", cls: "is-pk" },
            { name: "productid", tag: "PK", cls: "is-pk" },
            { name: "qty", tag: "Full dep on PK", cls: "" }
          ]
        }
      ]
    }
  };

  register("ch1-norm", (root) => {
    const headingEl = root.querySelector('[data-out="norm-heading"]');
    const statusEl = root.querySelector('[data-out="norm-status"]');
    const diagEl = root.querySelector('[data-out="norm-diag"]');
    const diagramEl = root.querySelector('[data-out="norm-diagram"]');

    function render(stepKey) {
      const stage = NORM_STAGES[stepKey];
      if (!stage) return;
      headingEl.textContent = stage.title;
      statusEl.textContent = stage.status;
      statusEl.className = "result-value " + stage.statusClass;
      diagEl.textContent = stage.diagnosis;
      diagramEl.innerHTML = stage.relations
        .map(
          (rel) => `
          <div class="rel-box">
            <div class="rel-box-head"><span>${rel.name}</span><span class="attr-tag">Relation</span></div>
            <ul class="rel-attr-list">
              ${rel.attrs.map((a) => `<li><span>${a.name}</span>${a.tag ? `<span class="attr-tag ${a.cls}">${a.tag}</span>` : ""}</li>`).join("")}
            </ul>
          </div>`
        )
        .join("");
    }

    const group = bindPressGroup(root, "norm-step", render);
    group.setActive("1nf");
    render("1nf");
  });

  /* ==================================================================
   * CHAPTER 1 — LAB 1C: Constraint Enforcer Simulator
   * ================================================================== */
  registerLookupLab("ch1-constraints", {
    btnAttr: "scenario-id",
    renderButtons: { listOut: "scenario-list" },
    cases: [
      {
        id: "ceo-null-mgr",
        label: "Insert CEO with mgrid = NULL",
        sql: "INSERT INTO dbo.Employees (empid, firstname, lastname, hiredate, mgrid, ssn, salary)\nVALUES (1, 'Sara', 'Davis', '2020-01-15', NULL, '111-11-1111', 120000.00);",
        verdict: "ACCEPTED",
        cls: "result-value is-accept",
        constraint: "FK_Employees_Employees (Self-Referencing Foreign Key)",
        detail: "Allowed. Foreign key columns permit NULL markers even when the referenced primary key (empid) disallows NULLs. A NULL in mgrid represents an employee with no manager (such as the CEO)."
      },
      {
        id: "neg-salary",
        label: "Insert negative salary (-1000)",
        sql: "INSERT INTO dbo.Employees (empid, firstname, lastname, hiredate, mgrid, ssn, salary)\nVALUES (2, 'Don', 'Funk', '2021-03-10', 1, '222-22-2222', -1000.00);",
        verdict: "REJECTED",
        cls: "result-value is-reject",
        constraint: "CHK_Employees_salary CHECK (salary > 0.00)",
        detail: "Rejected. The predicate (-1000.00 > 0.00) evaluates to FALSE, so SQL Server rejects the modification with a CHECK constraint conflict error."
      },
      {
        id: "check-null-salary",
        label: "CHECK with nullable salary = NULL",
        sql: "-- Suppose salary allowed NULLs while CHK_Employees_salary CHECK(salary > 0.00) exists:\nINSERT INTO dbo.Employees (empid, firstname, lastname, hiredate, mgrid, ssn, salary)\nVALUES (3, 'Judy', 'Lew', '2022-05-01', 1, '333-33-3333', NULL);",
        verdict: "ACCEPTED (if column allows NULL)",
        cls: "result-value is-unknown",
        constraint: "CHK_Employees_salary (3VL behavior)",
        detail: "If salary were nullable, (NULL > 0.00) evaluates to UNKNOWN. Because CHECK constraints reject ONLY FALSE, the row would be accepted! Defining salary as NOT NULL is what prevents missing salaries."
      },
      {
        id: "unique-second-null",
        label: "Second NULL in SQL Server UNIQUE(ssn)",
        sql: "-- Suppose ssn allowed NULLs and already has one row with ssn IS NULL:\nINSERT INTO dbo.Employees (empid, firstname, lastname, hiredate, mgrid, ssn, salary)\nVALUES (4, 'Yael', 'Peled', '2022-06-12', 1, NULL, 75000.00);",
        verdict: "REJECTED in SQL Server",
        cls: "result-value is-reject",
        constraint: "UNQ_Employees_ssn (SQL Server vs. ANSI SQL deviation)",
        detail: "SQL Server treats NULLs like non-NULL values for UNIQUE constraints, permitting at most ONE NULL per single-column unique constraint. Standard SQL permits multiple NULLs. Workaround: CREATE UNIQUE INDEX idx_ssn_notnull ON dbo.Employees(ssn) WHERE ssn IS NOT NULL;"
      },
      {
        id: "orphan-order",
        label: "Insert Order for nonexistent empid 999",
        sql: "INSERT INTO dbo.Orders (orderid, empid, custid, qty)\nVALUES (1001, 999, 'CUST01', 10);",
        verdict: "REJECTED",
        cls: "result-value is-reject",
        constraint: "FK_Orders_Employees FOREIGN KEY(empid) REFERENCES dbo.Employees(empid)",
        detail: "Rejected. Referential integrity restricts Orders.empid to values present in Employees.empid. Because empid 999 does not exist, SQL Server rejects the row. (Also notice orderts was omitted — if valid, DFT_Orders_orderts would supply SYSDATETIME().)"
      },
      {
        id: "default-orderts",
        label: "Insert valid Order omitting orderts",
        sql: "INSERT INTO dbo.Orders (orderid, empid, custid, qty)\nVALUES (1002, 1, 'CUST01', 5);",
        verdict: "ACCEPTED",
        cls: "result-value is-accept",
        constraint: "DFT_Orders_orderts DEFAULT(SYSDATETIME()) FOR orderts",
        detail: "Accepted. empid 1 exists in dbo.Employees, orderid 1002 is unique, and because orderts was omitted from the INSERT column list, SQL Server automatically populates orderts with SYSDATETIME()."
      },
      {
        id: "delete-parent",
        label: "Delete Employee 1 with existing Orders",
        sql: "DELETE FROM dbo.Employees WHERE empid = 1;",
        verdict: "REJECTED (under default NO ACTION)",
        cls: "result-value is-reject",
        constraint: "FK_Orders_Employees (ON DELETE NO ACTION)",
        detail: "Rejected by default. Without a compensating referential action (ON DELETE CASCADE, SET NULL, or SET DEFAULT), SQL Server enforces NO ACTION and blocks deleting a parent row that still has referencing child rows."
      }
    ],
    fields: {
      "scenario-sql": "sql",
      "scenario-verdict": "verdict",
      "scenario-constraint": "constraint",
      "scenario-detail": "detail"
    },
    classes: { "scenario-verdict": "cls" }
  });

  /* ==================================================================
   * CHAPTER 2 — LAB 2A: Logical Query Processing Stepper
   * ================================================================== */
  const LQP_RAW_ORDERS = [
    { orderid: 10248, custid: 85, empid: 5, orderdate: "2020-07-04" },
    { orderid: 10324, custid: 71, empid: 9, orderdate: "2020-10-08" },
    { orderid: 10393, custid: 71, empid: 1, orderdate: "2020-12-25" },
    { orderid: 10612, custid: 71, empid: 1, orderdate: "2021-07-28" },
    { orderid: 10713, custid: 71, empid: 1, orderdate: "2021-10-22" },
    { orderid: 10700, custid: 71, empid: 3, orderdate: "2021-10-10" },
    { orderid: 10748, custid: 71, empid: 3, orderdate: "2021-11-20" },
    { orderid: 10815, custid: 71, empid: 2, orderdate: "2022-01-05" },
    { orderid: 10983, custid: 71, empid: 2, orderdate: "2022-03-27" },
    { orderid: 10894, custid: 71, empid: 1, orderdate: "2022-02-18" },
    { orderid: 10984, custid: 71, empid: 1, orderdate: "2022-03-30" },
    { orderid: 11064, custid: 71, empid: 1, orderdate: "2022-05-01" },
    { orderid: 10250, custid: 34, empid: 4, orderdate: "2020-07-08" }
  ];

  function groupLqpCust71() {
    const map = new Map();
    LQP_RAW_ORDERS.filter((r) => r.custid === 71).forEach((r) => {
      const yr = Number(r.orderdate.slice(0, 4));
      const key = `${r.empid}|${yr}`;
      if (!map.has(key)) map.set(key, { empid: r.empid, yr, ids: [] });
      map.get(key).ids.push(r.orderid);
    });
    return Array.from(map.values());
  }

  const LQP_PHASES = [
    {
      step: 1, clause: "FROM", sqlIdx: 1,
      title: "Phase 1 · FROM Sales.Orders",
      note: "Reads all source rows from Sales.Orders (13 sample rows shown here; 830 in full TSQLV6). No aliases from SELECT exist yet and row order is undefined.",
      render: () => ({
        cols: ["orderid", "custid", "empid", "orderdate"],
        rows: LQP_RAW_ORDERS.map((r) => ({ cells: [r.orderid, r.custid, r.empid, r.orderdate], cls: "" }))
      })
    },
    {
      step: 2, clause: "WHERE", sqlIdx: 2,
      title: "Phase 2 · WHERE custid = 71",
      note: "Row-level filter keeping ONLY rows where custid = 71 evaluates to TRUE (11 of 13 sample rows kept; 31 of 830 in full TSQLV6). Cannot reference SELECT aliases like orderyear.",
      render: () => ({
        cols: ["orderid", "custid", "empid", "orderdate", "WHERE status"],
        rows: LQP_RAW_ORDERS.map((r) => {
          const keep = r.custid === 71;
          return { cells: [r.orderid, r.custid, r.empid, r.orderdate, keep ? "TRUE (keep)" : "FALSE (discard)"], cls: keep ? "row-keep" : "row-dim" };
        })
      })
    },
    {
      step: 3, clause: "GROUP BY", sqlIdx: 3,
      title: "Phase 3 · GROUP BY empid, YEAR(orderdate)",
      note: "Arranges the 11 filtered rows into distinct (empid, YEAR(orderdate)) groups. Every subsequent phase operates on groups, not individual rows.",
      render: () => ({
        cols: ["empid", "YEAR(orderdate)", "Grouped orderids", "COUNT(*)"],
        rows: groupLqpCust71().map((g) => ({ cells: [g.empid, g.yr, g.ids.join(", "), g.ids.length], cls: "" }))
      })
    },
    {
      step: 4, clause: "HAVING", sqlIdx: 4,
      title: "Phase 4 · HAVING COUNT(*) > 1",
      note: "Group-level filter discarding groups with only 1 order (empid 9/2020 and empid 1/2020). Still cannot reference SELECT alias numorders.",
      render: () => ({
        cols: ["empid", "YEAR(orderdate)", "COUNT(*)", "HAVING status"],
        rows: groupLqpCust71().map((g) => {
          const keep = g.ids.length > 1;
          return { cells: [g.empid, g.yr, g.ids.length, keep ? "TRUE (keep)" : "FALSE (discard)"], cls: keep ? "row-keep" : "row-dim" };
        })
      })
    },
    {
      step: 5, clause: "SELECT", sqlIdx: 0,
      title: "Phase 5 · SELECT empid, YEAR(orderdate) AS orderyear, COUNT(*) AS numorders",
      note: "Projects the output columns and creates aliases orderyear and numorders (evaluated all-at-once). Output is an unordered table result.",
      render: () => ({
        cols: ["empid", "orderyear", "numorders"],
        rows: [[3, 2021, 2], [1, 2022, 3], [2, 2022, 2], [1, 2021, 2]].map((cells) => ({ cells, cls: "" }))
      })
    },
    {
      step: 6, clause: "ORDER BY", sqlIdx: 5,
      title: "Phase 6 · ORDER BY empid, orderyear",
      note: "Sorts rows for output. This is the only phase permitted to reference SELECT alias orderyear. Guarantees output order (an ordered result sequence, not a procedural DECLARE CURSOR).",
      render: () => ({
        cols: ["empid", "orderyear", "numorders"],
        rows: [[1, 2021, 2], [1, 2022, 3], [2, 2022, 2], [3, 2021, 2]].map((cells) => ({ cells, cls: "row-keep" }))
      })
    }
  ];

  register("ch2-lqp", (root) => {
    const strip = root.querySelector('[data-out="lqp-strip"]');
    const lines = Array.from(root.querySelectorAll(".lqp-line"));
    const titleEl = root.querySelector('[data-out="lqp-title"]');
    const noteEl = root.querySelector('[data-out="lqp-note"]');
    const tableEl = root.querySelector('[data-out="lqp-table"]');
    const prevBtn = root.querySelector('[data-lqp-nav="prev"]');
    const nextBtn = root.querySelector('[data-lqp-nav="next"]');
    let current = 0;

    strip.innerHTML = LQP_PHASES.map(
      (p, idx) => `<button type="button" class="phase-btn" data-phase-idx="${idx}" aria-pressed="${idx === 0}">${p.step}. ${p.clause}</button>`
    ).join("");

    function render(idx) {
      current = Math.max(0, Math.min(LQP_PHASES.length - 1, idx));
      const p = LQP_PHASES[current];
      strip.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === current)));
      lines.forEach((line, i) => line.classList.toggle("is-current", i === p.sqlIdx));
      titleEl.textContent = p.title;
      noteEl.textContent = p.note;
      const data = p.render();
      tableEl.innerHTML =
        `<thead><tr>${data.cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>` +
        `<tbody>${data.rows.map((r) => `<tr class="${r.cls}">${r.cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>`;
      prevBtn.disabled = current === 0;
      nextBtn.disabled = current === LQP_PHASES.length - 1;
    }

    strip.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-phase-idx]");
      if (btn) render(Number(btn.dataset.phaseIdx));
    });
    prevBtn.addEventListener("click", () => render(current - 1));
    nextBtn.addEventListener("click", () => render(current + 1));
    render(0);
  });

  /* ==================================================================
   * CHAPTER 2 — LAB 2B: Logical Clause Order Parsons Drill
   * ================================================================== */
  const PARSONS_CORRECT = [
    "FROM", "WHERE", "GROUP BY", "HAVING",
    "SELECT (Expressions)", "SELECT (DISTINCT)", "ORDER BY", "TOP / OFFSET-FETCH"
  ];

  register("ch2-parsons", (root) => {
    const listEl = root.querySelector('[data-out="parsons-list"]');
    const fbEl = root.querySelector('[data-out="parsons-fb"]');
    const checkBtn = root.querySelector("[data-parsons-check]");
    const resetBtn = root.querySelector("[data-parsons-reset]");

    const initialOrder = [
      "SELECT (Expressions)", "SELECT (DISTINCT)", "TOP / OFFSET-FETCH",
      "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY"
    ];
    let items = initialOrder.slice();
    let checked = false;

    function render() {
      listEl.innerHTML = items
        .map((label, idx) => {
          const cls = "parsons-item" + (checked ? (label === PARSONS_CORRECT[idx] ? " is-ok" : " is-bad") : "");
          return `<li class="${cls}"><span><strong>${idx + 1}.</strong> ${label}</span><span class="parsons-actions"><button type="button" class="btn btn-sm" data-move="up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} aria-label="Move ${label} up">Up</button><button type="button" class="btn btn-sm" data-move="down" data-idx="${idx}" ${idx === items.length - 1 ? "disabled" : ""} aria-label="Move ${label} down">Down</button></span></li>`;
        })
        .join("");
    }

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-move]");
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      const swap = idx + (btn.dataset.move === "up" ? -1 : 1);
      if (swap < 0 || swap >= items.length) return;
      [items[idx], items[swap]] = [items[swap], items[idx]];
      checked = false;
      fbEl.textContent = "Arrange from 1 (first evaluated) to 8 (last evaluated), then select Check order.";
      render();
    });

    checkBtn.addEventListener("click", () => {
      checked = true;
      const right = items.filter((v, i) => v === PARSONS_CORRECT[i]).length;
      render();
      fbEl.textContent =
        right === PARSONS_CORRECT.length
          ? "Exact match (8/8). FROM -> WHERE -> GROUP BY -> HAVING -> SELECT (Expressions) -> DISTINCT -> ORDER BY -> TOP/OFFSET-FETCH."
          : `${right} of ${PARSONS_CORRECT.length} phases in the right logical slot. Hint: Expressions run before DISTINCT, and ORDER BY feeds TOP / OFFSET-FETCH.`;
    });

    resetBtn.addEventListener("click", () => {
      items = initialOrder.slice();
      checked = false;
      fbEl.textContent = "Reset to keyed-in SQL order. Reorder into logical query processing order.";
      render();
    });

    render();
  });

  /* ==================================================================
   * CHAPTER 2 — LAB 2C: NULL Filters & IS [NOT] DISTINCT FROM Playground
   * ================================================================== */
  const CUST_SAMPLE = [
    { custid: 1, country: "Germany", region: null, city: "Berlin" },
    { custid: 4, country: "UK", region: null, city: "London" },
    { custid: 10, country: "Canada", region: "BC", city: "Tsawwassen" },
    { custid: 15, country: "Brazil", region: "SP", city: "Sao Paulo" },
    { custid: 43, country: "USA", region: "WA", city: "Walla Walla" },
    { custid: 82, country: "USA", region: "WA", city: "Kirkland" },
    { custid: 89, country: "USA", region: "WA", city: "Seattle" }
  ];

  const NULL_PREDICATES = {
    eq_wa: {
      sql: "WHERE region = N'WA'", logic: "3VL",
      note: "Returns only rows where region = N'WA' is TRUE (3 rows). Both non-WA regions (FALSE) and NULL regions (UNKNOWN) are discarded.",
      evalRow: (r) => (r.region === null ? "UNKNOWN" : r.region === "WA" ? "TRUE" : "FALSE")
    },
    neq_wa: {
      sql: "WHERE region <> N'WA'", logic: "3VL",
      note: "Pitfall: returns only rows with a KNOWN non-WA region (BC, SP). NULL rows evaluate to UNKNOWN and are silently excluded!",
      evalRow: (r) => (r.region === null ? "UNKNOWN" : r.region !== "WA" ? "TRUE" : "FALSE")
    },
    eq_null: {
      sql: "WHERE region = NULL", logic: "3VL",
      note: "Classic bug: comparing ANY value (even NULL) to NULL with '=' always yields UNKNOWN. Returns 0 rows!",
      evalRow: () => "UNKNOWN"
    },
    is_null: {
      sql: "WHERE region IS NULL", logic: "2VL",
      note: "Correct way to test for missing markers: evaluates strictly to TRUE (when NULL) or FALSE (when present).",
      evalRow: (r) => (r.region === null ? "TRUE" : "FALSE")
    },
    distinct_wa: {
      sql: "WHERE region IS DISTINCT FROM N'WA'  -- SQL Server 2022", logic: "2VL",
      note: "SQL Server 2022 standard distinct predicate: uses 2VL so NULL vs N'WA' evaluates to TRUE! Equivalent to (region <> N'WA' OR region IS NULL).",
      evalRow: (r) => (r.region !== "WA" ? "TRUE" : "FALSE")
    },
    not_distinct_null: {
      sql: "WHERE region IS NOT DISTINCT FROM @region  -- with @region = NULL (SQL Server 2022)", logic: "2VL",
      note: "Parameterized 2VL equality: when @region is NULL, NULL IS NOT DISTINCT FROM NULL evaluates to TRUE, replacing verbose OR (region IS NULL AND @region IS NULL) logic.",
      evalRow: (r) => (r.region === null ? "TRUE" : "FALSE")
    }
  };

  register("ch2-nulls", (root) => {
    const sel = root.querySelector('[data-field="null-pred"]');
    const sqlEl = root.querySelector('[data-out="null-sql"]');
    const noteEl = root.querySelector('[data-out="null-note"]');
    const countEl = root.querySelector('[data-out="null-count"]');
    const tbody = root.querySelector('[data-out="null-tbody"]');

    function render() {
      const p = NULL_PREDICATES[sel.value] || NULL_PREDICATES.eq_wa;
      sqlEl.textContent = p.sql;
      noteEl.textContent = `[${p.logic}] ${p.note}`;
      let kept = 0;
      renderTable(tbody, CUST_SAMPLE, (r) => {
        const truth = p.evalRow(r);
        const pass = truth === "TRUE";
        if (pass) kept += 1;
        return `<tr class="${pass ? "row-keep" : "row-dim"}"><td>${r.custid}</td><td>${r.country}</td><td><code>${r.region === null ? "NULL" : r.region}</code></td><td>${r.city}</td><td><strong>${truth}</strong></td><td>${pass ? "Returned" : "Filtered out"}</td></tr>`;
      });
      countEl.textContent = `${kept} of ${CUST_SAMPLE.length} sample rows returned`;
    }

    sel.addEventListener("change", render);
    render();
  });

  /* ==================================================================
   * CHAPTER 2 — LAB 2D: Date Literal Language-Neutrality Simulator
   * ================================================================== */
  const DATE_CASES = {
    "slash|DATE": { us: "2022-02-12 (Feb 12, 2022)", uk: "2022-12-02 (Dec 2, 2022)", neutral: false, note: "LANGUAGE-DEPENDENT! '02/12/2022' flips between February 12 (mdy) and December 2 (dmy). Never use unstyled slash literals; use 'YYYYMMDD' or CONVERT(..., 101/103)." },
    "slash|DATETIME": { us: "2022-02-12 00:00:00.000", uk: "2022-12-02 00:00:00.000", neutral: false, note: "LANGUAGE-DEPENDENT! Interpreted differently under us_english vs British." },
    "slash|DATETIME2": { us: "2022-02-12 00:00:00.0000000", uk: "2022-12-02 00:00:00.0000000", neutral: false, note: "LANGUAGE-DEPENDENT! Even modern DATETIME2 interprets '02/12/2022' according to session DATEFORMAT." },
    "hyphen|DATE": { us: "2022-02-12", uk: "2022-02-12", neutral: true, note: "LANGUAGE-NEUTRAL for DATE (and DATETIME2 / DATETIMEOFFSET). Always parsed as February 12, 2022." },
    "hyphen|DATETIME": { us: "2022-02-12 00:00:00.000", uk: "2022-12-02 00:00:00.000", neutral: false, note: "Classic T-SQL trap: 'YYYY-MM-DD' is LANGUAGE-DEPENDENT when converted to legacy DATETIME or SMALLDATETIME (British dmy parses '2022-02-12' as Dec 2!)." },
    "hyphen|DATETIME2": { us: "2022-02-12 00:00:00.0000000", uk: "2022-02-12 00:00:00.0000000", neutral: true, note: "LANGUAGE-NEUTRAL for DATETIME2. Safe across all session languages." },
    "unsep|DATE": { us: "2022-02-12", uk: "2022-02-12", neutral: true, note: "BEST PRACTICE: 'YYYYMMDD' is 100% language-neutral across EVERY date/time type (legacy and modern)." },
    "unsep|DATETIME": { us: "2022-02-12 00:00:00.000", uk: "2022-02-12 00:00:00.000", neutral: true, note: "BEST PRACTICE: 'YYYYMMDD' is always February 12, 2022 at midnight, even on legacy DATETIME." },
    "unsep|DATETIME2": { us: "2022-02-12 00:00:00.0000000", uk: "2022-02-12 00:00:00.0000000", neutral: true, note: "BEST PRACTICE: 'YYYYMMDD' is universally safe across all types and login languages." },
    "iso|DATE": { us: "2022-02-12 (time discarded/error if non-zero)", uk: "2022-02-12 (time discarded/error if non-zero)", neutral: true, note: "ISO 8601 with 'T' separator ('YYYY-MM-DDThh:mm:ss') is language-neutral for date+time types; for DATE-only columns prefer 'YYYYMMDD' or 'YYYY-MM-DD'." },
    "iso|DATETIME": { us: "2022-02-12 12:30:15.123", uk: "2022-02-12 12:30:15.123", neutral: true, note: "LANGUAGE-NEUTRAL even for legacy DATETIME because of the ISO 8601 'T' delimiter." },
    "iso|DATETIME2": { us: "2022-02-12 12:30:15.1230000", uk: "2022-02-12 12:30:15.1230000", neutral: true, note: "LANGUAGE-NEUTRAL ISO 8601 format." }
  };

  registerLookupLab("ch2-dates", {
    selects: ["date-lit", "date-type"],
    resolve: ([lit, typ]) => DATE_CASES[`${lit}|${typ}`],
    fields: {
      "date-us": "us",
      "date-uk": "uk",
      "date-verdict": (d) => (d.neutral ? "LANGUAGE-NEUTRAL (SAFE)" : "LANGUAGE-DEPENDENT (RISK)"),
      "date-note": "note"
    },
    classes: { "date-verdict": (d) => "result-value " + (d.neutral ? "is-accept" : "is-reject") }
  });

  /* ==================================================================
   * CHAPTER 3 — LAB 3A: Join Row-Matching Visualizer
   * ================================================================== */
  const CH3_CUSTOMERS = [
    { custid: 1, name: "Customer NRZBB" },
    { custid: 22, name: "Customer DTDMN" },
    { custid: 48, name: "Customer DVFMB" }
  ];
  const CH3_ORDERS = [
    { orderid: 10835, custid: 1, orderdate: "2022-01-15" },
    { orderid: 10883, custid: 48, orderdate: "2022-02-12" },
    { orderid: 10952, custid: 1, orderdate: "2022-03-16" },
    { orderid: 10999, custid: null, orderdate: "2022-04-01" }
  ];
  const CH3_JOIN_META = {
    cross: {
      sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  CROSS JOIN Sales.Orders AS O;",
      phases: "Phase 1 only: Cartesian Product (3 x 4 = 12 rows). No ON predicate.",
      note: "Every customer row pairs with every order row regardless of key equality."
    },
    inner: {
      sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  INNER JOIN Sales.Orders AS O\n    ON C.custid = O.custid;",
      phases: "Phase 1: Cartesian Product (12) -> Phase 2: ON Filter (3 matched rows).",
      note: "Discards unmatched Customer 22 and unmatched Order 10999 (NULL = anything is UNKNOWN)."
    },
    left: {
      sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  LEFT OUTER JOIN Sales.Orders AS O\n    ON C.custid = O.custid;",
      phases: "Phase 1: Cartesian (12) -> Phase 2: ON Filter (3) -> Phase 3: Add Left Outer Rows (+1).",
      note: "Preserves Customer 22 with NULL placeholders for order columns. Order 10999 is not preserved."
    },
    right: {
      sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  RIGHT OUTER JOIN Sales.Orders AS O\n    ON C.custid = O.custid;",
      phases: "Phase 1: Cartesian (12) -> Phase 2: ON Filter (3) -> Phase 3: Add Right Outer Rows (+1).",
      note: "Preserves Order 10999 with NULL placeholders for customer columns. Customer 22 is discarded."
    },
    full: {
      sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  FULL OUTER JOIN Sales.Orders AS O\n    ON C.custid = O.custid;",
      phases: "Phase 1: Cartesian (12) -> Phase 2: ON Filter (3) -> Phase 3: Add Both Outer Rows (+2).",
      note: "Preserves both unmatched sides: Customer 22 (NULL order) and Order 10999 (NULL customer)."
    }
  };

  register("ch3-joins", (root) => {
    const sqlOut = root.querySelector('[data-out="join-sql"]');
    const phasesOut = root.querySelector('[data-out="join-phases"]');
    const noteOut = root.querySelector('[data-out="join-note"]');
    const countOut = root.querySelector('[data-out="join-count"]');
    const tbody = root.querySelector('[data-out="join-rows"]');

    function computeRows(mode) {
      const rows = [];
      if (mode === "cross") {
        CH3_CUSTOMERS.forEach((c) => CH3_ORDERS.forEach((o) => rows.push({ c, o, kind: "Cross pair" })));
        return rows;
      }
      const matchedCust = new Set();
      const matchedOrd = new Set();
      CH3_CUSTOMERS.forEach((c) => CH3_ORDERS.forEach((o) => {
        if (o.custid !== null && c.custid === o.custid) {
          matchedCust.add(c.custid);
          matchedOrd.add(o.orderid);
          rows.push({ c, o, kind: "Inner match" });
        }
      }));
      if (mode === "left" || mode === "full") {
        CH3_CUSTOMERS.forEach((c) => { if (!matchedCust.has(c.custid)) rows.push({ c, o: null, kind: "Left outer row" }); });
      }
      if (mode === "right" || mode === "full") {
        CH3_ORDERS.forEach((o) => { if (!matchedOrd.has(o.orderid)) rows.push({ c: null, o, kind: "Right outer row" }); });
      }
      return rows;
    }

    function render(mode) {
      const meta = CH3_JOIN_META[mode];
      const rows = computeRows(mode);
      sqlOut.textContent = meta.sql;
      phasesOut.textContent = meta.phases;
      noteOut.textContent = meta.note;
      countOut.textContent = `${rows.length} rows returned`;
      renderTable(tbody, rows, (r) => {
        const trClass = r.kind.includes("outer") ? ' class="row-keep"' : "";
        return `<tr${trClass}><td>${r.c ? r.c.custid : "NULL"}</td><td>${r.c ? r.c.name : "NULL"}</td><td>${r.o ? r.o.orderid : "NULL"}</td><td>${r.o ? r.o.orderdate : "NULL"}</td><td>${r.kind}</td></tr>`;
      });
    }

    const group = bindPressGroup(root, "join-type", render);
    group.setActive("left");
    render("left");
  });

  /* ==================================================================
   * CHAPTER 3 — LAB 3B: ON vs. WHERE Outer-Join Filter Trap Explorer
   * ================================================================== */
  registerLookupLab("ch3-on-vs-where", {
    btnAttr: "trap-mode",
    initial: "on",
    cases: {
      on: {
        title: "Predicate in ON (Nonfinal Matching Predicate)",
        verdict: "PRESERVES ALL 3 CUSTOMERS",
        cls: "result-value is-accept",
        sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  LEFT OUTER JOIN Sales.Orders AS O\n    ON C.custid = O.custid\n    AND O.orderdate = '20220212';",
        explanation: "ON decides only which Orders match each Customer. Customer 1 (ordered in 2021) and Customer 22 (no orders) find no Feb 12 match, so Phase 3 adds both back as outer rows with NULLs.",
        rows: [
          { custid: 48, name: "Customer DVFMB", orderid: "10883", orderdate: "2022-02-12", status: "Matched (inner row)", keep: true },
          { custid: 1, name: "Customer NRZBB", orderid: "NULL", orderdate: "NULL", status: "Preserved (outer row — ordered other date)", keep: true },
          { custid: 22, name: "Customer DTDMN", orderid: "NULL", orderdate: "NULL", status: "Preserved (outer row — zero orders)", keep: true }
        ]
      },
      where: {
        title: "Predicate in WHERE (Final Filter — Outer Join Nullified)",
        verdict: "DROPS CUSTOMERS 1 & 22 (ACTS LIKE INNER JOIN)",
        cls: "result-value is-reject",
        sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  LEFT OUTER JOIN Sales.Orders AS O\n    ON C.custid = O.custid\nWHERE O.orderdate = '20220212';",
        explanation: "WHERE runs AFTER outer rows are added. For Customer 1 (2021-08-25 = 2022-02-12 -> FALSE) and Customer 22 (NULL = 2022-02-12 -> UNKNOWN), WHERE discards both rows.",
        rows: [
          { custid: 48, name: "Customer DVFMB", orderid: "10883", orderdate: "2022-02-12", status: "Kept (TRUE)", keep: true },
          { custid: 1, name: "Customer NRZBB", orderid: "10643", orderdate: "2021-08-25", status: "Dropped by WHERE (FALSE)", keep: false },
          { custid: 22, name: "Customer DTDMN", orderid: "NULL", orderdate: "NULL", status: "Dropped by WHERE (UNKNOWN)", keep: false }
        ]
      },
      where_or: {
        title: "Trap: WHERE O.orderdate = '20220212' OR O.orderid IS NULL",
        verdict: "SUBTLE BUG — DROPS CUSTOMER 1",
        cls: "result-value is-unknown",
        sql: "SELECT C.custid, C.companyname, O.orderid, O.orderdate\nFROM Sales.Customers AS C\n  LEFT OUTER JOIN Sales.Orders AS O\n    ON C.custid = O.custid\nWHERE O.orderdate = '20220212'\n   OR O.orderid IS NULL;",
        explanation: "Customer 22 survives because O.orderid IS NULL. Customer 1 had order 10643 on 2021-08-25, so O.orderdate = '20220212' is FALSE and O.orderid IS NULL is FALSE — Customer 1 vanishes!",
        rows: [
          { custid: 48, name: "Customer DVFMB", orderid: "10883", orderdate: "2022-02-12", status: "Kept (date matched)", keep: true },
          { custid: 1, name: "Customer NRZBB", orderid: "10643", orderdate: "2021-08-25", status: "Dropped! Neither Feb 12 nor NULL", keep: false },
          { custid: 22, name: "Customer DTDMN", orderid: "NULL", orderdate: "NULL", status: "Kept (O.orderid IS NULL)", keep: true }
        ]
      }
    },
    fields: { "trap-title": "title", "trap-verdict": "verdict", "trap-sql": "sql", "trap-exp": "explanation" },
    classes: { "trap-verdict": "cls" },
    table: {
      body: "trap-rows",
      rows: "rows",
      rowHtml: (r) => `<tr class="${r.keep ? "row-keep" : "row-dim"}"><td>${r.custid}</td><td>${r.name}</td><td>${r.orderid}</td><td>${r.orderdate}</td><td>${r.status}</td></tr>`
    }
  });

  /* ==================================================================
   * CHAPTER 4 — LAB 4A: Self-Contained vs. Correlated Subquery Tracer
   * ================================================================== */
  const CH4_ORDERS = [
    { orderid: 10643, custid: 1, orderdate: "2021-08-25" },
    { orderid: 11011, custid: 1, orderdate: "2022-04-09" },
    { orderid: 10308, custid: 2, orderdate: "2020-09-18" },
    { orderid: 10926, custid: 2, orderdate: "2022-03-04" },
    { orderid: 10248, custid: 85, orderdate: "2020-07-04" },
    { orderid: 10739, custid: 85, orderdate: "2021-11-12" }
  ];

  register("ch4-subquery-trace", (root) => {
    const sqlOut = root.querySelector('[data-out="sq-sql"]');
    const evalOut = root.querySelector('[data-out="sq-eval"]');
    const verdictOut = root.querySelector('[data-out="sq-verdict"]');
    const tbody = root.querySelector('[data-out="sq-rows"]');

    let mode = "correlated";
    let activeIdx = 0;
    const maxForCustomer = (cid) => Math.max(...CH4_ORDERS.filter((o) => o.custid === cid).map((o) => o.orderid));
    const globalMax = Math.max(...CH4_ORDERS.map((o) => o.orderid));

    function render() {
      const row = CH4_ORDERS[activeIdx];
      if (mode === "self") {
        sqlOut.textContent = "SELECT custid, orderid, orderdate\nFROM Sales.Orders\nWHERE orderid = (SELECT MAX(O.orderid) FROM Sales.Orders AS O);";
        const match = row.orderid === globalMax;
        evalOut.textContent = `Inner query runs ONCE for the whole table -> returns ${globalMax}. Comparing outer row (${row.orderid} = ${globalMax}).`;
        verdictOut.textContent = match ? "MATCH — OUTER ROW RETURNED" : "NO MATCH — OUTER ROW FILTERED OUT";
        verdictOut.className = "result-value " + (match ? "is-accept" : "is-reject");
      } else {
        sqlOut.textContent = "SELECT custid, orderid, orderdate\nFROM Sales.Orders AS O1\nWHERE orderid = (\n  SELECT MAX(O2.orderid) FROM Sales.Orders AS O2\n  WHERE O2.custid = O1.custid\n);";
        const custMax = maxForCustomer(row.custid);
        const match = row.orderid === custMax;
        evalOut.textContent = `Substitute O1.custid = ${row.custid} -> SELECT MAX(O2.orderid) WHERE O2.custid = ${row.custid} returns ${custMax}. Compare ${row.orderid} = ${custMax}.`;
        verdictOut.textContent = match ? "MATCH — CUSTOMER'S MAX ORDER RETURNED" : "NO MATCH — NOT THIS CUSTOMER'S MAX";
        verdictOut.className = "result-value " + (match ? "is-accept" : "is-reject");
      }

      renderTable(tbody, CH4_ORDERS, (o, i) => {
        const target = mode === "self" ? globalMax : maxForCustomer(o.custid);
        const kept = o.orderid === target;
        const focus = i === activeIdx ? ' style="outline: 2px solid var(--accent); outline-offset: -2px;"' : "";
        return `<tr class="${kept ? "row-keep" : "row-dim"}"${focus}><td>${o.custid}</td><td>${o.orderid}</td><td>${o.orderdate}</td><td>${target}</td><td>${kept ? "Returned" : "Filtered out"}</td></tr>`;
      });
    }

    const modeGrp = bindPressGroup(root, "sq-mode", (m) => { mode = m; render(); });
    const rowGrp = bindPressGroup(root, "sq-row", (r) => { activeIdx = Number(r); render(); });
    modeGrp.setActive(mode);
    rowGrp.setActive(activeIdx);
    render();
  });

  /* ==================================================================
   * CHAPTER 4 — LAB 4B: NOT IN NULL-Trap vs. NOT EXISTS Toggle
   * ================================================================== */
  const CH4_CUSTS = [
    { custid: 1, name: "Customer NRZBB" },
    { custid: 22, name: "Customer DTDMN" },
    { custid: 57, name: "Customer WVAXS" },
    { custid: 85, name: "Customer ENQZT" }
  ];

  register("ch4-notin-null", (root) => {
    const nullToggle = root.querySelector('[data-field="include-null"]');
    const predSel = root.querySelector('[data-field="ch4-pred"]');
    const setOut = root.querySelector('[data-out="ni-set"]');
    const logicOut = root.querySelector('[data-out="ni-logic"]');
    const verdictOut = root.querySelector('[data-out="ni-verdict"]');
    const tbody = root.querySelector('[data-out="ni-rows"]');

    function render() {
      const hasNull = nullToggle.checked;
      const pred = predSel.value;
      const innerSet = hasNull ? [1, 85, null] : [1, 85];
      setOut.textContent = `Subquery O.custid values: (${innerSet.map((v) => (v === null ? "NULL" : v)).join(", ")})`;

      let returnedCount = 0;
      renderTable(tbody, CH4_CUSTS, (c) => {
        const inKnown = c.custid === 1 || c.custid === 85;
        let evalText = "";
        let truth = "";
        let kept = false;
        if (pred === "notin") {
          if (inKnown) {
            evalText = `NOT (${c.custid} = ${c.custid} OR ...) = NOT TRUE`;
            truth = "FALSE";
          } else if (hasNull) {
            evalText = `NOT (${c.custid} = 1 OR ${c.custid} = 85 OR ${c.custid} = NULL) = NOT UNKNOWN`;
            truth = "UNKNOWN";
          } else {
            evalText = `NOT (${c.custid} = 1 OR ${c.custid} = 85) = NOT FALSE`;
            truth = "TRUE";
            kept = true;
          }
        } else if (pred === "notin_safe") {
          evalText = inKnown ? "Matches known value in non-NULL set" : "Not in (1, 85) — NULLs excluded";
          truth = inKnown ? "FALSE" : "TRUE";
          kept = !inKnown;
        } else {
          evalText = inKnown
            ? `Inner query finds row where O.custid = ${c.custid} -> NOT TRUE`
            : "Inner query returns 0 rows (O.custid = NULL filtered out) -> NOT FALSE";
          truth = inKnown ? "FALSE" : "TRUE";
          kept = !inKnown;
        }
        if (kept) returnedCount += 1;
        return `<tr class="${kept ? "row-keep" : "row-dim"}"><td>${c.custid}</td><td>${c.name}</td><td><code>${evalText}</code></td><td><strong>${truth}</strong></td><td>${kept ? "Returned" : "Dropped"}</td></tr>`;
      });

      if (pred === "notin" && hasNull) {
        logicOut.textContent = "3VL collapse: comparing an absent customer ID against NULL yields UNKNOWN, and NOT UNKNOWN is still UNKNOWN. WHERE discards every row.";
        verdictOut.textContent = "0 ROWS RETURNED (EMPTY SET TRAP)";
        verdictOut.className = "result-value is-reject";
      } else if (pred === "notin") {
        logicOut.textContent = "Works right now only because O.custid has no NULLs. A single future NULL row will silently empty the entire result.";
        verdictOut.textContent = `${returnedCount} ROWS RETURNED (FRAGILE IF NULLABLE)`;
        verdictOut.className = "result-value is-unknown";
      } else if (pred === "notin_safe") {
        logicOut.textContent = "Explicit WHERE O.custid IS NOT NULL removes NULLs before NOT IN runs, restoring expected results.";
        verdictOut.textContent = `${returnedCount} ROWS RETURNED (SAFE)`;
        verdictOut.className = "result-value is-accept";
      } else {
        logicOut.textContent = "Two-valued logic (2VL): EXISTS returns only TRUE or FALSE, never UNKNOWN. NULLs in O.custid fail O.custid = C.custid inside the subquery and disappear naturally.";
        verdictOut.textContent = `${returnedCount} ROWS RETURNED (SAFE — 2VL)`;
        verdictOut.className = "result-value is-accept";
      }
    }

    nullToggle.addEventListener("change", render);
    predSel.addEventListener("change", render);
    render();
  });

  /* ==================================================================
   * CHAPTER 5 — LAB 5A: Derived Table vs. CTE & Recursive Explorer
   * ================================================================== */
  registerLookupLab("ch5-cte-compare", {
    btnAttr: "ch5-cte-mode",
    initial: "multi_cte",
    cases: {
      multi_cte: {
        verdict: "MODULAR · ZERO NESTING (C2 REFERENCES C1)",
        cls: "result-value is-accept",
        sql: "WITH C1 AS\n(\n  SELECT YEAR(orderdate) AS orderyear, custid\n  FROM Sales.Orders\n),\nC2 AS\n(\n  SELECT orderyear, COUNT(DISTINCT custid) AS numcusts\n  FROM C1\n  GROUP BY orderyear\n)\nSELECT orderyear, numcusts\nFROM C2\nWHERE numcusts > 70;",
        note: "Comma-separated CTEs eliminate deep derived-table nesting while producing the exact same unnested physical plan against Sales.Orders.",
        cols: ["orderyear", "numcusts"],
        rows: [["2021", "86"], ["2022", "81"]]
      },
      self_join: {
        verdict: "DEFINED ONCE · REFERENCED TWICE (Cur + Prv)",
        cls: "result-value is-accept",
        sql: "WITH YearlyCount AS\n(\n  SELECT YEAR(orderdate) AS orderyear,\n    COUNT(DISTINCT custid) AS numcusts\n  FROM Sales.Orders\n  GROUP BY YEAR(orderdate)\n)\nSELECT Cur.orderyear,\n  Cur.numcusts AS curnumcusts,\n  Prv.numcusts AS prvnumcusts,\n  Cur.numcusts - Prv.numcusts AS growth\nFROM YearlyCount AS Cur\n  LEFT OUTER JOIN YearlyCount AS Prv\n    ON Cur.orderyear = Prv.orderyear + 1;",
        note: "Unlike derived tables (which force you to duplicate the query for Cur and Prv), a CTE exists before FROM evaluates so both join sides reuse YearlyCount cleanly. Note: SQL Server still expands both references internally unless materialized in a temp table.",
        cols: ["orderyear", "curnumcusts", "prvnumcusts", "growth"],
        rows: [["2020", "67", "NULL", "NULL"], ["2021", "86", "67", "19"], ["2022", "81", "86", "-5"]]
      },
      recursive_sub: {
        verdict: "8 ROWS · ANCHOR (emp 2) + 2 RECURSIVE PASSES",
        cls: "result-value is-accept",
        sql: "WITH EmpsCTE AS\n(\n  SELECT empid, mgrid, firstname, lastname\n  FROM HR.Employees\n  WHERE empid = 2\n  UNION ALL\n  SELECT C.empid, C.mgrid, C.firstname, C.lastname\n  FROM EmpsCTE AS P\n    INNER JOIN HR.Employees AS C\n      ON C.mgrid = P.empid\n)\nSELECT empid, mgrid, firstname, lastname\nFROM EmpsCTE;",
        note: "Anchor returns Don Funk (empid 2). Pass 1 finds direct reports (3, 5). Pass 2 finds reports of 3 and 5 (4, 6, 7, 8, 9). Pass 3 returns an empty set, terminating recursion cleanly well below the default MAXRECURSION 100 limit.",
        cols: ["Pass", "empid", "mgrid", "Employee"],
        rows: [
          ["Anchor", "2", "1", "Don Funk"], ["Pass 1", "3", "2", "Judy Lew"],
          ["Pass 1", "5", "2", "Sven Mortensen"], ["Pass 2", "4", "3", "Yael Peled"],
          ["Pass 2", "8", "3", "Maria Cameron"], ["Pass 2", "6", "5", "Paul Suurs"],
          ["Pass 2", "7", "5", "Russell King"], ["Pass 2", "9", "5", "Patricia Doyle"]
        ]
      }
    },
    fields: { "cte-sql": "sql", "cte-verdict": "verdict", "cte-note": "note" },
    classes: { "cte-verdict": "cls" },
    table: { head: "cte-head", body: "cte-rows", cols: "cols", rows: "rows", rowHtml: (r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>` }
  });

  /* ==================================================================
   * CHAPTER 5 — LAB 5B: View Options Guardrail Simulator
   * ================================================================== */
  register("ch5-view-options", (root) => {
    const chkEnc = root.querySelector('[data-field="vo-enc"]');
    const chkBind = root.querySelector('[data-field="vo-bind"]');
    const chkOpt = root.querySelector('[data-field="vo-check"]');
    const ddlOut = root.querySelector('[data-out="vo-ddl"]');
    const resObj = root.querySelector('[data-out="vo-obj"]');
    const resDrop = root.querySelector('[data-out="vo-drop"]');
    const resIns = root.querySelector('[data-out="vo-ins"]');
    if (!chkEnc || !chkBind || !chkOpt || !ddlOut) return;

    function render() {
      const enc = chkEnc.checked;
      const bind = chkBind.checked;
      const chk = chkOpt.checked;
      const opts = [enc && "ENCRYPTION", bind && "SCHEMABINDING"].filter(Boolean);
      const withHeader = opts.length ? ` WITH ${opts.join(", ")}` : "";
      ddlOut.textContent =
        `CREATE OR ALTER VIEW Sales.USACusts${withHeader}\nAS\nSELECT custid, companyname, address, city, country\nFROM Sales.Customers\nWHERE country = N'USA'${chk ? "\nWITH CHECK OPTION;" : ";"}`;

      resObj.textContent = enc
        ? "NULL (obfuscated; sp_helptext says 'The text for object Sales.USACusts is encrypted.')"
        : "Returns full CREATE VIEW source text cleanly.";
      resObj.className = "result-value " + (enc ? "is-unknown" : "is-accept");

      resDrop.textContent = bind
        ? "BLOCKED (Msg 5074 / Msg 4922): Sales.USACusts depends on column 'address'."
        : "ALLOWED! Dropping address succeeds now, breaking Sales.USACusts at query runtime.";
      resDrop.className = "result-value " + (bind ? "is-accept" : "is-reject");

      resIns.textContent = chk
        ? "BLOCKED (Msg 550): UK row violates WHERE country = N'USA' under WITH CHECK OPTION."
        : "ALLOWED! UK row inserts into Sales.Customers but disappears when querying Sales.USACusts.";
      resIns.className = "result-value " + (chk ? "is-accept" : "is-reject");
    }

    [chkEnc, chkBind, chkOpt].forEach((el) => el.addEventListener("change", render));
    render();
  });

  /* ==================================================================
   * CHAPTER 5 — LAB 5C: CROSS APPLY vs. OUTER APPLY Top-N Simulator
   * ================================================================== */
  register("ch5-apply-sim", (root) => {
    const opSel = root.querySelector('[data-field="ap-op"]');
    const nSel = root.querySelector('[data-field="ap-n"]');
    const sqlOut = root.querySelector('[data-out="ap-sql"]');
    const verdictOut = root.querySelector('[data-out="ap-verdict"]');
    const tbody = root.querySelector('[data-out="ap-rows"]');
    if (!opSel || !nSel || !tbody) return;

    const sampleCusts = [
      { custid: 1, company: "Customer NRZBB", orders: [{ orderid: 11011, orderdate: "2022-04-09" }, { orderid: 10952, orderdate: "2022-03-16" }, { orderid: 10835, orderdate: "2022-01-15" }] },
      { custid: 2, company: "Customer MLTDN", orders: [{ orderid: 10926, orderdate: "2022-03-04" }, { orderid: 10759, orderdate: "2021-11-28" }, { orderid: 10625, orderdate: "2021-08-08" }] },
      { custid: 22, company: "Customer DTDMN", orders: [] },
      { custid: 57, company: "Customer WVAXS", orders: [] }
    ];

    function render() {
      const op = opSel.value;
      const n = Number(nSel.value || 2);
      sqlOut.textContent =
        `SELECT C.custid, C.companyname, A.orderid, A.orderdate\nFROM Sales.Customers AS C\n  ${op}\n    (SELECT TOP (${n}) orderid, orderdate\n     FROM Sales.Orders AS O\n     WHERE O.custid = C.custid\n     ORDER BY orderdate DESC, orderid DESC) AS A;`;

      const rows = [];
      sampleCusts.forEach((c) => {
        const sliced = c.orders.slice(0, n);
        if (sliced.length) {
          sliced.forEach((o) => rows.push({ custid: c.custid, company: c.company, orderid: String(o.orderid), orderdate: o.orderdate, outer: false }));
        } else if (op === "OUTER APPLY") {
          rows.push({ custid: c.custid, company: c.company, orderid: "NULL", orderdate: "NULL", outer: true });
        }
      });

      verdictOut.textContent =
        op === "OUTER APPLY"
          ? `${rows.length} ROWS · CUSTOMERS 22 & 57 PRESERVED WITH NULLs (2 PHASES)`
          : `${rows.length} ROWS · CUSTOMERS 22 & 57 DROPPED (EMPTY RIGHT SET, 1 PHASE)`;
      verdictOut.className = "result-value " + (op === "OUTER APPLY" ? "is-accept" : "is-unknown");

      renderTable(tbody, rows, (r) =>
        `<tr class="${r.outer ? "row-keep" : ""}"><td>${r.custid}</td><td>${r.company}</td><td>${r.orderid}</td><td>${r.orderdate}</td><td>${r.outer ? "Preserved outer row" : "Matched right row"}</td></tr>`
      );
    }

    opSel.addEventListener("change", render);
    nSel.addEventListener("change", render);
    render();
  });

  /* ==================================================================
   * CHAPTER 6 — LAB 6A: Set Operators & Multiset ALL Explorer
   * ================================================================== */
  register("ch6-set-ops-lab", (root) => {
    const sqlOut = root.querySelector('[data-out="so-sql"]');
    const verdictOut = root.querySelector('[data-out="so-verdict"]');
    const noteOut = root.querySelector('[data-out="so-note"]');
    const tbody = root.querySelector('[data-out="so-rows"]');
    if (!tbody) return;

    const rep = (n, r) => Array.from({ length: n }, () => ({ ...r }));
    const empRows = [
      ...rep(4, { country: "UK", region: "NULL", city: "London" }),
      ...rep(2, { country: "USA", region: "WA", city: "Seattle" }),
      { country: "USA", region: "WA", city: "Kirkland" },
      { country: "USA", region: "WA", city: "Redmond" },
      { country: "USA", region: "WA", city: "Tacoma" }
    ];
    const custRows = [
      ...rep(6, { country: "UK", region: "NULL", city: "London" }),
      { country: "USA", region: "WA", city: "Seattle" },
      { country: "USA", region: "WA", city: "Kirkland" },
      { country: "Germany", region: "NULL", city: "Berlin" }
    ];
    const keyOf = (r) => `${r.country}|${r.region}|${r.city}`;
    const countsOf = (arr) => arr.reduce((m, r) => m.set(keyOf(r), (m.get(keyOf(r)) || 0) + 1), new Map());
    const distinct = (arr) => {
      const seen = new Set();
      return arr.filter((r) => { const k = keyOf(r); if (seen.has(k)) return false; seen.add(k); return true; });
    };

    const configs = {
      union_all: {
        sql: "SELECT country, region, city FROM HR.Employees\nUNION ALL\nSELECT country, region, city FROM SampleCustomers;",
        verdict: "MULTISET · 18 ROWS (9 + 9, ZERO DEDUPLICATION)", cls: "result-value is-accept",
        note: "UNION ALL concatenates all rows without sorting or hashing for duplicates. (UK, NULL, London) appears 4 + 6 = 10 times.",
        compute: () => [...empRows, ...custRows]
      },
      union_dist: {
        sql: "SELECT country, region, city FROM HR.Employees\nUNION\nSELECT country, region, city FROM SampleCustomers;",
        verdict: "SET · 6 DISTINCT LOCATIONS (IMPLICIT DISTINCT)", cls: "result-value is-accept",
        note: "UNION uses distinctness comparison: all 10 occurrences of (UK, NULL, London) collapse into 1 row because NULL is not distinct from NULL.",
        compute: () => distinct([...empRows, ...custRows])
      },
      intersect: {
        sql: "SELECT country, region, city FROM HR.Employees\nINTERSECT\nSELECT country, region, city FROM SampleCustomers;",
        verdict: "SET · 3 COMMON LOCATIONS (NULL MATCHES NULL!)", cls: "result-value is-accept",
        note: "INTERSECT returns each location appearing in both inputs once—including (UK, NULL, London) without any IS NULL workaround.",
        compute: () => { const c2 = countsOf(custRows); return distinct(empRows.filter((r) => c2.has(keyOf(r)))); }
      },
      intersect_all: {
        sql: "WITH INTERSECT_ALL AS (\n  SELECT ROW_NUMBER() OVER(PARTITION BY country, region, city ORDER BY (SELECT 0)) AS rn,\n         country, region, city FROM HR.Employees\n  INTERSECT\n  SELECT ROW_NUMBER() OVER(PARTITION BY country, region, city ORDER BY (SELECT 0)),\n         country, region, city FROM SampleCustomers\n)\nSELECT country, region, city FROM INTERSECT_ALL;",
        verdict: "MULTISET · 6 ROWS (min(x, y): London x4, Seattle x1, Kirkland x1)", cls: "result-value is-accept",
        note: "Numbering occurrences with ROW_NUMBER lets INTERSECT match min(4, 6) = 4 copies of (UK, NULL, London), min(2, 1) = 1 Seattle, and min(1, 1) = 1 Kirkland.",
        compute: () => {
          const c1 = countsOf(empRows), c2 = countsOf(custRows), out = [];
          c1.forEach((n1, k) => {
            const [country, region, city] = k.split("|");
            for (let i = 0; i < Math.min(n1, c2.get(k) || 0); i++) out.push({ country, region, city });
          });
          return out;
        }
      },
      except_ec: {
        sql: "SELECT country, region, city FROM HR.Employees\nEXCEPT\nSELECT country, region, city FROM SampleCustomers;",
        verdict: "NONCOMMUTATIVE · 2 ROWS (IN EMPLOYEES ONLY)", cls: "result-value is-unknown",
        note: "Returns distinct employee locations absent from customers: Redmond and Tacoma. Swapping input order changes the result.",
        compute: () => { const c2 = countsOf(custRows); return distinct(empRows.filter((r) => !c2.has(keyOf(r)))); }
      },
      except_ce: {
        sql: "SELECT country, region, city FROM SampleCustomers\nEXCEPT\nSELECT country, region, city FROM HR.Employees;",
        verdict: "NONCOMMUTATIVE · 1 ROW (IN SAMPLE CUSTOMERS ONLY)", cls: "result-value is-unknown",
        note: "Reversing operand order returns customer-only locations (Germany, NULL, Berlin), proving EXCEPT is order-dependent.",
        compute: () => { const c1 = countsOf(empRows); return distinct(custRows.filter((r) => !c1.has(keyOf(r)))); }
      },
      except_all: {
        sql: "WITH EXCEPT_ALL AS (\n  SELECT ROW_NUMBER() OVER(PARTITION BY country, region, city ORDER BY (SELECT 0)) AS rn,\n         country, region, city FROM HR.Employees\n  EXCEPT\n  SELECT ROW_NUMBER() OVER(PARTITION BY country, region, city ORDER BY (SELECT 0)),\n         country, region, city FROM SampleCustomers\n)\nSELECT country, region, city FROM EXCEPT_ALL;",
        verdict: "MULTISET · 3 ROWS (x - y: Redmond x1, Tacoma x1, extra Seattle x1)", cls: "result-value is-accept",
        note: "Employees has 2 Seattles vs. 1 in Customers (2 - 1 = 1 survives!), while London (4 - 6 <= 0) drops completely.",
        compute: () => {
          const c1 = countsOf(empRows), c2 = countsOf(custRows), out = [];
          c1.forEach((n1, k) => {
            const [country, region, city] = k.split("|");
            for (let i = 0; i < Math.max(0, n1 - (c2.get(k) || 0)); i++) out.push({ country, region, city });
          });
          return out;
        }
      }
    };

    function render(key) {
      const cfg = configs[key] || configs.union_all;
      sqlOut.textContent = cfg.sql;
      verdictOut.textContent = cfg.verdict;
      verdictOut.className = cfg.cls;
      noteOut.textContent = cfg.note;
      renderTable(tbody, cfg.compute(), (r, i) =>
        `<tr class="${r.region === "NULL" ? "row-keep" : ""}"><td>${i + 1}</td><td>${r.country}</td><td>${r.region}</td><td>${r.city}</td></tr>`
      );
    }

    const group = bindPressGroup(root, "ch6-op", render);
    if (!group.btns.length) return;
    group.setActive("union_all");
    render("union_all");
  });

  /* ==================================================================
   * CHAPTER 6 — LAB 6B: Set Operator Precedence Explorer
   * ================================================================== */
  registerLookupLab("ch6-precedence-lab", {
    btnAttr: "ch6-prec",
    initial: "default_prec",
    cases: {
      default_prec: {
        sql: "SELECT country, region, city FROM Production.Suppliers\nEXCEPT\nSELECT country, region, city FROM HR.Employees\nINTERSECT\nSELECT country, region, city FROM Sales.Customers;",
        step1: "Step 1 (INTERSECT wins precedence): Employees INTERSECT Customers = { (UK, NULL, London), (USA, WA, Kirkland), (USA, WA, Seattle) } (3 rows).",
        step2: "Step 2 (EXCEPT runs second): All 29 Suppliers minus those 3 shared locations removes only (UK, NULL, London) -> 28 supplier locations remain.",
        count: "28 ROWS · INTERSECT EVALUATED FIRST",
        cls: "result-value is-unknown"
      },
      parens_prec: {
        sql: "(SELECT country, region, city FROM Production.Suppliers\n EXCEPT\n SELECT country, region, city FROM HR.Employees)\nINTERSECT\nSELECT country, region, city FROM Sales.Customers;",
        step1: "Step 1 (Parentheses win highest precedence): Suppliers EXCEPT Employees removes (UK, NULL, London) -> 28 supplier-only locations.",
        step2: "Step 2 (INTERSECT runs second): Intersecting those 28 locations with Customers keeps only (Canada, Quebec, Montreal), (France, NULL, Paris), and (Germany, NULL, Berlin).",
        count: "3 ROWS · PARENTHESES OVERRODE DEFAULT PRECEDENCE",
        cls: "result-value is-accept"
      }
    },
    fields: { "pr-sql": "sql", "pr-step1": "step1", "pr-step2": "step2", "pr-count": "count" },
    classes: { "pr-count": "cls" }
  });

  /* ==================================================================
   * CHAPTER 7 — SHARED ORDERS DATASET + LABS 7A, 7B, 7C
   * ================================================================== */
  const CH7_ORDERS = [
    { orderid: 30001, orderdate: "2020-08-02", empid: 3, custid: "A", qty: 10 },
    { orderid: 10001, orderdate: "2020-12-24", empid: 2, custid: "A", qty: 12 },
    { orderid: 40001, orderdate: "2021-01-09", empid: 2, custid: "A", qty: 40 },
    { orderid: 40005, orderdate: "2022-02-12", empid: 3, custid: "A", qty: 10 },
    { orderid: 10005, orderdate: "2020-12-24", empid: 1, custid: "B", qty: 20 },
    { orderid: 20001, orderdate: "2021-02-12", empid: 2, custid: "B", qty: 12 },
    { orderid: 30003, orderdate: "2022-04-18", empid: 2, custid: "B", qty: 15 },
    { orderid: 30004, orderdate: "2020-04-18", empid: 3, custid: "C", qty: 22 },
    { orderid: 10006, orderdate: "2021-01-18", empid: 1, custid: "C", qty: 14 },
    { orderid: 20002, orderdate: "2022-02-16", empid: 1, custid: "C", qty: 20 },
    { orderid: 30007, orderdate: "2022-09-07", empid: 3, custid: "D", qty: 30 }
  ];

  register("ch7-window-frame", (root) => {
    const partSel = root.querySelector('[data-field="ch7-part"]');
    const ordSel = root.querySelector('[data-field="ch7-ord"]');
    const frameSel = root.querySelector('[data-field="ch7-frame"]');
    const sqlOut = root.querySelector('[data-out="wf-sql"]');
    const noteOut = root.querySelector('[data-out="wf-note"]');
    const tbody = root.querySelector('[data-out="wf-rows"]');
    if (!partSel || !ordSel || !frameSel || !tbody) return;

    const frameLabels = {
      rows_up: "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
      range_up: "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW",
      rows_win: "ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING",
      rows_follow: "ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING"
    };
    const notes = {
      rows_up: "ROWS counts physical row positions up to the current row: tied values (like Customer A's two qty = 10 rows) accumulate one row at a time, and LAST_VALUE stops at the current row.",
      range_up: "RANGE includes all logical peers sharing the same ORDER BY value: when ordering by qty, both qty = 10 rows for Customer A receive framesum = 20 instead of 10 then 20.",
      rows_win: "A sliding 3-row moving window (1 PRECEDING through 1 FOLLOWING) smooths adjacent values within each partition without crossing partition boundaries.",
      rows_follow: "Extending the bottom bound to UNBOUNDED FOLLOWING lets LAST_VALUE see the true final row of the partition instead of stopping at CURRENT ROW."
    };

    function render() {
      const partBy = partSel.value;
      const ordBy = ordSel.value;
      const frame = frameSel.value;
      const partSql = partBy === "custid" ? "PARTITION BY custid " : "";
      const ordSql = ordBy === "qty" ? "ORDER BY qty" : "ORDER BY orderdate, orderid";
      const frameSql = frameLabels[frame] || frameLabels.rows_up;

      sqlOut.textContent =
        `SELECT custid, orderid, orderdate, qty,\n` +
        `  ROW_NUMBER() OVER(${partSql}${ordSql}) AS rownum,\n` +
        `  RANK()       OVER(${partSql}${ordSql}) AS rnk,\n` +
        `  DENSE_RANK() OVER(${partSql}${ordSql}) AS drnk,\n` +
        `  SUM(qty)     OVER(${partSql}${ordSql}\n                    ${frameSql}) AS framesum,\n` +
        `  LAST_VALUE(qty) OVER(${partSql}${ordSql}\n                       ${frameSql}) AS lastval\n` +
        `FROM dbo.Orders;`;
      noteOut.textContent = notes[frame];

      const groups = new Map();
      CH7_ORDERS.forEach((r) => {
        const key = partBy === "custid" ? r.custid : "__ALL__";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(r);
      });

      const outRows = [];
      Array.from(groups.keys()).sort().forEach((gKey) => {
        const list = groups.get(gKey).slice().sort((a, b) =>
          ordBy === "qty" ? a.qty - b.qty || a.orderid - b.orderid : a.orderdate.localeCompare(b.orderdate) || a.orderid - b.orderid
        );
        const keyFor = (x) => (ordBy === "qty" ? String(x.qty) : `${x.orderdate}|${x.orderid}`);
        let dense = 0;
        let prevKey = null;
        list.forEach((row, i) => {
          const cmpKey = keyFor(row);
          const rnk = list.findIndex((x) => keyFor(x) === cmpKey) + 1;
          if (cmpKey !== prevKey) { dense += 1; prevKey = cmpKey; }

          let slice;
          if (frame === "rows_up") slice = list.slice(0, i + 1);
          else if (frame === "range_up") {
            let lastPeer = i;
            while (lastPeer + 1 < list.length && keyFor(list[lastPeer + 1]) === cmpKey) lastPeer += 1;
            slice = list.slice(0, lastPeer + 1);
          } else if (frame === "rows_win") slice = list.slice(Math.max(0, i - 1), Math.min(list.length, i + 2));
          else slice = list.slice(i);

          const frameSum = slice.reduce((acc, x) => acc + x.qty, 0);
          const lastVal = slice[slice.length - 1].qty;
          const isTie = ordBy === "qty" && list.filter((x) => x.qty === row.qty).length > 1;
          outRows.push({ ...row, rownum: i + 1, rnk, drnk: dense, frameSum, lastVal, isTie });
        });
      });

      renderTable(tbody, outRows, (r) =>
        `<tr class="${r.isTie ? "row-keep" : ""}"><td>${r.custid}</td><td>${r.orderid}</td><td>${r.orderdate}</td><td>${r.qty}</td><td>${r.rownum}</td><td>${r.rnk}</td><td>${r.drnk}</td><td><strong>${r.frameSum}</strong></td><td>${r.lastVal}</td></tr>`
      );
    }

    [partSel, ordSel, frameSel].forEach((el) => el.addEventListener("change", render));
    render();
  });

  registerLookupLab("ch7-pivot-builder", {
    btnAttr: "pivot-mode",
    initial: "safe_pivot",
    cases: {
      safe_pivot: {
        verdict: "3 ROWS · SAFE DERIVED TABLE (GROUPING ELEMENT = empid)",
        cls: "result-value is-accept",
        sql: "SELECT empid, A, B, C, D\nFROM (SELECT empid, custid, qty\n      FROM dbo.Orders) AS D\n  PIVOT(SUM(qty) FOR custid IN(A, B, C, D)) AS P;",
        note: "Projecting only empid, custid, and qty inside derived table D leaves empid as the sole implicit grouping element, collapsing all 11 orders into 3 clean employee rows.",
        cols: ["empid", "A", "B", "C", "D"],
        rows: [["1", "NULL", "20", "34", "NULL"], ["2", "52", "27", "NULL", "NULL"], ["3", "20", "NULL", "22", "30"]]
      },
      case_pivot: {
        verdict: "3 ROWS · STANDARD SQL GROUPED CASE PIVOT",
        cls: "result-value is-accept",
        sql: "SELECT empid,\n  SUM(CASE WHEN custid = 'A' THEN qty END) AS A,\n  SUM(CASE WHEN custid = 'B' THEN qty END) AS B,\n  SUM(CASE WHEN custid = 'C' THEN qty END) AS C,\n  SUM(CASE WHEN custid = 'D' THEN qty END) AS D\nFROM dbo.Orders\nGROUP BY empid;",
        note: "Standard SQL makes all three phases explicit: GROUP BY empid (grouping), CASE WHEN custid = '...' THEN qty END (spreading with implicit ELSE NULL), and SUM(...) (aggregating). Adding columns to dbo.Orders later never breaks this query.",
        cols: ["empid", "A", "B", "C", "D"],
        rows: [["1", "NULL", "20", "34", "NULL"], ["2", "52", "27", "NULL", "NULL"], ["3", "20", "NULL", "22", "30"]]
      },
      trap_direct: {
        verdict: "11 ROWS · IMPLICIT GROUPING TRAP (orderid & orderdate INCLUDED)",
        cls: "result-value is-reject",
        sql: "SELECT empid, A, B, C, D\nFROM dbo.Orders\n  PIVOT(SUM(qty) FOR custid IN(A, B, C, D)) AS P;",
        note: "Because PIVOT operates directly on dbo.Orders, every unmentioned column (orderid, orderdate, empid) becomes part of the implicit GROUP BY—producing one fragmented row per order instead of one row per employee.",
        cols: ["empid", "A", "B", "C", "D", "Hidden Grouping Keys"],
        rows: CH7_ORDERS.map((o) => [
          String(o.empid),
          o.custid === "A" ? String(o.qty) : "NULL",
          o.custid === "B" ? String(o.qty) : "NULL",
          o.custid === "C" ? String(o.qty) : "NULL",
          o.custid === "D" ? String(o.qty) : "NULL",
          `orderid=${o.orderid}, ${o.orderdate}`
        ])
      }
    },
    fields: { "piv-sql": "sql", "piv-verdict": "verdict", "piv-note": "note" },
    classes: { "piv-verdict": "cls" },
    table: { head: "piv-head", body: "piv-rows", cols: "cols", rows: "rows", rowHtml: (r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>` }
  });

  register("ch7-grouping-sets", (root) => {
    const sqlOut = root.querySelector('[data-out="gs-sql"]');
    const setsOut = root.querySelector('[data-out="gs-sets"]');
    const countOut = root.querySelector('[data-out="gs-count"]');
    const tbody = root.querySelector('[data-out="gs-rows"]');
    if (!tbody) return;

    function buildRows(sets) {
      const rows = [];
      sets.forEach((spec) => {
        const useEmp = spec.includes("empid");
        const useCust = spec.includes("custid");
        const gEmp = useEmp ? 0 : 1;
        const gCust = useCust ? 0 : 1;
        const gid = gEmp * 2 + gCust;
        const label = spec.length ? `(${spec.join(", ")})` : "()";
        const buckets = new Map();
        CH7_ORDERS.forEach((o) => {
          const k = `${useEmp ? o.empid : "NULL"}|${useCust ? o.custid : "NULL"}`;
          if (!buckets.has(k)) buckets.set(k, { empid: useEmp ? String(o.empid) : "NULL", custid: useCust ? o.custid : "NULL", sumqty: 0 });
          buckets.get(k).sumqty += o.qty;
        });
        buckets.forEach((b) => rows.push({ gid, bin: `${gEmp}${gCust}`, gEmp, gCust, label, ...b }));
      });
      return rows;
    }

    const configs = {
      cube: {
        sql: "SELECT GROUPING_ID(empid, custid) AS grp_id,\n  GROUPING(empid) AS g_emp, GROUPING(custid) AS g_cust,\n  empid, custid, SUM(qty) AS sumqty\nFROM dbo.Orders\nGROUP BY CUBE(empid, custid);",
        setsLabel: "4 sets (power set 2^2): (empid, custid), (empid), (custid), ()",
        sets: [["empid", "custid"], ["empid"], ["custid"], []]
      },
      rollup: {
        sql: "SELECT GROUPING_ID(empid, custid) AS grp_id,\n  GROUPING(empid) AS g_emp, GROUPING(custid) AS g_cust,\n  empid, custid, SUM(qty) AS sumqty\nFROM dbo.Orders\nGROUP BY ROLLUP(empid, custid);",
        setsLabel: "3 sets (hierarchy empid > custid): (empid, custid), (empid), ()",
        sets: [["empid", "custid"], ["empid"], []]
      },
      custom: {
        sql: "SELECT GROUPING_ID(empid, custid) AS grp_id,\n  GROUPING(empid) AS g_emp, GROUPING(custid) AS g_cust,\n  empid, custid, SUM(qty) AS sumqty\nFROM dbo.Orders\nGROUP BY GROUPING SETS ( (empid), (custid) );",
        setsLabel: "2 explicit sets: (empid), (custid) — no detail or grand total",
        sets: [["empid"], ["custid"]]
      }
    };

    function render(key) {
      const cfg = configs[key] || configs.cube;
      const rows = buildRows(cfg.sets);
      sqlOut.textContent = cfg.sql;
      setsOut.textContent = cfg.setsLabel;
      countOut.textContent = `${rows.length} result rows across ${cfg.sets.length} grouping sets`;
      renderTable(tbody, rows, (r) =>
        `<tr class="${r.gid > 0 ? "row-keep" : ""}"><td><strong>${r.gid}</strong> (<code>${r.bin}</code>)</td><td>${r.gEmp}</td><td>${r.gCust}</td><td>${r.empid}</td><td>${r.custid}</td><td><strong>${r.sumqty}</strong></td><td><code>${r.label}</code></td></tr>`
      );
    }

    const group = bindPressGroup(root, "gs-mode", render);
    if (!group.btns.length) return;
    group.setActive("cube");
    render("cube");
  });
})();

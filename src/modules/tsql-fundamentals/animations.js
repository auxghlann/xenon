/* T-SQL Fundamentals — Animated Walkthroughs (Chapters 1–7)
 * Depends on: src/assets/js/animations.js
 */
(function () {
  "use strict";

  const { register } = window.LM.anims;
  const hide = (ids) => Object.fromEntries(ids.map((id) => [id, { hidden: true }]));

  /* 1. T-SQL Ch 1.2 — Normalization Decomposition (Unnormalized -> 3NF) */
  register("anim-tsql-norm", {
    title: "Table Decomposition: Unnormalized to 1NF, 2NF, and 3NF",
    viewBox: "0 0 760 248",
    svgBody: `
      <g class="anim-node" data-el="st0"><rect x="20" y="12" width="166" height="28" rx="6" class="svg-box"/><text x="103" y="30" text-anchor="middle" class="svg-label svg-text-err">Unnormalized</text></g>
      <g class="anim-node" data-el="st1"><rect x="204" y="12" width="166" height="28" rx="6" class="svg-box"/><text x="287" y="30" text-anchor="middle" class="svg-label">1NF: Atomic Cells</text></g>
      <g class="anim-node" data-el="st2"><rect x="388" y="12" width="166" height="28" rx="6" class="svg-box"/><text x="471" y="30" text-anchor="middle" class="svg-label">2NF: Full Key Dep.</text></g>
      <g class="anim-node" data-el="st3"><rect x="572" y="12" width="168" height="28" rx="6" class="svg-box"/><text x="656" y="30" text-anchor="middle" class="svg-label">3NF: No Transitive</text></g>

      <g class="anim-node" data-el="raw-tbl">
        <rect x="60" y="64" width="640" height="148" rx="8" class="svg-box"/>
        <rect x="60" y="64" width="640" height="30" rx="8" class="svg-box-err"/>
        <text x="380" y="83" text-anchor="middle" class="svg-title svg-text-err">RawOrders (Repeating Groups + Redundant Customer City)</text>
        <text x="90" y="114" class="svg-mono">orderid</text><text x="190" y="114" class="svg-mono">custid</text><text x="290" y="114" class="svg-mono">cust_city</text><text x="430" y="114" class="svg-mono">items (multi-valued)</text>
        <line x1="76" y1="124" x2="684" y2="124" class="svg-line-subtle"/>
        <text x="90" y="148" class="svg-mono-sm">101</text><text x="190" y="148" class="svg-mono-sm">C5</text><text x="290" y="148" class="svg-mono-sm">Seattle</text>
        <rect x="422" y="133" width="246" height="22" rx="4" class="svg-box-err"/>
        <text x="545" y="148" text-anchor="middle" class="svg-mono-sm svg-text-err">Bolt x2, Nut x5 (non-atomic!)</text>
        <text x="90" y="182" class="svg-mono-sm">102</text><text x="190" y="182" class="svg-mono-sm">C5</text><text x="290" y="182" class="svg-mono-sm">Seattle</text><text x="430" y="182" class="svg-mono-sm">Washer x10</text>
      </g>

      <g class="anim-node" data-el="nf1-tbl">
        <rect x="52" y="64" width="656" height="154" rx="8" class="svg-box"/>
        <rect x="52" y="64" width="656" height="30" rx="8" class="svg-seq-2"/>
        <text x="380" y="83" text-anchor="middle" class="svg-title svg-text-seq-2">OrderLines_1NF  PK: (orderid, item)</text>
        <text x="76" y="114" class="svg-mono">orderid*</text><text x="172" y="114" class="svg-mono">item*</text><text x="276" y="114" class="svg-mono">qty</text><text x="352" y="114" class="svg-mono svg-text-err">custid (partial)</text><text x="526" y="114" class="svg-mono svg-text-err">cust_city (partial)</text>
        <line x1="68" y1="124" x2="692" y2="124" class="svg-line-subtle"/>
        <text x="76" y="148" class="svg-mono-sm">101</text><text x="172" y="148" class="svg-mono-sm">Bolt</text><text x="276" y="148" class="svg-mono-sm">2</text><text x="352" y="148" class="svg-mono-sm svg-text-err">C5</text><text x="526" y="148" class="svg-mono-sm svg-text-err">Seattle</text>
        <text x="76" y="172" class="svg-mono-sm">101</text><text x="172" y="172" class="svg-mono-sm">Nut</text><text x="276" y="172" class="svg-mono-sm">5</text><text x="352" y="172" class="svg-mono-sm svg-text-err">C5 (dup)</text><text x="526" y="172" class="svg-mono-sm svg-text-err">Seattle (dup)</text>
        <text x="76" y="196" class="svg-mono-sm">102</text><text x="172" y="196" class="svg-mono-sm">Washer</text><text x="276" y="196" class="svg-mono-sm">10</text><text x="352" y="196" class="svg-mono-sm svg-text-err">C5 (dup)</text><text x="526" y="196" class="svg-mono-sm svg-text-err">Seattle (dup)</text>
      </g>

      <g class="anim-node" data-el="t-cust">
        <rect x="22" y="72" width="210" height="134" rx="8" class="svg-box-ok"/>
        <text x="127" y="96" text-anchor="middle" class="svg-title svg-text-ok">Customers</text>
        <line x1="36" y1="106" x2="218" y2="106" class="svg-line-subtle"/>
        <text x="40" y="128" class="svg-mono">custid (PK)</text><text x="148" y="128" class="svg-mono">city</text>
        <text x="40" y="156" class="svg-mono-sm">C5</text><text x="148" y="156" class="svg-mono-sm">Seattle</text>
        <text x="127" y="190" text-anchor="middle" class="svg-sub">Stored once: zero city dupes</text>
      </g>
      <g class="anim-node" data-el="t-ord">
        <rect x="266" y="72" width="228" height="134" rx="8" class="svg-seq-3"/>
        <text x="380" y="96" text-anchor="middle" class="svg-title svg-text-seq-3">Orders</text>
        <line x1="280" y1="106" x2="480" y2="106" class="svg-line-subtle"/>
        <text x="380" y="128" text-anchor="middle" class="svg-mono-sm" data-dyn>orderid (PK) | custid | city</text>
        <text x="380" y="154" text-anchor="middle" class="svg-mono-sm">101  |  C5</text>
        <text x="380" y="176" text-anchor="middle" class="svg-mono-sm">102  |  C5</text>
      </g>
      <g class="anim-node" data-el="t-det">
        <rect x="528" y="72" width="210" height="134" rx="8" class="svg-box-ok"/>
        <text x="633" y="96" text-anchor="middle" class="svg-title svg-text-ok">OrderDetails</text>
        <line x1="542" y1="106" x2="724" y2="106" class="svg-line-subtle"/>
        <text x="544" y="128" class="svg-mono">orderid* | item* | qty</text>
        <text x="544" y="152" class="svg-mono-sm">101 | Bolt   | 2</text>
        <text x="544" y="172" class="svg-mono-sm">101 | Nut    | 5</text>
        <text x="544" y="192" class="svg-mono-sm">102 | Washer | 10</text>
      </g>
      <g class="anim-node" data-el="fk-1"><line x1="234" y1="138" x2="264" y2="138" class="svg-line-ok anim-flow-dash"/></g>
      <g class="anim-node" data-el="fk-2"><line x1="496" y1="138" x2="526" y2="138" class="svg-line-ok anim-flow-dash"/></g>
    `,
    phasePrefix: "st",
    phaseCount: 4,
    steps: [
      {
        label: "Unnormalized",
        text: "Multiple items sit inside one text cell ('Bolt x2, Nut x5'), making SQL aggregation and constraints impossible.",
        els: { st0: { boxClass: "svg-box-err" }, ...hide(["nf1-tbl", "t-cust", "t-ord", "t-det", "fk-1", "fk-2"]) }
      },
      {
        label: "First Normal Form (1NF)",
        text: "Splitting repeating items creates atomic rows keyed by (orderid, item), but custid and cust_city repeat on every line item (partial dependency on orderid alone).",
        els: { st1: { boxClass: "svg-box-accent" }, ...hide(["raw-tbl", "t-cust", "t-ord", "t-det", "fk-1", "fk-2"]) }
      },
      {
        label: "Second Normal Form (2NF)",
        text: "Order-level attributes move into Orders(orderid, custid, city) and line items into OrderDetails. However, city still depends transitively on non-key custid.",
        els: {
          st2: { boxClass: "svg-box-accent" },
          ...hide(["raw-tbl", "nf1-tbl", "fk-1"]),
          "t-cust": { hidden: true, tx: -24 },
          "t-ord": { tx: -100, boxClass: "svg-seq-3", text: "orderid | custid -> city!" },
          "t-det": { tx: -100 },
          "fk-2": { tx: -100 }
        }
      },
      {
        label: "Third Normal Form (3NF)",
        text: "Extracting Customers(custid, city) ensures every non-key column depends on the key, the whole key, and nothing but the key—eliminating update anomalies.",
        els: {
          st3: { boxClass: "svg-box-ok" },
          ...hide(["raw-tbl", "nf1-tbl"]),
          "t-ord": { boxClass: "svg-box-ok", text: "orderid (PK) | custid (FK)" }
        }
      }
    ]
  });

  /* 2. T-SQL Ch 2.1 — Logical Query Processing (6 Phases Row Flow) */
  const LQP_RAW_IDS = ["r1", "r2", "r3", "r4", "r5", "r6"];
  const LQP_GRP_IDS = ["g-emp2", "g-emp1", "g-emp3"];

  register("anim-tsql-lqp", {
    title: "Logical Query Processing: Tracing Rows Across All 6 Phases",
    viewBox: "0 0 760 264",
    svgBody: `
      <g class="anim-node" data-el="p0"><rect x="16" y="14" width="112" height="32" rx="6" class="svg-seq-1"/><text x="72" y="34" text-anchor="middle" class="svg-label">1. FROM</text></g>
      <g class="anim-node" data-el="p1"><rect x="139" y="14" width="112" height="32" rx="6" class="svg-seq-2"/><text x="195" y="34" text-anchor="middle" class="svg-label">2. WHERE</text></g>
      <g class="anim-node" data-el="p2"><rect x="262" y="14" width="112" height="32" rx="6" class="svg-seq-3"/><text x="318" y="34" text-anchor="middle" class="svg-label">3. GROUP BY</text></g>
      <g class="anim-node" data-el="p3"><rect x="385" y="14" width="112" height="32" rx="6" class="svg-seq-4"/><text x="441" y="34" text-anchor="middle" class="svg-label">4. HAVING</text></g>
      <g class="anim-node" data-el="p4"><rect x="508" y="14" width="112" height="32" rx="6" class="svg-seq-5"/><text x="564" y="34" text-anchor="middle" class="svg-label">5. SELECT</text></g>
      <g class="anim-node" data-el="p5"><rect x="631" y="14" width="113" height="32" rx="6" class="svg-box-accent"/><text x="687" y="34" text-anchor="middle" class="svg-label">6. ORDER BY</text></g>

      <g class="anim-node" data-el="r1"><rect x="70" y="68" width="280" height="26" rx="4" class="svg-box"/><text x="210" y="85" text-anchor="middle" class="svg-mono-sm">emp 1 | 2020-11-03 | oid 101</text></g>
      <g class="anim-node" data-el="r2"><rect x="70" y="100" width="280" height="26" rx="4" class="svg-box"/><text x="210" y="117" text-anchor="middle" class="svg-mono-sm">emp 2 | 2021-04-12 | oid 102</text></g>
      <g class="anim-node" data-el="r3"><rect x="70" y="132" width="280" height="26" rx="4" class="svg-box"/><text x="210" y="149" text-anchor="middle" class="svg-mono-sm">emp 2 | 2021-08-19 | oid 103</text></g>
      <g class="anim-node" data-el="r4"><rect x="70" y="164" width="280" height="26" rx="4" class="svg-box"/><text x="210" y="181" text-anchor="middle" class="svg-mono-sm">emp 1 | 2021-02-07 | oid 104</text></g>
      <g class="anim-node" data-el="r5"><rect x="70" y="196" width="280" height="26" rx="4" class="svg-box"/><text x="210" y="213" text-anchor="middle" class="svg-mono-sm">emp 1 | 2021-09-25 | oid 105</text></g>
      <g class="anim-node" data-el="r6"><rect x="70" y="228" width="280" height="26" rx="4" class="svg-box"/><text x="210" y="245" text-anchor="middle" class="svg-mono-sm">emp 3 | 2022-01-14 | oid 106</text></g>

      <g class="anim-node" data-el="rule-box">
        <rect x="404" y="88" width="320" height="114" rx="8" class="svg-box-subtle"/>
        <text x="564" y="116" text-anchor="middle" class="svg-title" data-dyn>Phase 1: Load FROM Table</text>
        <text x="564" y="144" text-anchor="middle" class="svg-sub">6 rows enter the logical pipeline.</text>
        <text x="564" y="168" text-anchor="middle" class="svg-mono-sm">WHERE orderdate &gt;= '2021-01-01'</text>
      </g>

      <g class="anim-node" data-el="g-emp2"><rect x="130" y="84" width="500" height="42" rx="6" class="svg-box"/><text x="380" y="109" text-anchor="middle" class="svg-mono" data-dyn>Group (emp 2, 2021)  -&gt;  COUNT(*) = 2</text></g>
      <g class="anim-node" data-el="g-emp1"><rect x="130" y="140" width="500" height="42" rx="6" class="svg-box"/><text x="380" y="165" text-anchor="middle" class="svg-mono" data-dyn>Group (emp 1, 2021)  -&gt;  COUNT(*) = 2</text></g>
      <g class="anim-node" data-el="g-emp3"><rect x="130" y="196" width="500" height="42" rx="6" class="svg-box"/><text x="380" y="221" text-anchor="middle" class="svg-mono" data-dyn>Group (emp 3, 2022)  -&gt;  COUNT(*) = 1</text></g>
    `,
    phasePrefix: "p",
    phaseCount: 6,
    steps: [
      {
        label: "Phase 1: FROM",
        text: "All 6 rows from Sales.Orders load into the initial working table with no guaranteed order.",
        els: { ...hide(LQP_GRP_IDS) }
      },
      {
        label: "Phase 2: WHERE",
        text: "Row-level predicate orderdate >= '2021-01-01' discards the 2020 row (emp 1, oid 101). Five rows advance.",
        els: {
          ...hide(LQP_GRP_IDS),
          "rule-box": { text: "Phase 2: Filter Rows (5 Kept, 1 Dropped)" },
          r1: { dropped: true, boxClass: "svg-box-err" },
          r2: { boxClass: "svg-box-ok" }, r3: { boxClass: "svg-box-ok" },
          r4: { boxClass: "svg-box-ok" }, r5: { boxClass: "svg-box-ok" }, r6: { boxClass: "svg-box-ok" }
        }
      },
      {
        label: "Phase 3: GROUP BY",
        text: "The 5 surviving rows collapse into 3 distinct (empid, orderyear) groups. No SELECT aliases exist yet.",
        els: {
          ...hide([...LQP_RAW_IDS, "rule-box"]),
          "g-emp2": { boxClass: "svg-seq-3", text: "Group (empid=2, YEAR=2021)  |  2 rows" },
          "g-emp1": { boxClass: "svg-seq-3", text: "Group (empid=1, YEAR=2021)  |  2 rows" },
          "g-emp3": { boxClass: "svg-seq-3", text: "Group (empid=3, YEAR=2022)  |  1 row" }
        }
      },
      {
        label: "Phase 4: HAVING",
        text: "Group filter HAVING COUNT(*) > 1 eliminates (emp 3, 2022) because its group count is 1. Two groups survive.",
        els: {
          ...hide([...LQP_RAW_IDS, "rule-box"]),
          "g-emp2": { boxClass: "svg-box-ok", text: "KEEP: (empid=2, 2021)  ->  COUNT(*) = 2 > 1" },
          "g-emp1": { boxClass: "svg-box-ok", text: "KEEP: (empid=1, 2021)  ->  COUNT(*) = 2 > 1" },
          "g-emp3": { dropped: true, boxClass: "svg-box-err", text: "DROP: (empid=3, 2022)  ->  COUNT(*) = 1 (fails HAVING)" }
        }
      },
      {
        label: "Phase 5: SELECT",
        text: "Expressions evaluate and column aliases (orderyear, numorders) are created. The result is still an unordered table.",
        els: {
          ...hide([...LQP_RAW_IDS, "rule-box", "g-emp3"]),
          "g-emp2": { boxClass: "svg-seq-5", text: "empid: 2  |  orderyear: 2021  |  numorders: 2  (unordered)" },
          "g-emp1": { boxClass: "svg-seq-5", text: "empid: 1  |  orderyear: 2021  |  numorders: 2  (unordered)" }
        }
      },
      {
        label: "Phase 6: ORDER BY",
        text: "ORDER BY empid, orderyear sorts the projected rows, placing emp 1 ahead of emp 2 to guarantee output order (not a procedural cursor).",
        els: {
          ...hide([...LQP_RAW_IDS, "rule-box", "g-emp3"]),
          "g-emp1": { ty: -56, boxClass: "svg-box-ok", text: "Row 1:  empid: 1  |  orderyear: 2021  |  numorders: 2" },
          "g-emp2": { ty: 56, boxClass: "svg-box-ok", text: "Row 2:  empid: 2  |  orderyear: 2021  |  numorders: 2" }
        }
      }
    ]
  });

  /* 3. T-SQL Ch 3.3 — LEFT OUTER JOIN Phases & ON vs. WHERE Trap */
  register("anim-tsql-outer-join", {
    title: "LEFT OUTER JOIN: Three Logical Phases vs. the WHERE Trap",
    viewBox: "0 0 760 258",
    svgBody: `
      <rect x="18" y="18" width="166" height="132" rx="8" class="svg-box-subtle"/>
      <text x="101" y="38" text-anchor="middle" class="svg-title">Customers (Preserved)</text>
      <g class="anim-node" data-el="c1"><rect x="30" y="50" width="142" height="24" rx="4" class="svg-box"/><text x="101" y="66" text-anchor="middle" class="svg-mono-sm">custid = 1</text></g>
      <g class="anim-node" data-el="c2"><rect x="30" y="82" width="142" height="24" rx="4" class="svg-box"/><text x="101" y="98" text-anchor="middle" class="svg-mono-sm">custid = 2</text></g>
      <g class="anim-node" data-el="c22"><rect x="30" y="114" width="142" height="24" rx="4" class="svg-box"/><text x="101" y="130" text-anchor="middle" class="svg-mono-sm">custid = 22</text></g>

      <rect x="18" y="162" width="166" height="82" rx="8" class="svg-box-subtle"/>
      <text x="101" y="182" text-anchor="middle" class="svg-title">Orders (Nonpreserved)</text>
      <rect x="30" y="192" width="142" height="20" rx="4" class="svg-box"/><text x="101" y="206" text-anchor="middle" class="svg-mono-sm">O1: c=1 | Feb 12</text>
      <rect x="30" y="216" width="142" height="20" rx="4" class="svg-box"/><text x="101" y="230" text-anchor="middle" class="svg-mono-sm">O2: c=2 | Jan 05</text>

      <rect x="206" y="18" width="536" height="226" rx="8" class="svg-box-subtle"/>
      <g class="anim-node" data-el="oj-head"><text x="474" y="42" text-anchor="middle" class="svg-title" data-dyn>Phase 1: Cartesian Product (All Candidate Pairs)</text></g>
      <g class="anim-node" data-el="oj-r1"><rect x="224" y="56" width="500" height="26" rx="4" class="svg-box"/><text x="474" y="73" text-anchor="middle" class="svg-mono-sm" data-dyn>C1  |  O1 (cust=1, 2022-02-12)</text></g>
      <g class="anim-node" data-el="oj-r2"><rect x="224" y="88" width="500" height="26" rx="4" class="svg-box"/><text x="474" y="105" text-anchor="middle" class="svg-mono-sm" data-dyn>C1  |  O2 (cust=2, 2022-01-05)</text></g>
      <g class="anim-node" data-el="oj-r3"><rect x="224" y="120" width="500" height="26" rx="4" class="svg-box"/><text x="474" y="137" text-anchor="middle" class="svg-mono-sm" data-dyn>C2  |  O1 (cust=1, 2022-02-12)</text></g>
      <g class="anim-node" data-el="oj-r4"><rect x="224" y="152" width="500" height="26" rx="4" class="svg-box"/><text x="474" y="169" text-anchor="middle" class="svg-mono-sm" data-dyn>C2  |  O2 (cust=2, 2022-01-05)</text></g>
      <g class="anim-node" data-el="oj-r5"><rect x="224" y="184" width="500" height="26" rx="4" class="svg-box"/><text x="474" y="201" text-anchor="middle" class="svg-mono-sm" data-dyn>C22 |  O1 / O2 (mismatched pairs)</text></g>
      <g class="anim-node" data-el="oj-outer"><rect x="224" y="184" width="500" height="26" rx="4" class="svg-box-accent"/><text x="474" y="201" text-anchor="middle" class="svg-mono-sm svg-text-accent" data-dyn>C22 |  NULL, NULL  (added back by LEFT OUTER JOIN)</text></g>
    `,
    steps: [
      {
        label: "Phase 1 — Cartesian Product",
        text: "Every Customer row pairs with every Order row (3 x 2 = 6 candidate pairs).",
        els: { "oj-outer": { hidden: true } }
      },
      {
        label: "Phase 2 — ON Match Filter",
        text: "ON O.custid = C.custid keeps only matching pairs (C1-O1 and C2-O2). Non-matching pairs drop.",
        els: {
          "oj-head": { text: "Phase 2: Apply ON O.custid = C.custid" },
          "oj-r1": { boxClass: "svg-box-ok" }, "oj-r2": { dropped: true, boxClass: "svg-box-err" },
          "oj-r3": { dropped: true, boxClass: "svg-box-err" }, "oj-r4": { boxClass: "svg-box-ok" },
          "oj-r5": { dropped: true, boxClass: "svg-box-err" }, "oj-outer": { hidden: true }
        }
      },
      {
        label: "Phase 3 — Add Outer Rows",
        text: "Customer 22 had zero matches, so LEFT OUTER JOIN adds C22 back with NULLs in all Orders columns.",
        els: {
          "oj-head": { text: "Phase 3: Add Preserved Outer Rows (3 Rows)" },
          ...hide(["oj-r2", "oj-r3", "oj-r5"]),
          "oj-r1": { boxClass: "svg-box-ok" },
          "oj-r4": { ty: -48, boxClass: "svg-box-ok" },
          "oj-outer": { ty: -32, boxClass: "svg-box-accent" }
        }
      },
      {
        label: "The WHERE Trap",
        text: "Adding WHERE O.orderdate = '20220212' runs AFTER Phase 3: NULL = '20220212' is UNKNOWN, dropping C22 and C2—silently turning the outer join into an inner join.",
        els: {
          "oj-head": { text: "TRAP: WHERE O.orderdate = '20220212' Drops Outer Rows!" },
          ...hide(["oj-r2", "oj-r3", "oj-r5"]),
          "oj-r1": { boxClass: "svg-box-ok" },
          "oj-r4": { dropped: true, boxClass: "svg-box-err", text: "C2  |  Jan 05  -> FALSE (dropped by WHERE)" },
          "oj-outer": { dropped: true, boxClass: "svg-box-err", text: "C22 |  NULL = '20220212' -> UNKNOWN (dropped by WHERE!)" }
        }
      },
      {
        label: "Safe Fix — Predicate Inside ON",
        text: "Putting AND O.orderdate = '20220212' inside ON decides matches BEFORE Phase 3, so C1 matches O1 while BOTH C2 and C22 are preserved with NULLs.",
        els: {
          "oj-head": { text: "FIX: ON O.custid = C.custid AND O.orderdate = '20220212'" },
          ...hide(["oj-r2", "oj-r3", "oj-r5"]),
          "oj-r1": { boxClass: "svg-box-ok" },
          "oj-r4": { ty: -48, boxClass: "svg-box-accent", text: "C2  |  NULL, NULL  (no Feb 12 order -> preserved!)" },
          "oj-outer": { ty: -32, boxClass: "svg-box-accent", text: "C22 |  NULL, NULL  (zero orders -> preserved!)" }
        }
      }
    ]
  });

  /* 4. T-SQL Ch 4.2 — Correlated Subquery Per-Row Evaluation Trace */
  register("anim-tsql-correlated", {
    title: "Correlated Subquery Trace: Inner Scan Per Outer Row",
    viewBox: "0 0 760 250",
    svgBody: `
      <rect x="16" y="18" width="214" height="214" rx="8" class="svg-box-subtle"/>
      <text x="123" y="40" text-anchor="middle" class="svg-title">Outer Table (O1)</text>
      <g class="anim-node" data-el="co-r0"><rect x="30" y="56" width="186" height="32" rx="5" class="svg-box"/><text x="123" y="76" text-anchor="middle" class="svg-mono-sm">cust=1 | oid=10</text></g>
      <g class="anim-node" data-el="co-r1"><rect x="30" y="98" width="186" height="32" rx="5" class="svg-box"/><text x="123" y="118" text-anchor="middle" class="svg-mono-sm">cust=1 | oid=14</text></g>
      <g class="anim-node" data-el="co-r2"><rect x="30" y="140" width="186" height="32" rx="5" class="svg-box"/><text x="123" y="160" text-anchor="middle" class="svg-mono-sm">cust=2 | oid=20</text></g>
      <g class="anim-node" data-el="co-r3"><rect x="30" y="182" width="186" height="32" rx="5" class="svg-box"/><text x="123" y="202" text-anchor="middle" class="svg-mono-sm">cust=2 | oid=25</text></g>
      <g class="anim-node" data-el="co-ptr"><rect x="26" y="52" width="194" height="40" rx="6" class="anim-bracket"/></g>

      <g class="anim-node" data-el="co-inner">
        <rect x="256" y="44" width="260" height="162" rx="8" class="svg-seq-2"/>
        <text x="386" y="68" text-anchor="middle" class="svg-title svg-text-seq-2" data-dyn>Correlated Call #1</text>
        <text x="386" y="94" text-anchor="middle" class="svg-mono-sm">SELECT MAX(O2.oid)</text>
        <g class="anim-node" data-el="co-filter"><text x="386" y="116" text-anchor="middle" class="svg-mono-sm" data-dyn>WHERE O2.custid = 1</text></g>
        <rect x="274" y="132" width="224" height="28" rx="4" class="svg-box"/>
        <g class="anim-node" data-el="co-res"><text x="386" y="150" text-anchor="middle" class="svg-mono" data-dyn>Returns MAX = 14</text></g>
        <g class="anim-node" data-el="co-cmp"><text x="386" y="186" text-anchor="middle" class="svg-label" data-dyn>10 = 14 -&gt; REJECT</text></g>
      </g>

      <rect x="542" y="18" width="202" height="214" rx="8" class="svg-box-subtle"/>
      <text x="643" y="40" text-anchor="middle" class="svg-title">Kept Output Rows</text>
      <g class="anim-node" data-el="co-out1"><rect x="556" y="64" width="174" height="34" rx="5" class="svg-box-ok"/><text x="643" y="85" text-anchor="middle" class="svg-mono-sm svg-text-ok">cust=1 | oid=14</text></g>
      <g class="anim-node" data-el="co-out2"><rect x="556" y="112" width="174" height="34" rx="5" class="svg-box-ok"/><text x="643" y="133" text-anchor="middle" class="svg-mono-sm svg-text-ok">cust=2 | oid=25</text></g>
      <g class="anim-node" data-el="co-self-note"><rect x="556" y="162" width="174" height="52" rx="5" class="svg-box-accent"/><text x="643" y="184" text-anchor="middle" class="svg-sub">Self-contained runs ONCE</text><text x="643" y="202" text-anchor="middle" class="svg-mono-sm">(only oid=25 kept)</text></g>
    `,
    steps: [
      { label: "Outer Row 1 (cust=1, oid=10)", text: "The correlated subquery receives O1.custid = 1, scans O2 to find MAX = 14, and rejects row 10 (10 != 14)." },
      { label: "Outer Row 2 (cust=1, oid=14)", text: "The pointer advances to Row 2. With O1.custid = 1, MAX is 14: 14 = 14 evaluates TRUE, emitting (cust=1, oid=14)." },
      { label: "Outer Row 3 (cust=2, oid=20)", text: "Moving to customer 2 shifts the inner filter to O2.custid = 2. Inner MAX is 25, so row 20 is rejected." },
      { label: "Outer Row 4 (cust=2, oid=25)", text: "Row 4 checks 25 = 25 (TRUE) and emits (cust=2, oid=25). Result: each customer's own maximum order." },
      { label: "Contrast: Self-Contained Subquery", text: "Without WHERE O2.custid = O1.custid, the inner query runs ONCE for the whole table (MAX = 25), returning only one global row." }
    ],
    apply(svg, step, setEl) {
      setEl(svg, "co-ptr", { hidden: step === 4, ty: [0, 42, 84, 126, 0][step] });
      for (let i = 0; i < 4; i++) {
        setEl(svg, `co-r${i}`, {
          dim: step < 4 && i !== step,
          boxClass: step === 4 ? (i === 3 ? "svg-box-ok" : "svg-box") : i === step ? "svg-box-accent" : "svg-box"
        });
      }
      const meta = [
        ["WHERE O2.custid = 1", "Returns MAX = 14", "10 = 14 -> REJECT"],
        ["WHERE O2.custid = 1", "Returns MAX = 14", "14 = 14 -> KEEP"],
        ["WHERE O2.custid = 2", "Returns MAX = 25", "20 = 25 -> REJECT"],
        ["WHERE O2.custid = 2", "Returns MAX = 25", "25 = 25 -> KEEP"],
        ["(No outer correlation)", "Global MAX = 25 (1 pass)", "Only oid 25 matches global MAX"]
      ][step];
      setEl(svg, "co-inner", { text: step === 4 ? "Self-Contained Subquery" : `Correlated Call #${step + 1}`, boxClass: step === 4 ? "svg-seq-4" : "svg-seq-2" });
      setEl(svg, "co-filter", { text: meta[0] });
      setEl(svg, "co-res", { text: meta[1] });
      setEl(svg, "co-cmp", { text: meta[2] });
      setEl(svg, "co-out1", { hidden: step < 1 || step === 4 });
      setEl(svg, "co-out2", { hidden: step < 3 });
      setEl(svg, "co-self-note", { hidden: step !== 4 });
    }
  });

  /* 5. T-SQL Ch 5.2 — Recursive CTE Expansion (Anchor -> Pass 1..3) */
  register("anim-tsql-recursive-cte", {
    title: "Recursive CTE Execution: Anchor, Passes & Termination",
    viewBox: "0 0 760 258",
    svgBody: `
      <g class="anim-node" data-el="rc-p0"><rect x="18" y="14" width="168" height="28" rx="6" class="svg-seq-1"/><text x="102" y="32" text-anchor="middle" class="svg-label">Anchor (1x)</text></g>
      <g class="anim-node" data-el="rc-p1"><rect x="202" y="14" width="168" height="28" rx="6" class="svg-seq-2"/><text x="286" y="32" text-anchor="middle" class="svg-label">Pass 1 (mgrid=2)</text></g>
      <g class="anim-node" data-el="rc-p2"><rect x="386" y="14" width="168" height="28" rx="6" class="svg-seq-3"/><text x="470" y="32" text-anchor="middle" class="svg-label">Pass 2 (mgrid=3,5)</text></g>
      <g class="anim-node" data-el="rc-p3"><rect x="570" y="14" width="172" height="28" rx="6" class="svg-box-ok"/><text x="656" y="32" text-anchor="middle" class="svg-label">Pass 3 (Empty = Stop)</text></g>

      <g class="anim-node" data-el="rc-n2"><rect x="290" y="58" width="180" height="36" rx="6" class="svg-seq-1"/><text x="380" y="80" text-anchor="middle" class="svg-mono-sm">emp 2: Don Funk</text></g>
      <g class="anim-node" data-el="rc-e1"><line x1="340" y1="94" x2="210" y2="122" class="svg-line-accent anim-flow-dash"/><line x1="420" y1="94" x2="550" y2="122" class="svg-line-accent anim-flow-dash"/></g>
      <g class="anim-node" data-el="rc-n3"><rect x="120" y="122" width="180" height="34" rx="6" class="svg-seq-2"/><text x="210" y="143" text-anchor="middle" class="svg-mono-sm">emp 3: Judy Lew</text></g>
      <g class="anim-node" data-el="rc-n5"><rect x="460" y="122" width="180" height="34" rx="6" class="svg-seq-2"/><text x="550" y="143" text-anchor="middle" class="svg-mono-sm">emp 5: Sven M.</text></g>
      <g class="anim-node" data-el="rc-e2">
        <line x1="170" y1="156" x2="90" y2="184" class="svg-line-accent anim-flow-dash"/><line x1="250" y1="156" x2="236" y2="184" class="svg-line-accent anim-flow-dash"/>
        <line x1="510" y1="156" x2="400" y2="184" class="svg-line-accent anim-flow-dash"/><line x1="550" y1="156" x2="538" y2="184" class="svg-line-accent anim-flow-dash"/>
        <line x1="590" y1="156" x2="676" y2="184" class="svg-line-accent anim-flow-dash"/>
      </g>
      <g class="anim-node" data-el="rc-l2">
        <rect x="22" y="184" width="132" height="32" rx="5" class="svg-seq-3"/><text x="88" y="204" text-anchor="middle" class="svg-mono-sm">4: Yael</text>
        <rect x="166" y="184" width="132" height="32" rx="5" class="svg-seq-3"/><text x="232" y="204" text-anchor="middle" class="svg-mono-sm">8: Maria</text>
        <rect x="334" y="184" width="132" height="32" rx="5" class="svg-seq-3"/><text x="400" y="204" text-anchor="middle" class="svg-mono-sm">6: Paul</text>
        <rect x="476" y="184" width="132" height="32" rx="5" class="svg-seq-3"/><text x="542" y="204" text-anchor="middle" class="svg-mono-sm">7: Russell</text>
        <rect x="618" y="184" width="124" height="32" rx="5" class="svg-seq-3"/><text x="680" y="204" text-anchor="middle" class="svg-mono-sm">9: Patricia</text>
      </g>
      <g class="anim-node" data-el="rc-status"><rect x="140" y="224" width="480" height="24" rx="4" class="svg-box-subtle"/><text x="380" y="240" text-anchor="middle" class="svg-mono-sm" data-dyn>Anchor runs 1x -&gt; previous set = {2} (1 row total)</text></g>
    `,
    phasePrefix: "rc-p",
    phaseCount: 4,
    steps: [
      {
        label: "Anchor Member (Runs Once)",
        text: "The anchor query filters WHERE empid = 2 and returns Don Funk (1 row), seeding the initial previous result set.",
        els: { ...hide(["rc-e1", "rc-n3", "rc-n5", "rc-e2", "rc-l2"]) }
      },
      {
        label: "Recursive Pass 1 (mgrid IN (2))",
        text: "The recursive member joins previous set {2} with HR.Employees on C.mgrid = P.empid, finding Judy Lew (3) and Sven Mortensen (5).",
        els: { "rc-n2": { dim: true }, ...hide(["rc-e2", "rc-l2"]), "rc-status": { text: "Pass 1 joins {2} -> emits {3, 5} (3 rows accumulated)" } }
      },
      {
        label: "Recursive Pass 2 (mgrid IN (3, 5))",
        text: "The CTE name now represents ONLY the previous pass {3, 5}. Joining finds 5 leaf subordinates: 4, 8, 6, 7, and 9.",
        els: { "rc-n2": { dim: true }, "rc-n3": { dim: true }, "rc-n5": { dim: true }, "rc-status": { text: "Pass 2 joins {3, 5} -> emits {4, 8, 6, 7, 9} (8 rows total)" } }
      },
      {
        label: "Pass 3 Returns Empty Set -> Terminate",
        text: "No employees report to {4, 8, 6, 7, 9}. Empty set halts recursion cleanly (default guardrail: MAXRECURSION 100); outer SELECT sees all 8 unified rows.",
        els: {
          "rc-n2": { boxClass: "svg-box-ok" }, "rc-n3": { boxClass: "svg-box-ok" }, "rc-n5": { boxClass: "svg-box-ok" },
          "rc-status": { boxClass: "svg-box-ok", text: "Pass 3 joins {4,6,7,8,9} -> 0 rows -> STOP (8 unified rows returned)" }
        }
      }
    ]
  });

  /* 6. T-SQL Ch 5.5 — CROSS APPLY vs. OUTER APPLY Per-Row Evaluation */
  register("anim-tsql-apply", {
    title: "APPLY Evaluation: Correlated Left-to-Right vs. OUTER Preservation",
    viewBox: "0 0 760 256",
    svgBody: `
      <rect x="16" y="18" width="184" height="220" rx="8" class="svg-box-subtle"/>
      <text x="108" y="40" text-anchor="middle" class="svg-title">Left: Customers (C)</text>
      <g class="anim-node" data-el="ap-c0"><rect x="28" y="56" width="160" height="36" rx="5" class="svg-box"/><text x="108" y="78" text-anchor="middle" class="svg-mono-sm">custid = 1</text></g>
      <g class="anim-node" data-el="ap-c1"><rect x="28" y="106" width="160" height="36" rx="5" class="svg-box"/><text x="108" y="128" text-anchor="middle" class="svg-mono-sm">custid = 2</text></g>
      <g class="anim-node" data-el="ap-c2"><rect x="28" y="156" width="160" height="36" rx="5" class="svg-box"/><text x="108" y="178" text-anchor="middle" class="svg-mono-sm">custid = 22</text></g>
      <g class="anim-node" data-el="ap-ptr"><rect x="24" y="52" width="168" height="44" rx="6" class="anim-bracket"/></g>

      <g class="anim-node" data-el="ap-mid">
        <rect x="224" y="42" width="250" height="172" rx="8" class="svg-seq-2"/>
        <text x="349" y="66" text-anchor="middle" class="svg-title svg-text-seq-2">Right: TopOrders(C.custid, 2)</text>
        <g class="anim-node" data-el="ap-call"><text x="349" y="96" text-anchor="middle" class="svg-mono-sm" data-dyn>Call: TopOrders(1, 2)</text></g>
        <rect x="240" y="114" width="218" height="44" rx="5" class="svg-box"/>
        <g class="anim-node" data-el="ap-ret"><text x="349" y="140" text-anchor="middle" class="svg-mono-sm" data-dyn>Returns: 11011, 10952</text></g>
        <g class="anim-node" data-el="ap-rule"><text x="349" y="188" text-anchor="middle" class="svg-sub" data-dyn>Phase 1: Apply right table to C=1</text></g>
      </g>

      <rect x="498" y="18" width="246" height="220" rx="8" class="svg-box-subtle"/>
      <text x="621" y="40" text-anchor="middle" class="svg-title">Unified Result Set</text>
      <g class="anim-node" data-el="ap-o1"><rect x="512" y="56" width="218" height="28" rx="4" class="svg-box-ok"/><text x="621" y="74" text-anchor="middle" class="svg-mono-sm svg-text-ok">C=1 | 11011, 10952 (2 rows)</text></g>
      <g class="anim-node" data-el="ap-o2"><rect x="512" y="94" width="218" height="28" rx="4" class="svg-box-ok"/><text x="621" y="112" text-anchor="middle" class="svg-mono-sm svg-text-ok">C=2 | 10926, 10759 (2 rows)</text></g>
      <g class="anim-node" data-el="ap-o3-drop"><rect x="512" y="132" width="218" height="32" rx="4" class="svg-box-err"/><text x="621" y="152" text-anchor="middle" class="svg-mono-sm svg-text-err">C=22 DROPPED (CROSS APPLY)</text></g>
      <g class="anim-node" data-el="ap-o3-keep"><rect x="512" y="132" width="218" height="32" rx="4" class="svg-box-accent"/><text x="621" y="152" text-anchor="middle" class="svg-mono-sm svg-text-accent">C=22 | NULL (OUTER APPLY)</text></g>
    `,
    steps: [
      {
        label: "Row 1 (custid = 1)",
        text: "APPLY evaluates the left table first, passing C.custid = 1 into TopOrders(1, 2). Two most-recent orders return and unify with Customer 1.",
        els: { "ap-c0": { boxClass: "svg-box-accent" }, "ap-c1": { dim: true }, "ap-c2": { dim: true }, ...hide(["ap-o2", "ap-o3-drop", "ap-o3-keep"]) }
      },
      {
        label: "Row 2 (custid = 2)",
        text: "Cursor advances to Customer 2. TopOrders(2, 2) returns orders 10926 and 10759, appending 2 more rows to the result.",
        els: {
          "ap-ptr": { ty: 50 }, "ap-c0": { dim: true }, "ap-c1": { boxClass: "svg-box-accent" }, "ap-c2": { dim: true },
          "ap-call": { text: "Call: TopOrders(2, 2)" }, "ap-ret": { text: "Returns: 10926, 10759" }, "ap-rule": { text: "Phase 1: Apply right table to C=2" },
          ...hide(["ap-o3-drop", "ap-o3-keep"])
        }
      },
      {
        label: "Row 3 (custid = 22) Under CROSS APPLY",
        text: "Customer 22 placed zero orders, so TopOrders(22, 2) returns an empty set. CROSS APPLY (1 phase) discards Customer 22.",
        els: {
          "ap-ptr": { ty: 100 }, "ap-c0": { dim: true }, "ap-c1": { dim: true }, "ap-c2": { boxClass: "svg-box-accent" },
          "ap-call": { text: "Call: TopOrders(22, 2)" }, "ap-ret": { text: "Returns: EMPTY SET (0 rows)" }, "ap-rule": { text: "CROSS APPLY: empty right drops left" },
          "ap-o3-drop": { dropped: true }, "ap-o3-keep": { hidden: true }
        }
      },
      {
        label: "Row 3 Under OUTER APPLY (Phase 2)",
        text: "Switching to OUTER APPLY activates a second phase that preserves unmatched left rows—keeping Customer 22 with NULLs on the right.",
        els: {
          "ap-ptr": { ty: 100 }, "ap-c0": { dim: true }, "ap-c1": { dim: true }, "ap-c2": { boxClass: "svg-box-accent" },
          "ap-call": { text: "Call: TopOrders(22, 2)" }, "ap-ret": { text: "Returns: EMPTY SET -> NULL pad" }, "ap-rule": { text: "OUTER APPLY Phase 2: preserves left" },
          "ap-o3-drop": { hidden: true }
        }
      }
    ]
  });

  /* 7. T-SQL Ch 6.2 — INTERSECT Distinctness on NULL & ROW_NUMBER ALL */
  register("anim-tsql-set-ops", {
    title: "INTERSECT on NULLs vs. Simulating INTERSECT ALL with ROW_NUMBER",
    viewBox: "0 0 760 256",
    svgBody: `
      <rect x="18" y="18" width="218" height="220" rx="8" class="svg-box-subtle"/>
      <text x="127" y="40" text-anchor="middle" class="svg-title">HR.Employees (London x4)</text>
      <g class="anim-node" data-el="so-e1"><rect x="30" y="54" width="194" height="32" rx="4" class="svg-seq-2"/><text x="127" y="74" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-e2"><rect x="30" y="94" width="194" height="32" rx="4" class="svg-seq-2"/><text x="127" y="114" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-e3"><rect x="30" y="134" width="194" height="32" rx="4" class="svg-seq-2"/><text x="127" y="154" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-e4"><rect x="30" y="174" width="194" height="32" rx="4" class="svg-seq-2"/><text x="127" y="194" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>

      <rect x="260" y="18" width="218" height="220" rx="8" class="svg-box-subtle"/>
      <text x="369" y="40" text-anchor="middle" class="svg-title">Sales.Customers (x6)</text>
      <g class="anim-node" data-el="so-c1"><rect x="272" y="54" width="194" height="26" rx="4" class="svg-seq-3"/><text x="369" y="71" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-c2"><rect x="272" y="84" width="194" height="26" rx="4" class="svg-seq-3"/><text x="369" y="101" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-c3"><rect x="272" y="114" width="194" height="26" rx="4" class="svg-seq-3"/><text x="369" y="131" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-c4"><rect x="272" y="144" width="194" height="26" rx="4" class="svg-seq-3"/><text x="369" y="161" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-c5"><rect x="272" y="174" width="194" height="26" rx="4" class="svg-seq-3"/><text x="369" y="191" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-c6"><rect x="272" y="204" width="194" height="26" rx="4" class="svg-seq-3"/><text x="369" y="221" text-anchor="middle" class="svg-mono-sm" data-dyn>UK | NULL | London</text></g>

      <rect x="502" y="18" width="240" height="220" rx="8" class="svg-box-subtle"/>
      <g class="anim-node" data-el="so-out-head"><text x="622" y="40" text-anchor="middle" class="svg-title" data-dyn>INTERSECT Output</text></g>
      <g class="anim-node" data-el="so-o1"><rect x="516" y="58" width="212" height="32" rx="4" class="svg-box-ok"/><text x="622" y="78" text-anchor="middle" class="svg-mono-sm svg-text-ok" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-o2"><rect x="516" y="98" width="212" height="32" rx="4" class="svg-box-ok"/><text x="622" y="118" text-anchor="middle" class="svg-mono-sm svg-text-ok" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-o3"><rect x="516" y="138" width="212" height="32" rx="4" class="svg-box-ok"/><text x="622" y="158" text-anchor="middle" class="svg-mono-sm svg-text-ok" data-dyn>UK | NULL | London</text></g>
      <g class="anim-node" data-el="so-o4"><rect x="516" y="178" width="212" height="32" rx="4" class="svg-box-ok"/><text x="622" y="198" text-anchor="middle" class="svg-mono-sm svg-text-ok" data-dyn>UK | NULL | London</text></g>
    `,
    steps: [
      { label: "1. Built-in INTERSECT (Distinctness on NULL)", text: "Because set operators use distinctness (not =), NULL matches NULL—returning 1 distinct row for (UK, NULL, London) even though it occurs 4x and 6x." },
      { label: "2. Number Occurrences via ROW_NUMBER()", text: "To simulate standard INTERSECT ALL, partition by (country, region, city) with ORDER BY (SELECT 0), numbering Employees 1..4 and Customers 1..6." },
      { label: "3. INTERSECT Pairs Occurrences 1..4", text: "Rows numbered 1 through 4 match across both sets (min(4, 6) = 4), while Customer occurrences #5 and #6 have no counterpart and drop." },
      { label: "4. Wrap in CTE to Drop rownum", text: "An outer SELECT country, region, city FROM INTERSECT_ALL strips the synthetic rownum column, yielding the exact 4-row multiset intersection." }
    ],
    apply(svg, step, setEl) {
      const numbered = step >= 1;
      for (let i = 1; i <= 4; i++) setEl(svg, `so-e${i}`, { text: numbered ? `#${i}  UK | NULL | London` : "UK | NULL | London" });
      for (let i = 1; i <= 6; i++) {
        setEl(svg, `so-c${i}`, {
          text: numbered ? `#${i}  UK | NULL | London` : "UK | NULL | London",
          dropped: step >= 2 && i >= 5,
          boxClass: step >= 2 && i >= 5 ? "svg-box-err" : "svg-seq-3"
        });
      }
      const heads = ["INTERSECT (1 Distinct Row)", "Prepared for Pairing", "Matched #1..#4 (min(4,6)=4)", "CTE Output (rownum Stripped)"];
      setEl(svg, "so-out-head", { text: heads[step] });
      for (let i = 1; i <= 4; i++) {
        setEl(svg, `so-o${i}`, {
          hidden: step === 1 || (step === 0 && i > 1),
          text: step === 0 ? "UK | NULL | London (1x)" : step === 2 ? `#${i}  UK | NULL | London` : "UK | NULL | London"
        });
      }
    }
  });

  /* 8. T-SQL Ch 6.4 — Set Operator Precedence Evaluation Tree */
  register("anim-tsql-set-precedence", {
    title: "Set Operator Precedence: Default vs. Parenthesized Evaluation",
    viewBox: "0 0 760 250",
    svgBody: `
      <g class="anim-node" data-el="sp-s"><rect x="20" y="20" width="212" height="46" rx="6" class="svg-seq-1"/><text x="126" y="40" text-anchor="middle" class="svg-label">Production.Suppliers</text><text x="126" y="56" text-anchor="middle" class="svg-mono-sm">29 distinct locations</text></g>
      <g class="anim-node" data-el="sp-e"><rect x="274" y="20" width="212" height="46" rx="6" class="svg-seq-2"/><text x="380" y="40" text-anchor="middle" class="svg-label">HR.Employees</text><text x="380" y="56" text-anchor="middle" class="svg-mono-sm">5 distinct locations</text></g>
      <g class="anim-node" data-el="sp-c"><rect x="528" y="20" width="212" height="46" rx="6" class="svg-seq-3"/><text x="634" y="40" text-anchor="middle" class="svg-label">Sales.Customers</text><text x="634" y="56" text-anchor="middle" class="svg-mono-sm">69 distinct locations</text></g>
      <text x="253" y="48" text-anchor="middle" class="svg-mono">EXCEPT</text>
      <text x="507" y="48" text-anchor="middle" class="svg-mono">INTERSECT</text>

      <g class="anim-node" data-el="sp-mid">
        <rect x="274" y="96" width="466" height="54" rx="7" class="svg-box-accent"/>
        <text x="507" y="119" text-anchor="middle" class="svg-title svg-text-accent" data-dyn>Step 1: Employees INTERSECT Customers</text>
        <g class="anim-node" data-el="sp-mid-sub"><text x="507" y="139" text-anchor="middle" class="svg-mono-sm" data-dyn>3 shared rows: London, Kirkland, Seattle</text></g>
      </g>
      <g class="anim-node" data-el="sp-final">
        <rect x="110" y="176" width="540" height="56" rx="7" class="svg-box-ok"/>
        <text x="380" y="200" text-anchor="middle" class="svg-title svg-text-ok" data-dyn>Final Result: 28 Supplier Locations</text>
        <g class="anim-node" data-el="sp-final-sub"><text x="380" y="220" text-anchor="middle" class="svg-mono-sm" data-dyn>Suppliers minus {London, Kirkland, Seattle}</text></g>
      </g>
    `,
    steps: [
      {
        label: "Default Precedence — Step 1 (INTERSECT First)",
        text: "Without parentheses, INTERSECT outranks EXCEPT—so Employees INTERSECT Customers evaluates first, producing 3 shared locations.",
        els: {
          "sp-s": { dim: true }, "sp-e": { highlight: true }, "sp-c": { highlight: true },
          "sp-mid": { text: "Step 1 (Higher Precedence): Employees INTERSECT Customers" },
          "sp-mid-sub": { text: "3 rows: (UK, NULL, London), (USA, WA, Kirkland), (USA, WA, Seattle)" },
          "sp-final": { hidden: true }
        }
      },
      {
        label: "Default Precedence — Step 2 (EXCEPT Second)",
        text: "Suppliers EXCEPT those 3 locations removes only (UK, NULL, London), returning 28 supplier locations.",
        els: {
          "sp-s": { highlight: true }, "sp-e": { dim: true }, "sp-c": { dim: true },
          "sp-mid": { text: "Step 1 Result: 3 Employee+Customer Locations" },
          "sp-mid-sub": { text: "{ London, Kirkland, Seattle }" },
          "sp-final": { boxClass: "svg-box-accent", text: "Final Result (Default): 28 Supplier Locations" },
          "sp-final-sub": { text: "29 Suppliers minus 1 matching London = 28 rows" }
        }
      },
      {
        label: "With Parentheses — Step 1 ((Suppliers EXCEPT Employees))",
        text: "Wrapping (Suppliers EXCEPT Employees) forces EXCEPT to run first, leaving 28 supplier locations that have no employee.",
        els: {
          "sp-s": { highlight: true }, "sp-e": { highlight: true }, "sp-c": { dim: true },
          "sp-mid": { tx: -254, text: "Step 1 (Parentheses): Suppliers EXCEPT Employees" },
          "sp-mid-sub": { text: "28 Supplier locations without employees (London removed)" },
          "sp-final": { hidden: true }
        }
      },
      {
        label: "With Parentheses — Step 2 (INTERSECT Customers)",
        text: "Intersecting those 28 locations with Customers narrows the result to just 3 cities: Montreal, Paris, and Berlin.",
        els: {
          "sp-s": { dim: true }, "sp-e": { dim: true }, "sp-c": { highlight: true },
          "sp-mid": { tx: -254, text: "Step 1 Result: 28 Supplier-Only Locations" },
          "sp-mid-sub": { text: "Now intersected with Sales.Customers" },
          "sp-final": { boxClass: "svg-box-ok", text: "Final Result (Parenthesized): 3 Locations" },
          "sp-final-sub": { text: "(Canada, Quebec, Montreal), (France, NULL, Paris), (Germany, NULL, Berlin)" }
        }
      }
    ]
  });

  /* 9. T-SQL Ch 7.1 — Sliding Window Frame: ROWS vs. RANGE on Ties */
  register("anim-tsql-window-frame", {
    title: "Sliding Window Frame: ROWS vs. RANGE on Tied Keys",
    viewBox: "0 0 760 256",
    svgBody: `
      <rect x="18" y="16" width="352" height="224" rx="8" class="svg-box-subtle"/>
      <text x="194" y="38" text-anchor="middle" class="svg-title svg-text-seq-2">ROWS UNBOUNDED PRECEDING (Physical)</text>
      <g class="anim-node" data-el="wf-l0"><rect x="34" y="54" width="320" height="34" rx="5" class="svg-box"/><text x="194" y="75" text-anchor="middle" class="svg-mono-sm">Row 1: qty = 10   |   Running SUM = 10</text></g>
      <g class="anim-node" data-el="wf-l1"><rect x="34" y="96" width="320" height="34" rx="5" class="svg-box"/><text x="194" y="117" text-anchor="middle" class="svg-mono-sm">Row 2: qty = 10   |   Running SUM = 20</text></g>
      <g class="anim-node" data-el="wf-l2"><rect x="34" y="138" width="320" height="34" rx="5" class="svg-box"/><text x="194" y="159" text-anchor="middle" class="svg-mono-sm">Row 3: qty = 12   |   Running SUM = 32</text></g>
      <g class="anim-node" data-el="wf-l3"><rect x="34" y="180" width="320" height="34" rx="5" class="svg-box"/><text x="194" y="201" text-anchor="middle" class="svg-mono-sm">Row 4: qty = 40   |   Running SUM = 72</text></g>
      <g class="anim-node" data-el="wf-lcur"><rect x="30" y="50" width="328" height="42" rx="6" class="anim-bracket"/></g>

      <rect x="390" y="16" width="352" height="224" rx="8" class="svg-box-subtle"/>
      <text x="566" y="38" text-anchor="middle" class="svg-title svg-text-seq-4">RANGE UNBOUNDED PRECEDING (Logical)</text>
      <g class="anim-node" data-el="wf-r0"><rect x="406" y="54" width="320" height="34" rx="5" class="svg-box"/><text x="566" y="75" text-anchor="middle" class="svg-mono-sm">Row 1: qty = 10   |   Running SUM = 20</text></g>
      <g class="anim-node" data-el="wf-r1"><rect x="406" y="96" width="320" height="34" rx="5" class="svg-box"/><text x="566" y="117" text-anchor="middle" class="svg-mono-sm">Row 2: qty = 10   |   Running SUM = 20</text></g>
      <g class="anim-node" data-el="wf-r2"><rect x="406" y="138" width="320" height="34" rx="5" class="svg-box"/><text x="566" y="159" text-anchor="middle" class="svg-mono-sm">Row 3: qty = 12   |   Running SUM = 32</text></g>
      <g class="anim-node" data-el="wf-r3"><rect x="406" y="180" width="320" height="34" rx="5" class="svg-box"/><text x="566" y="201" text-anchor="middle" class="svg-mono-sm">Row 4: qty = 40   |   Running SUM = 72</text></g>
      <g class="anim-node" data-el="wf-rcur"><rect x="402" y="50" width="328" height="42" rx="6" class="anim-bracket"/></g>

      <g class="anim-node" data-el="wf-note"><text x="380" y="232" text-anchor="middle" class="svg-label svg-text-accent" data-dyn>Divergence at Row 1</text></g>
    `,
    steps: [
      { label: "Row 1 (qty = 10) — Tie Divergence", text: "ROWS includes only Row 1 (SUM = 10). RANGE pulls in all logical peers with qty = 10 (Rows 1 and 2), jumping straight to SUM = 20." },
      { label: "Row 2 (qty = 10) — Peer Caught Up", text: "ROWS advances one physical row (Rows 1..2 -> SUM = 20). RANGE stays on the same peer frame (Rows 1..2 -> SUM = 20)." },
      { label: "Row 3 (qty = 12) — Unique Key", text: "With no tie at qty = 12, both ROWS and RANGE span Rows 1..3 and return SUM = 32." },
      { label: "Row 4 (qty = 40) — Partition End", text: "Both frames now encompass the entire partition (Rows 1..4 -> SUM = 72)." },
      { label: "Default Frame & LAST_VALUE Trap", text: "Because ORDER BY without an explicit frame defaults to RANGE ... CURRENT ROW, LAST_VALUE stops at the active row unless you write UNBOUNDED FOLLOWING." }
    ],
    apply(svg, step, setEl) {
      const cur = Math.min(step, 3);
      const y = [0, 42, 84, 126][cur];
      setEl(svg, "wf-lcur", { ty: y });
      setEl(svg, "wf-rcur", { ty: y });
      for (let i = 0; i < 4; i++) {
        const inRows = i <= cur;
        const inRange = cur === 0 ? i <= 1 : i <= cur;
        setEl(svg, `wf-l${i}`, { dim: !inRows, boxClass: inRows ? (step === 4 && i === 3 ? "svg-box-ok" : "svg-seq-2") : "svg-box" });
        setEl(svg, `wf-r${i}`, { dim: !inRange, boxClass: inRange ? (cur === 0 && i === 1 ? "svg-box-err" : "svg-seq-4") : "svg-box" });
      }
      const notes = [
        "Divergence at Row 1: ROWS = {R1} -> 10  |  RANGE = {R1, R2 peers} -> 20",
        "At Row 2: ROWS = {R1, R2} -> 20  |  RANGE = {R1, R2} -> 20",
        "At Row 3 (no ties): ROWS = {R1..R3} -> 32  |  RANGE = {R1..R3} -> 32",
        "At Row 4 (partition end): Both frames cover all 4 rows -> 72",
        "Tip: Add ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING for true LAST_VALUE = 40"
      ];
      setEl(svg, "wf-note", { text: notes[step] });
    }
  });

  /* 10. T-SQL Ch 7.2 — Three Logical Phases of Pivoting Rows to Columns */
  const PV_CHIPS = ["pv-c1", "pv-c2", "pv-c3", "pv-c4", "pv-c5", "pv-c6"];

  register("anim-tsql-pivot", {
    title: "Pivoting Rotation: Grouping, Spreading, and Aggregating",
    viewBox: "0 0 760 256",
    svgBody: `
      <g class="anim-node" data-el="pv-p0"><rect x="20" y="14" width="168" height="28" rx="6" class="svg-seq-1"/><text x="104" y="32" text-anchor="middle" class="svg-label">Input Derived Table</text></g>
      <g class="anim-node" data-el="pv-p1"><rect x="204" y="14" width="168" height="28" rx="6" class="svg-seq-2"/><text x="288" y="32" text-anchor="middle" class="svg-label">1. Grouping (empid)</text></g>
      <g class="anim-node" data-el="pv-p2"><rect x="388" y="14" width="168" height="28" rx="6" class="svg-seq-3"/><text x="472" y="32" text-anchor="middle" class="svg-label">2. Spreading (custid)</text></g>
      <g class="anim-node" data-el="pv-p3"><rect x="572" y="14" width="168" height="28" rx="6" class="svg-box-ok"/><text x="656" y="32" text-anchor="middle" class="svg-label">3. Aggregating (SUM)</text></g>

      <g class="anim-node" data-el="pv-cols">
        <rect x="64" y="58" width="120" height="26" rx="4" class="svg-box-subtle"/><text x="124" y="75" text-anchor="middle" class="svg-mono">empid</text>
        <rect x="200" y="58" width="160" height="26" rx="4" class="svg-seq-2"/><text x="280" y="75" text-anchor="middle" class="svg-mono">Col A</text>
        <rect x="376" y="58" width="160" height="26" rx="4" class="svg-seq-3"/><text x="456" y="75" text-anchor="middle" class="svg-mono">Col B</text>
        <rect x="552" y="58" width="160" height="26" rx="4" class="svg-seq-4"/><text x="632" y="75" text-anchor="middle" class="svg-mono">Col C</text>
      </g>
      <g class="anim-node" data-el="pv-g1"><rect x="64" y="94" width="648" height="62" rx="6" class="svg-box-subtle"/><text x="124" y="129" text-anchor="middle" class="svg-title">empid = 1</text></g>
      <g class="anim-node" data-el="pv-g2"><rect x="64" y="168" width="648" height="62" rx="6" class="svg-box-subtle"/><text x="124" y="203" text-anchor="middle" class="svg-title">empid = 2</text></g>

      <g class="anim-node" data-el="pv-c1"><rect x="200" y="62" width="150" height="24" rx="4" class="svg-box"/><text x="275" y="78" text-anchor="middle" class="svg-mono-sm" data-dyn>emp 1 | B | qty 20</text></g>
      <g class="anim-node" data-el="pv-c2"><rect x="200" y="92" width="150" height="24" rx="4" class="svg-box"/><text x="275" y="108" text-anchor="middle" class="svg-mono-sm" data-dyn>emp 1 | C | qty 14</text></g>
      <g class="anim-node" data-el="pv-c3"><rect x="200" y="122" width="150" height="24" rx="4" class="svg-box"/><text x="275" y="138" text-anchor="middle" class="svg-mono-sm" data-dyn>emp 1 | C | qty 20</text></g>
      <g class="anim-node" data-el="pv-c4"><rect x="200" y="152" width="150" height="24" rx="4" class="svg-box"/><text x="275" y="168" text-anchor="middle" class="svg-mono-sm" data-dyn>emp 2 | A | qty 10</text></g>
      <g class="anim-node" data-el="pv-c5"><rect x="200" y="182" width="150" height="24" rx="4" class="svg-box"/><text x="275" y="198" text-anchor="middle" class="svg-mono-sm" data-dyn>emp 2 | A | qty 42</text></g>
      <g class="anim-node" data-el="pv-c6"><rect x="200" y="212" width="150" height="24" rx="4" class="svg-box"/><text x="275" y="228" text-anchor="middle" class="svg-mono-sm" data-dyn>emp 2 | B | qty 27</text></g>

      <g class="anim-node" data-el="pv-out">
        <rect x="205" y="108" width="150" height="32" rx="5" class="svg-box"/><text x="280" y="128" text-anchor="middle" class="svg-mono-sm">NULL</text>
        <rect x="381" y="108" width="150" height="32" rx="5" class="svg-box-ok"/><text x="456" y="128" text-anchor="middle" class="svg-mono svg-text-ok">20</text>
        <rect x="557" y="108" width="150" height="32" rx="5" class="svg-box-ok"/><text x="632" y="128" text-anchor="middle" class="svg-mono svg-text-ok">14 + 20 = 34</text>
        <rect x="205" y="182" width="150" height="32" rx="5" class="svg-box-ok"/><text x="280" y="202" text-anchor="middle" class="svg-mono svg-text-ok">10 + 42 = 52</text>
        <rect x="381" y="182" width="150" height="32" rx="5" class="svg-box-ok"/><text x="456" y="202" text-anchor="middle" class="svg-mono svg-text-ok">27</text>
        <rect x="557" y="182" width="150" height="32" rx="5" class="svg-box"/><text x="632" y="202" text-anchor="middle" class="svg-mono-sm">NULL</text>
      </g>
    `,
    phasePrefix: "pv-p",
    phaseCount: 4,
    steps: [
      {
        label: "Safe Derived Table Input",
        text: "Projecting only (empid, custid, qty) removes orderid and orderdate so PIVOT groups strictly by empid.",
        els: { ...hide(["pv-cols", "pv-g1", "pv-g2", "pv-out"]), ...Object.fromEntries(PV_CHIPS.map((id) => [id, { tx: 105 }])) }
      },
      {
        label: "Phase 1 — Grouping",
        text: "Rows cluster into one horizontal group per distinct empid (empid = 1 top band, empid = 2 bottom band).",
        els: {
          ...hide(["pv-cols", "pv-out"]),
          "pv-c1": { tx: 4, ty: 50, text: "B: 20", boxClass: "svg-seq-2" },
          "pv-c2": { tx: 170, ty: 20, text: "C: 14", boxClass: "svg-seq-2" },
          "pv-c3": { tx: 336, ty: -10, text: "C: 20", boxClass: "svg-seq-2" },
          "pv-c4": { tx: 4, ty: 34, text: "A: 10", boxClass: "svg-seq-3" },
          "pv-c5": { tx: 170, ty: 4, text: "A: 42", boxClass: "svg-seq-3" },
          "pv-c6": { tx: 336, ty: -26, text: "B: 27", boxClass: "svg-seq-3" }
        }
      },
      {
        label: "Phase 2 — Spreading",
        text: "Each row's qty routes into its matching target customer column (A, B, or C); unmatched cells remain NULL.",
        els: {
          "pv-out": { hidden: true },
          "pv-c1": { tx: 181, ty: 50, text: "qty = 20", boxClass: "svg-seq-3" },
          "pv-c2": { tx: 357, ty: 6, text: "qty = 14", boxClass: "svg-seq-4" },
          "pv-c3": { tx: 357, ty: 4, text: "qty = 20", boxClass: "svg-seq-4" },
          "pv-c4": { tx: 5, ty: 20, text: "qty = 10", boxClass: "svg-seq-2" },
          "pv-c5": { tx: 5, ty: 18, text: "qty = 42", boxClass: "svg-seq-2" },
          "pv-c6": { tx: 181, ty: -26, text: "qty = 27", boxClass: "svg-seq-3" }
        }
      },
      {
        label: "Phase 3 — Aggregating",
        text: "SUM(qty) collapses multiple values in the same (empid, custid) cell (14+20=34 and 10+42=52) into 1 row per employee.",
        els: { ...hide(PV_CHIPS) }
      }
    ]
  });

  /* 11. T-SQL Ch 7.5 — Time-Series Gap Filling (DATE_BUCKET + GENERATE_SERIES) */
  register("anim-tsql-gapfill", {
    title: "Time-Series Gap Filling: DATE_BUCKET + GENERATE_SERIES",
    viewBox: "0 0 760 250",
    svgBody: `
      <rect x="18" y="16" width="724" height="86" rx="8" class="svg-box-subtle"/>
      <g class="anim-node" data-el="gf-top-title"><text x="380" y="38" text-anchor="middle" class="svg-title" data-dyn>Aggregated Sensor 1 Buckets (DATE_BUCKET hour, 12)</text></g>
      <g class="anim-node" data-el="gf-m1"><rect x="38" y="52" width="212" height="36" rx="5" class="svg-seq-2"/><text x="144" y="74" text-anchor="middle" class="svg-mono-sm" data-dyn>00:00 Bucket -&gt; avg 20.7 C</text></g>
      <g class="anim-node" data-el="gf-gap-warn"><rect x="274" y="52" width="212" height="36" rx="5" class="svg-box-err"/><text x="380" y="74" text-anchor="middle" class="svg-mono-sm svg-text-err">12:00 bucket MISSING</text></g>
      <g class="anim-node" data-el="gf-m3"><rect x="510" y="52" width="212" height="36" rx="5" class="svg-seq-2"/><text x="616" y="74" text-anchor="middle" class="svg-mono-sm" data-dyn>Day 2 00:00 -&gt; avg 19.8 C</text></g>

      <g class="anim-node" data-el="gf-spine-box">
        <rect x="18" y="122" width="724" height="112" rx="8" class="svg-box-subtle"/>
        <text x="380" y="144" text-anchor="middle" class="svg-title" data-dyn>Step 2: Generate Spine via GENERATE_SERIES(0, 2)</text>
      </g>
      <g class="anim-node" data-el="gf-s0"><rect x="38" y="160" width="212" height="58" rx="6" class="svg-seq-3"/><text x="144" y="183" text-anchor="middle" class="svg-mono">Day 1 00:00</text><text x="144" y="204" text-anchor="middle" class="svg-mono-sm" data-dyn>GENERATE_SERIES value = 0</text></g>
      <g class="anim-node" data-el="gf-s1"><rect x="274" y="160" width="212" height="58" rx="6" class="svg-seq-3"/><text x="380" y="183" text-anchor="middle" class="svg-mono">Day 1 12:00</text><text x="380" y="204" text-anchor="middle" class="svg-mono-sm" data-dyn>GENERATE_SERIES value = 1</text></g>
      <g class="anim-node" data-el="gf-s2"><rect x="510" y="160" width="212" height="58" rx="6" class="svg-seq-3"/><text x="616" y="183" text-anchor="middle" class="svg-mono">Day 2 00:00</text><text x="616" y="204" text-anchor="middle" class="svg-mono-sm" data-dyn>GENERATE_SERIES value = 2</text></g>
      <g class="anim-node" data-el="gf-arw1"><line x1="144" y1="90" x2="144" y2="156" class="svg-line-ok anim-flow-dash"/></g>
      <g class="anim-node" data-el="gf-arw2"><line x1="616" y1="90" x2="616" y2="156" class="svg-line-ok anim-flow-dash"/></g>
    `,
    steps: [
      {
        label: "1. Bucket Readings via DATE_BUCKET",
        text: "Readings at 02:15 (20.4) and 09:40 (21.0) snap into the Day 1 00:00 bucket (avg 20.7); Day 2 03:10 snaps into Day 2 00:00. Because no reading occurred between 12:00 and 24:00, that bucket does not exist.",
        els: { ...hide(["gf-spine-box", "gf-s0", "gf-s1", "gf-s2", "gf-arw1", "gf-arw2"]) }
      },
      {
        label: "2. Generate Spine via GENERATE_SERIES",
        text: "GENERATE_SERIES(0, 2) produces integers 0, 1, 2, which DATEADD converts into every expected 12-hour bucket timestamp—including Day 1 12:00.",
        els: { ...hide(["gf-arw1", "gf-arw2"]) }
      },
      {
        label: "3. CROSS JOIN Sensors With Spine",
        text: "Cross-joining dbo.Sensors with the timestamp spine creates a guaranteed grid row for every (sensorid, bucketstart) pair.",
        els: {
          ...hide(["gf-arw1", "gf-arw2"]),
          "gf-spine-box": { text: "Step 3: Sensors CROSS JOIN Spine (Complete Grid)" },
          "gf-s0": { boxClass: "svg-seq-4", text: "(sensor 1, Day 1 00:00)" },
          "gf-s1": { boxClass: "svg-seq-4", text: "(sensor 1, Day 1 12:00)" },
          "gf-s2": { boxClass: "svg-seq-4", text: "(sensor 1, Day 2 00:00)" }
        }
      },
      {
        label: "4. LEFT OUTER JOIN Aggregated Buckets",
        text: "Populated buckets attach their averages (20.7 and 19.8), while the offline 12:00 slot stays visible with avg = NULL—ready for COALESCE or IGNORE NULLS.",
        els: {
          "gf-gap-warn": { dim: true },
          "gf-spine-box": { text: "Step 4: LEFT OUTER JOIN Buckets -> Continuous Series!" },
          "gf-s0": { boxClass: "svg-box-ok", text: "sensor 1 | avg = 20.7 C" },
          "gf-s1": { boxClass: "svg-box-accent", text: "sensor 1 | avg = NULL (gap!)" },
          "gf-s2": { boxClass: "svg-box-ok", text: "sensor 1 | avg = 19.8 C" }
        }
      }
    ]
  });

  /* Module 1.3: DISTINCT Deduplication on (region, order_status) */
  register("anim-tsql-m1-distinct", {
    title: "DISTINCT on (region, order_status): Removing Duplicate Pairs",
    viewBox: "0 0 760 256",
    svgBody: `
      <g class="anim-node" data-el="dp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Projected Multiset (6 sample)</text></g>
      <g class="anim-node" data-el="dp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. Detect Duplicate Pairs</text></g>
      <g class="anim-node" data-el="dp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. Unique Set (4 pairs)</text></g>

      <g class="anim-node" data-el="dr1"><rect x="34" y="58" width="380" height="26" rx="4" class="svg-box"/><text x="224" y="75" text-anchor="middle" class="svg-mono-sm" data-dyn>1001 | West  | Shipped</text></g>
      <g class="anim-node" data-el="dr2"><rect x="34" y="90" width="380" height="26" rx="4" class="svg-box"/><text x="224" y="107" text-anchor="middle" class="svg-mono-sm" data-dyn>1006 | West  | Shipped</text></g>
      <g class="anim-node" data-el="dr3"><rect x="34" y="122" width="380" height="26" rx="4" class="svg-box"/><text x="224" y="139" text-anchor="middle" class="svg-mono-sm" data-dyn>1002 | East  | Shipped</text></g>
      <g class="anim-node" data-el="dr4"><rect x="34" y="154" width="380" height="26" rx="4" class="svg-box"/><text x="224" y="171" text-anchor="middle" class="svg-mono-sm" data-dyn>1004 | South | Shipped</text></g>
      <g class="anim-node" data-el="dr5"><rect x="34" y="186" width="380" height="26" rx="4" class="svg-box"/><text x="224" y="203" text-anchor="middle" class="svg-mono-sm" data-dyn>1003 | West  | Pending</text></g>
      <g class="anim-node" data-el="dr6"><rect x="34" y="218" width="380" height="26" rx="4" class="svg-box"/><text x="224" y="235" text-anchor="middle" class="svg-mono-sm" data-dyn>1008 | South | Shipped</text></g>

      <g class="anim-node" data-el="dbox">
        <rect x="444" y="82" width="290" height="122" rx="8" class="svg-box-subtle"/>
        <text x="589" y="110" text-anchor="middle" class="svg-title" data-dyn>Before DISTINCT</text>
        <text x="589" y="138" text-anchor="middle" class="svg-sub" data-dyn>6 sample rows (order_id dropped).</text>
        <text x="589" y="162" text-anchor="middle" class="svg-mono-sm">SELECT DISTINCT region, order_status</text>
        <text x="589" y="184" text-anchor="middle" class="svg-sub">Checks full tuple, not one column.</text>
      </g>
    `,
    phasePrefix: "dp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Multiset",
        text: "Once order_id is dropped from SELECT, 6 rows remain with repeated (region, order_status) combinations.",
        els: {}
      },
      {
        label: "2. Flag Duplicates",
        text: "SQL Server compares the full (region, order_status) pair across rows. West/Shipped (1006) and South/Shipped (1008) duplicate earlier pairs.",
        els: {
          dr1: { boxClass: "svg-box-ok", text: "KEEP: (West, Shipped)" },
          dr2: { dropped: true, boxClass: "svg-box-err", text: "DUP:  (West, Shipped)  -> drop" },
          dr3: { boxClass: "svg-box-ok", text: "KEEP: (East, Shipped)" },
          dr4: { boxClass: "svg-box-ok", text: "KEEP: (South, Shipped)" },
          dr5: { boxClass: "svg-box-ok", text: "KEEP: (West, Pending)" },
          dr6: { dropped: true, boxClass: "svg-box-err", text: "DUP:  (South, Shipped) -> drop" },
          dbox: { text: "Duplicates Found: 2" }
        }
      },
      {
        label: "3. Distinct Output",
        text: "Only unique (region, order_status) pairs advance (4 unique out of 6 sample rows; 8 unique out of all 10 rows in dbo.Orders).",
        els: {
          ...hide(["dr2", "dr6"]),
          dr1: { boxClass: "svg-box-ok", text: "(West, Shipped)" },
          dr3: { boxClass: "svg-box-ok", ty: -32, text: "(East, Shipped)" },
          dr4: { boxClass: "svg-box-ok", ty: -32, text: "(South, Shipped)" },
          dr5: { boxClass: "svg-box-ok", ty: -32, text: "(West, Pending)" },
          dbox: { text: "Result: 4 Unique Pairs" }
        }
      }
    ]
  });

  /* Module 1.1: SELECT Column Projection (Explicit Columns vs. SELECT *) */
  register("anim-tsql-m1-select", {
    title: "SELECT Projection: Picking Columns from dbo.Orders",
    viewBox: "0 0 760 226",
    svgBody: `
      <g class="anim-node" data-el="sp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Full Table (sample cols)</text></g>
      <g class="anim-node" data-el="sp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. Explicit SELECT (4 cols)</text></g>
      <g class="anim-node" data-el="sp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. SELECT * (all cols)</text></g>

      <g class="anim-node" data-el="c-oid">
        <rect x="20" y="56" width="88" height="156" rx="6" class="svg-box"/>
        <text x="64" y="76" text-anchor="middle" class="svg-mono-sm">order_id</text>
        <line x1="28" y1="86" x2="100" y2="86" class="svg-line-subtle"/>
        <text x="64" y="109" text-anchor="middle" class="svg-mono-sm">1001</text>
        <text x="64" y="133" text-anchor="middle" class="svg-mono-sm">1002</text>
        <text x="64" y="157" text-anchor="middle" class="svg-mono-sm">1003</text>
        <text x="64" y="181" text-anchor="middle" class="svg-mono-sm">1004</text>
        <text x="64" y="201" text-anchor="middle" class="svg-muted">...</text>
      </g>

      <g class="anim-node" data-el="c-cust">
        <rect x="116" y="56" width="166" height="156" rx="6" class="svg-box"/>
        <text x="199" y="76" text-anchor="middle" class="svg-mono-sm">customer_name</text>
        <line x1="124" y1="86" x2="274" y2="86" class="svg-line-subtle"/>
        <text x="199" y="109" text-anchor="middle" class="svg-sub">Northwind Supply</text>
        <text x="199" y="133" text-anchor="middle" class="svg-sub">Crestline Medical</text>
        <text x="199" y="157" text-anchor="middle" class="svg-sub">Harbor Freight Co</text>
        <text x="199" y="181" text-anchor="middle" class="svg-sub">Redwood Logistics</text>
        <text x="199" y="201" text-anchor="middle" class="svg-muted">...</text>
      </g>

      <g class="anim-node" data-el="c-reg">
        <rect x="290" y="56" width="84" height="156" rx="6" class="svg-box"/>
        <text x="332" y="76" text-anchor="middle" class="svg-mono-sm">region</text>
        <line x1="298" y1="86" x2="366" y2="86" class="svg-line-subtle"/>
        <text x="332" y="109" text-anchor="middle" class="svg-sub">West</text>
        <text x="332" y="133" text-anchor="middle" class="svg-sub">East</text>
        <text x="332" y="157" text-anchor="middle" class="svg-sub">West</text>
        <text x="332" y="181" text-anchor="middle" class="svg-sub">South</text>
        <text x="332" y="201" text-anchor="middle" class="svg-muted">...</text>
      </g>

      <g class="anim-node" data-el="c-stat">
        <rect x="382" y="56" width="122" height="156" rx="6" class="svg-box"/>
        <text x="443" y="76" text-anchor="middle" class="svg-mono-sm">order_status</text>
        <line x1="390" y1="86" x2="496" y2="86" class="svg-line-subtle"/>
        <text x="443" y="109" text-anchor="middle" class="svg-sub">Shipped</text>
        <text x="443" y="133" text-anchor="middle" class="svg-sub">Shipped</text>
        <text x="443" y="157" text-anchor="middle" class="svg-sub">Pending</text>
        <text x="443" y="181" text-anchor="middle" class="svg-sub">Shipped</text>
        <text x="443" y="201" text-anchor="middle" class="svg-muted">...</text>
      </g>

      <g class="anim-node" data-el="c-date">
        <rect x="512" y="56" width="122" height="156" rx="6" class="svg-box"/>
        <text x="573" y="76" text-anchor="middle" class="svg-mono-sm">order_date</text>
        <line x1="520" y1="86" x2="626" y2="86" class="svg-line-subtle"/>
        <text x="573" y="109" text-anchor="middle" class="svg-mono-sm">2025-01-04</text>
        <text x="573" y="133" text-anchor="middle" class="svg-mono-sm">2025-01-06</text>
        <text x="573" y="157" text-anchor="middle" class="svg-mono-sm">2025-01-06</text>
        <text x="573" y="181" text-anchor="middle" class="svg-mono-sm">2025-01-09</text>
        <text x="573" y="201" text-anchor="middle" class="svg-muted">...</text>
      </g>

      <g class="anim-node" data-el="c-qty">
        <rect x="642" y="56" width="98" height="156" rx="6" class="svg-box"/>
        <text x="691" y="76" text-anchor="middle" class="svg-mono-sm">qty, price</text>
        <line x1="650" y1="86" x2="732" y2="86" class="svg-line-subtle"/>
        <text x="691" y="109" text-anchor="middle" class="svg-mono-sm">2 | 120.00</text>
        <text x="691" y="133" text-anchor="middle" class="svg-mono-sm">5 |  80.00</text>
        <text x="691" y="157" text-anchor="middle" class="svg-mono-sm">1 | 350.00</text>
        <text x="691" y="181" text-anchor="middle" class="svg-mono-sm">4 | 150.00</text>
        <text x="691" y="201" text-anchor="middle" class="svg-muted">...</text>
      </g>
    `,
    phasePrefix: "sp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Full Table",
        text: "dbo.Orders stores 7 typed columns across 10 rows (first 4 rows shown; qty and unit_price grouped on the right for space).",
        els: {}
      },
      {
        label: "2. Explicit SELECT",
        text: "SELECT order_id, customer_name, region, order_status keeps only those 4 named columns and leaves order_date, qty, and unit_price out.",
        els: {
          "c-oid": { boxClass: "svg-box-ok" },
          "c-cust": { boxClass: "svg-box-ok" },
          "c-reg": { boxClass: "svg-box-ok" },
          "c-stat": { boxClass: "svg-box-ok" },
          "c-date": { dim: true },
          "c-qty": { dim: true }
        }
      },
      {
        label: "3. SELECT *",
        text: "SELECT * returns every column in the table's current layout. If a new column is added later, SELECT * automatically includes it too.",
        els: {
          "c-oid": { boxClass: "svg-box-accent" },
          "c-cust": { boxClass: "svg-box-accent" },
          "c-reg": { boxClass: "svg-box-accent" },
          "c-stat": { boxClass: "svg-box-accent" },
          "c-date": { boxClass: "svg-box-accent" },
          "c-qty": { boxClass: "svg-box-accent" }
        }
      }
    ]
  });

  /* Module 1.2: WHERE Row Filtering (Compound AND Predicate) */
  register("anim-tsql-m1-where", {
    title: "WHERE Filtering: Testing Each Row Against AND Conditions",
    viewBox: "0 0 760 250",
    svgBody: `
      <g class="anim-node" data-el="wp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Source Rows (5 sample)</text></g>
      <g class="anim-node" data-el="wp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. Test WHERE Predicate</text></g>
      <g class="anim-node" data-el="wp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. Matching Rows (2 kept)</text></g>

      <g class="anim-node" data-el="wr1"><rect x="24" y="64" width="416" height="28" rx="4" class="svg-box"/><text x="232" y="82" text-anchor="middle" class="svg-mono-sm" data-dyn>1001 | West  | Shipped | 2 x 120.00</text></g>
      <g class="anim-node" data-el="wr2"><rect x="24" y="100" width="416" height="28" rx="4" class="svg-box"/><text x="232" y="118" text-anchor="middle" class="svg-mono-sm" data-dyn>1002 | East  | Shipped | 5 x  80.00</text></g>
      <g class="anim-node" data-el="wr3"><rect x="24" y="136" width="416" height="28" rx="4" class="svg-box"/><text x="232" y="154" text-anchor="middle" class="svg-mono-sm" data-dyn>1003 | West  | Pending | 1 x 350.00</text></g>
      <g class="anim-node" data-el="wr4"><rect x="24" y="172" width="416" height="28" rx="4" class="svg-box"/><text x="232" y="190" text-anchor="middle" class="svg-mono-sm" data-dyn>1004 | South | Shipped | 4 x 150.00</text></g>
      <g class="anim-node" data-el="wr5"><rect x="24" y="208" width="416" height="28" rx="4" class="svg-box"/><text x="232" y="226" text-anchor="middle" class="svg-mono-sm" data-dyn>1006 | West  | Shipped | 6 x 120.00</text></g>

      <g class="anim-node" data-el="wbox">
        <rect x="462" y="82" width="276" height="128" rx="8" class="svg-box-subtle"/>
        <text x="600" y="110" text-anchor="middle" class="svg-title" data-dyn>WHERE Filter</text>
        <text x="600" y="140" text-anchor="middle" class="svg-mono-sm">region = 'West'</text>
        <text x="600" y="162" text-anchor="middle" class="svg-mono-sm">AND order_status = 'Shipped'</text>
        <text x="600" y="190" text-anchor="middle" class="svg-sub">Both sides must be TRUE.</text>
      </g>
    `,
    phasePrefix: "wp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Source Rows",
        text: "Five sample rows from dbo.Orders enter the WHERE check (note order 1006 is included to show both matching West Shipped rows).",
        els: {}
      },
      {
        label: "2. Test Predicate",
        text: "Each row is checked against both conditions. Order 1002 and 1004 fail region; order 1003 fails order_status. Only 1001 and 1006 pass.",
        els: {
          wr1: { boxClass: "svg-box-ok", text: "TRUE:  1001 | West  | Shipped" },
          wr2: { dropped: true, boxClass: "svg-box-err", text: "FALSE: 1002 | East != West" },
          wr3: { dropped: true, boxClass: "svg-box-err", text: "FALSE: 1003 | Pending != Shipped" },
          wr4: { dropped: true, boxClass: "svg-box-err", text: "FALSE: 1004 | South != West" },
          wr5: { boxClass: "svg-box-ok", text: "TRUE:  1006 | West  | Shipped" },
          wbox: { text: "2 Kept, 3 Filtered Out" }
        }
      },
      {
        label: "3. Matching Output",
        text: "Only rows where both predicates evaluated to TRUE remain in the result: orders 1001 and 1006.",
        els: {
          ...hide(["wr2", "wr3", "wr4"]),
          wr1: { boxClass: "svg-box-ok", text: "1001 | West | Shipped | 2 x 120.00" },
          wr5: { boxClass: "svg-box-ok", ty: -108, text: "1006 | West | Shipped | 6 x 120.00" },
          wbox: { text: "Result: 2 Rows" }
        }
      }
    ]
  });

  /* Module 2.1: AND/OR Operator Precedence (No Parentheses vs. Explicit Parentheses) */
  register("anim-tsql-m2-precedence", {
    title: "AND vs. OR Precedence: Why Parentheses Change the Rows",
    viewBox: "0 0 760 250",
    svgBody: `
      <g class="anim-node" data-el="mp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Sample Rows (5 rows)</text></g>
      <g class="anim-node" data-el="mp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. No Parentheses (Bug)</text></g>
      <g class="anim-node" data-el="mp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. With Parentheses (Fix)</text></g>

      <g class="anim-node" data-el="mr1"><rect x="24" y="64" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="82" text-anchor="middle" class="svg-mono-sm" data-dyn>1001 | West | Shipped</text></g>
      <g class="anim-node" data-el="mr2"><rect x="24" y="100" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="118" text-anchor="middle" class="svg-mono-sm" data-dyn>1002 | East | Shipped</text></g>
      <g class="anim-node" data-el="mr3"><rect x="24" y="136" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="154" text-anchor="middle" class="svg-mono-sm" data-dyn>1005 | East | Cancelled</text></g>
      <g class="anim-node" data-el="mr4"><rect x="24" y="172" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="190" text-anchor="middle" class="svg-mono-sm" data-dyn>1006 | West | Shipped</text></g>
      <g class="anim-node" data-el="mr5"><rect x="24" y="208" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="226" text-anchor="middle" class="svg-mono-sm" data-dyn>1009 | East | Pending</text></g>

      <g class="anim-node" data-el="mbox">
        <rect x="454" y="76" width="286" height="140" rx="8" class="svg-box-subtle"/>
        <text x="597" y="104" text-anchor="middle" class="svg-title" data-dyn>Goal: Shipped in East or West</text>
        <text x="597" y="136" text-anchor="middle" class="svg-mono-sm">region = 'East' OR region = 'West'</text>
        <text x="597" y="158" text-anchor="middle" class="svg-mono-sm">AND order_status = 'Shipped'</text>
        <text x="597" y="190" text-anchor="middle" class="svg-sub">AND binds tighter than OR.</text>
      </g>
    `,
    phasePrefix: "mp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Sample Rows",
        text: "Five East and West rows from dbo.Orders enter the filter. Only 1001, 1002, and 1006 are actually Shipped.",
        els: {}
      },
      {
        label: "2. No Parentheses",
        text: "SQL evaluates AND first: region = 'East' OR (region = 'West' AND order_status = 'Shipped'). Cancelled (1005) and Pending (1009) East rows slip through!",
        els: {
          mr1: { boxClass: "svg-box-ok", text: "PASS: 1001 | West Shipped" },
          mr2: { boxClass: "svg-box-ok", text: "PASS: 1002 | East" },
          mr3: { boxClass: "svg-box-err", text: "LEAK: 1005 | East (Cancelled!)" },
          mr4: { boxClass: "svg-box-ok", text: "PASS: 1006 | West Shipped" },
          mr5: { boxClass: "svg-box-err", text: "LEAK: 1009 | East (Pending!)" },
          mbox: { text: "Bug: All 5 Rows Returned" }
        }
      },
      {
        label: "3. With Parentheses",
        text: "Wrapping (region = 'East' OR region = 'West') forces OR first, then checks Shipped. Orders 1005 and 1009 are correctly excluded.",
        els: {
          mr1: { boxClass: "svg-box-ok", text: "KEEP: 1001 | West | Shipped" },
          mr2: { boxClass: "svg-box-ok", text: "KEEP: 1002 | East | Shipped" },
          mr3: { dropped: true, boxClass: "svg-box-err", text: "DROP: 1005 | Cancelled" },
          mr4: { boxClass: "svg-box-ok", text: "KEEP: 1006 | West | Shipped" },
          mr5: { dropped: true, boxClass: "svg-box-err", text: "DROP: 1009 | Pending" },
          mbox: { text: "Fixed: 3 Shipped Rows" }
        }
      }
    ]
  });

  /* Module 2.4: CASE Expression Top-Down Bucketing */
  register("anim-tsql-m2-case", {
    title: "CASE Evaluation: First Matching WHEN Wins",
    viewBox: "0 0 760 250",
    svgBody: `
      <g class="anim-node" data-el="cp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Input line_total</text></g>
      <g class="anim-node" data-el="cp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. Check WHEN &gt;= 500</text></g>
      <g class="anim-node" data-el="cp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. Check &gt;= 300 &amp; ELSE</text></g>

      <g class="anim-node" data-el="cr1"><rect x="24" y="64" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="82" text-anchor="middle" class="svg-mono-sm" data-dyn>1001 | line_total = 240.00</text></g>
      <g class="anim-node" data-el="cr2"><rect x="24" y="100" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="118" text-anchor="middle" class="svg-mono-sm" data-dyn>1002 | line_total = 400.00</text></g>
      <g class="anim-node" data-el="cr3"><rect x="24" y="136" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="154" text-anchor="middle" class="svg-mono-sm" data-dyn>1004 | line_total = 600.00</text></g>
      <g class="anim-node" data-el="cr4"><rect x="24" y="172" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="190" text-anchor="middle" class="svg-mono-sm" data-dyn>1008 | line_total = 500.00</text></g>
      <g class="anim-node" data-el="cr5"><rect x="24" y="208" width="408" height="28" rx="4" class="svg-box"/><text x="228" y="226" text-anchor="middle" class="svg-mono-sm" data-dyn>1010 | line_total = 220.00</text></g>

      <g class="anim-node" data-el="cbox">
        <rect x="454" y="72" width="286" height="148" rx="8" class="svg-box-subtle"/>
        <text x="597" y="100" text-anchor="middle" class="svg-title" data-dyn>CASE Branch Order</text>
        <text x="597" y="130" text-anchor="middle" class="svg-mono-sm">WHEN &gt;= 500 THEN 'Large'</text>
        <text x="597" y="154" text-anchor="middle" class="svg-mono-sm">WHEN &gt;= 300 THEN 'Medium'</text>
        <text x="597" y="178" text-anchor="middle" class="svg-mono-sm">ELSE 'Small'</text>
        <text x="597" y="204" text-anchor="middle" class="svg-sub">Stops at the first TRUE branch.</text>
      </g>
    `,
    phasePrefix: "cp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Input Values",
        text: "Five sample rows from dbo.Orders start unassigned. CASE inspects the WHEN branches strictly from top to bottom.",
        els: {}
      },
      {
        label: "2. First WHEN",
        text: "Orders 1004 (600.00) and 1008 (500.00) match >= 500 and return 'Large' immediately. They skip the >= 300 branch even though it is also true.",
        els: {
          cr3: { boxClass: "svg-box-ok", text: "1004 | 600.00 -> 'Large' (stop)" },
          cr4: { boxClass: "svg-box-ok", text: "1008 | 500.00 -> 'Large' (stop)" },
          cbox: { text: "2 Rows Assigned: 'Large'" }
        }
      },
      {
        label: "3. Next WHEN & ELSE",
        text: "Order 1002 (400.00) matches >= 300 ('Medium'). Orders 1001 and 1010 match no WHEN branch and fall into ELSE ('Small').",
        els: {
          cr1: { boxClass: "svg-seq-2", text: "1001 | 240.00 -> 'Small' (ELSE)" },
          cr2: { boxClass: "svg-seq-4", text: "1002 | 400.00 -> 'Medium'" },
          cr3: { boxClass: "svg-box-ok", text: "1004 | 600.00 -> 'Large'" },
          cr4: { boxClass: "svg-box-ok", text: "1008 | 500.00 -> 'Large'" },
          cr5: { boxClass: "svg-seq-2", text: "1010 | 220.00 -> 'Small' (ELSE)" },
          cbox: { text: "All 5 Rows Classified" }
        }
      }
    ]
  });

  /* Module 2.5: OFFSET-FETCH Pagination Window */
  register("anim-tsql-m2-paging", {
    title: "OFFSET-FETCH Pagination: Slicing Page 2 from Sorted Rows",
    viewBox: "0 0 760 268",
    svgBody: `
      <g class="anim-node" data-el="pp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Sorted Rows (6 shown)</text></g>
      <g class="anim-node" data-el="pp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. OFFSET 2 ROWS (skip)</text></g>
      <g class="anim-node" data-el="pp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. FETCH NEXT 3 ROWS</text></g>

      <g class="anim-node" data-el="pr1"><rect x="24" y="60" width="408" height="26" rx="4" class="svg-box"/><text x="228" y="77" text-anchor="middle" class="svg-mono-sm" data-dyn>#1 | 1001 | 2025-01-04 | Northwind</text></g>
      <g class="anim-node" data-el="pr2"><rect x="24" y="92" width="408" height="26" rx="4" class="svg-box"/><text x="228" y="109" text-anchor="middle" class="svg-mono-sm" data-dyn>#2 | 1002 | 2025-01-06 | Crestline</text></g>
      <g class="anim-node" data-el="pr3"><rect x="24" y="124" width="408" height="26" rx="4" class="svg-box"/><text x="228" y="141" text-anchor="middle" class="svg-mono-sm" data-dyn>#3 | 1003 | 2025-01-06 | Harbor</text></g>
      <g class="anim-node" data-el="pr4"><rect x="24" y="156" width="408" height="26" rx="4" class="svg-box"/><text x="228" y="173" text-anchor="middle" class="svg-mono-sm" data-dyn>#4 | 1004 | 2025-01-09 | Redwood</text></g>
      <g class="anim-node" data-el="pr5"><rect x="24" y="188" width="408" height="26" rx="4" class="svg-box"/><text x="228" y="205" text-anchor="middle" class="svg-mono-sm" data-dyn>#5 | 1005 | 2025-01-12 | BluePeak</text></g>
      <g class="anim-node" data-el="pr6"><rect x="24" y="220" width="408" height="26" rx="4" class="svg-box"/><text x="228" y="237" text-anchor="middle" class="svg-mono-sm" data-dyn>#6 | 1006 | 2025-01-14 | Northwind</text></g>

      <g class="anim-node" data-el="pbox">
        <rect x="454" y="84" width="286" height="136" rx="8" class="svg-box-subtle"/>
        <text x="597" y="112" text-anchor="middle" class="svg-title" data-dyn>ORDER BY + Pagination</text>
        <text x="597" y="142" text-anchor="middle" class="svg-mono-sm">ORDER BY order_date, order_id</text>
        <text x="597" y="166" text-anchor="middle" class="svg-mono-sm">OFFSET 2 ROWS</text>
        <text x="597" y="190" text-anchor="middle" class="svg-mono-sm">FETCH NEXT 3 ROWS ONLY;</text>
      </g>
    `,
    phasePrefix: "pp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Sorted Rows",
        text: "ORDER BY order_date ASC, order_id ASC locks the tie on 2025-01-06 (1002 before 1003) before any rows are sliced.",
        els: {}
      },
      {
        label: "2. Skip 2 Rows",
        text: "OFFSET 2 ROWS skips the first two sorted rows (1001 and 1002).",
        els: {
          pr1: { dropped: true, boxClass: "svg-box-err", text: "SKIP: 1001 | 2025-01-04" },
          pr2: { dropped: true, boxClass: "svg-box-err", text: "SKIP: 1002 | 2025-01-06" },
          pbox: { text: "Skipped First 2 Rows" }
        }
      },
      {
        label: "3. Fetch Next 3",
        text: "FETCH NEXT 3 ROWS ONLY returns rows #3, #4, and #5 (orders 1003, 1004, 1005). Row #6 waits for the next page.",
        els: {
          pr1: { dim: true },
          pr2: { dim: true },
          pr3: { boxClass: "svg-box-ok", text: "PAGE: 1003 | 2025-01-06 | Harbor" },
          pr4: { boxClass: "svg-box-ok", text: "PAGE: 1004 | 2025-01-09 | Redwood" },
          pr5: { boxClass: "svg-box-ok", text: "PAGE: 1005 | 2025-01-12 | BluePeak" },
          pr6: { dim: true },
          pbox: { text: "Returned: 3 Rows (1003..1005)" }
        }
      }
    ]
  });

  /* Module 3.1: WHERE Row Evaluation with NULL (TRUE / FALSE / UNKNOWN) */
  register("anim-tsql-m3-3vl", {
    title: "Evaluating WHERE region <> 'East' Under Three-Valued Logic",
    viewBox: "0 0 760 252",
    svgBody: `
      <g class="anim-node" data-el="n3p0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Input Rows (5 shown)</text></g>
      <g class="anim-node" data-el="n3p1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. Test: region &lt;&gt; 'East'</text></g>
      <g class="anim-node" data-el="n3p2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. Keep TRUE Only</text></g>

      <g class="anim-node" data-el="n3r1"><rect x="24" y="60" width="420" height="28" rx="4" class="svg-box"/><text x="234" y="78" text-anchor="middle" class="svg-mono-sm" data-dyn>201 | Northwind | 'West'</text></g>
      <g class="anim-node" data-el="n3r2"><rect x="24" y="96" width="420" height="28" rx="4" class="svg-box"/><text x="234" y="114" text-anchor="middle" class="svg-mono-sm" data-dyn>202 | Crestline | 'East'</text></g>
      <g class="anim-node" data-el="n3r3"><rect x="24" y="132" width="420" height="28" rx="4" class="svg-box"/><text x="234" y="150" text-anchor="middle" class="svg-mono-sm" data-dyn>203 | Harbor    | NULL</text></g>
      <g class="anim-node" data-el="n3r4"><rect x="24" y="168" width="420" height="28" rx="4" class="svg-box"/><text x="234" y="186" text-anchor="middle" class="svg-mono-sm" data-dyn>204 | Redwood   | 'South'</text></g>
      <g class="anim-node" data-el="n3r5"><rect x="24" y="204" width="420" height="28" rx="4" class="svg-box"/><text x="234" y="222" text-anchor="middle" class="svg-mono-sm" data-dyn>206 | Metro     | NULL</text></g>

      <g class="anim-node" data-el="n3box">
        <rect x="466" y="76" width="274" height="140" rx="8" class="svg-box-subtle"/>
        <text x="603" y="108" text-anchor="middle" class="svg-title" data-dyn>WHERE Decision Rule</text>
        <text x="603" y="138" text-anchor="middle" class="svg-mono-sm">TRUE    -&gt; KEEP row</text>
        <text x="603" y="162" text-anchor="middle" class="svg-mono-sm">FALSE   -&gt; DROP row</text>
        <text x="603" y="186" text-anchor="middle" class="svg-mono-sm">UNKNOWN -&gt; DROP row</text>
      </g>
    `,
    phasePrefix: "n3p",
    phaseCount: 3,
    steps: [
      {
        label: "1. Input Rows",
        text: "Two rows hold known non-East regions, one holds 'East', and two hold NULL (unknown region).",
        els: {}
      },
      {
        label: "2. Evaluate Predicate",
        text: "Comparing 'West' or 'South' to 'East' yields TRUE. Comparing 'East' yields FALSE. Comparing NULL yields UNKNOWN.",
        els: {
          n3r1: { boxClass: "svg-box-ok", text: "201 | 'West' <> 'East'  -> TRUE" },
          n3r2: { boxClass: "svg-box-err", text: "202 | 'East' <> 'East'  -> FALSE" },
          n3r3: { boxClass: "svg-box-accent", text: "203 | NULL <> 'East'    -> UNKNOWN" },
          n3r4: { boxClass: "svg-box-ok", text: "204 | 'South' <> 'East' -> TRUE" },
          n3r5: { boxClass: "svg-box-accent", text: "206 | NULL <> 'East'    -> UNKNOWN" },
          n3box: { text: "Three Possible Outcomes" }
        }
      },
      {
        label: "3. Keep TRUE Only",
        text: "WHERE keeps only TRUE rows (201 and 204). Both FALSE (202) and UNKNOWN (203, 206) are discarded silently.",
        els: {
          n3r1: { boxClass: "svg-box-ok", text: "KEEP: 201 | 'West'" },
          n3r2: { dropped: true, boxClass: "svg-box-err", text: "DROP: 202 | 'East' (FALSE)" },
          n3r3: { dropped: true, boxClass: "svg-box-err", text: "DROP: 203 | NULL (UNKNOWN)" },
          n3r4: { boxClass: "svg-box-ok", text: "KEEP: 204 | 'South'" },
          n3r5: { dropped: true, boxClass: "svg-box-err", text: "DROP: 206 | NULL (UNKNOWN)" },
          n3box: { text: "Returned: 2 Rows (NULLs Dropped)" }
        }
      }
    ]
  });

  /* Module 3.3: COALESCE Fallback Chain */
  register("anim-tsql-m3-coalesce", {
    title: "COALESCE(carrier, region, 'Unknown'): First Non-NULL Value Wins",
    viewBox: "0 0 760 228",
    svgBody: `
      <g class="anim-node" data-el="cp0"><rect x="20" y="12" width="228" height="30" rx="6" class="svg-seq-1"/><text x="134" y="31" text-anchor="middle" class="svg-label">1. Check carrier</text></g>
      <g class="anim-node" data-el="cp1"><rect x="266" y="12" width="228" height="30" rx="6" class="svg-seq-3"/><text x="380" y="31" text-anchor="middle" class="svg-label">2. Fallback: region</text></g>
      <g class="anim-node" data-el="cp2"><rect x="512" y="12" width="228" height="30" rx="6" class="svg-seq-5"/><text x="626" y="31" text-anchor="middle" class="svg-label">3. Fallback: 'Unknown'</text></g>

      <g class="anim-node" data-el="cr202"><rect x="28" y="64" width="460" height="38" rx="5" class="svg-box"/><text x="258" y="88" text-anchor="middle" class="svg-mono-sm" data-dyn>202 | carrier='Apex' | region='East'  | 'Unknown'</text></g>
      <g class="anim-node" data-el="cr204"><rect x="28" y="116" width="460" height="38" rx="5" class="svg-box"/><text x="258" y="140" text-anchor="middle" class="svg-mono-sm" data-dyn>204 | carrier=NULL   | region='South' | 'Unknown'</text></g>
      <g class="anim-node" data-el="cr206"><rect x="28" y="168" width="460" height="38" rx="5" class="svg-box"/><text x="258" y="192" text-anchor="middle" class="svg-mono-sm" data-dyn>206 | carrier=NULL   | region=NULL    | 'Unknown'</text></g>

      <g class="anim-node" data-el="co202"><rect x="514" y="64" width="222" height="38" rx="5" class="svg-box-subtle"/><text x="625" y="88" text-anchor="middle" class="svg-mono-sm" data-dyn>result: ...</text></g>
      <g class="anim-node" data-el="co204"><rect x="514" y="116" width="222" height="38" rx="5" class="svg-box-subtle"/><text x="625" y="140" text-anchor="middle" class="svg-mono-sm" data-dyn>result: ...</text></g>
      <g class="anim-node" data-el="co206"><rect x="514" y="168" width="222" height="38" rx="5" class="svg-box-subtle"/><text x="625" y="192" text-anchor="middle" class="svg-mono-sm" data-dyn>result: ...</text></g>
    `,
    phasePrefix: "cp",
    phaseCount: 3,
    steps: [
      {
        label: "1. Check First Argument (carrier)",
        text: "COALESCE inspects carrier left to right. Row 202 has 'Apex', so it stops immediately. Rows 204 and 206 are NULL and continue.",
        els: {
          cr202: { boxClass: "svg-box-ok" },
          co202: { boxClass: "svg-box-ok", text: "-> 'Apex' (stopped)" },
          cr204: { boxClass: "svg-box-accent" },
          cr206: { boxClass: "svg-box-accent" }
        }
      },
      {
        label: "2. Check Second Argument (region)",
        text: "For rows still unresolved, COALESCE checks region. Row 204 finds 'South' and stops; row 206 is still NULL.",
        els: {
          cr202: { dim: true },
          co202: { boxClass: "svg-box-ok", text: "-> 'Apex'" },
          cr204: { boxClass: "svg-box-ok" },
          co204: { boxClass: "svg-box-ok", text: "-> 'South' (stopped)" },
          cr206: { boxClass: "svg-box-accent" }
        }
      },
      {
        label: "3. Final Fallback ('Unknown')",
        text: "Row 206 falls through to the final argument 'Unknown'. Every row now returns a non-NULL label.",
        els: {
          cr202: { dim: true },
          co202: { boxClass: "svg-box-ok", text: "-> 'Apex'" },
          cr204: { dim: true },
          co204: { boxClass: "svg-box-ok", text: "-> 'South'" },
          cr206: { boxClass: "svg-box-ok" },
          co206: { boxClass: "svg-box-ok", text: "-> 'Unknown' (stopped)" }
        }
      }
    ]
  });
})();

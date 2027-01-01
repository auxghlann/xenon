/* T-SQL Fundamentals - Animated Walkthroughs (Modules 1-3)
 * Depends on: src/assets/js/animations.js
 */
(function () {
  "use strict";

  const { register } = window.LM.anims;
  const hide = (ids) => Object.fromEntries(ids.map((id) => [id, { hidden: true }]));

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

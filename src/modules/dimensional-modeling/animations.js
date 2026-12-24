/* Dimensional Modeling: Animated Walkthroughs
 * Depends on: src/assets/js/animations.js
 */
(function () {
  "use strict";

  const { register } = window.LM.anims;
  const hide = (ids) => Object.fromEntries(ids.map((id) => [id, { hidden: true }]));

  /* 1. Module 1.3: Transforming Normalized 3NF Tables into a Star Schema */
  register("anim-dm-3nf-to-star", {
    title: "From Normalized Source Tables to an Analytical Star Schema",
    viewBox: "0 0 760 250",
    svgBody: `
      <g class="anim-node" data-el="ph0"><rect x="20" y="12" width="228" height="28" rx="6" class="svg-box"/><text x="134" y="30" text-anchor="middle" class="svg-label">1. Source 3NF (Many Joins)</text></g>
      <g class="anim-node" data-el="ph1"><rect x="266" y="12" width="228" height="28" rx="6" class="svg-box"/><text x="380" y="30" text-anchor="middle" class="svg-label">2. Flatten Dimensions</text></g>
      <g class="anim-node" data-el="ph2"><rect x="512" y="12" width="228" height="28" rx="6" class="svg-box"/><text x="626" y="30" text-anchor="middle" class="svg-label">3. Star Schema (1 Hop)</text></g>

      <!-- Step 1: 3NF chain -->
      <g class="anim-node" data-el="src-chain">
        <rect x="20" y="68" width="128" height="72" rx="7" class="svg-box"/>
        <text x="84" y="92" text-anchor="middle" class="svg-title">orders</text>
        <text x="84" y="112" text-anchor="middle" class="svg-mono-sm">order_id, date</text>
        <text x="84" y="128" text-anchor="middle" class="svg-mono-sm">store_id</text>

        <line x1="148" y1="104" x2="170" y2="104" class="svg-line-subtle"/>
        <rect x="172" y="68" width="136" height="72" rx="7" class="svg-box"/>
        <text x="240" y="92" text-anchor="middle" class="svg-title">order_lines</text>
        <text x="240" y="112" text-anchor="middle" class="svg-mono-sm">sku_id, qty</text>
        <text x="240" y="128" text-anchor="middle" class="svg-mono-sm">line_amount</text>

        <line x1="308" y1="104" x2="330" y2="104" class="svg-line-subtle"/>
        <rect x="332" y="68" width="124" height="72" rx="7" class="svg-box"/>
        <text x="394" y="92" text-anchor="middle" class="svg-title">products</text>
        <text x="394" y="112" text-anchor="middle" class="svg-mono-sm">sku_id</text>
        <text x="394" y="128" text-anchor="middle" class="svg-mono-sm">brand_id</text>

        <line x1="456" y1="104" x2="478" y2="104" class="svg-line-subtle"/>
        <rect x="480" y="68" width="120" height="72" rx="7" class="svg-box"/>
        <text x="540" y="92" text-anchor="middle" class="svg-title">brands</text>
        <text x="540" y="112" text-anchor="middle" class="svg-mono-sm">brand_id</text>
        <text x="540" y="128" text-anchor="middle" class="svg-mono-sm">dept_id</text>

        <line x1="600" y1="104" x2="622" y2="104" class="svg-line-subtle"/>
        <rect x="624" y="68" width="116" height="72" rx="7" class="svg-box"/>
        <text x="682" y="92" text-anchor="middle" class="svg-title">departments</text>
        <text x="682" y="112" text-anchor="middle" class="svg-mono-sm">dept_id</text>
        <text x="682" y="128" text-anchor="middle" class="svg-mono-sm">dept_name</text>

        <rect x="160" y="170" width="440" height="44" rx="7" class="svg-box-warn"/>
        <text x="380" y="196" text-anchor="middle" class="svg-label">5 tables and 4 joins just to sum sales by department</text>
      </g>

      <!-- Step 2: Flattened dims -->
      <g class="anim-node" data-el="flat-mid">
        <rect x="34" y="72" width="212" height="114" rx="8" class="svg-seq-2"/>
        <text x="140" y="98" text-anchor="middle" class="svg-title svg-text-seq-2">dim_product (Flattened)</text>
        <line x1="48" y1="108" x2="232" y2="108" class="svg-line-subtle"/>
        <text x="140" y="130" text-anchor="middle" class="svg-mono-sm">product_key (PK)</text>
        <text x="140" y="149" text-anchor="middle" class="svg-mono-sm">sku_name, brand_name</text>
        <text x="140" y="168" text-anchor="middle" class="svg-mono-sm">dept_name, category</text>

        <rect x="274" y="72" width="212" height="114" rx="8" class="svg-seq-3"/>
        <text x="380" y="98" text-anchor="middle" class="svg-title svg-text-seq-3">dim_store (Flattened)</text>
        <line x1="288" y1="108" x2="472" y2="108" class="svg-line-subtle"/>
        <text x="380" y="130" text-anchor="middle" class="svg-mono-sm">store_key (PK)</text>
        <text x="380" y="149" text-anchor="middle" class="svg-mono-sm">store_name, city</text>
        <text x="380" y="168" text-anchor="middle" class="svg-mono-sm">region, district_mgr</text>

        <rect x="514" y="72" width="212" height="114" rx="8" class="svg-seq-4"/>
        <text x="620" y="98" text-anchor="middle" class="svg-title svg-text-seq-4">dim_date (Calendar)</text>
        <line x1="528" y1="108" x2="712" y2="108" class="svg-line-subtle"/>
        <text x="620" y="130" text-anchor="middle" class="svg-mono-sm">date_key (PK)</text>
        <text x="620" y="149" text-anchor="middle" class="svg-mono-sm">calendar_date, month</text>
        <text x="620" y="168" text-anchor="middle" class="svg-mono-sm">fiscal_quarter, year</text>

        <text x="380" y="218" text-anchor="middle" class="svg-label">Context attributes live together inside wide, readable dimensions</text>
      </g>

      <!-- Step 3: Star schema -->
      <g class="anim-node" data-el="star-final">
        <rect x="274" y="90" width="212" height="104" rx="8" class="svg-seq-5"/>
        <text x="380" y="116" text-anchor="middle" class="svg-title svg-text-seq-5">fct_retail_sales</text>
        <line x1="288" y1="126" x2="472" y2="126" class="svg-line-subtle"/>
        <text x="380" y="146" text-anchor="middle" class="svg-mono-sm">date_key, store_key, product_key</text>
        <text x="380" y="166" text-anchor="middle" class="svg-mono-sm">units_sold, net_sales_amt</text>
        <text x="380" y="182" text-anchor="middle" class="svg-sub">Grain: 1 line item per receipt</text>

        <rect x="28" y="62" width="166" height="58" rx="7" class="svg-box-ok"/>
        <text x="111" y="88" text-anchor="middle" class="svg-title svg-text-ok">dim_product</text>
        <text x="111" y="106" text-anchor="middle" class="svg-sub">brand, dept, category</text>
        <line x1="194" y1="91" x2="274" y2="122" class="svg-line-ok"/>

        <rect x="28" y="148" width="166" height="58" rx="7" class="svg-box-ok"/>
        <text x="111" y="174" text-anchor="middle" class="svg-title svg-text-ok">dim_date</text>
        <text x="111" y="192" text-anchor="middle" class="svg-sub">day, month, fiscal qtr</text>
        <line x1="194" y1="177" x2="274" y2="156" class="svg-line-ok"/>

        <rect x="566" y="62" width="166" height="58" rx="7" class="svg-box-ok"/>
        <text x="649" y="88" text-anchor="middle" class="svg-title svg-text-ok">dim_store</text>
        <text x="649" y="106" text-anchor="middle" class="svg-sub">city, region, manager</text>
        <line x1="566" y1="91" x2="486" y2="122" class="svg-line-ok"/>

        <rect x="566" y="148" width="166" height="58" rx="7" class="svg-box-ok"/>
        <text x="649" y="174" text-anchor="middle" class="svg-title svg-text-ok">dim_customer</text>
        <text x="649" y="192" text-anchor="middle" class="svg-sub">segment, loyalty tier</text>
        <line x1="566" y1="177" x2="486" y2="156" class="svg-line-ok"/>

        <text x="380" y="228" text-anchor="middle" class="svg-label svg-text-ok">Single-hop joins from measurements to every descriptive filter</text>
      </g>
    `,
    phasePrefix: "ph",
    phaseCount: 3,
    steps: [
      {
        label: "1. Source 3NF",
        text: "Operational systems normalize entities across many tables to protect fast writes and prevent update anomalies, forcing analysts to chain joins for basic reports.",
        els: { ph0: { boxClass: "svg-box-warn" }, ...hide(["flat-mid", "star-final"]) }
      },
      {
        label: "2. Flatten Dimensions",
        text: "Analytical dimension tables deliberately flatten hierarchies (product, brand, department) into wide, descriptive tables built for reading and filtering.",
        els: { ph1: { boxClass: "svg-box-accent" }, ...hide(["src-chain", "star-final"]) }
      },
      {
        label: "3. Star Schema",
        text: "Numeric measurements sit at the center in one fact table surrounded by wide dimensions. Every slice-and-dice question becomes a predictable single-hop join.",
        els: { ph2: { boxClass: "svg-box-ok" }, ...hide(["src-chain", "flat-mid"]) }
      }
    ]
  });
})();

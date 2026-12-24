/* Dimensional Modeling: Interactive Labs
 * Depends on: src/assets/js/labs.js
 */
(function () {
  "use strict";

  const { registerLookupLab } = window.LM.labs;

  /* Module 2 Lab: Metric Additivity Classifier */
  const DM_METRICS = {
    net_sales_amt: {
      additivity: "Fully Additive",
      cls: "result-value is-accept",
      rule: "Sum safely across every dimension (date, store, product, customer).",
      example: "Monday $400 + Tuesday $600 = $1,000 total sales. Store A + Store B = chain total."
    },
    qty_on_hand: {
      additivity: "Semi-Additive",
      cls: "result-value is-unknown",
      rule: "Sum across store and product, but average or take period-end across time (never SUM over days).",
      example: "10 units in stock on Mon + 10 units on Tue is NOT 20 units owned. Report 10 (period-end or AVG)."
    },
    unit_price: {
      additivity: "Non-Additive",
      cls: "result-value is-reject",
      rule: "Never sum across any dimension. Store base numerator/denominator facts or compute weighted averages.",
      example: "Summing unit prices across 50 sales lines creates a meaningless number. Compute SUM(ext_sales) / SUM(qty)."
    },
    gross_margin_pct: {
      additivity: "Non-Additive (Ratio)",
      cls: "result-value is-reject",
      rule: "Never sum or average precomputed row percentages. Always derive SUM(gross_margin_amt) / SUM(net_sales_amt).",
      example: "Store A (50% on $10) and Store B (10% on $990) do NOT average to 30%; true weighted margin is 10.4%."
    },
    headcount_eom: {
      additivity: "Semi-Additive",
      cls: "result-value is-unknown",
      rule: "Sum across departments or locations on one snapshot date, never across multiple months.",
      example: "120 employees in Jan + 122 in Feb is NOT 242 employees. Take ending balance or monthly average."
    }
  };

  registerLookupLab("dm-ch2-additivity", {
    selects: ["metric"],
    resolve: ([metric]) => DM_METRICS[metric] || DM_METRICS.net_sales_amt,
    fields: {
      "dm2-type": "additivity",
      "dm2-rule": "rule",
      "dm2-example": "example"
    },
    classes: {
      "dm2-type": "cls"
    }
  });
})();

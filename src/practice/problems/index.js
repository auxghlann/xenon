/* xenon Practice Problem Manifest & Lazy Loader (Query Problems Only)
 * Case Studies live under src/projects/.
 */
(function () {
  "use strict";

  const CATALOG = [
    {
      id: "regional-order-fulfillment",
      num: "01",
      title: "Regional Order Fulfillment & Unmatched Accounts",
      topic: "SQL",
      difficulty: "Easy",
      summary: "Report delivered shipment counts and revenue for every active B2B account without dropping zero-activity accounts.",
      prerequisites: ["LEFT JOIN predicate placement", "COUNT(col) vs COUNT(*)", "COALESCE"],
      file: "01-regional-order-fulfillment.js"
    },
    {
      id: "store-margin-return-audit",
      num: "02",
      title: "Store Margin & High-Return Category Audit",
      topic: "SQL",
      difficulty: "Medium",
      summary: "Aggregate point-of-sale sales and returns into net revenue, net margin percentage, and return rate per category.",
      prerequisites: ["Conditional aggregation (CASE inside SUM)", "GROUP BY & HAVING", "Decimal division"],
      file: "02-store-margin-return-audit.js"
    },
    {
      id: "support-ticket-sla-windows",
      num: "03",
      title: "Support Ticket Response SLA & Same-Day Escalations",
      topic: "SQL",
      difficulty: "Medium",
      summary: "Filter March UTC timestamps cleanly, compute whole-minute first-response latency, classify SLA breaches, and detect midnight rollovers.",
      prerequisites: ["Half-open date ranges", "Timestamp difference arithmetic", "NULL-safe CASE logic"],
      file: "03-support-ticket-sla-windows.js"
    },
    {
      id: "vendor-sku-normalization",
      num: "04",
      title: "Dirty Catalog SKU Parsing & Contact Standardization",
      topic: "SQL",
      difficulty: "Easy",
      summary: "Trim, normalize case, split variable-segment SKU codes, extract email domains, and safely cast dirty price strings.",
      prerequisites: ["TRIM / UPPER / LOWER", "Delimiter search & SUBSTRING", "Safe numeric casting"],
      file: "04-vendor-sku-normalization.js"
    },
    {
      id: "monthly-cohort-retention",
      num: "05",
      title: "Monthly Subscription Cohort Revenue & Active Renewal Rate",
      topic: "SQL",
      difficulty: "Hard",
      summary: "Compute month-0 activation, month-1 renewal rate, and 60-day paid cohort revenue across a year boundary without join fan-out.",
      prerequisites: ["COUNT(DISTINCT)", "Calendar month arithmetic", "Multi-table LEFT JOIN"],
      file: "05-monthly-cohort-retention.js"
    }
  ];

  const cache = Object.create(null);
  const pending = Object.create(null);

  function register(detail) {
    if (detail && detail.id) cache[detail.id] = detail;
  }

  function load(id) {
    const meta = CATALOG.find((p) => p.id === id);
    if (!meta) return Promise.reject(new Error(`Unknown problem: ${id}`));
    if (cache[id]) return Promise.resolve(Object.assign({}, meta, cache[id]));
    if (pending[id]) return pending[id];

    pending[id] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `problems/${meta.file}`;
      s.onload = () => {
        delete pending[id];
        if (cache[id]) resolve(Object.assign({}, meta, cache[id]));
        else reject(new Error(`Problem script did not register: ${id}`));
      };
      s.onerror = () => {
        delete pending[id];
        reject(new Error(`Failed to load problems/${meta.file}`));
      };
      document.head.appendChild(s);
    });
    return pending[id];
  }

  window.LM_PRACTICE = {
    storageKey: "xenon_practice_v1",
    catalog: CATALOG,
    register,
    load
  };
})();

/* xenon Practice Problem Manifest & Lazy Loader
 * Catalog metadata lives here; full problem specs load on demand via <script>
 * so both file:// and GitHub Pages work without fetch() CORS or a build step.
 */
(function () {
  "use strict";

  const CATALOG = [
    {
      id: "regional-order-fulfillment",
      num: "01",
      title: "Regional Order Fulfillment & Unmatched Accounts",
      format: "Query",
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
      format: "Query",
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
      format: "Query",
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
      format: "Query",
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
      format: "Query",
      topic: "SQL",
      difficulty: "Hard",
      summary: "Compute month-0 activation, month-1 renewal rate, and 60-day paid cohort revenue across a year boundary without join fan-out.",
      prerequisites: ["COUNT(DISTINCT)", "Calendar month arithmetic", "Multi-table LEFT JOIN"],
      file: "05-monthly-cohort-retention.js"
    },
    {
      id: "omnichannel-order-etl",
      num: "06",
      title: "Omnichannel Order ETL: Raw Extracts to Dimensional Star Schema",
      format: "Case Study",
      topic: "Data Engineering",
      difficulty: "Medium",
      summary: "Build an end-to-end ETL pipeline from three messy raw CSV extracts into a deduplicated Kimball star schema (dim_customer, dim_product, dim_date, fct_order_lines).",
      prerequisites: ["Staging deduplication", "Kimball grain & surrogate keys", "Late-arriving dimension handling"],
      file: "06-omnichannel-order-etl.js"
    },
    {
      id: "billing-webhook-scd2-etl",
      num: "07",
      title: "Event-Driven Billing ETL: Webhook Logs to SCD2 dim_account & fct_mrr_monthly",
      format: "Case Study",
      topic: "Data Engineering",
      difficulty: "Hard",
      summary: "Transform an append-only subscription webhook stream into an SCD Type 2 account history dimension and a periodic monthly MRR snapshot fact table.",
      prerequisites: ["LEAD window intervals (SCD2)", "As-of temporal range joins", "Periodic snapshot facts"],
      file: "07-billing-webhook-scd2-etl.js"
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

/* xenon Practice Problem Catalog
 * Course-agnostic SQL query problems & Data Engineering ETL case studies.
 * Short datasets (< 20 rows) use inline copyable DDL/INSERT SQL;
 * larger datasets use static files under src/practice/datasets/.
 */
(function () {
  "use strict";

  const PROBLEMS = [
    {
      id: "regional-order-fulfillment",
      num: "01",
      title: "Regional Order Fulfillment & Unmatched Accounts",
      format: "Query",
      topic: "SQL",
      difficulty: "Easy",
      summary: "Report delivered shipment counts and revenue for every active B2B account without dropping zero-activity accounts.",
      prerequisites: ["LEFT JOIN predicate placement", "COUNT(col) vs COUNT(*)", "COALESCE"],
      datasetMode: "inline",
      datasetLabel: "Inline SQL (14 rows)",
      statement: "Operations wants a March fulfillment ledger covering every active account in the accounts table. For each active account, count how many shipments reached 'DELIVERED' status and sum their delivered net_amount. Active accounts with no delivered shipments must still appear with 0 shipments and 0.00 revenue.",
      constraints: [
        "Include only accounts where is_active = 1.",
        "Count and sum only shipments where status = 'DELIVERED' (exclude 'CANCELLED' and 'IN_TRANSIT').",
        "Active accounts with zero matching delivered shipments must return delivered_shipments = 0 and delivered_revenue = 0.00 (never NULL).",
        "Order results by delivered_revenue DESC, then account_id ASC."
      ],
      inlineSqlLabel: "ANSI SQL Seed (accounts: 5 rows, shipments: 9 rows)",
      inlineSql: `CREATE TABLE accounts (
    account_id   INT         NOT NULL PRIMARY KEY,
    company_name VARCHAR(60) NOT NULL,
    region       VARCHAR(20) NOT NULL,
    is_active    INT         NOT NULL -- 1 = active, 0 = inactive
);

CREATE TABLE shipments (
    shipment_id INT           NOT NULL PRIMARY KEY,
    account_id  INT           NOT NULL,
    ship_date   DATE          NOT NULL,
    status      VARCHAR(20)   NOT NULL, -- 'DELIVERED', 'IN_TRANSIT', 'CANCELLED'
    net_amount  DECIMAL(10,2) NOT NULL
);

INSERT INTO accounts (account_id, company_name, region, is_active) VALUES
(101, 'Northwind Supply',  'West',  1),
(102, 'Crestline Medical', 'East',  1),
(103, 'Harbor Freight Co', 'West',  1),
(104, 'Redwood Logistics', 'South', 1),
(105, 'Apex Legacy Corp',  'East',  0);

INSERT INTO shipments (shipment_id, account_id, ship_date, status, net_amount) VALUES
(9001, 101, '2025-03-02', 'DELIVERED',  1250.00),
(9002, 101, '2025-03-09', 'DELIVERED',   840.50),
(9003, 101, '2025-03-14', 'CANCELLED',   500.00),
(9004, 102, '2025-03-05', 'CANCELLED',   920.00),
(9005, 102, '2025-03-11', 'IN_TRANSIT',  610.00),
(9006, 104, '2025-03-04', 'DELIVERED',  2100.00),
(9007, 104, '2025-03-15', 'IN_TRANSIT',  450.00),
(9008, 105, '2025-03-01', 'DELIVERED',  3300.00),
(9009, 105, '2025-03-07', 'DELIVERED',  1100.00);`,
      outputGrain: "1 row per active account (account_id). Ordered by delivered_revenue DESC, account_id ASC.",
      outputSchema: [
        { col: "account_id", type: "INT", rule: "Primary key of active account (is_active = 1)" },
        { col: "company_name", type: "VARCHAR", rule: "Account company name" },
        { col: "region", type: "VARCHAR", rule: "Sales region" },
        { col: "delivered_shipments", type: "INT", rule: "Count of DELIVERED shipments; 0 if none" },
        { col: "delivered_revenue", type: "DECIMAL(10,2)", rule: "Sum of DELIVERED net_amount; 0.00 if none" }
      ],
      expectedResult: {
        title: "Expected Output",
        cols: ["account_id", "company_name", "region", "delivered_shipments", "delivered_revenue"],
        rows: [
          ["104", "Redwood Logistics", "South", "1", "2100.00"],
          ["101", "Northwind Supply", "West", "2", "2090.50"],
          ["102", "Crestline Medical", "East", "0", "0.00"],
          ["103", "Harbor Freight Co", "West", "0", "0.00"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Why accounts 102 and 103 disappear",
          body: "Placing s.status = 'DELIVERED' in the WHERE clause discards every outer-joined row where s.status is NULL, turning your LEFT JOIN into an INNER JOIN."
        },
        {
          title: "Hint 2 — Predicate placement and safe counting",
          body: "Keep a.is_active = 1 in WHERE, move s.status = 'DELIVERED' into the LEFT JOIN ... ON predicate, count s.shipment_id (not *), and wrap SUM(s.net_amount) in COALESCE(..., 0.00)."
        }
      ]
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
      datasetMode: "download",
      datasetLabel: "store_sales.sql",
      datasets: [
        { file: "datasets/store_sales.sql", label: "Download store_sales.sql", meta: "36 rows · 1 table (pos_transactions)" }
      ],
      inputSchemas: [
        {
          name: "pos_transactions (36 rows)",
          cols: "txn_id INT PK, store_code VARCHAR(10), category VARCHAR(30), txn_type VARCHAR(10), gross_amount DECIMAL(10,2), cost_amount DECIMAL(10,2), txn_date DATE",
          note: "txn_type is 'SALE' or 'RETURN'. Both sales and returns store positive gross_amount and cost_amount values."
        }
      ],
      statement: "Merchandising needs a category profitability and return-rate audit across all stores. Because returns are recorded as positive dollar figures with txn_type = 'RETURN', your query must subtract returns from sales to compute net revenue and net cost, then flag high-return categories.",
      constraints: [
        "net_revenue = SUM(SALE gross_amount) - SUM(RETURN gross_amount); net_cost = SUM(SALE cost_amount) - SUM(RETURN cost_amount).",
        "net_margin_pct = ROUND((net_revenue - net_cost) * 100.0 / net_revenue, 2).",
        "return_rate_pct = ROUND(SUM(RETURN gross_amount) * 100.0 / SUM(SALE gross_amount), 2); categories with zero returns must report 0.00.",
        "Return only categories with at least 3 SALE transactions AND net_revenue >= 500.00.",
        "Order by return_rate_pct DESC, then category ASC."
      ],
      outputGrain: "1 row per qualifying category. Ordered by return_rate_pct DESC, category ASC.",
      outputSchema: [
        { col: "category", type: "VARCHAR", rule: "Product category meeting HAVING thresholds" },
        { col: "sale_count", type: "INT", rule: "Number of SALE rows (>= 3)" },
        { col: "return_count", type: "INT", rule: "Number of RETURN rows (0 if none)" },
        { col: "net_revenue", type: "DECIMAL(10,2)", rule: "Sales gross minus return gross (>= 500.00)" },
        { col: "net_margin_pct", type: "DECIMAL(5,2)", rule: "Net profit divided by net revenue, rounded to 2 decimals" },
        { col: "return_rate_pct", type: "DECIMAL(5,2)", rule: "Return gross divided by sale gross, rounded to 2 decimals" }
      ],
      expectedResult: {
        title: "Expected Output",
        cols: ["category", "sale_count", "return_count", "net_revenue", "net_margin_pct", "return_rate_pct"],
        rows: [
          ["Apparel", "7", "3", "830.00", "60.00", "38.52"],
          ["Electronics", "6", "2", "1830.00", "31.69", "23.75"],
          ["Home", "5", "1", "1000.00", "49.90", "12.28"],
          ["Books", "6", "0", "660.00", "55.45", "0.00"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Single-pass conditional aggregation",
          body: "Compute sale_count, return_count, sale_gross, return_gross, net_revenue, and net_cost in a single CTE grouped by category using SUM(CASE WHEN txn_type = ... THEN ... ELSE 0 END)."
        },
        {
          title: "Hint 2 — Why Accessories and Audio are excluded",
          body: "Accessories has 4 sales but only 310.00 net_revenue (< 500.00). Audio has 750.00 net_revenue but only 2 sales (< 3). Filter both in HAVING or in the outer WHERE after the aggregation CTE."
        },
        {
          title: "Hint 3 — Avoid integer truncation",
          body: "Multiply numerators by 100.0 (not integer 100) before dividing so engines that default to integer division do not truncate percentages to whole numbers."
        }
      ]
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
      datasetMode: "inline",
      datasetLabel: "Inline SQL (12 rows)",
      statement: "Support leadership reviews first-response SLA compliance for all tickets opened during March 2025 (UTC). Calculate each ticket's elapsed response time in whole minutes, classify whether the SLA target was met, and flag whether the first response occurred on the same UTC calendar date as ticket creation.",
      constraints: [
        "Include only tickets opened in March 2025: opened_at >= '2025-03-01 00:00:00' AND opened_at < '2025-04-01 00:00:00'.",
        "SLA targets by priority: P1 = 30 minutes, P2 = 120 minutes, P3 = 480 minutes.",
        "response_minutes is the whole-minute elapsed duration from opened_at to first_response_at (NULL if first_response_at IS NULL).",
        "sla_status is 'UNACKNOWLEDGED' when first_response_at IS NULL, 'BREACHED' when response_minutes > sla_target_min, and 'MET' when response_minutes <= sla_target_min (exact boundary counts as MET).",
        "is_same_utc_day is 1 if opened_at and first_response_at share the same calendar date, 0 if they cross midnight, and NULL if unacknowledged.",
        "Order by opened_at ASC, then ticket_id ASC."
      ],
      inlineSqlLabel: "ANSI SQL Seed (support_tickets: 12 rows)",
      inlineSql: `CREATE TABLE support_tickets (
    ticket_id         INT         NOT NULL PRIMARY KEY,
    priority          VARCHAR(5)  NOT NULL, -- 'P1', 'P2', 'P3'
    opened_at         TIMESTAMP   NOT NULL,
    first_response_at TIMESTAMP   NULL,
    resolved_at       TIMESTAMP   NULL
);

INSERT INTO support_tickets (ticket_id, priority, opened_at, first_response_at, resolved_at) VALUES
(401, 'P1', '2025-02-28 23:50:00', '2025-03-01 00:10:00', '2025-03-01 01:30:00'),
(402, 'P1', '2025-03-01 08:15:00', '2025-03-01 08:40:00', '2025-03-01 10:00:00'),
(403, 'P1', '2025-03-03 23:45:00', '2025-03-04 00:30:00', '2025-03-04 03:00:00'),
(404, 'P2', '2025-03-05 14:00:00', '2025-03-05 16:00:00', '2025-03-05 19:15:00'),
(405, 'P2', '2025-03-07 22:30:00', '2025-03-08 01:15:00', NULL),
(406, 'P3', '2025-03-10 09:00:00', '2025-03-10 15:30:00', '2025-03-11 11:00:00'),
(407, 'P1', '2025-03-12 11:20:00', NULL,                  NULL),
(408, 'P3', '2025-03-15 18:00:00', '2025-03-16 03:00:00', '2025-03-16 08:00:00'),
(409, 'P2', '2025-03-20 10:10:00', '2025-03-20 12:11:00', '2025-03-20 14:00:00'),
(410, 'P1', '2025-03-31 23:40:00', '2025-04-01 00:05:00', '2025-04-01 02:00:00'),
(411, 'P3', '2025-03-31 23:55:00', NULL,                  NULL),
(412, 'P2', '2025-04-01 00:05:00', '2025-04-01 00:50:00', '2025-04-01 03:00:00');`,
      outputGrain: "1 row per ticket opened in March 2025 (10 rows). Ordered by opened_at ASC, ticket_id ASC.",
      outputSchema: [
        { col: "ticket_id", type: "INT", rule: "Ticket identifier" },
        { col: "priority", type: "VARCHAR(5)", rule: "'P1', 'P2', or 'P3'" },
        { col: "response_minutes", type: "INT (nullable)", rule: "Whole minutes from opened_at to first_response_at" },
        { col: "sla_target_min", type: "INT", rule: "30 (P1), 120 (P2), or 480 (P3)" },
        { col: "sla_status", type: "VARCHAR(16)", rule: "'MET', 'BREACHED', or 'UNACKNOWLEDGED'" },
        { col: "is_same_utc_day", type: "INT (nullable)", rule: "1 if same UTC date, 0 if crossed midnight, NULL if unacknowledged" }
      ],
      expectedResult: {
        title: "Expected Output",
        cols: ["ticket_id", "priority", "response_minutes", "sla_target_min", "sla_status", "is_same_utc_day"],
        rows: [
          ["402", "P1", "25", "30", "MET", "1"],
          ["403", "P1", "45", "30", "BREACHED", "0"],
          ["404", "P2", "120", "120", "MET", "1"],
          ["405", "P2", "165", "120", "BREACHED", "0"],
          ["406", "P3", "390", "480", "MET", "1"],
          ["407", "P1", "NULL", "30", "UNACKNOWLEDGED", "NULL"],
          ["408", "P3", "540", "480", "BREACHED", "0"],
          ["409", "P2", "121", "120", "BREACHED", "1"],
          ["410", "P1", "25", "30", "MET", "0"],
          ["411", "P3", "NULL", "480", "UNACKNOWLEDGED", "NULL"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Why BETWEEN fails on March 31",
          body: "Writing opened_at BETWEEN '2025-03-01' AND '2025-03-31' silently treats the upper bound as '2025-03-31 00:00:00' and drops tickets 410 and 411. Always use >= '2025-03-01' AND < '2025-04-01'."
        },
        {
          title: "Hint 2 — Engine-specific timestamp differences",
          body: "Use DATEDIFF(MINUTE, opened_at, first_response_at) in SQL Server, EXTRACT(EPOCH FROM (first_response_at - opened_at)) / 60 in PostgreSQL/DuckDB, or ROUND((JULIANDAY(first_response_at) - JULIANDAY(opened_at)) * 1440) in SQLite. Compare CAST(opened_at AS DATE) = CAST(first_response_at AS DATE) for same-day detection."
        }
      ]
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
      datasetMode: "inline",
      datasetLabel: "Inline SQL (11 rows)",
      statement: "Vendor catalog feeds arrive with inconsistent whitespace, mixed casing, optional market suffixes on SKUs, and non-numeric placeholder prices ('N/A', 'TBD', empty strings). Write a staging query that normalizes every row without raising a conversion error.",
      constraints: [
        "Trim leading and trailing spaces from raw_sku and vendor_email before splitting.",
        "raw_sku has either 3 hyphen-delimited segments (DEPT-ITEM-MARKET) or 2 segments (DEPT-ITEM). Uppercase dept_code and market_code; default missing market_code to 'UNSPECIFIED'.",
        "email_domain must be the lowercased substring strictly after '@'.",
        "unit_price must strip '$', ',', and whitespace, then cast to DECIMAL(10,2). Non-numeric values ('N/A', 'TBD', '') must return NULL without error.",
        "Order results by row_id ASC."
      ],
      inlineSqlLabel: "ANSI SQL Seed (raw_vendor_items: 11 rows)",
      inlineSql: `CREATE TABLE raw_vendor_items (
    row_id         INT          NOT NULL PRIMARY KEY,
    raw_sku        VARCHAR(50)  NOT NULL,
    vendor_email   VARCHAR(100) NOT NULL,
    raw_price_text VARCHAR(30)  NULL
);

INSERT INTO raw_vendor_items (row_id, raw_sku, vendor_email, raw_price_text) VALUES
(1,  '  elec-4092-us ', '  Ops@NorthStar.IO ',       '$1,249.50'),
(2,  'HOME-0081-ca',    'sales@maplehome.ca',        ' 89.00 '),
(3,  'app-7710',        'Catalog@WearCraft.COM',     '$42.99'),
(4,  '  TOOL-3318-gb',  'support@anvil-uk.co.uk ',   '$15,400.00'),
(5,  'elec-9004-DE ',   '  orders@VoltWerk.de',      'N/A'),
(6,  'BOOK-1120',       'desk@PaperTrail.org  ',     '18.50'),
(7,  '  home-5501-jp ', 'HELP@KOTO.JP',              ''),
(8,  'AUDIO-6240-us',   'billing@soundlab.io',       '$320'),
(9,  'app-0409-au  ',   '  team@SouthernHem.com.au', ' $1,050.25 '),
(10, 'TOOL-8821',       'vendor@ironworks.net',      'TBD'),
(11, '  ELEC-1005-ca ', 'returns@NorthStar.IO',      '$0.99');`,
      outputGrain: "1 row per raw_vendor_items row (11 rows). Ordered by row_id ASC.",
      outputSchema: [
        { col: "row_id", type: "INT", rule: "Source row identifier" },
        { col: "dept_code", type: "VARCHAR", rule: "Uppercase first SKU segment before first '-'" },
        { col: "item_code", type: "VARCHAR", rule: "Second SKU segment (4-digit code)" },
        { col: "market_code", type: "VARCHAR", rule: "Uppercase third segment, or 'UNSPECIFIED' when absent" },
        { col: "email_domain", type: "VARCHAR", rule: "Lowercased domain strictly after '@'" },
        { col: "unit_price", type: "DECIMAL(10,2) (nullable)", rule: "Parsed numeric price or NULL if invalid/empty" }
      ],
      expectedResult: {
        title: "Expected Output",
        cols: ["row_id", "dept_code", "item_code", "market_code", "email_domain", "unit_price"],
        rows: [
          ["1", "ELEC", "4092", "US", "northstar.io", "1249.50"],
          ["2", "HOME", "0081", "CA", "maplehome.ca", "89.00"],
          ["3", "APP", "7710", "UNSPECIFIED", "wearcraft.com", "42.99"],
          ["4", "TOOL", "3318", "GB", "anvil-uk.co.uk", "15400.00"],
          ["5", "ELEC", "9004", "DE", "voltwerk.de", "NULL"],
          ["6", "BOOK", "1120", "UNSPECIFIED", "papertrail.org", "18.50"],
          ["7", "HOME", "5501", "JP", "koto.jp", "NULL"],
          ["8", "AUDIO", "6240", "US", "soundlab.io", "320.00"],
          ["9", "APP", "0409", "AU", "southernhem.com.au", "1050.25"],
          ["10", "TOOL", "8821", "UNSPECIFIED", "ironworks.net", "NULL"],
          ["11", "ELEC", "1005", "CA", "northstar.io", "0.99"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Stage the cleanup in a CTE first",
          body: "Normalize UPPER(TRIM(raw_sku)), LOWER(TRIM(vendor_email)), and REPLACE(REPLACE(TRIM(raw_price_text), '$', ''), ',', '') in a first CTE so your delimiter indexes are calculated once against clean strings."
        },
        {
          title: "Hint 2 — Splitting 2-segment vs 3-segment SKUs",
          body: "Find the first hyphen (p1), take the remainder after p1, then search for a second hyphen (p2) inside that remainder. If p2 > 0, split into item_code and market_code; otherwise item_code is the whole remainder and market_code is 'UNSPECIFIED'."
        },
        {
          title: "Hint 3 — Safe numeric parsing across SQL dialects",
          body: "Use TRY_CAST(... AS DECIMAL(10,2)) in SQL Server/DuckDB, or guard with a regex/CASE check before CAST in PostgreSQL/SQLite so 'N/A', 'TBD', and '' resolve cleanly to NULL."
        }
      ]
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
      datasetMode: "download",
      datasetLabel: "saas_billing.sql",
      datasets: [
        { file: "datasets/saas_billing.sql", label: "Download saas_billing.sql", meta: "48 rows · 2 tables (customers: 14, invoices: 34)" }
      ],
      inputSchemas: [
        {
          name: "customers (14 rows)",
          cols: "customer_id INT PK, signup_date DATE, plan_tier VARCHAR(20)",
          note: "Signups span 2024-11, 2024-12, and 2025-01. Some customers never complete payment."
        },
        {
          name: "invoices (34 rows)",
          cols: "invoice_id INT PK, customer_id INT FK, billing_month DATE, amount_usd DECIMAL(10,2), invoice_status VARCHAR(10)",
          note: "invoice_status is 'PAID', 'FAILED', or 'VOID'. A customer may have multiple invoices (base plan + add-on) in the same billing_month."
        }
      ],
      statement: "Finance needs a monthly signup cohort retention report. Group customers by their signup calendar month (YYYY-MM), measure how many paid in their signup month (month 0) and the immediately following calendar month (month 1), compute the month-1 retention rate over the full signup cohort, and sum all paid revenue generated in those first two months.",
      constraints: [
        "cohort_customers counts all distinct customers who signed up in cohort_month, including customers with zero PAID invoices.",
        "Consider ONLY invoices where invoice_status = 'PAID' (exclude 'FAILED' and 'VOID').",
        "month0_paid_customers = distinct cohort customers with >= 1 PAID invoice in their signup month.",
        "month1_paid_customers = distinct cohort customers with >= 1 PAID invoice in signup_month + 1 calendar month (must handle 2024-12 -> 2025-01 accurately).",
        "month1_retention_pct = ROUND(month1_paid_customers * 100.0 / cohort_customers, 1).",
        "paid_revenue_60d = total PAID amount_usd for that cohort across month 0 and month 1 combined (exclude month 2+ renewals).",
        "Order by cohort_month ASC."
      ],
      outputGrain: "1 row per signup cohort_month (YYYY-MM). Ordered by cohort_month ASC.",
      outputSchema: [
        { col: "cohort_month", type: "CHAR(7)", rule: "Signup month formatted as YYYY-MM" },
        { col: "cohort_customers", type: "INT", rule: "Distinct signups in that month" },
        { col: "month0_paid_customers", type: "INT", rule: "Distinct customers with a PAID invoice in month 0" },
        { col: "month1_paid_customers", type: "INT", rule: "Distinct customers with a PAID invoice in month 1" },
        { col: "month1_retention_pct", type: "DECIMAL(5,1)", rule: "month1_paid_customers / cohort_customers * 100, 1 decimal" },
        { col: "paid_revenue_60d", type: "DECIMAL(10,2)", rule: "Sum of PAID invoices in month 0 and month 1 only" }
      ],
      expectedResult: {
        title: "Expected Output",
        cols: ["cohort_month", "cohort_customers", "month0_paid_customers", "month1_paid_customers", "month1_retention_pct", "paid_revenue_60d"],
        rows: [
          ["2024-11", "5", "4", "3", "60.0", "1443.00"],
          ["2024-12", "4", "3", "3", "75.0", "1719.00"],
          ["2025-01", "5", "4", "3", "60.0", "1693.00"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Preventing customer count inflation",
          body: "Customer 2 has two PAID invoices in 2024-11 and Customer 9 has two PAID invoices in 2025-01. Joining customers to invoices multiplies rows, so COUNT(DISTINCT c.customer_id) is required for cohort_customers, month0_paid_customers, and month1_paid_customers."
        },
        {
          title: "Hint 2 — Clean year-boundary month offsets",
          body: "Normalize each customer's signup_date to the first of the month (m0) and compute m1 = m0 + 1 month using native calendar functions (DATEADD(MONTH, 1, m0), m0 + INTERVAL '1 month', or DATE(m0, '+1 month')). Compare i.billing_month directly against m0 and m1."
        },
        {
          title: "Hint 3 — Conditional DISTINCT counts",
          body: "Use COUNT(DISTINCT CASE WHEN i.billing_month = c.m1 THEN c.customer_id END) so customers who only paid in month 0 or reactivated in month 2 (like Customer 2 in 2025-01) do not inflate month-1 metrics."
        }
      ]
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
      datasetMode: "download",
      datasetLabel: "3 raw CSVs (46 rows)",
      datasets: [
        { file: "datasets/raw_customers.csv", label: "Download raw_customers.csv", meta: "10 rows" },
        { file: "datasets/raw_products.csv", label: "Download raw_products.csv", meta: "8 rows" },
        { file: "datasets/raw_orders.csv", label: "Download raw_orders.csv", meta: "28 rows" }
      ],
      inputSchemas: [
        {
          name: "raw_customers.csv (10 rows)",
          cols: "customer_id, full_name, email, country, updated_at",
          note: "Contains duplicate customer_ids with newer updated_at snapshots (C-101, C-104), mixed-case emails with whitespace, mixed-case country codes, and an earlier blank country."
        },
        {
          name: "raw_products.csv (8 rows)",
          cols: "sku, product_name, category, unit_cost_raw, updated_at",
          note: "Contains a product rename + category change + cost update for SKU-200 on 2025-02-01 and '$'-formatted unit_cost_raw strings."
        },
        {
          name: "raw_orders.csv (28 rows)",
          cols: "order_id, line_number, customer_id, sku, order_date, qty, unit_price_raw, discount_usd, order_status, ingested_at",
          note: "Contains duplicate webhook retries for identical (order_id, line_number) pairs, mixed date formats (YYYY-MM-DD and YYYY/MM/DD), COMPLETED/CANCELLED/RETURNED statuses, and 1 line (ORD-5008) referencing SKU-999 not present in raw_products.csv."
        }
      ],
      statement: "A retail team dumps three raw CSV extracts nightly from its storefront and ERP into landing storage. Analysts currently query the raw files directly, causing double-counted revenue from retry duplicates, dropped orders when new SKUs arrive before the product sync, and inconsistent country rollups. Design and implement a reproducible ETL pipeline in your local toolset (SQL, dbt, DuckDB, Python, or Spark) that cleans the extracts through a staging layer and loads a Kimball star schema.",
      constraints: [
        "Staging (stg_*): trim strings, normalize emails to lowercase, uppercase country codes (defaulting blank to 'UNKNOWN'), standardize order_date to ISO YYYY-MM-DD, strip '$' from currency fields into DECIMAL(10,2), and deduplicate each source deterministically.",
        "dim_customer: Type 1 dimension at grain 1 row per customer_id, keeping the record with the latest updated_at.",
        "dim_product: Type 1 dimension at grain 1 row per sku (latest updated_at), PLUS a reserved Unknown Member row (product_sk = -1, sku = 'UNKNOWN', unit_cost = 0.00) so late-arriving fact rows never lose referential integrity.",
        "dim_date: calendar dimension covering at least February 2025 with integer surrogate key date_sk (YYYYMMDD).",
        "fct_order_lines: transaction fact at grain 1 row per unique (order_id, line_number), deduplicated by retaining earliest ingested_at. Preserve COMPLETED, CANCELLED, and RETURNED statuses so downstream finance and ops metrics reconcile cleanly.",
        "Route any order line whose sku is missing from dim_product to product_sk = -1 rather than dropping the fact row."
      ],
      outputGrain: "4 target warehouse tables: dim_customer (1 row/customer_id), dim_product (1 row/sku + Unknown Member), dim_date (1 row/day), fct_order_lines (1 row per unique order_id + line_number).",
      outputSchema: [
        { col: "dim_customer", type: "Dimension (SCD1)", rule: "PK customer_sk, natural key customer_id (unique, not null), full_name, email, country_code" },
        { col: "dim_product", type: "Dimension (SCD1)", rule: "PK product_sk (with -1 Unknown Member), natural key sku (unique, not null), product_name, category, unit_cost" },
        { col: "dim_date", type: "Conformed Dim", rule: "PK date_sk (YYYYMMDD), full_date, year_num, month_num, day_of_week" },
        { col: "fct_order_lines", type: "Transaction Fact", rule: "Grain: (order_id, line_number). FKs customer_sk, product_sk, order_date_sk; measures qty, gross_amount, discount_usd, net_amount, cost_amount, gross_margin; degenerate order_id, order_status" }
      ],
      expectedResult: {
        title: "Reconciliation Checkpoints (Verify Your Local ETL Output)",
        cols: ["Checkpoint", "Target Table / Scope", "Expected Value"],
        rows: [
          ["Deduplicated customers", "dim_customer row count", "8 rows"],
          ["Deduplicated products + Unknown Member", "dim_product row count", "8 rows (7 catalog + 1 Unknown)"],
          ["Deduplicated order lines", "fct_order_lines row count", "25 rows (3 retry duplicates removed)"],
          ["Status breakdown", "fct_order_lines by order_status", "22 COMPLETED, 2 CANCELLED, 1 RETURNED"],
          ["Late-arriving SKU lines", "fct_order_lines where product_sk = -1", "1 row (ORD-5008, SKU-999)"],
          ["Completed gross revenue", "SUM(gross_amount) WHERE COMPLETED", "3983.00"],
          ["Completed net revenue", "SUM(net_amount) WHERE COMPLETED", "3811.00"],
          ["Completed known product cost", "SUM(cost_amount) WHERE COMPLETED", "1605.00"],
          ["Completed gross margin", "SUM(net_amount - cost_amount) WHERE COMPLETED", "2206.00"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Window functions for deterministic deduplication",
          body: "Rank raw_customers and raw_products with ROW_NUMBER() OVER (PARTITION BY natural_key ORDER BY updated_at DESC) = 1. For raw_orders, deduplicate on (order_id, line_number) ordered by ingested_at ASC so the original event wins."
        },
        {
          title: "Hint 2 — Preserving late-arriving facts",
          body: "LEFT JOIN stg_orders to dim_product on sku, then coalesce missing keys with COALESCE(dp.product_sk, -1) and COALESCE(dp.unit_cost, 0.00). Never INNER JOIN facts to dimensions during ETL load if late arrivals are possible."
        },
        {
          title: "Hint 3 — Separate raw-to-fact reconciliation test",
          body: "After loading fct_order_lines, write an audit query verifying zero NULL foreign keys, zero duplicate (order_id, line_number) keys, and exact dollar parity against deduplicated stg_orders."
        }
      ]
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
      datasetMode: "download",
      datasetLabel: "raw_billing_events.csv",
      datasets: [
        { file: "datasets/raw_billing_events.csv", label: "Download raw_billing_events.csv", meta: "32 raw event rows across 10 accounts (Jan–Apr 2025)" }
      ],
      inputSchemas: [
        {
          name: "raw_billing_events.csv (32 rows)",
          cols: "event_id, account_id, event_type, plan_tier, monthly_price_usd, event_ts, ingested_at",
          note: "event_type values: account_created, plan_upgraded, plan_downgraded, account_cancelled, account_reactivated. Contains 4 duplicate event_id deliveries with later ingested_at timestamps, multiple plan changes within a single month (ACC-07 in March), and cancel-then-reactivate lifecycles (ACC-04, ACC-05)."
        }
      ],
      statement: "Your billing service emits at-least-once webhook events into raw_billing_events.csv whenever an account signs up, upgrades, downgrades, cancels, or reactivates. Leadership needs historical point-in-time account state plus a monthly recurring revenue (MRR) movement table for January through April 2025. Build a layered ETL pipeline (`raw` -> `stg_billing_events` -> `dim_account_history` -> `fct_mrr_monthly`) that reconstructs exact state intervals and month-end MRR snapshots.",
      constraints: [
        "stg_billing_events: deduplicate strictly by event_id retaining the earliest ingested_at timestamp. Always derive timeline ordering from business event_ts (not ingested_at).",
        "dim_account_history (SCD Type 2): 1 row per account state interval. Set valid_from_ts = event_ts, valid_to_ts = next event_ts for that account (NULL for the latest state), is_current = 1 when valid_to_ts IS NULL, and account_status = 'CANCELLED' for account_cancelled events else 'ACTIVE'.",
        "fct_mrr_monthly (Periodic Snapshot Fact): evaluate account state as of month-end 23:59:59Z for 2025-01-31, 2025-02-28, 2025-03-31, and 2025-04-30 using half-open interval matching: valid_from_ts <= month_end_ts AND (valid_to_ts IS NULL OR month_end_ts < valid_to_ts).",
        "active_mrr_usd is monthly_price_usd when account_status = 'ACTIVE', else 0.00.",
        "Classify each account's month-over-month movement_type relative to its prior month-end active_mrr_usd: NEW (no prior snapshot and mrr > 0), EXPANSION (mrr > prev > 0), CONTRACTION (0 < mrr < prev), RETAINED (mrr = prev > 0), CHURN (prev > 0 and mrr = 0), REACTIVATION (prev = 0 and mrr > 0), INACTIVE (prev = 0 and mrr = 0)."
      ],
      outputGrain: "stg_billing_events (1 row/event_id), dim_account_history (1 row/account state interval), fct_mrr_monthly (1 row per month_end_date x seen account_id).",
      outputSchema: [
        { col: "stg_billing_events", type: "Staging", rule: "PK event_id (unique, not null), account_id, event_type, plan_tier, monthly_price_usd, event_ts, ingested_at" },
        { col: "dim_account_history", type: "Dimension (SCD2)", rule: "PK account_sk, account_id, plan_tier, monthly_price_usd, account_status, valid_from_ts, valid_to_ts (nullable), is_current" },
        { col: "fct_mrr_monthly", type: "Periodic Snapshot Fact", rule: "Grain: (month_end_date, account_id). FK account_sk, active_mrr_usd, prior_mrr_usd, mrr_delta_usd, movement_type" }
      ],
      expectedResult: {
        title: "Reconciliation Checkpoints (Verify Your Local ETL Output)",
        cols: ["Checkpoint", "Target Table / Month", "Expected Value"],
        rows: [
          ["Deduplicated webhook events", "stg_billing_events row count", "28 rows (4 duplicate deliveries removed)"],
          ["SCD2 state intervals", "dim_account_history row count", "28 rows (10 current, 7 currently ACTIVE)"],
          ["2025-01-31 snapshot", "fct_mrr_monthly (Jan 2025)", "5 active accounts · 1000.00 MRR (5 NEW)"],
          ["2025-02-28 snapshot", "fct_mrr_monthly (Feb 2025)", "5 active accounts · 1000.00 MRR (2 NEW, 1 EXPANSION, 1 CONTRACTION, 1 RETAINED, 2 CHURN)"],
          ["2025-03-31 snapshot", "fct_mrr_monthly (Mar 2025)", "6 active accounts · 1050.00 MRR (2 NEW, 1 EXPANSION, 1 CONTRACTION, 2 RETAINED, 1 CHURN, 2 INACTIVE)"],
          ["2025-04-30 snapshot", "fct_mrr_monthly (Apr 2025)", "7 active accounts · 1650.00 MRR (1 NEW, 2 EXPANSION, 1 CONTRACTION, 1 RETAINED, 2 REACTIVATION, 2 CHURN, 1 INACTIVE)"]
        ]
      },
      hints: [
        {
          title: "Hint 1 — Constructing non-overlapping SCD2 intervals",
          body: "After deduplicating on event_id, compute LEAD(event_ts) OVER (PARTITION BY account_id ORDER BY event_ts ASC) AS valid_to_ts. Using half-open matching (valid_from_ts <= T AND (valid_to_ts IS NULL OR T < valid_to_ts)) guarantees zero gaps and zero double-matches at boundary timestamps."
        },
        {
          title: "Hint 2 — Mid-month round-trips resolve automatically",
          body: "In March 2025, ACC-07 upgrades from Growth (150) to Enterprise (500) on Mar 14 and downgrades back to Growth (150) on Mar 20. Evaluating month-end state as of 2025-03-31T23:59:59Z selects the Mar 20 interval cleanly, so March nets out as RETAINED at 150.00."
        },
        {
          title: "Hint 3 — Computing MRR movement with LAG",
          body: "Once you have one row per (month_end_date, account_id) from the month-spine as-of join, compute prior_mrr_usd = LAG(active_mrr_usd) OVER (PARTITION BY account_id ORDER BY month_end_date ASC). A NULL prior_mrr_usd indicates the account's first month on the platform (NEW)."
        }
      ]
    }
  ];

  window.LM_PRACTICE = {
    storageKey: "xenon_practice_v1",
    problems: PROBLEMS
  };
})();

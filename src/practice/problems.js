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
      statement: "Operations needs a March fulfillment ledger covering **every active account** in `accounts`. For each active customer, report how many shipments were successfully delivered and the total delivered revenue. Active accounts with *no delivered shipments at all*—whether they had zero orders or only cancelled and in-transit shipments—must still appear in the ledger with zero counts and zero revenue.",
      constraints: [
        "Include only **active accounts** (`is_active` is `1`); exclude inactive legacy accounts.",
        "Count and total only shipments whose `status` is `DELIVERED`, ignoring `CANCELLED` and `IN_TRANSIT` records.",
        "Active accounts with no delivered shipments must display `0` for `delivered_shipments` and `0.00` for `delivered_revenue` rather than blank or `NULL` values.",
        "Sort the report from **highest to lowest** `delivered_revenue`, breaking ties by `account_id` in ascending order."
      ],
      inlineSqlLabel: "ANSI SQL Seed (accounts: 5 rows, shipments: 9 rows)",
      inputSchemas: [
        {
          name: "accounts (5 rows)",
          note: "Customer master table containing both active (`1`) and inactive (`0`) B2B accounts.",
          columns: [
            { name: "account_id", type: "INT (PK)", desc: "Unique account identifier" },
            { name: "company_name", type: "VARCHAR(60)", desc: "Account display name" },
            { name: "region", type: "VARCHAR(20)", desc: "Assigned sales region (`West`, `East`, `South`)" },
            { name: "is_active", type: "INT", desc: "Active flag: `1` = active, `0` = inactive" }
          ]
        },
        {
          name: "shipments (9 rows)",
          note: "March shipment log linked to `accounts.account_id`. Includes delivered, in-transit, and cancelled shipments.",
          columns: [
            { name: "shipment_id", type: "INT (PK)", desc: "Unique shipment identifier" },
            { name: "account_id", type: "INT (FK)", desc: "References `accounts.account_id`" },
            { name: "ship_date", type: "DATE", desc: "Shipment dispatch date" },
            { name: "status", type: "VARCHAR(20)", desc: "Lifecycle status: `DELIVERED`, `IN_TRANSIT`, or `CANCELLED`" },
            { name: "net_amount", type: "DECIMAL(10,2)", desc: "Net invoice value of the shipment in USD" }
          ]
        }
      ],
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
          note: "Point-of-sale transaction ledger across 3 stores and 6 categories. Both sales and returns store **positive** `gross_amount` and `cost_amount` values.",
          columns: [
            { name: "txn_id", type: "INT (PK)", desc: "Unique transaction identifier" },
            { name: "store_code", type: "VARCHAR(10)", desc: "Retail branch code (`NYC-01`, `CHI-02`, `AUS-03`)" },
            { name: "category", type: "VARCHAR(30)", desc: "Merchandising category name" },
            { name: "txn_type", type: "VARCHAR(10)", desc: "Transaction direction: `SALE` or `RETURN`" },
            { name: "gross_amount", type: "DECIMAL(10,2)", desc: "Positive gross dollar amount of the sale or return" },
            { name: "cost_amount", type: "DECIMAL(10,2)", desc: "Positive cost of goods associated with the transaction" },
            { name: "txn_date", type: "DATE", desc: "Transaction calendar date" }
          ]
        }
      ],
      statement: "Merchandising is auditing category profitability and return rates across all retail stores. In `pos_transactions`, *both* sales and returns are logged as **positive dollar amounts**, distinguished only by `txn_type`. Produce a category summary that nets out returns against sales and highlights the categories with the highest return rates.",
      constraints: [
        "Compute **net revenue** by subtracting total returned gross dollars from total sale gross dollars, and compute **net cost** the same way across `cost_amount`.",
        "Express **net margin** (`net_margin_pct`) as net profit as a percentage of net revenue, rounded to **two decimal places**.",
        "Express **return rate** (`return_rate_pct`) as returned gross dollars as a percentage of total sale gross dollars, rounded to **two decimal places**. Categories with zero returns must report `0.00`.",
        "Include only qualifying categories that recorded **at least 3 sales** and generated **at least 500.00** in net revenue.",
        "Sort from **highest to lowest** `return_rate_pct`, breaking ties alphabetically by `category`."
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
      statement: "Support leadership is auditing first-response service-level compliance for **all tickets opened during March 2025 (UTC)**. For each qualifying ticket in `support_tickets`, measure how many whole minutes elapsed before the first agent reply, determine whether the response met its priority target, and flag whether that reply happened on the *same UTC calendar day* the ticket was opened.",
      constraints: [
        "Include **every ticket opened in March 2025**, including late-night tickets opened minutes before midnight on March 31, while excluding February and April tickets.",
        "Apply first-response targets by priority: **30 minutes** for `P1`, **120 minutes** for `P2`, and **480 minutes** for `P3`.",
        "Calculate `response_minutes` as the whole-minute elapsed duration between `opened_at` and `first_response_at`, leaving it `NULL` when no response exists yet.",
        "Classify `sla_status` as `UNACKNOWLEDGED` when no first response has been logged, `BREACHED` when elapsed time *strictly exceeds* the priority target, and `MET` when the response arrives within or *exactly on* the target.",
        "Set `is_same_utc_day` to `1` if the ticket was opened and first answered on the same UTC date, `0` if the response crossed midnight into a later date, and `NULL` if unacknowledged.",
        "Sort chronologically by `opened_at`, breaking ties by `ticket_id` ascending."
      ],
      inlineSqlLabel: "ANSI SQL Seed (support_tickets: 12 rows)",
      inputSchemas: [
        {
          name: "support_tickets (12 rows)",
          note: "All timestamps are recorded in **UTC**. Includes tickets opened in late February, March, and early April, plus unacknowledged and midnight-crossing tickets.",
          columns: [
            { name: "ticket_id", type: "INT (PK)", desc: "Unique support ticket identifier" },
            { name: "priority", type: "VARCHAR(5)", desc: "Severity tier: `P1` (30m SLA), `P2` (120m SLA), or `P3` (480m SLA)" },
            { name: "opened_at", type: "TIMESTAMP", desc: "UTC timestamp when the ticket was created" },
            { name: "first_response_at", type: "TIMESTAMP (NULL)", desc: "UTC timestamp of first agent reply; `NULL` if still unacknowledged" },
            { name: "resolved_at", type: "TIMESTAMP (NULL)", desc: "UTC timestamp of resolution; `NULL` if still open" }
          ]
        }
      ],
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
      statement: "Catalog feeds from external vendors land in `raw_vendor_items` with extra whitespace, inconsistent letter casing, optional regional suffixes on SKU codes, and messy price text containing currency symbols, thousands commas, or placeholders like `N/A` and `TBD`. Build a staging projection that cleans every record *without failing on non-numeric prices*.",
      constraints: [
        "Strip leading and trailing whitespace from `raw_sku` and `vendor_email` before parsing.",
        "Split `raw_sku` on hyphens into `dept_code`, `item_code`, and `market_code`. Some SKUs include three parts (*department-item-market*) while others omit the market; uppercase both `dept_code` and `market_code`, and default missing markets to `UNSPECIFIED`.",
        "Extract `email_domain` as the **lowercased** domain portion appearing after the `@` symbol.",
        "Parse `unit_price` into a two-decimal numeric value after removing dollar signs, commas, and spaces. Any blank or non-numeric placeholder (`N/A`, `TBD`, or empty text) must safely resolve to `NULL`.",
        "Sort results by `row_id` in ascending order."
      ],
      inlineSqlLabel: "ANSI SQL Seed (raw_vendor_items: 11 rows)",
      inputSchemas: [
        {
          name: "raw_vendor_items (11 rows)",
          note: "Raw landing feed from third-party vendors with uncleaned whitespace, mixed case, optional SKU market suffixes, and non-numeric price placeholders.",
          columns: [
            { name: "row_id", type: "INT (PK)", desc: "Source feed row number" },
            { name: "raw_sku", type: "VARCHAR(50)", desc: "Hyphen-delimited SKU (`DEPT-ITEM-MARKET` or `DEPT-ITEM`) with inconsistent spaces and casing" },
            { name: "vendor_email", type: "VARCHAR(100)", desc: "Vendor contact email with inconsistent casing and surrounding whitespace" },
            { name: "raw_price_text", type: "VARCHAR(30) (NULL)", desc: "Unparsed price string (may contain `$`, commas, spaces, empty text, `N/A`, or `TBD`)" }
          ]
        }
      ],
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
          note: "Account signup directory spanning `2024-11`, `2024-12`, and `2025-01`. Some signed-up customers never complete payment.",
          columns: [
            { name: "customer_id", type: "INT (PK)", desc: "Unique customer identifier" },
            { name: "signup_date", type: "DATE", desc: "Calendar date the customer created their account" },
            { name: "plan_tier", type: "VARCHAR(20)", desc: "Initial subscription tier (`Starter`, `Growth`, `Enterprise`)" }
          ]
        },
        {
          name: "invoices (34 rows)",
          note: "Monthly subscription and add-on invoice ledger. A customer can have **multiple invoices** in the same `billing_month`.",
          columns: [
            { name: "invoice_id", type: "INT (PK)", desc: "Unique invoice identifier" },
            { name: "customer_id", type: "INT (FK)", desc: "References `customers.customer_id`" },
            { name: "billing_month", type: "DATE", desc: "First day of the billed calendar month (`YYYY-MM-01`)" },
            { name: "amount_usd", type: "DECIMAL(10,2)", desc: "Invoice amount in USD" },
            { name: "invoice_status", type: "VARCHAR(10)", desc: "Payment state: `PAID`, `FAILED`, or `VOID`" }
          ]
        }
      ],
      statement: "Finance tracks early subscription stickiness through a **monthly signup cohort** report. Group customers in `customers` by the calendar month they signed up, count how many converted to a paid invoice during their signup month (*month 0*) and renewed in the immediately following calendar month (*month 1*), and total the paid revenue each cohort generated across those first two months.",
      constraints: [
        "Count **every distinct customer** who signed up in each `cohort_month` (`YYYY-MM`) toward `cohort_customers`, even if they never completed a payment.",
        "Consider **only paid invoices** (`invoice_status` is `PAID`); exclude failed attempts (`FAILED`) and voided adjustments (`VOID`).",
        "A single customer may receive multiple paid invoices in the same month (such as a base plan plus an add-on). Count each customer **at most once** per month for `month0_paid_customers` and `month1_paid_customers`, while including *all* of their paid invoices in revenue.",
        "Align month 1 to the **immediately following calendar month**, cleanly crossing the year boundary from December 2024 into January 2025.",
        "Report `month1_retention_pct` as the share of the full signup cohort that paid in month 1, rounded to **one decimal place**.",
        "Sum `paid_revenue_60d` strictly across month 0 and month 1 combined, excluding renewals from month 2 or later, and sort chronologically by `cohort_month`."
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
          note: "Contains duplicate `customer_id` snapshots (`C-101`, `C-104`) with newer `updated_at` timestamps, mixed-case emails with extra spaces, mixed-case country codes, and an earlier blank country.",
          columns: [
            { name: "customer_id", type: "TEXT", desc: "Source customer identifier (non-unique in raw dump)" },
            { name: "full_name", type: "TEXT", desc: "Customer full name" },
            { name: "email", type: "TEXT", desc: "Uncleaned email address" },
            { name: "country", type: "TEXT (nullable)", desc: "2-letter country code (mixed case or blank)" },
            { name: "updated_at", type: "ISO-8601 UTC", desc: "Profile update timestamp used to pick latest snapshot" }
          ]
        },
        {
          name: "raw_products.csv (8 rows)",
          note: "Contains a product rename, category move, and unit cost update for `SKU-200` on `2025-02-01`, plus `$`-prefixed currency strings.",
          columns: [
            { name: "sku", type: "TEXT", desc: "Product SKU natural key (non-unique in raw dump)" },
            { name: "product_name", type: "TEXT", desc: "Catalog product title" },
            { name: "category", type: "TEXT", desc: "Product category name" },
            { name: "unit_cost_raw", type: "TEXT", desc: "Dollar-formatted unit cost (for example `$48.50`)" },
            { name: "updated_at", type: "ISO-8601 UTC", desc: "Catalog revision timestamp" }
          ]
        },
        {
          name: "raw_orders.csv (28 rows)",
          note: "Contains 3 duplicate webhook retries on identical `(order_id, line_number)` keys, mixed `YYYY-MM-DD` / `YYYY/MM/DD` dates, and 1 line (`ORD-5008`) referencing uncatalogued `SKU-999`.",
          columns: [
            { name: "order_id", type: "TEXT", desc: "Order header identifier" },
            { name: "line_number", type: "INT", desc: "Line sequence within the order" },
            { name: "customer_id", type: "TEXT", desc: "Natural key referencing `raw_customers.csv`" },
            { name: "sku", type: "TEXT", desc: "Natural key referencing `raw_products.csv` (may be late-arriving)" },
            { name: "order_date", type: "TEXT", desc: "Order date string with mixed `-` and `/` separators" },
            { name: "qty", type: "INT", desc: "Units ordered on the line" },
            { name: "unit_price_raw", type: "TEXT", desc: "Dollar-formatted unit selling price" },
            { name: "discount_usd", type: "DECIMAL(10,2)", desc: "Line-level discount amount in USD" },
            { name: "order_status", type: "TEXT", desc: "`COMPLETED`, `CANCELLED`, or `RETURNED`" },
            { name: "ingested_at", type: "ISO-8601 UTC", desc: "Landing arrival timestamp used to retain earliest delivery" }
          ]
        }
      ],
      statement: "A retail team lands three raw CSV dumps nightly from its storefront and ERP (`raw_customers.csv`, `raw_products.csv`, and `raw_orders.csv`). Analysts currently query those raw extracts directly, which causes **double-counted revenue** from duplicate webhook retries, **vanishing orders** whenever a new SKU sells before the nightly product sync finishes, and inconsistent regional rollups. Design and build a reproducible ETL pipeline in your local stack (*SQL, dbt, DuckDB, Python, or Spark*) that cleans all three sources through a staging layer and loads a **Kimball star schema**.",
      constraints: [
        "**Staging cleanup**: Trim whitespace, lowercase customer emails, uppercase country codes (defaulting blanks to `UNKNOWN`), unify mixed order date formats to ISO `YYYY-MM-DD`, and parse currency text into clean two-decimal numbers.",
        "**Customer dimension (`dim_customer`)**: Maintain one current record per `customer_id`, keeping the *most recently updated* profile whenever duplicate customer snapshots appear.",
        "**Product dimension (`dim_product`)**: Maintain one current record per `sku` (latest update wins), and seed a dedicated **Unknown Member** row (`product_sk` of `-1`, `sku` of `UNKNOWN`, zero unit cost) so orders referencing uncatalogued SKUs never break referential integrity.",
        "**Date dimension (`dim_date`)**: Provide a calendar table covering at least February 2025 keyed by an integer `YYYYMMDD` surrogate key.",
        "**Order line fact (`fct_order_lines`)**: Store one row per unique order line (`order_id` + `line_number`), deduplicating webhook retries by keeping the *earliest ingested* record. Retain `COMPLETED`, `CANCELLED`, and `RETURNED` lines so finance and operations reconcile to the same source of truth.",
        "**Late-arriving SKUs**: Route any order line whose `sku` is absent from `dim_product` to the Unknown Member (`-1`) rather than dropping the sale."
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
          note: "Append-only webhook log across 10 accounts (Jan–Apr 2025). Contains **4 duplicate `event_id` deliveries**, mid-month upgrade/downgrade round-trips (`ACC-07`), and cancel-then-reactivate lifecycles (`ACC-04`, `ACC-05`).",
          columns: [
            { name: "event_id", type: "TEXT", desc: "Webhook event identifier (duplicates share the same `event_id`)" },
            { name: "account_id", type: "TEXT", desc: "Customer account identifier (`ACC-01`..`ACC-10`)" },
            { name: "event_type", type: "TEXT", desc: "`account_created`, `plan_upgraded`, `plan_downgraded`, `account_cancelled`, or `account_reactivated`" },
            { name: "plan_tier", type: "TEXT", desc: "Subscription tier associated with the event (`Starter`, `Growth`, `Enterprise`)" },
            { name: "monthly_price_usd", type: "DECIMAL(10,2)", desc: "Monthly subscription rate after the event (`0.00` on cancellation)" },
            { name: "event_ts", type: "ISO-8601 UTC", desc: "Business timestamp when the subscription state changed" },
            { name: "ingested_at", type: "ISO-8601 UTC", desc: "Webhook landing timestamp (later values indicate retry duplicates)" }
          ]
        }
      ],
      statement: "Your billing service appends subscription lifecycle webhooks into `raw_billing_events.csv` whenever an account signs up, upgrades, downgrades, cancels, or reactivates. Because webhook delivery is *at-least-once*, the raw stream contains duplicate event deliveries, mid-month plan round-trips, and accounts that churn and later return. Build a layered ETL pipeline (`raw` -> `stg_billing_events` -> `dim_account_history` -> `fct_mrr_monthly`) that reconstructs **point-in-time account history** and produces **month-end recurring revenue (MRR) snapshots** for January through April 2025.",
      constraints: [
        "**Staging (`stg_billing_events`)**: Remove duplicate webhook deliveries by `event_id`, retaining the *earliest ingested* record. Always order an account's lifecycle strictly by its business timestamp (`event_ts`), not arrival time.",
        "**Account history (`dim_account_history`, SCD Type 2)**: Represent each account state as a non-overlapping validity interval starting at `event_ts` and ending when the account's next event occurs (open-ended for the current state). Flag current rows with `is_current`, and mark cancellation states as `CANCELLED` while all other lifecycle states remain `ACTIVE`.",
        "**Monthly MRR snapshot (`fct_mrr_monthly`)**: Evaluate every seen account's active state as of **month-end (`23:59:59Z`)** for January, February, March, and April 2025, counting `monthly_price_usd` as `active_mrr_usd` only while the account is `ACTIVE` (otherwise `0.00`).",
        "**MRR movement classification**: Compare each account's month-end MRR to its prior month-end snapshot and classify the change as `NEW` (first active month), `EXPANSION` (higher active MRR), `CONTRACTION` (lower but still active MRR), `RETAINED` (unchanged active MRR), `CHURN` (dropped to zero), `REACTIVATION` (returned from zero to active), or `INACTIVE` (remained at zero)."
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

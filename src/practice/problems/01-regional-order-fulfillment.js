window.LM_PRACTICE.register({
  id: "regional-order-fulfillment",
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
});

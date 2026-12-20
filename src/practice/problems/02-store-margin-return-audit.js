window.LM_PRACTICE.register({
  id: "store-margin-return-audit",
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
});

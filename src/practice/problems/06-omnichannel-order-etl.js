window.LM_PRACTICE.register({
  id: "omnichannel-order-etl",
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
});

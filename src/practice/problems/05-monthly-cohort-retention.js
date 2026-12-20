window.LM_PRACTICE.register({
  id: "monthly-cohort-retention",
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
});

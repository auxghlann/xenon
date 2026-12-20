window.LM_PRACTICE.register({
  id: "billing-webhook-scd2-etl",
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
});

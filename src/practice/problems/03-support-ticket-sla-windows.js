window.LM_PRACTICE.register({
  id: "support-ticket-sla-windows",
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
});

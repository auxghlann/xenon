# Plan: Rebuilding Xenon Learning Modules from Scratch

**Date**: 2026-12-21
**Status**: Active (T-SQL Modules 1-8 Complete)
**Scope**: `src/modules/tsql-fundamentals/` first, then `src/modules/fundamentals-of-data-engineering/`

## Core Shift
Stop mirroring textbook chapter order and prose density. Treat reference books strictly as **technical references and fact-checkers**, supplemented with Microsoft Learn docs, SQL Server engine internals, and production patterns. Build every module around how a beginner-to-intermediate developer learns to write, debug, and reason about queries.

## What We Keep vs. What We Replace
- **Keep**: Global `xenon` header and breadcrumbs, modular CSS (`src/assets/css/`), `.callout-hood`, `app.js`, `labs.js` and `animations.js` runners, `src/practice/`, and `scripts/audit.py`.
- **Replace**: Curriculum structure, lesson sequencing, prose, and chapter exercises inside `src/modules/tsql-fundamentals/` (then `src/modules/fundamentals-of-data-engineering/` once T-SQL sets the quality bar).

## Lesson Blueprint (8 to 14 min per lesson)
One focused concept per lesson, plain English balanced with real SQL/relational terms, zero em-dashes, zero AI filler, zero book citations, zero emojis:
1. **Plain Overview (`.lede`)**: 2 to 3 direct sentences stating what the topic is and what the lesson covers (no dramatic hooks or fictional stories).
2. **Mental Model + Focused Visual**: Include an inline SVG diagram or step-through animation (`[data-anim]`) showing how an operation transforms tables, rows, or columns whenever a visual genuinely clarifies the concept (do not force visuals onto sections that do not need them).
3. **Working SQL + Preview Tables**: Self-contained, copy-paste runnable SQL (mini-schema) with compact 4 to 5 row preview tables ending in a `...` continuation row (use full tables only for tiny exact query results). Keep core code comments focused on how the feature works rather than production lectures.
4. **Progressive Disclosures (`Go deeper`)**: Place production standards and best-practice rules in collapsible `Go deeper` disclosures (or the closing `Practical Take`). Save low-level SQL Server engine internals (plan cache, SARGability, physical Sort, hash/stream aggregates, spills) for their dedicated modules (Module 10) instead of dumping them into introductory lessons; use optional `Into the rabbit hole` disclosures only where prerequisites exist.
5. **Predict or Try**: Prediction cards and/or interactive labs so you reason before revealing the answer.
6. **Practical Take + Conclusion + Key Terms**: Close with a crisp `Practical Take` callout, a plain `Conclusion` bridging to the next lesson, and the collapsible `Key terms` definition card inside the Conclusion (not mid-body).
7. **Quick Check**: 2 targeted retrieval questions.

## Sample Schema Strategy
Standardize new lessons on a self-contained copy-paste `dbo.Customers` / `dbo.Orders` mini-schema so every query runs in any SQL Server instance (or Azure SQL / SQLite / DuckDB with minor syntax notes) without requiring external sample-database installs.

## T-SQL Curriculum (10 Modules)
| Module | Title | Status | Focus |
| :--- | :--- | :--- | :--- |
| **1** | **Querying Your First Table** | Complete (5 lessons) | Tables and rows, `SELECT`/`FROM`/`WHERE`/`ORDER BY`, aliases, `DISTINCT`, tiebreakers, self-contained `dbo.Orders`. (No premature 3VL, normalization, engine pipeline, or logical query processing.) |
| **2** | **Filtering, Expressions, and Conditional Logic** | Complete (6 lessons) | Compound `AND`/`OR`/`NOT` and precedence, `IN`/`BETWEEN`/`LIKE`, arithmetic & integer division, `GREATEST`/`LEAST`, `CASE`/`IIF`/`CHOOSE`, `TOP` and `OFFSET-FETCH`. |
| **3** | **Understanding NULL** | Complete (5 lessons) | Start with `WHERE region = NULL` returning 0 rows, 3VL, `IS NULL`, `COALESCE`/`ISNULL`, `IS [NOT] DISTINCT FROM`, `NULL` in `GROUP BY`/`ORDER BY`/`UNIQUE`/`CHECK`. |
| **4** | **Aggregating, Grouping, and Logical Query Processing** | Complete (6 lessons) | `COUNT(*)` vs. `COUNT(col)` vs. `COUNT(DISTINCT)`, `SUM`/`AVG`/`MIN`/`MAX` with `NULL`s, integer truncation in `AVG`, `GROUP BY`, `HAVING` vs. `WHERE`, conditional aggregation, `ROLLUP`/`CUBE`/`GROUPING SETS`, plus capstone **Logical Query Processing** (`FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> TOP/OFFSET-FETCH`) once learners know all single-table keywords. |
| **5** | **Working with Text and Dates** | Complete (7 lessons) | `VARCHAR`/`NVARCHAR`/UTF-8, collation, core string functions, `LIKE` & `ESCAPE`, `STRING_AGG`/`STRING_SPLIT`, modern date types, `'YYYYMMDD'` literals, half-open ranges, `DATEADD`/`DATEDIFF`/`DATETRUNC`, `AT TIME ZONE`, `GENERATE_SERIES`. |
| **6** | **Joining Tables and Cardinality** | Complete (6 lessons) | Keys and relationships, `INNER`/`LEFT`/`RIGHT`/`FULL`/`CROSS` joins, `ON` vs. `WHERE` trap, fan-out & double-counting, composite/non-equi/self joins, and Nested Loops, Hash Match, Merge Join. |
| **7** | **Subqueries, CTEs, and Reusable Logic** | Complete (7 lessons) | Scalar/multi-value/correlated subqueries, `EXISTS` vs. `IN`, `NOT IN` + `NULL` trap, derived tables, CTEs & recursive CTEs, `APPLY`, views, inline TVFs, set operators (`UNION`, `INTERSECT`, `EXCEPT`). |
| **8** | **Window Functions and Analytics** | Complete (7 lessons) | Isolated 3-step progression (`PARTITION BY`, `ORDER BY`, `ROWS` vs. `RANGE` frames), ranking, `LAG`/`LEAD`/`FIRST_VALUE`/`LAST_VALUE`, top-N/dedup/percent-of-total, keyset pagination, pivoting/unpivoting. |
| **9** | **Modifying Data, Transactions, and Concurrency** | Planned | `INSERT`/`UPDATE`/`DELETE`/`MERGE`/`OUTPUT`, constraints, `BEGIN TRAN`/`COMMIT`/`ROLLBACK`, ACID, locking/blocking, isolation levels (`RCSI`), deadlocks, `TRY...CATCH`. |
| **10** | **Indexes, Execution Plans, and Performance** | Planned | SQL Server compilation pipeline (`Parse` -> `Bind/Algebrizer` -> `Optimize` -> `Execute`, plan cache), clustered vs. nonclustered B-trees, key order & `INCLUDE`, SARGability, Seek vs. Scan vs. Key Lookup, sorts/spills/spools, statistics & cardinality estimation, reading real plans, optional Reference (dynamic SQL, temporal tables, `sys.*` metadata). |

## Execution Phases
1. **Phase 0**: Save this plan to `.spec/plans/`, update `.agents/AGENTS.md` prose & curriculum rules.
2. **Phase 1 (Vertical Slice)**: Build **Module 1 (Querying Your First Table)** from scratch using the self-contained mini-schema (replacing `src/modules/tsql-fundamentals/chapters/ch01/` in place).
3. **Phase 2 (Reading Check)**: Pause for learner review of Module 1's pacing, tone, and structure before building Modules 2 to 10.
4. **Phase 3 (Scale T-SQL)**: Build Modules 2 to 10 one or two modules per PR, replacing legacy chapters incrementally.
5. **Phase 4 (Data Engineering Track)**: Apply the same reference-only approach to `src/modules/fundamentals-of-data-engineering/`.

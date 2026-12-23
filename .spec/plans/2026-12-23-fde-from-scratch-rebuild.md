# Plan: Rebuilding Fundamentals of Data Engineering From Scratch

**Date**: 2026-12-23
**Status**: Active (Phase 1: Modules 1 and 2)
**Scope**: `src/modules/fundamentals-of-data-engineering/` (`ch01` to `ch10`), `src/assets/js/courses.js`, and `.spec/architecture.md`

## 1. Core Shift (11 Chapters to 10 Modules)
Replace the textbook-mirrored 11-chapter outline with a modern, vendor-neutral 10-module track anchored on **Meridian Commerce** (e-commerce + subscription platform). Treat reference books strictly as fact-checkers and integrate modern practices directly where engineers make decisions: open table formats (Apache Iceberg, Delta Lake), DuckDB/Polars alongside distributed Spark, declarative dbt-style DAGs, asset-aware orchestration, data contracts, semantic layers, FinOps, and AI/RAG/vector pipelines.

## 2. Lesson Blueprint
- **SQL-agnostic by default:** Refer to generic operational/OLTP databases, analytical warehouses, and standard SQL; when a concrete relational engine example is needed, default to **SQL Server** rather than PostgreSQL or MySQL.
- Plain 1 to 2 sentence `.lede` overview (zero dramatic hooks, zero em-dashes, zero book refs, zero authoring leaks).
- Concrete Meridian Commerce artifacts (JSON/Avro payloads, CDC logs, Parquet layouts, SQL/dbt snippets, YAML DAGs, SLA tables, IAM policies, cost math).
- Forward-building `.predict-box` (amber) placed **immediately before** the subsection that proves and unpacks it, using a **fresh non-Meridian scenario**.
- Inline theme-aware SVG `.diagram-figure` diagrams and upgraded `[data-anim]` / `[data-lab]` widgets.
- Tradeoff/decision matrices, `Go deeper` (teal), `Practical Take` (green), `Conclusion` + `Key terms` (slate), and novel-scenario `Quick Check` / `Knowledge Check` carousels mixing MCQ, `fill`, and FLIP-animated `reorder` items.

## 3. 10-Module Roadmap
| Module | Title | Lessons | Focus |
| :--- | :--- | :---: | :--- |
| **1** | **What Data Engineering Actually Is** | 5 (`4 + KC`) | Definition, lifecycle map, OLTP vs. OLAP, Type A/B roles & maturity, stakeholder boundaries. |
| **2** | **Data Systems Architecture and Tradeoffs** | 6 (`5 + KC`) | Coupling/reversibility, multi-tier & medallion patterns, Lambda/Kappa/Lakehouse/Mesh, tool evaluation & TCO, FinOps. |
| **3** | **Source Systems and Data Generation** | 6 (`5 + KC`) | OLTP/APIs/files/logs, CRUD vs. append-only logs, JSON/Avro/Protobuf, webhooks/queues/CDC, data contracts. |
| **4** | **Storage Formats, Engines, and Lakehouses** | 6 (`5 + KC`) | Object storage physics, row vs. columnar (Parquet/ORC), warehouses/lakes/Iceberg/Delta, compaction & tiers. |
| **5** | **Reliable Data Ingestion** | 6 (`5 + KC`) | Bounded vs. unbounded, batch/streaming/push/pull, incremental watermarks, idempotency/retries/DLQs, late data & backfills. |
| **6** | **Data Modeling for Analytics** | 6 (`5 + KC`) | 3NF vs. analytical modeling & grain, Kimball star schemas, SCD Types 1/2/3, Star vs. OBT vs. Data Vault, semantic layers. |
| **7** | **Transformation Pipelines and Processing Engines** | 6 (`5 + KC`) | ETL vs. ELT & medallion layers, SQL/dbt DAGs, Spark vs. DuckDB/Polars, streaming windows & watermarks. |
| **8** | **Orchestration, DataOps, and Observability** | 6 (`5 + KC`) | Task vs. asset-aware DAGs, Git/CI/CD/zero-downtime swaps, data quality contracts, observability & runbooks. |
| **9** | **Serving Data for BI, ML, and AI** | 6 (`5 + KC`) | Analytical serving & SLAs, Reverse ETL, ML feature stores & point-in-time joins, AI/RAG/vector pipelines. |
| **10** | **Security, Privacy, and Governance** | 5 (`4 + KC`) | Least privilege/IAM/RLS/masking, encryption/isolation/secrets, PII/GDPR in Iceberg/Parquet, lightweight governance. |

## 4. Execution Phases
1. **Phase 1 (Vertical Slice)**: Rebuild `ch01` (5 lessons) and `ch02` (6 lessons), clean em-dashes in `labs.js` and `animations.js`, update `courses.js` and `fde/index.html` (`totalChapters: 10`), verify with `audit.py` and Playwright.
2. **Phase 2**: Build Modules 3 to 5 (`ch03` to `ch05`) in parallel, integrate, verify.
3. **Phase 3**: Build Modules 6 to 8 (`ch06` to `ch08`) in parallel, integrate, verify.
4. **Phase 4**: Build Modules 9 to 10 (`ch09` to `ch10`) in parallel, finalize `courses.js` and `.spec/architecture.md`, verify.

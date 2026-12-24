# Plan: Adding the Dimensional Modeling Course to Xenon

**Date**: 2026-12-24
**Status**: Active (Phase 0 + Phase 1: Hub Scaffold + Modules 1 and 2)
**Scope**: `src/modules/dimensional-modeling/` (`ch01` to `ch16`), `src/index.html`, `src/assets/js/courses.js`, `scripts/audit.py`, and `.spec/architecture.md`

## Architecture
Two-tier 16-module curriculum (`storageKey: "dwt3e_progress_v1"`), SQL-agnostic by default with **SQL Server** DDL for concrete examples, zero book/author/page callbacks in UI:
- **Tier 1 (Modules 1 to 10): Core Concept Modules** anchored on **Northstar Retail & Subscriptions**.
- **Tier 2 (Modules 11 to 16): Applied Case Study Modules** introducing every domain-specific pattern (accounting/ragged hierarchies, CRM/HR cohorts & timespans, banking weighting factors & heterogeneous products, airlines/telecom segment-to-trip & time zones, healthcare/education 4 factless patterns & sparse EMR measure types, clickstream/insurance step dimensions & pay-in-advance facts).

All Predict cards, Quick Checks, and Knowledge Checks use fresh non-Northstar domains.

## Phases
1. **Phase 0**: Register course in `courses.js`, add card to `src/index.html`, create 16-module hub `src/modules/dimensional-modeling/index.html`, starter `animations.js` and `labs.js`, and extend `book_re` in `scripts/audit.py`.
2. **Phase 1 (Vertical Slice)**: Build `ch01` (5 lessons) and `ch02` (6 lessons). Verify with `audit.py`, SQLite, and Playwright.
3. **Phase 2**: Build Core Modules `ch03` to `ch06` in parallel.
4. **Phase 3**: Build Core Modules `ch07` to `ch10` in parallel.
5. **Phase 4**: Build Applied Case Study Modules `ch11` to `ch16` in parallel batches (`11` to `13`, then `14` to `16`), finalize `.spec/architecture.md`, verify.

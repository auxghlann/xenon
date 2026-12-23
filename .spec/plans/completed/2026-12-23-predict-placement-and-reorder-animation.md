# Plan: Predict Before Checking Placement & Draggable Reorder Animation

**Date**: 2026-12-23
**Status**: Completed (2026-12-23)
**Scope**: `src/modules/tsql-fundamentals/` (`ch01` to `ch08`), `src/modules/fundamentals-of-data-engineering/` (`ch01` to `ch02`), `src/assets/js/app.js`, `src/assets/css/assessments.css`, `src/assets/css/base.css`, `.agents/skills/learning-module-designer/`, and `scripts/audit.py`

## Problem Statement
1. Auditing all 47 `.predict-box` cards across both courses found 39 stranded before `Go deeper`, `Practical Take`, `Conclusion`, or `Quick Check`, 7 preceding an unrelated `<h2>`, and only 1 priming its target subsection (still reusing the worked lesson table).
2. Drag-to-reorder quiz items (`[data-quiz-type="reorder"]`) snapped instantaneously on drag, keyboard arrow movement, and reset.

## Changes Shipped
- **Skill rules & audit guard**: Locked forward-building `.predict-box` placement, novel-scenario non-duplicate rules, and reduced-motion-safe reorder animations into `.agents/skills/learning-module-designer/` (`SKILL.md`, `references/module-html-templates.md`, `references/quality-checklist.md`) and added a balanced-`<div>` stranded `.predict-box` check to `scripts/audit.py`.
- **FLIP drag-to-reorder animation**: Upgraded `initReorderCard` in `src/assets/js/app.js` with `flipAnimate`, pointer-following vertical tracking (`translate3d` + `scale(1.015)`), no-op `insertBefore` guard, `180ms` drop settle, keyboard/reset FLIP parity, and `prefers-reduced-motion: reduce` support. Added `--shadow-md` in `base.css`, `.is-dragging`/`.is-settling` styling and `.predict-box .quiz-table-wrap` inset alignment in `assessments.css`.
- **All 47 `.predict-box` cards fixed**:
  - `tsql-fundamentals` `ch01` to `ch03`: 12 cards moved before matching subsections with fresh tables (`dbo.Invoices`, `dbo.Listings`, `dbo.Staff`, `dbo.Sessions`, `dbo.Applicants`, `dbo.Readings`, `dbo.StoreTotals`, `dbo.TestScores`, `dbo.RaceResults`, `dbo.Contacts`, `dbo.Checkouts`, `dbo.Balances`).
  - `tsql-fundamentals` `ch04` to `ch06`: 16 cards placed before matching subsections with fresh tables (`dbo.Refunds`, `dbo.BranchMetrics`, `dbo.Calls`, `dbo.PartnerOrders`, `dbo.Invoices`, `dbo.PartCodes`, `dbo.Profiles`, `dbo.Vendors`, `dbo.Checkins`, `dbo.WebhookLogs`, `dbo.Instructors`/`dbo.Studios`, `dbo.CourseCatalog`/`dbo.Signups`, `dbo.Designers`/`dbo.Revisions`, `dbo.Parcels`/`dbo.ShippingTiers`, `dbo.ApiLogs`/`dbo.ClientEvents`).
  - `tsql-fundamentals` `ch07` to `ch08`: 12 cards placed before matching subsections with fresh tables (`dbo.Bids`/`dbo.ReservePrices`, `dbo.Depots`/`dbo.StockMoves`, `dbo.BuyerTotals`, `dbo.Users`/`dbo.Logins`, `dbo.OrdersLog`, `dbo.SetA..C`, `dbo.SalesReps`, `dbo.Deposits`, `dbo.RaceHeats`, `dbo.Temps`, `dbo.BranchScores`, `dbo.AuditEvents`).
  - `fundamentals-of-data-engineering` `ch01` to `ch02`: 7 cards aligned before matching subsections with fresh domain scenarios.

## Verification
- `python scripts/audit.py`: `AUDIT PASSED: 74 HTML files, 2 courses, 48 active units, 5 practice problems, 0 errors.`
- SQLite verification across runnable SQL predict scenarios.
- Playwright checks at `1440x900` and `375x812`: `0` console errors, `0px` horizontal overflow, `21px` `.predict-box .quiz-table-wrap` inset, verified FLIP keyboard swap, pointer drag `translate3d` + `scale(1.015)`, `is-settling` cleanup, and `Reset`.

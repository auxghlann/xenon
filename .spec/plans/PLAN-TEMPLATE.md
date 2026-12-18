# [Feature Name] Implementation Plan

**Goal:** [One sentence describing what this builds]
**Approach:** [2-3 sentences on architecture, conventions matched, and system boundaries]
**Spec References:** [Relevant `.spec/` paths, if present]

## Constraints
- [Project-wide constraints, compatibility floors, or non-goals — one line each]

## Edge Cases & Risks (Pinned to Tests)
- [Failure mode / boundary input -> expected behavior -> task/test covering it]

---

### Task 1: [Component / Change]
- **Files:** Create `...`, Modify `...`, Test `...`
- **Contract:** Consumes `[...]`; produces `[...]`
- **Verification:** [Concrete failing test to write first and exact passing criteria]

### Task 2: [Component / Change]
- **Files:** ...
- **Contract:** ...
- **Verification:** ...

---

## Execution Rules
- Track progress live via `update_steps` and execute continuously ("Rulings, Not Stalls").
- Record minor ambiguities as `Ruling: <decision> - <why> - <cost if wrong>`.
- Leave `git commit` / `git push` to explicit user confirmation or `/pr`.

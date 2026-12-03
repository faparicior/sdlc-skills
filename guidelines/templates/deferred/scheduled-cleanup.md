# Scheduled Cleanup: [Short Cleanup / Debt Title]

<!--
Use this template for concrete, already-decided cleanup work waiting on a sunset date, wave, or follow-up ticket
(temporary rollout code, dead code, observability gaps, test coverage gaps, or deferred doc cleanups).
For code/feature removals, feed this checklist directly into /decommission.
Remove HTML comments in the delivered file. Delete this file once executed.
-->

* **Raised:** YYYY-MM-DD ([origin PR / wave / audit])
* **Last verified:** YYYY-MM-DD — commit `[short-sha]`
* **Type:** Rollout Code | Dead Code | Test Coverage | Observability | Docs Cleanup
* **Trigger / Sunset Date:** `YYYY-MM-DD` *(or exact event, e.g. "30 days after go-live", "when Wave 7 starts")*
* **Severity:** Low | Medium ([cost of leaving it in place])
* **Ticket:** `[TICKET-ID]`
* **Affects:** `[Exact files, symbols, flags, tests, or docs]`
* **Related:** `[relative links to flows, BR-*, INV-*, proposals]`

---

## What to Clean Up

[What temporary code, dead branch, missing test, missing metric, or stale doc section exists and why it was deferred.]

## Execution / Removal Checklist

- [ ] Re-verify against `HEAD` that no new caller or dependency appeared
- [ ] [Concrete file/symbol/test/doc action 1]
- [ ] [Concrete file/symbol/test/doc action 2]
- [ ] Run build, unit/integration tests, ArchUnit, and leftover `grep` (use `/decommission` for code removals)
- [ ] Delete this file and remove its row from `deferred/README.md`

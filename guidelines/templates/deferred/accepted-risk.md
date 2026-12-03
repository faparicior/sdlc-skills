# Accepted Risk: [Short, Concrete Title]

<!--
Use this template ONLY when engineering understands the imperfection and consciously accepts it under today's volume/SLA.
Remove HTML comments in the delivered file. Delete this file once resolved (do not leave "✅ Resolved" files here).
-->

* **Raised:** YYYY-MM-DD ([context: PR / audit / review])
* **Last verified:** YYYY-MM-DD — commit `[short-sha]`
* **Severity:** Low | Medium | High ([1-line impact summary])
* **Revisit Trigger:** [Exact measurable condition that makes this unacceptable, e.g. "volume > 5x", "SLA tightens", "cap becomes contractual"]
* **Ticket:** `[TICKET-ID]` *(or `None — revisit on trigger`)*
* **Affects:** `[Class.method()]`, `[repository/query]`, `[endpoint/job]`
* **Related:** `[relative links to BR-*, INV-*, flows, ADRs]`

---

## What's Imperfect

[Concise factual description of the race condition, limitation, or edge case, referencing exact classes/methods.]

## Why It Is Accepted Today

- [Current volume / frequency / blast radius]
- [Existing guard or fallback that prevents data corruption or user-visible failure]

## Current Guard / Mitigation

- [Database unique index, retry on next cron, fallback path, monitoring alert, etc.]

## Fix Shape (When Trigger Fires)

- [1–3 concrete options so the future engineer does not start from scratch]

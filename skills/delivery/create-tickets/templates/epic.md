# Epic: [Concise Business & Engineering Title]

<!--
Bounded Jira/Linear Epic projection for Product Manager (PM) and Engineering Manager (EM).
Generated from grounded engineering artifacts (proposal.md, features/*.md, and/or implementation-plan*.md).
Keep this document stakeholder-ready: clear scope, outcomes, risks, and slice status — never paste raw code or file diffs.
Everything in [brackets] is a placeholder. Remove all HTML comments (<!-- ... -->) in the delivered document.
-->

* **Epic Key:** `[PROJ-XXX or Pending]`
* **Status:** `📋 Draft` | `🔄 In Progress` | `⏸ Blocked` | `✅ Done`
* **Change Type:** `Modify Existing Flow` | `New Feature`
* **Bounded Context:** `[Context]`
* **Split Strategy:** `be-fe` | `vertical`
* **Source Spec:** `[proposal.md](./proposal.md)` *(and/or `[features/](./features/)`)*

---

## 1. Problem & Outcome (PM View)

* **Problem:** [1–2 sentences explaining the current user/business pain or gap.]
* **Outcome:** [1–2 sentences explaining what users/business can do once shipped.]
* **Success Signal:** [Observable behaviour, metric, or operational check confirming this worked.]

## 2. Scope Boundaries

### In Scope
- [Concrete deliverable 1]
- [Concrete deliverable 2]

### Out of Scope
- [Explicit non-goal 1 — prevents scope creep]
- [Explicit non-goal 2]

## 3. Delivery Slices & Child Tickets

<!--
1. Start with a compact Mermaid Delivery & Dependency Map (max 6–8 nodes) showing slice order, BE/FE dependencies, and blockers.
   If `ticketing.diagrams == "none"`, replace the diagram with `N/A — Mermaid disabled in .sdlc/config.json`.
2. Then list one row per child ticket:
   - For `be-fe` splitStrategy: emit `[BE]` and `[FE]` rows for slices touching both layers; emit a single row for BE-only or FE-only slices.
   - For `vertical` splitStrategy: emit one row per slice (S1, S2...) or feature (F01, F02...).
-->

```mermaid
flowchart LR
    S1_BE["[BE] S1: [Short title]<br/>[PROJ-101]"] --> S1_FE["[FE] S1: [Short title]<br/>[PROJ-102]"]
    OQ1(["⏳ Open Question #1 (PM)"]) -.blocks.-> S2_BE["[BE] S2: [Short title]<br/>[PROJ-103]"]
    S1_BE --> S2_BE
```

| Slice | Layer | Ticket Key | Summary | Blocked By | Status |
| :---: | :---: | :--- | :--- | :--- | :--- |
| `S1` | `BE` | `[PROJ-101]` | `[BE] [Short outcome-oriented title]` | `—` | `📋 Planned` |
| `S1` | `FE` | `[PROJ-102]` | `[FE] [Short outcome-oriented title]` | `[PROJ-101]` (contract/API) | `📋 Planned` |
| `S2` | `BE` | `[PROJ-103]` | `[BE] [Short outcome-oriented title]` | `Open Question #1` | `📋 Planned` |

## 4. Technical Risks, Rollout & Dependencies (EM View)

<!-- Distill from proposal.md §4 (Concurrency/Migration), §7 (Cross-Repo), and Rollout Notes. Keep to 3–5 scannable bullets. -->

* **Data / Migrations:** [Additive schema change / backfill required / None]
* **Backward Compatibility & Rollout:** [Feature flag name, staged parallel change, or unconditional deploy]
* **Cross-Repo Dependencies:** [Other repos & deploy order, or "Single repository"]
* **Key Invariants / Risks:** [Critical `BR-XXX` / `INV-XXX` or concurrency guard to watch]

## 5. Open Decisions & Blockers

<!-- Distill from proposal.md §10 or Feature Lack of Information Log. Mark who owns the decision. -->

| # | Decision Needed | Owner (`PM` / `EM`) | Blocks | Status |
| :---: | :--- | :---: | :---: | :--- |
| 1 | [Unresolved business or technical decision] | `PM` | `S2` | `⏳ Open` |

---

## Links & Traceability

* **Proposal:** `[proposal.md](./proposal.md)`
* **Feature Specs:** `[features/](./features/)` *(if applicable)*
* **Affected Living Docs:** `[BR-XXX / Flow / Entity links]`

# Decommissioning Proposal: [Feature / Flow / Product / Persona Name]

<!--
Everything in [brackets] is a placeholder: replace with this repo's real files, commands, IDs, and names.
Remove all HTML comments (<!-- ... -->) in the delivered document.
If a section genuinely does not apply, preserve the heading and write "N/A — [1-line rationale]".
-->

* **Status:** 📝 Draft | ✅ Approved | 🔄 In Progress | 🚀 Decommissioned (Grace Period)
* **Tier:** Standard (Feature / Flow) | Full (Product / Persona Retirement)
* **Entry Level:** Inception / Product | Flow / Feature
* **Epic / Ticket:** `[TICKET-123]`
* **Shipped Date:** YYYY-MM-DD *(fill when decommissioned)*
* **Last checked against code:** YYYY-MM-DD — commit `[short-sha]`
* **Branch:** `[git-branch-name]`
* **Bounded Context(s):** `[context-name]`
* **Retires:** `[Persona / Journey / Flow / Feature / Module being removed]`

---

## 1. Decommissioning Rationale

### What Is Being Retired & Why

| Aspect | Detail |
| :--- | :--- |
| **Target Retired** | [Exact product, persona, flow, or feature being decommissioned] |
| **Business Driver** | [Why the need ceased to exist, product sunset, regulatory change, or replacement] |
| **Replacement / Fallback** | [None (complete sunset) or link to superseding capability] |
| **Audit Trail / Decision Ref** | [Ticket, stakeholder sign-off, ADR, or design decision IDs] |

### Affected Personas & Consumers

| Persona / Consumer | Previous Reliance | Impact After Retirement |
| :--- | :--- | :--- |
| [Persona or internal/external consumer] | [How they used the retired capability] | [Persona retired / migrated to X / unaffected] |

---

## 2. Top-Down Blast Radius (Exclusive vs. Shared)

### 2.1 Discovery & Inception Impact

<!-- Classify every affected artifact in docs/inception/ (or PRD / Story Mapping).
Bucket A (Living Reference): update in Checkpoint B (e.g. move item from DOES to DOES NOT, mark persona/journey 🪦 Decommissioned).
Bucket B (Frozen Historical Record): do NOT rewrite history; leave untouched or add a dated retirement banner only on full product sunset. -->

| Artifact | Bucket (`Living` / `Frozen`) | Exclusive or Shared | Planned Action |
| :--- | :---: | :---: | :--- |
| `[docs/inception/1-product-vision-and-boundaries.md]` | Living | Shared | Move retired capability from `DOES` to `DOES NOT` with date |
| `[docs/inception/3-personas/[persona].md]` | Living | Exclusive / Shared | Delete file (if exclusive) / prune retired goals (if shared) |
| `[docs/inception/5-user-journeys/[journey].md]` | Living | Exclusive / Shared | Delete file (if exclusive) / remove retired steps (if shared) |
| `[docs/inception/7-features-and-sequencing.md]` | Living | Shared | Remove/prune retired features from active list |
| `[docs/inception/6-brainstorming.md]` | Frozen | Historical | Do not rewrite — frozen historical record |

### 2.2 Specification & Domain Docs Impact

<!-- Living docs under bounded-contexts/ describe currently shipped code only. Delete exclusive files with zero live code (never leave zombie "Deprecated" BR/INV/flow files); never reuse retired IDs (optionally add a 1-line row in the folder's README.md Retired IDs table). ADRs are append-only and use /adr-amend (Deprecated/Superseded) instead of deletion. -->

| Artifact (`Flow` / `Entity` / `Service` / `BR-*` / `INV-*` / `ADR`) | Exclusive or Shared | Planned Action |
| :--- | :---: | :--- |
| `[docs/product/bounded-contexts/[ctx]/flows/[flow].md]` | Exclusive / Shared | Delete file + clean index / prune retired branch |
| `[docs/product/bounded-contexts/[ctx]/business-rules/BR-XXX.md]` | Exclusive / Shared | Delete file + clean links (optional 1-line `Retired IDs` row) / update `Traces up to` |
| `[docs/product/bounded-contexts/[ctx]/invariants/INV-XXX.md]` | Exclusive / Shared | Verify no other context relies on it, then delete file + clean links / prune |
| `[docs/adr/NNN-*.md]` | Shared / Exclusive | Run `/adr-amend` (`Deprecated` / `Superseded`) or N/A |

---

## 3. Shared Paths & Removal Traps (Safety Analysis)

<!-- List EVERY shared class, read path, client, builder, event handler, or test fixture touched by the retired feature.
These are the real traps that cause regressions during deletion and MUST be pinned with tests or decoupled before deletion begins. -->

| Shared Component / Path | Surviving Consumer(s) | Trap / Failure Mode | Pin Test / Mitigation Required |
| :--- | :--- | :--- | :--- |
| `[e.g. ConsentReadService / shared Feign client / shared email builder / StreamEventTask]` | `[Surviving flow/context]` | `[e.g. silent drop, shared DTO breakage, null branch, fixture coupling]` | `[Pin test name or fixture swap strategy]` |

### 3.1 Data, Infrastructure & Operational Impact

| Dimension | Current State | Retention / Cleanup Decision |
| :--- | :--- | :--- |
| **Database Tables / Columns** | `[Table/column names or None]` | `[Keep for retention window / drop in follow-up migration / drop now]` |
| **Queues / Topics / Events** | `[Topic/queue/event names or None]` | `[Drain first / ignore unknown event safely / delete]` |
| **Scheduled Jobs / Crons** | `[Job names or None]` | `[Disable and delete]` |
| **Feature Flags / Config Keys** | `[Flag/env keys or None]` | `[Remove from code and flag provider]` |
| **Metrics / Alerts / Dashboards** | `[Alert/dashboard names or None]` | `[Archive / delete after deploy]` |

---

## 4. Code & Fixture Scope (Outside-In Compile Order)

<!-- Group files in reverse dependency order so each commit compiles and stays green:
Layer 0: Pin tests & fixture swaps -> Layer 1: Interfaces -> Layer 2: Infrastructure -> Layer 3: Application -> Layer 4: Domain -->

| Layer | File / Package | Action (`Pin Test` / `Swap Fixture` / `Delete` / `Prune`) | Notes |
| :---: | :--- | :---: | :--- |
| 0 | `[real/path/to/pin-or-fixture-test.ext]` | Pin Test / Swap Fixture | Protect surviving consumers & decouple seeding |
| 1 | `[real/path/to/controller-or-listener.ext]` | Delete / Prune | Entrypoints & transport adapters |
| 2 | `[real/path/to/repo-client-or-config.ext]` | Delete / Prune | Infrastructure, clients, persistence |
| 3 | `[real/path/to/usecase-or-handler.ext]` | Delete / Prune | Application orchestration |
| 4 | `[real/path/to/domain-entity-or-rule.ext]` | Delete / Prune | Domain model & policies |

---

## 5. Cross-Repo Dependencies

| # | Repo | Role in this decommission | Deploy order? |
| :---: | :--- | :--- | :---: |
| 1 | `[external-repo]` | `[Stop calling/producing before removal here]` | Deploy first / After / — |
| 2 | this repo | `[Remove retired capability]` | — |

> **Deploy order note:** [Describe any hard ordering constraint, or write "N/A — Single-repo decommission."]

---

## 6. Design Decisions & Audit Trail

<!-- Record key decisions (e.g. D1, D9) that explain how edge cases, legacy data, or shared paths were handled so future engineers understand why code or data looks the way it does. -->

| ID | Decision | Rationale | Alternatives Considered |
| :---: | :--- | :--- | :--- |
| D1 | [Concrete decision] | [Why chosen] | [Rejected option(s)] |

---

## 7. Open Questions

| # | Question | Blocks |
| :---: | :--- | :--- |
| 1 | [Unresolved product, data-retention, or cross-repo question] | Checkpoint A / Checkpoint B |

---

## 🔗 Related Documentation

- [Vision & Boundaries](../../../../inception/1-product-vision-and-boundaries.md)
- [Flow NN: Name](../../../bounded-contexts/[context]/flows/flow-NN-name.md)

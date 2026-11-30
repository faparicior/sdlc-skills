## Ticket: `[LAYER]` [Short Actionable Title]

<!--
Bounded child ticket (Story / Task) for Jira/Linear.
Copy-pasteable as an independent issue under the parent Epic.
- `[LAYER]` is `[BE]`, `[FE]`, or omitted for `vertical` slices.
- Acceptance Criteria MUST be observable and testable (Given/When/Then) — never leak internal class/file names into ACs.
- Keep Technical Notes concise for EM/engineer alignment; deep implementation lives in the repo spec/plan.
Everything in [brackets] is a placeholder. Remove all HTML comments (<!-- ... -->) in the delivered document.
-->

* **Ticket Key:** `[PROJ-XXX or Pending]`
* **Parent Epic:** `[PROJ-EPIC or Pending]`
* **Slice / Feature:** `[S1 / F01]`
* **Type:** `Story` | `Task`
* **Layer:** `Backend` | `Frontend` | `Vertical`
* **Depends On / Blocks:** `[e.g., Depends on PROJ-101 (BE API contract) / Blocks PROJ-102 (FE) / None]`
* **Source Spec:** `[proposal.md](./proposal.md)` *(and `[features/feature-01-name.md](./features/feature-01-name.md)` if present)*

### Context & Value

[2–3 sentences describing what this ticket delivers and why it matters to the user or system.]

### Acceptance Criteria

* **AC1 — [Happy path title]:**
  * **Given** [initial state or precondition]
  * **When** [user or system action]
  * **Then** [observable outcome]
* **AC2 — [Key edge case / error case title]:**
  * **Given** [precondition or boundary condition]
  * **When** [action]
  * **Then** [expected validation, error response, or UI state]

### Scope & Constraints (EM / Engineering Notes)

* **Business Rules / Invariants:** `[BR-XXX]`, `[INV-XXX]` *(or "None")*
* **API / Contract Boundary:** `[Endpoint, event, or payload contract shared between BE and FE — or "N/A — single-layer"]`
* **Feature Flag / Migration:** `[Flag name / DB migration note — or "None"]`
* **Out of Scope:** [1–2 explicit exclusions so this ticket stays strictly bounded]

### Delivery Checklist

- [ ] [High-level milestone 1 — e.g., Schema / Migration or API contract ready]
- [ ] [High-level milestone 2 — e.g., Core logic / UI flow implemented]
- [ ] [High-level milestone 3 — e.g., Automated tests (unit/integration/E2E) passing]
- [ ] [High-level milestone 4 — e.g., Living docs updated & PR merged]

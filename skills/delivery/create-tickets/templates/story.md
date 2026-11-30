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

### Visual Flow

<!--
Optional black-box visual summary to reduce prose (strict Diagram Budget: max 3 actors `User`/`FE`/`BE` in `sequenceDiagram`, or max 6–8 nodes in `flowchart LR`).
NEVER copy internal DDD layer diagrams (Controller/Handler/Aggregate/Outbox) from feature specs.
If this ticket is a linear/trivial change OR `ticketing.diagrams == "none"`, replace the diagram with `N/A — [1-line rationale]`.
-->

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend
    participant BE as Backend

    User->>FE: [Triggers action]
    FE->>BE: [API / contract call]
    alt [Happy path]
        BE-->>FE: [Success response]
        FE-->>User: [Visible confirmation]
    else [Key business error (BR-XXX)]
        BE-->>FE: [Error status / code]
        FE-->>User: [User-visible feedback]
    end
```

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

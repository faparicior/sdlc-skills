# Journey [XX]: [Feature/Flow Title]

<!--
AI AGENT INSTRUCTIONS (Strip all HTML comments in the delivered document):
- Scope (Phase 2 — Black-Box Behavioral Spec):
  - Document ONLY observable behavior (Actor <-> System), user-visible outcomes, acceptance criteria, business edge cases, and Business Rules (BR-XXX).
  - DO NOT include internal entity state machines (State Diagrams belong in Phase 3: /create-entity-lifecycle).
  - DO NOT include internal technical design (DB tables, columns, indexes, DTO schemas, HTTP route handlers, Domain Exception class names, or Domain Events — those belong in Phase 3 / Phase 3b).
  - DO NOT create Domain Invariants (INV-XXX) here; record strict business/data constraints in Acceptance Criteria & Edge Cases so Phase 3 formalizes them as INV-XXX inside the owning Aggregate Root.
- Greenfield vs Brownfield:
  - If Greenfield (new feature / no code): set "Maturity Status: ⏳ Planned (Behavioral Spec)". Leave Linked Domain Models & Enforced Invariants as "⏳ Pending Phase 3 (Domain Modeling)" until /create-entity-lifecycle closes the reciprocal links.
  - If Brownfield (existing code): verify observable behavior against real code with read_file before marking "✅ Built (Verified against code)".
-->

## 📋 Overview
* **Maturity Status:** [⏳ Planned (Behavioral Spec) | ⚠️ In Progress | ✅ Built (Verified against code)]
* **As a:** [User Role / Persona]
* **I want to:** [Action they want to take]
* **So that:** [The value or outcome they receive]
* **Source:** [e.g., Inception Step 5 - User Journey Mapping (Journey X) | User Story Mapping | PRD | Direct Request]
* **Related Feature / Release Wave:** [Feature Name] from Wave [X] ([MVP/Phase])
* **Bounded Context:** [Bounded Context Name]
* **Domain Concepts Involved (Ubiquitous Language):** [Comma-separated business nouns, e.g., `Order`, `Cart`, `Payment` — conceptual only, not internal classes]

---

## 📜 Governing Business Rules (PM Summary)

<!-- Summarize all business rules (BR-XXX) governing this flow so Product Managers can review policies upfront. Domain Invariants (INV-XXX) are added reciprocally in Phase 3 under Linked Documentation. -->

| ID | Title | Summary / Policy | Owning Context |
| :--- | :--- | :--- | :--- |
| [BR-XXX](../business-rules/BR-XXX-name.md) | [Short Rule Title] | [When X, then Y, otherwise Z] | `[context]` |

---

## 🗺️ Visual Flow & Sequence (Actor ↔ System)
<!-- Maps the observable interaction between the user/actor, the system (black-box), and any external services. Must include happy path and error paths in colored rect blocks. Do NOT include internal domain methods, repositories, or DB tables. -->

```mermaid
sequenceDiagram
    autonumber
    actor User as [Actor Role]
    participant System as [Bounded Context / System]
    participant Ext as [External Service] (optional)

    Note over User,System: Journey [XX]: [Flow Name]

    User->>System: [Initial User Action / Input]
    System->>System: [Validate business rules (e.g., BR-XXX)]

    rect rgb(232, 245, 233)
        note right of User: Happy Path - All Valid
        opt External Interaction (if observable/relevant)
            System->>Ext: [External Request]
            Ext-->>System: [External Response]
        end
        System-->>User: [Observable Success Outcome / Feedback]
    end

    rect rgb(255, 235, 238)
        note right of User: Error Path 1 - [Business Rule / Validation Failure]
        System-->>User: [User-visible Error Feedback & Recovery Option]
    end

    rect rgb(255, 235, 238)
        note right of User: Error Path 2 - [External / Technical Failure]
        System-->>User: [User-visible Fallback / Retry Feedback]
    end
```

---

## 🔄 Decision Flow (Flowchart)

*Shows business decision points, branching logic, and observable outcomes:*

```mermaid
flowchart TB
    Start([Start]) --> Action1[User Action 1]
    Action1 --> Decision1{Business Condition?}

    Decision1 -->|Yes| Path1[Success Path]
    Decision1 -->|No| Path2[Error / Alternative Path]

    Path1 --> Result1[Success Outcome]
    Path2 --> Result2[Error / Fallback Outcome]

    Result1 --> End1([End])
    Result2 --> End2([End])

    style Action1 fill:#e1f5fe
    style Decision1 fill:#fff9c4
    style Result1 fill:#c8e6c9
    style Result2 fill:#ffcdd2
```

---

## 🏃‍♂️ Step-by-Step Walkthrough (Happy Path)

| Step | User Action | System Reaction (Observable) | Business / Conceptual Impact |
| :--- | :--- | :--- | :--- |
| **1** | [Clicks / Submits action] | [Validates input, checks BR-XXX] | [Conceptual outcome, e.g., Draft order created] |
| **2** | — | [Initiates external step / processes request] | [Conceptual outcome, e.g., Payment requested] |
| **3** | [Views confirmation] | [Displays confirmation / redirects] | [Conceptual outcome, e.g., Order confirmed] |

---

## ✅ Acceptance Criteria & Scenarios

### Scenario 1: Successful Execution (Happy Path)
* **Given** [initial user/business precondition],
* **When** [user performs action],
* **Then** [observable system outcome],
* **And** [observable state/notification visible to the user].

### Scenario 2: Business Rule / Policy Rejection
* **Given** [precondition violating BR-XXX],
* **When** [user performs action],
* **Then** [observable rejection / fallback message],
* **And** [no unintended change occurs].

### Scenario 3: Alternative / Edge Path
* **Given** ...
* **When** ...
* **Then** ...

---

## ⚠️ Edge Cases, Errors & Boundary Conditions

### 1. Business Logic & Policy Failures

| What If | Expected Observable Behavior | Governing Rule / Constraint |
|---------|------------------------------|-----------------------------|
| [Business edge case 1, e.g., stock drops to 0 at submit] | [User sees "Item no longer available" and returns to cart; no order created] | [BR-XXX or "Candidate invariant for Phase 3"] |
| [Business edge case 2] | [Expected behavior] | [BR-XXX or candidate invariant] |

### 2. Validation & Boundary Conditions

| What If | Expected Observable Behavior | Governing Rule / Constraint |
|---------|------------------------------|-----------------------------|
| [Boundary case, e.g., end date <= start date] | [Submission rejected with clear message] | [BR-XXX or "Candidate invariant for Phase 3"] |

### 3. External & Operational Failures (Observable Impact)

| What If | Expected Observable Behavior | Recovery / Fallback |
|---------|------------------------------|---------------------|
| [External service unavailable or delayed] | [User informed / operation stays pending] | [Retry / reconciliation behavior] |

### 4. Candidate Domain Constraints (Input for Phase 3)
<!-- Capture strict "must never happen" or concurrency constraints in plain business language. Phase 3 (/create-entity-lifecycle) will formalize these as INV-XXX inside the owning Aggregate Root, and Phase 3b (/create-features) will design the technical guards (locks, unique indexes, idempotency). -->

* [e.g., Two users must never end up with the same conference slug.]
* [e.g., A free-tier organizer must never exceed 5 active conferences, even under simultaneous requests.]
* [e.g., Submitting the same form twice must not create duplicate records.]

---

<!--
AI AGENT CONSISTENCY CHECK (Remove this comment in the delivered document):
1. Black-Box Discipline: No internal DB tables, DTOs, Domain Exception classes, or Entity State Diagrams leaked into this flow doc.
2. Step Numbering: Each step in the walkthrough table corresponds to a logical action in the sequence diagram.
3. Sequence Alignment: The order of steps matches the sequence shown in the Mermaid diagram.
4. Error Paths: Happy path (green) and error paths (red) are shown with colored `rect` blocks in the sequence diagram.
5. Reciprocity: Every BR-XXX listed below links back to this flow in its `Traces up to` section.
-->

## 🔗 Linked Documentation

### Enforced Business Rules
*The `Enforces` edge. Both ends or it didn't ship: listing a rule here means that rule's `Traces up to` list must link back to this flow.*

* [BR-[XXX]](../business-rules/BR-[XXX]-[rule-name].md): [Short business rule active title]

### Enforced Invariants
*Populated reciprocally in Phase 3 (`/create-entity-lifecycle`) when domain invariants (`INV-XXX`) are modeled and traced up to this flow.*

* ⏳ Pending Phase 3 (Domain Modeling) <!-- Replace with: * [INV-XXX](../invariants/INV-XXX-name.md): [Short invariant title] -->

### Linked Domain Models & ADRs
*Domain model links are closed reciprocally in Phase 3 (`/create-entity-lifecycle`) without modifying the behavioral flow above.*

| Document | Relationship |
|----------|--------------|
| ⏳ Pending Phase 3 (Domain Modeling) | Entities, Value Objects, and Domain Services realizing this flow |
| [ADR-XXX](../../../../adr/XXX-xxx-xxx.md) | Relevant architecture decision (if applicable) |

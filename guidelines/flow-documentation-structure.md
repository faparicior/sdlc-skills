# Flow Documentation Structure Guidelines

## Overview

This document defines the structure and standards for **Phase 2 behavioral user flow documentation** (the **"What"** — black-box observable behavior), strictly decoupled from **Phase 3 Domain Modeling** (the **"How"** — entities, state machines, invariants) and **Phase 3b Feature Slicing** (technical contracts, HTTP error mappings, layer scope).

## 📁 Directory Structure

```
docs/product/
├── README.md                          # DDD model reference
├── flows/
│   └── README.md                      # Flow catalog (entry point)
└── bounded-contexts/
    └── [context-name]/
        ├── flows/
        │   └── journey-[XX]-[name].md # Behavioral flow specification (Phase 2)
        ├── business-rules/
        │   └── BR-[XXX]-[name].md     # Business rules extracted in Phase 2
        ├── entities/                  # Modeled in Phase 3 (/create-entity-lifecycle)
        └── invariants/                # Domain invariants (INV-XXX) created in Phase 3
```

## 🎯 Single Source of Truth (Black-Box Behavioral Spec)

**Each flow is documented in ONE behavioral file** that contains:

1. **Overview** — User story format (`As a... I want... So that...`), Bounded Context, Domain Concepts (ubiquitous language)
2. **Governing Business Rules (PM Summary)** — Table of `BR-XXX` policies
3. **Visual Flow & Sequence (`Actor ↔ System`)** — Observable interactions with **error paths** in colored rectangles
4. **Decision Flow (Flowchart)** — Business decision points and branching logic
5. **Step-by-Step Walkthrough (Happy Path)** — Detailed user action / observable system reaction table
6. **Acceptance Criteria & Scenarios** — Gherkin scenarios
7. **Edge Cases, Errors & Boundary Conditions** — Business, validation, external failures, and Candidate Domain Constraints for Phase 3
8. **Linked Documentation** — `Enforced Business Rules` (`BR-XXX`), `Enforced Invariants` (closed in Phase 3), and `Linked Domain Models & ADRs` (closed in Phase 3)

> **What does NOT belong in a Flow doc:**
> - **Entity State Diagrams** → Single source of truth is Phase 3 (`/create-entity-lifecycle`).
> - **Domain Invariants (`INV-XXX`)** → Born in Phase 3 inside the owning Aggregate Root (`business-rules-vs-invariants.md`); Phase 3 closes the reciprocal link in the Flow's `Linked Documentation → Enforced Invariants`.
> - **Technical Notes** (DB tables, columns, indexes, DTOs, Domain Exception classes, Domain Events) → Belong in Phase 3 (`/create-entity-lifecycle`) and Phase 3b (`/create-features`).

## 📊 Diagram Requirements

### Sequence Diagram (`Actor ↔ System`)

- Shows observable interactions between the User/Actor, the System (Bounded Context as a black box), and external services
- **Must include error paths** using colored `rect` blocks:
  - Happy path: `rgb(232, 245, 233)` (green)
  - Error paths: `rgb(255, 235, 238)` (red)
- Must align 1:1 with walkthrough table steps

### Flowchart

- Shows business decision points and branching logic
- Color-code outcomes: success (green `#c8e6c9`), error (red `#ffcdd2`), decision/warning (yellow `#fff9c4`)
- Must cover all major decision points

## 🔗 Navigation Flow

```
User wants to understand a journey
         |
         v
flows/README.md (Catalog)
         |
         v
Click journey link
         |
         v
Behavioral flow spec (Phase 2: What + BR-XXX)
         |
         v (via Linked Documentation, closed in Phase 3)
Entities / Value Objects / State Machines / INV-XXX (Phase 3: How)
```

## ❌ What NOT to Do

- **Do NOT create separate flow map files** — both diagrams go in the flow spec
- **Do NOT create a `flow-maps/` directory** — consolidated structure only
- **Do NOT include only happy path** — must show error scenarios
- **Do NOT leak internal Entity State Diagrams, DB schemas, or Domain Exceptions into Phase 2 flows** — keep Phase 2 agnostic so Phase 3 never forces rewriting Phase 2

## ✅ Best Practices

1. **Comprehensive Error Coverage**
   - Show happy path + error paths in the sequence diagram
   - Include business logic failures, validation boundary conditions, and external/operational failures
   - Capture strict "must never happen" constraints as Candidate Domain Constraints for Phase 3

2. **Diagram Consistency**
   - Sequence diagram steps must match walkthrough table 1:1
   - Flowchart decisions must align with edge cases

3. **Bidirectional Cross-Referencing**
   - Phase 2 links `Flow ↔ BR-XXX`
   - Phase 3 closes `Flow ↔ Entity` and `Flow ↔ INV-XXX` inside `## 🔗 Linked Documentation` without altering the flow body

## 🛠️ Templates & Commands

- **Template:** bundled with the skill — `create-flow-documentation/templates/flows.md`
- **Command:** the `/create-flow-documentation` skill
- **Flow Catalog:** `docs/product/flows/README.md`

## 📚 Related Documentation

- Flow template: bundled with the skill — `create-flow-documentation/templates/flows.md`
- Command: the `/create-flow-documentation` skill
- [Business Rules vs Invariants](./business-rules-vs-invariants.md)
- [Traceability](./traceability.md)

---

**Last Updated:** 2026-11-28  
**Version:** 3.0 (Black-Box Behavioral Structure — Decoupled from Phase 3 Domain Modeling)

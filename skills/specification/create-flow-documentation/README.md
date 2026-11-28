# Create Flow Documentation Skill - Summary

## 📦 Skill Overview

**Location:** `skills/specification/create-flow-documentation/SKILL.md`

**Purpose:** Generate black-box behavioral flow documentation (Phase 2 — The "What") from user journey specifications, decoupled from internal domain modeling (Phase 3 — The "How").

---

## 🎯 What This Skill Does

When you ask to create a flow from a journey, this skill will:

1. **Read the journey** from `docs/inception/5-user-journeys/`, User Story Mapping, PRD, or direct request
2. **Extract requirements**: persona, goal, observable steps, ubiquitous domain concepts, bounded context
3. **Generate behavioral flow documentation** with:
   - 2 Mermaid diagrams (Actor ↔ System sequence diagram with error paths, and decision flowchart)
   - Step-by-step walkthrough table (observable reactions)
   - Acceptance criteria (Gherkin format)
   - Edge cases (business, validation, external failures) + Candidate Domain Constraints for Phase 3
   - Business Rules (`BR-XXX`) extracted with bidirectional traceability
   - `Linked Documentation` placeholders ready for Phase 3 (`/create-entity-lifecycle`) to close reciprocal Entity and `INV-XXX` links
4. **Save to correct location**: `docs/product/bounded-contexts/[context]/flows/journey-[XX]-[name].md`

> **Deliberately out of scope in Phase 2:** Entity State Diagrams, Domain Invariants (`INV-XXX`), Domain Events, DB schemas, and HTTP/Exception contracts. Those are designed in **Phase 3 (`/create-entity-lifecycle`)** and **Phase 3b (`/create-features`)** so Phase 2 never invents internal design that has to be rewritten later.

---

## 🔄 Workflow Order

```text
Phase 2:  /create-flow-documentation  (What — Behavioral Flow + BR-XXX)
Phase 3:  /create-entity-lifecycle    (How  — Entities, State Machines, VOs, Services + INV-XXX)
Phase 3b: /create-features            (Slices — HTTP Contracts, Exceptions, TOCTOU, Layer Scope)
Phase 4:  /implement-flow             (Code — Phased TDD/DDD)
```

---

## ✅ Quality Checklist

The skill ensures all flow documents include:
- [ ] 2 Mermaid diagrams (Actor ↔ System sequence with happy + error `rect` blocks, and decision flowchart)
- [ ] No internal Entity State Diagram, DB schema, or Domain Exception classes leaked into the flow
- [ ] Walkthrough steps aligned 1:1 with the sequence diagram
- [ ] Gherkin acceptance criteria
- [ ] Edge cases + Candidate Domain Constraints for Phase 3
- [ ] Business Rules (`BR-XXX`) extracted with reciprocal `Traces up to` ↔ `Enforced Business Rules` links
- [ ] `Linked Documentation` section ready for Phase 3 reciprocal link closure

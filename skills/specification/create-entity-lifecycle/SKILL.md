---
name: create-entity-lifecycle
description: >-
  Generate comprehensive entity lifecycle documentation. USE THIS SKILL when user mentions:
  create entity, entity lifecycle, entity documentation, document entity, entity state machine,
  create entity spec, entity definition, domain entity, aggregate lifecycle, or any request to create
  technical documentation for a domain entity including state machine, transitions, and domain behavior.
  This skill creates complete entity specs with state diagrams, transition matrices, domain methods,
  and extracts business rules and invariants.
disable-model-invocation: true
---

# PROTOCOL: CREATE-ENTITY-LIFECYCLE (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP          -> REQUIRED_TOOL                                      -> REQUIRED_OUTPUT                                                  -> MANDATORY_HALT
Step 1: Read Inputs   -> read_file (flows, BRs, ADRs; domain code if exists)-> Earned status facts (`✅ Built` / `⚠️ Unverified` / `⏳ Planned`) -> Continue to Step 2
Step 2: Write Doc     -> read_file(templates/entity-lifecycle|value-object) -> bounded-contexts/{ctx}/{entities,value-objects,domain-services}/ -> Continue to Step 3
Step 3: Extract Rules -> read_file(templates/invariants.md, business-rules) -> INV-XXX (and domain BR-XXX) + bidirectional `Enforcement & tests`-> Continue to Step 4
Step 4: Close Links   -> edit_file (parent flow `Linked Documentation`, BRs)-> Reciprocal Entity & INV links in Flow + `Enforced by` in BR-XXX  -> 🛑 HALT TURN (Present docs)
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to design or inspect domain classes, value objects, state machines, and invariants, but you are strictly forbidden from skipping reading existing source code (`Code Is Truth`), skipping invariant extraction, skipping Step 4 reciprocal link closure, or improvising document structure (`workflow structure = immutable | step reasoning = flexible`).
2. TEMPLATE LOCK: Reconstructing template headers or tables from internal memory is strictly forbidden. You MUST call `read_file` on `templates/entity-lifecycle.md` (or `templates/value-object.md` / `templates/domain-service.md`) and `templates/invariants.md` / `templates/business-rules.md` before writing.
3. EARNED STATUS INVARIANT (`Code Is Truth`): If domain code exists (Brownfield), open and read the real domain class, value objects, repository port, and domain events before writing any row; never mark a row `✅ Built` without reading the code. If no domain code exists yet (Greenfield, modeling from Phase 2 Flow specs), mark all rows `⏳ Planned` and write them in the future tense.
4. INVARIANT OWNERSHIP & RECIPROCAL LINK CLOSURE: Phase 3 is where **Entity State Machines** and **Domain Invariants (`INV-XXX`)** are formally born (`../guidelines/business-rules-vs-invariants.md`). Whenever you create an Entity/VO/Service or an `INV-XXX` that traces up to a Phase 2 Flow, you MUST close the reciprocal links in Step 4 by adding the Entity and `INV-XXX` links to the Flow's `## 🔗 Linked Documentation` section (and updating `BR-XXX` `Enforced by`) — **without** rewriting the Flow's behavioral body or diagrams. This guarantees `audit-docs/scripts/check-reciprocity.sh` passes with 0 one-way edges.
5. STATE LITMUS TEST INVARIANT (NO FAKE REJECTION STATES): A state belongs in `stateDiagram-v2` and `State Transition Matrix` ONLY if it changes which future operations or transitions are allowed.
   - Policy rejections that leave the entity in its current state while recording a reason or emitting an event MUST go in `### Non-Transitioning & Policy-Rejected Outcomes` — NEVER as new states in `stateDiagram-v2`.
   - To keep rejections visible in the diagram without polluting the state set, you MAY draw **at most 1 collapsed self-loop per state** (`[State] --> [State] : policy rejected (records reason)`), while listing each individual policy in `### Non-Transitioning & Policy-Rejected Outcomes`.
   - If a rejection truly blocks future transitions, collapse all causes into ONE lifecycle state (e.g., `BLOCKED` or `REJECTED`) plus a reason attribute/VO — NEVER create one state per policy (e.g., never `BLOCKED_BY_POLICY_1`, `BLOCKED_BY_POLICY_2`).
6. ESCAPE HATCH: If the situation does not fit the contract, do not silently improvise and do not force-fit: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- ENTITY / VO / SERVICE DOCUMENT:
  - TARGET_PATH: `docs/product/bounded-contexts/{context}/{entities|value-objects|domain-services}/{Name}.md`
  - SOURCE_TEMPLATE: `templates/entity-lifecycle.md` | `templates/value-object.md` | `templates/domain-service.md` (MUST call `read_file` before writing)
  - SCHEMA_INVARIANCE: Preserve every H1/H2/H3 section heading, `Status` column (`✅ Built` / `⚠️ Unverified` / `⏳ Planned`), and table column schema verbatim.
- BUSINESS RULES & INVARIANTS:
  - TARGET_PATHS: `docs/product/bounded-contexts/{context}/business-rules/BR-[XXX]-[rule-name].md` and `invariants/INV-[XXX]-[invariant-name].md`
  - SOURCE_TEMPLATES: `templates/business-rules.md` and `templates/invariants.md` (MUST call `read_file` before writing)
- ESCAPE_HATCH: Never silently omit or invent template sections. If a section genuinely does not apply (e.g., `## 🛠️ Repository Interface *(aggregate roots only)*` on a child entity, `## 📣 Domain Events` when the entity emits zero events, or `### Non-Transitioning & Policy-Rejected Outcomes` when all rejected transitions throw without persisting metadata), preserve the heading and write `"N/A — [1-line rationale]"`.
</output_contract>

> **Paths**: the locations shown are the pack defaults; if `.sdlc/config.json` exists (written by `/setup-sdlc`), honour its `docsRoot` / `productDocsDir` / `adrDir` overrides.

---

## 📋 Input Context

- **Flow References (Phase 2 Input):** `docs/product/bounded-contexts/{ctx}/flows/journey-XX-*.md` (read the flow's ubiquitous concepts, `BR-XXX` policies, Acceptance Criteria, and `Candidate Domain Constraints (Input for Phase 3)`)
- **Entity Name:** [Domain noun/entity name]
- **Aggregate Role:** [Root Entity or Child Entity]
- **Domain Context:** [Bounded context or domain area]
- **Bounded Context:** [Identify the bounded context for this entity]
- **Related Entities:** [List related entities in the aggregate]
- **Value Objects:** [List value objects used by the entity]
- **State Machine:** [List all possible states]
- **Domain Behavior:** [List core domain methods]
- **Feature References (optional, if refining an existing slice):** `docs/product/working-on/active/[change]/features/` (input only — never link to `working-on/` from living `bounded-contexts/` docs)

---

## ✅ Required ADR Review After Creation

After generating the entity lifecycle document, review the project's Architecture Decision Records (ADRs) to ensure alignment with established architectural decisions.

### Compliance Checklist

- [ ] Entity is properly designated as Aggregate Root or Child Entity
- [ ] Value Objects encapsulate validation and business rules
- [ ] Domain behavior is exposed through methods (not data setters)
- [ ] State transitions are explicit and validated
- [ ] Domain events are published on state changes
- [ ] Repository interfaces are defined for data access
- [ ] Entity invariants are documented and enforced
- [ ] Entity links to relevant User Flows / Journeys
- [ ] Domain events are documented with triggers and side effects
- [ ] State definitions are clear and unambiguous
- [ ] Validation rules are comprehensive
- [ ] Every state, transition, method, event and repository row carries a Status you earned by opening the class
- [ ] `⏳ Planned` rows are phrased in the future tense, never in the present tense

---

## 🔍 Code Is Truth (Read The Class First)

Before writing a single row, open the class the document describes — plus its value objects, the
repository port in `domain/`, and `domain/events/`. This document describes **what ships**. The product
blueprint describes **what is wanted**, and only one of those two is a claim about the code.

1. **Every table row is a claim about the class.** `✅ Built` only for a state, transition, method, event
   or repository method you found in the code you read; `⚠️ Unverified` when you believe it but did not
   look; `⏳ Planned` when no code exists yet.
2. **`⏳ Planned` is written in the future tense** — "will emit `CfpClosed`", never "publishes
   `CfpClosed`". Present tense asserts the code ships.
3. **A target-product state machine documented as if it were Wave 1 is the most expensive defect this
   document can carry.** If the class implements one mutator, the matrix gets one `✅ Built` row and the
   rest are `⏳ Planned`. That is a correct document, not an incomplete one.
4. **Never invent an API in order to document one.** No `closeCfp()` in the class ⇒ it is a `⏳ Planned`
   row or absent — never a present-tense row. Same rule for repository methods, event constructors and
   value-object members.
5. **A side effect needs a live consumer.** An event whose worker is not built gets `⏳ Planned`, and the
   unbuilt worker does not appear as a bullet in the side-effect cell.
6. **Transcribe the repository port, do not improve it** — optional parameters included (`save(e, tx?)`;
   that `tx` is what makes the Transactional Outbox atomic). A phantom `findByStatus()` hides drift for
   months.
7. **A `✅` you did not earn by opening the file is worse than a `⚠️`** — this binds on this document's
   tables exactly as it binds on a rule's `Enforced by` table (§Extraction item 5).

---

## 🔄 Mermaid Diagram & State Definition Consistency

The Mermaid state machine diagram and the State Definitions/Transition Matrix MUST be aligned:

1. **State Completeness:** Every state shown in the Mermaid diagram must have a corresponding definition in the State Definitions section
2. **Transition Completeness:** Every transition arrow in the Mermaid diagram must be documented in the State Transition Matrix
3. **State Names:** Use consistent naming (e.g., `DRAFT`, `CFP_OPEN`, not `draft`, `active`)
4. **Trigger Alignment:** The triggering actions/events in the Mermaid diagram must match the "Event / Trigger" column in the State Transition Matrix
5. **Target State Alignment:** The target states in the Mermaid diagram must match the "Target State" column in the State Transition Matrix
6. **Domain Methods:** If domain methods are shown in the Mermaid (e.g., `Event.publishCfp()`), they must be documented in the Domain Behavior section
7. **Terminal States:** All terminal states (states with no outgoing transitions) should be clearly identified in State Definitions

---

## 📁 Output Path

Choose the output path based on the DDD classification of what you are documenting:

| Type | Path | When to use |
|------|------|-------------|
| Aggregate root / child entity | `docs/product/bounded-contexts/{context}/entities/{EntityName}.md` | Has identity, lifecycle, state machine |
| Value object | `docs/product/bounded-contexts/{context}/value-objects/{VoName}.md` | No identity, validated at construction, immutable |
| Domain service | `docs/product/bounded-contexts/{context}/domain-services/{ServiceName}.md` | Stateless logic that doesn't belong to a single entity |

Where `{bounded-context-name}` is the kebab-case name of the bounded context (e.g., `event`, `submission`, `review`, `scheduling`, or any future context)

---

## 📐 Business Rules & Invariants Extraction

During entity lifecycle creation, you MUST identify all business rules and invariants that govern the entity's state machine, transitions, domain methods, or value objects:

1. Use the templates provided at:
   - `templates/business-rules.md`
   - `templates/invariants.md`
2. Extract each identified business rule to:
   - `docs/product/bounded-contexts/{bounded-context-name}/business-rules/BR-[XXX]-[rule-name].md`
3. Extract each identified invariant to:
   - `docs/product/bounded-contexts/{bounded-context-name}/invariants/INV-[XXX]-[invariant-name].md`
4. Ensure the generated entity lifecycle document links to these extracted files under its **Invariants & Business Rules** section using relative markdown links (e.g., `../business-rules/BR-[XXX]-[rule-name].md`)
5. **Complete the `Traceability` section of every rule/invariant you create** (`templates/business-rules.md`
   §5, `templates/invariants.md` §6) — `Traces up to` (journey, flow), `Enforced by` (one row per
   layer that can reject the policy, naming the file **and** the guard, each marked ✅ Verified /
   ⚠️ Unverified / ⏳ Planned according to what you read in the code) and `Verified by` (test file **and**
   test title). A rule with an empty `Enforced by` table is not finished; a ✅ you did not earn by opening
   the file is worse than ⚠️. Convention: `../guidelines/traceability.md`
6. Complete the **`Enforcement & tests`** table in the entity/value-object document you are generating, so
   each rule listed under **Invariants & Business Rules** also names its enforcing member and test file —
   that table is the reverse edge of item 5, and both must be written in the same change
7. **Step 4 — Close Reciprocal Links in Parent Flow(s) & Existing `BR-XXX` Docs:**
   - Open each parent Flow (`docs/product/bounded-contexts/{ctx}/flows/journey-XX-*.md`) that this entity realizes.
   - Inside **`## 🔗 Linked Documentation` ONLY** (do NOT rewrite the flow's behavioral body, walkthrough, or diagrams):
     - Add the newly created Entity / Value Object / Domain Service link to `### Linked Domain Models & ADRs` (replacing any `⏳ Pending Phase 3` placeholder).
     - Add every `INV-XXX` that traces up to this Flow to `### Enforced Invariants` (replacing any `⏳ Pending Phase 3` placeholder). This closes both ends of the `INV-XXX ↔ Flow` edge so `audit-docs/scripts/check-reciprocity.sh` passes.
   - Update any Phase 2 `BR-XXX` enforced by this entity/VO/service by adding the corresponding row in its `### Enforced by` table (`⏳ Planned` in Greenfield, `✅ Verified` if confirmed in code).

---

## ⏭️ Next Step in the SDLC Workflow

Once the Domain Model (`entities/`, `value-objects/`, `domain-services/`, `invariants/INV-*`) is approved and reciprocal links are closed:
* **Invoke `/create-features` (Phase 3b — Feature Slicing)** to slice the Phase 2 Flow + Phase 3 Domain Model into concrete vertical feature specifications (`working-on/active/[change]/features/feature-NN-*.md`) with exact Domain Exceptions, HTTP Error Contracts, TOCTOU/concurrency guards, and Layer Scopes ready for **`/implement-flow` (Phase 4)**.

---

## 📖 Documentation Structure

This skill is **language- and framework-agnostic**. File paths and class conventions should follow the target repository's established architecture (consult `AGENTS.md` or `ARCHITECTURE.md`).

### Entities (aggregate roots / child entities)
1. **Definition & Context** - Description, database table / collection, primary key, implementation source path
2. **State Machine Diagram** - Mermaid state diagram showing all states and transitions
3. **State Transition Matrix** - Complete mapping of allowed state changes, every row carrying a Status
4. **State Definitions** - Detailed criteria for each state
5. **Domain Behavior** - Every public method the class exposes, each with a Status
6. **Domain Events** - Event, constructing call site, payload, and the consumer that exists today, each with a Status
7. **Invariants & Business Rules** - Links to extracted BRs and INVs, plus the `Enforcement & tests` reverse edge
8. **Repository Interface** *(aggregate roots only)* - The persistence port transcribed from `domain/`, signature included
9. **Linked User Stories & Flows** - References to flows that interact with the entity

### Value Objects
1. **Definition** - Description, type (`Simple Value Object | Composite Value Object`), immutability, validation summary, implementation source path
2. **Composition** - Property, type, and description table
3. **Validation Rules** - Rule name and what is validated/why
4. **Behavior & Methods** - Factory methods (`create()` for validated new instances, `fromData()` for persistence reconstitution), getters, and equality methods, each with a Status (`✅ Built` / `⏳ Planned`)
5. **Error Conditions** - Exception class, trigger condition, and Status
6. **Invariants & Business Rules** - Links to relevant INVs and BRs, plus the `Enforcement & tests` reverse-edge table
7. **Referenced By** - Which aggregates, entities, or use cases embed this VO
8. **Related Value Objects** - Related VOs in the same or adjacent bounded contexts

### Domain Services

Two parts, so a PM can stop after Part A:

**Part A — Product View** (shipped behaviour, business language, no code names)
1. **Summary** - One sentence: what it decides and why it matters
2. **Business Context** - Why it is a domain service, the business problem it solves, participating flows
3. **How It Decides** - Decision paths, governing policies (BRs and INVs), one business-language decision flow per path
4. **Pending Changes** - Changes coming from an open proposal (change, slice, proposal link, ticket, status); removed when the slice ships

**Part B — Developer View**
1. **Definition** - Type and implementation source path
2. **Collaborators** - Dependencies, what each provides, Built/Planned status
3. **Methods** - Each public method: guards, steps, side effects, return value, status
4. **Sequence Diagram** - One diagram showing all method orchestration flows (use `rect` blocks per method)
5. **Rules & Invariants Enforced** - BRs and INVs the service enforces, with the method that enforces each (a domain service may enforce business rules as well as invariants)
6. **Traceability** - `Enforced by` (file + guard + status) and `Verified by` (test file + test title)
7. **Linked Flows** - Which flows invoke which methods and at which step

---

## 📚 Bundled Resources

### Templates
| Template | Purpose |
|----------|---------|
| `templates/entity-lifecycle.md` | Entity lifecycle document template |
| `templates/value-object.md` | Value object document template |
| `templates/domain-service.md` | Domain service document template |
| `templates/business-rules.md` | Business rule documentation template |
| `templates/invariants.md` | Invariant documentation template |

### Guidelines
| Guideline | Purpose |
|-----------|---------|
| `../guidelines/flow-documentation-structure.md` | Flow documentation standards (reference) |
| `../guidelines/business-rules-vs-invariants.md` | When to use BR vs INV, differences and enforcement |
| `../guidelines/traceability.md` | Linking rules to flows, entities, code and tests — both ends of every edge |

---

## 🔗 Related Documentation

- User journey docs: the repo's journey/inception documentation — discover the path, don't assume `docs/inception/`.
- Bounded contexts: the repo's product docs tree — discover the path, don't assume `docs/product/`.

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — return to the failed step and fix the violation first:
- [ ] **Code / Flow Read Evidence (`Code Is Truth`):** List the Phase 2 flow docs read AND the exact domain class, value object, repository port, and event source files opened via `read_file` (or state `"Greenfield — all rows marked ⏳ Planned in future tense"`): `<source & flow paths>`
- [ ] **Template Read Evidence:** Exact `templates/*.md` paths passed to `read_file` in this turn: `<paths>`
- [ ] **Output & State Parity Evidence:** Exact doc path written and number of states/transitions matched 1:1 across Mermaid diagram, Transition Matrix, and State Definitions: `<path, N states>`
- [ ] **State Litmus Test Evidence:** Confirm every state in `stateDiagram-v2` changes future allowed transitions, no policy-rejection reasons were modeled as separate states, and any non-transitioning rejections are documented in `### Non-Transitioning & Policy-Rejected Outcomes` (or `N/A`): `<N lifecycle states, M non-transitioning outcomes>`
- [ ] **Bidirectional Traceability & Step 4 Link Closure Evidence:** List all `INV-XXX` / `BR-XXX` files created/updated with complete `Traceability` tables (`Traces up to`, `Enforced by`, `Verified by`), matching rows in `### Enforcement & tests`, AND confirm reciprocal Entity + `INV-XXX` links were added to parent Flow `## 🔗 Linked Documentation` without altering the flow body: `<INV/BR & Flow paths>`
</self_validation_gate>

---

**Last Updated:** 2026-11-28  
**Version:** 2.0 (Phase 3 Domain Modeling & Invariant Ownership + Step 4 Reciprocal Flow Link Closure)  
**Changes from v1.2:**
- Added `🔍 Code Is Truth`: open the class, its value objects, the repository port and `domain/events/`
  before writing any row; every table row is an earned claim with a Status
- `Documentation Structure → Entities` now lists `Domain Behavior`, `Domain Events` and
  `Repository Interface` — the three sections whose absence let unbuilt mutators be documented in the
  present tense
- Templates `entity-lifecycle.md`, `value-object.md` and `domain-service.md` gained `Status` columns
  (`✅ Built` / `⚠️ Unverified` / `⏳ Planned`) and a status legend
**Changes from v1.1:**
- Domain service documentation structure updated: sequence diagram + one flow diagram per method
- `templates/domain-service.md` updated with separate flow diagram blocks per method and `rect`-based sequence diagram
**Changes from v1.0:**
- Output path now distinguishes entities, value-objects, and domain-services folders
- Documentation Structure split into three sections matching DDD classifications
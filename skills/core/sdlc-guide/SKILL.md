---
name: sdlc-guide
description: >-
  Wayfinder and router skill for the SDLC workflow.
  LOAD THIS SKILL when user mentions: what skill should I use, sdlc guide,
  how do I start, help with sdlc, what is the next step, or ask-sdlc.
disable-model-invocation: false
---

# PROTOCOL: SDLC-GUIDE (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP          -> REQUIRED_TOOL                                        -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
Step 1: Classify Goal -> match user intent against Flow Router (Categories A-F)-> Recommended `/skill-name` command + rationale           -> 🛑 HALT TURN (Or read target SKILL.md if executing)
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE Step 1 to understand the user's project stage and goal, but the routing contract is fixed (`workflow structure = immutable | step reasoning = flexible`).
2. ROUTER-ONLY INVARIANT: `sdlc-guide` is a wayfinder and router skill. Never improvise or execute a downstream workflow (such as drafting an ADR, flow doc, proposal, or entity lifecycle) from memory inside `sdlc-guide`.
3. DELEGATION LOCK: If the user wants you to execute the recommended skill immediately, you MUST call `read_file` on that skill's `SKILL.md` and follow its `<state_machine>` and `<output_contract>`.
4. ESCAPE HATCH: If the user's goal does not fit any branch in the Flow Router, do not silently improvise and do not force-fit: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- OUTPUT_TYPE: Exact skill recommendation (`/skill-name`) mapped from the Flow Router tree (`A` through `F`) with a brief explanation of why it fits the user's current stage.
- ESCAPE_HATCH: If the request spans multiple stages, list the ordered sequence of `/skill-name` commands and ask the user which stage to start with.
</output_contract>

# SDLC Skills Guide & Wayfinder

I help you choose the right skill for your current task within the Spec-Driven, DDD & TDD Software Development Life Cycle.

## 🧭 Flow Router

```text
What is your immediate goal?
│
├── 🟢 A. I'm starting a brand new product / initiative from scratch
│   ├── Want an 8-step product vision & MVP canvas?   ──> /inception-workshop
│   ├── Want a visual HTML board of your Inception?   ──> /inception-board
│   ├── Want to break down stories & release waves?   ──> /user-story-mapping
│   ├── Want an interactive 2D HTML Story Map?        ──> /story-map-board
│   └── Want a formal Product Requirements Document?  ──> /prd-workshop
│
├── 🔵 B. I have user stories/journeys and need specifications & domain models
│   ├── 1. Behavioral user journeys & BR-XXX (What)   ──> /create-flow-documentation
│   ├── 2. Domain model, State Machines & INV-XXX (How) ─> /create-entity-lifecycle
│   └── 3. Vertical technical feature slices (Bridge) ──> /create-features
│
├── 🟣 C. My specs and domain models are ready, time to code
│   ├── Scaffold a new Bounded Context package        ──> /create-module
│   └── Implement feature step-by-step with TDD/DDD   ──> /implement-flow
│
├── 🟠 D. I need to modify, decommission, or evolve an existing flow or create Jira/Linear tickets
│   ├── Draft bounded Epic / BE-FE Stories (PM & EM)  ──> /create-tickets
│   ├── Visual PM/Dev HTML status board for a change  ──> /status-board
│   ├── Fix a confirmed bug / hotfix (test-first)     ──> /fix-bug
│   ├── Modify existing behaviour (Light/Std/Full)    ──> /modify-flow
│   ├── Decommission / retire feature, flow, persona  ──> /decommission
│   ├── Modularize / untangle repo (Arch Ratchet)     ──> /arch-ratchet
│   ├── Defer / reclassify / close risk or cleanup    ──> /defer-item
│   └── Brownfield/Legacy code needs specs extracted   ──> /reverse-engineer-domain
│
├── 🏛️ E. I need to make or evolve an architectural decision
│   ├── Kick off tech stack & architecture debate (0 -> ADRs) ─> /architecture-workshop
│   ├── Record a new Architectural Decision Record    ──> /adr-create
│   ├── Amend an existing ADR non-destructively       ──> /adr-amend
│   ├── Benchmark technology stack & 2026 standards   ──> /adr-review-alternatives
│   ├── Score ADR quality and compliance              ──> /adr-validate
│   └── Compile visual HTML ADR Board & lineage graph ──> /adr-board
│
└── 🔍 F. I need to review a diff, explore the system, audit docs, or migrate to a newer sdlc-skills version
    ├── Security review of a diff (sinks, PII, auth)  ──> /security-review
    ├── Independent code review of a diff before PR   ──> /code-review
    ├── Query flows, business rules, or events        ──> /explore-domain
    ├── Compile visual HTML Living Domain Map         ──> /domain-map
    ├── Check if code has drifted from living docs     ──> /audit-docs
    ├── Audit and maintain agent instructions/rules   ──> /agents-maintainer
    └── Upgrade existing docs to a new pack version   ──> Read `MIGRATION.md` (lossless prompts)
```

## How to interact

Tell me what you are working on or what stage of development you are in, and I will recommend the exact skill command and parameters to invoke.

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — fix the violation first:
- [ ] **Router Discipline Evidence:** State the matched Flow Router branch (`A`–`F`) and recommended `/skill-name` command: `<branch -> /skill>`
- [ ] **Delegation Lock Evidence (if executing):** Exact target `skills/<category>/<skill>/SKILL.md` path passed to `read_file` before executing any downstream step: `<path or Router-Only>`
</self_validation_gate>

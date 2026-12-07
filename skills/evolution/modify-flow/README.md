# Modify Flow Skill - Summary

## 📦 Skill Overview

**Location:** `skills/evolution/modify-flow/SKILL.md`

**Purpose:** Propose, plan, implement, and document a change to a flow/entity/business rule that is
**already documented** — as opposed to `create-flow-documentation` / `create-entity-lifecycle`, which
document something for the first time. Language- and framework-agnostic: it discovers each target repo's
own conventions rather than assuming a stack.

---

## 🎯 What This Skill Does

When you ask to modify existing behaviour (disable a feature, change a formula, alter a rule), this skill
will:

1. **Discover this repo's own conventions first (`STEP_00`)** — where its flow/entity/BR docs live, what
   language and source layout it uses, its real test/build/format commands, whether it has a feature-flag
   system, and any cross-repo dependencies.
2. **Triage the ceremony tier (`STEP_00B`)** — classify into **Light**, **Standard** (default), or
   **Full** (or redirect pure removals/sunsets to `/decommission`).
3. **Ground the change in reality (`STEP_01`)** — read affected docs, verify against real source code
   (Code is Truth), cross-check `INV-*` invariants across bounded contexts, trace boundary values, audit
   **untrusted inputs → sinks & personal data exposure**, check **external consumers & production signal**,
   and map ticket **acceptance criteria**.
4. **Write a proposal (`STEP_02`)** under `docs/product/working-on/active/[change-name]/proposal.md` with:
   - Product Rationale, Current vs. Desired Behaviour (citing real classes/methods), and Scope of Change
   - Concurrency, TOCTOU, Invariant Integrity, Untrusted Input → Sinks, and Personal Data Exposure analysis
   - Migration, Backward Compatibility, External Consumers, and Production Signal assessment
   - Acceptance Criteria Coverage, Delivery Slices, Impact on Existing Documentation, and Open Questions
5. **Write an implementation plan (`STEP_03`)** (`implementation-plan.md` or `parallel-change-plan.md`)
   derived from the proposal's Scope of Change table, following this repo's real layering and test style.
6. **Guide implementation & reviews (`STEP_04`)** — phase by phase with full test/arch suites, formatter
   per phase, `/security-review`, and independent `/code-review` before opening the PR (routing any
   accepted risks through `/defer-item`).
7. **Update the original living docs in place (`STEP_05`–`STEP_06`)** — updating derived and living
   upstream docs, closing bidirectional traceability edges, running changed-claim and relative-link
   checks, and transitioning `working-on/` through Grace Period to Purge.

---

## 🚀 How to Use This Skill

### Natural Language Triggers

- "I want to change [existing behaviour]"
- "Create a modification proposal for [flow/entity/rule]"
- "How do we document this change before implementing it"
- "Modify [flow] to..."

---

## 📁 Files

```text
skills/evolution/modify-flow/
├── SKILL.md                        # Main Level 3 skill instructions
├── README.md                       # This summary
├── templates/
│   ├── proposal.md                 # Modification proposal template
│   ├── implementation-plan.md      # Phased implementation plan template
│   └── parallel-change-plan.md     # Variant: Expand -> Migrate -> Contract for staged migrations
└── evals/
    └── evals.json                  # Test cases for evaluation
```

---

## ✅ Quality Checklist

Every proposal ensures:

- [ ] Repo conventions discovered first — no assumed stack, folder names, or commands
- [ ] Triage tier (`Light` / `Standard` / `Full`) explicitly chosen; `STEP_01.10` (boundaries) and `STEP_01.11` (untrusted input & PII) enforced even in `Light`
- [ ] Current/Desired Behaviour citing real file paths and method names, verified against source code
- [ ] Untrusted Input → Sinks, Personal Data Exposure, External Consumers, Production Signal, and Acceptance Criteria Coverage filled (or explicitly marked `"N/A — [rationale]"`)
- [ ] Open Questions left unresolved for the user, not decided unilaterally
- [ ] Impact on Existing Documentation naming the exact docs to update in place (no parallel living docs)

Every implementation plan & delivery ensures:

- [ ] Phases derived from Scope of Change, ordered per this repo's real layering
- [ ] Boundary, concurrency/TOCTOU, idempotency, and untrusted-input tests included
- [ ] Formatter run after every phase; full unit, architecture, integration, and lint suites pass
- [ ] `/security-review` and independent `/code-review` run before PR; accepted findings recorded via `/defer-item`
- [ ] Living docs updated in place with 0 broken links and 0 stale claim copies

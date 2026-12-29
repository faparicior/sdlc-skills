# Migration Guide

This guide explains how to upgrade existing repositories using `sdlc-skills` when a release introduces structural changes to templates, workflows, or guidelines.

> **Backward Compatibility Principle (Boy Scout Rule):**
> You do **not** need a "big bang" migration to adopt a new version. Existing living docs continue to work with `/audit-docs` and `/modify-flow`. You can migrate documents incrementally as you touch them, or migrate one bounded context at a time using the lossless prompts below.

---

## Migrating from `v0.19.6` to `v0.20.0` *(Optional)*

### What Changed

This release closes event-adapter tracking, cross-repo CI/contract prerequisite, and `status-board` edge-wiring gaps across `/implement-flow`, `/modify-flow`, and `/status-board`:

* **`/implement-flow` (`SKILL.md`, `templates/flow-development-plan.md`):**
  * Added `Local adapter / touchpoint` column to `🔗 Cross-Repo Dependencies` and clarified that `Deploy order note` covers both runtime deploy order and CI/test contract prerequisites (flagged before Phase 3 at Gate 2).
  * Added a generic schema/contract check in Step 1.4 and Phase `0.0` asking whether any new or changed value (enum variant, discriminator/type, payload field, or error code) requires an external schema update and backward-compatibility check.
  * Added conditional checkboxes (`N/A — [1-line rationale]`) in Phase `3.1` (event serialization & schema-version tests) and Phase `3.2` (confirm `Deploy first? = ✅` contract PRs are published/pinned before bumping local adapters; list changed event adapter(s), schema version `new | <old> → <new>`, and contract repo/PR).
* **`/modify-flow` (`SKILL.md`, `templates/proposal.md`, `templates/implementation-plan.md`, `templates/parallel-change-plan.md`):**
  * Added `Local adapter / touchpoint` column to `Cross-Repo Dependencies` across all three templates (and synced `proposal.md` §7 `OUTPUT CONTRACT`) with CI/test contract prerequisite wording.
  * Added a conditional `Cross-repo prerequisites ready` checkbox to `## 1. Pre-Implementation Checklist` in `implementation-plan.md` and `parallel-change-plan.md`.
  * Extended `STEP_00.5`, `STEP_01.7`, `STEP_03` `OUTPUT CONTRACT`, and `implementation-plan.md` Phases to cover event schema bumps, backward-compatibility checks, test-first serialization/version tests, and local event adapter tracking.
* **`/status-board` (`SKILL.md`, `templates/status-board.html`, `templates/status.json`):**
  * Step 1 now explicitly covers both `/modify-flow` (`§0`, `§2–§4`) and `/implement-flow` (`🔗 Cross-Repo Dependencies`, `Phase 0–6`) plan formats, reads `Local adapter / touchpoint` to map external touchpoints to `dddLayers`, and derives untouched flow context nodes (`action: "unchanged"`) by walking real code to entry points and domain ports (keeping edges between neighbouring columns and noting async broker re-entry in the consumer's `note`).
  * Step 2 adds explicit `architectureImpact.edges` rules: edges toward downstream shared-contract/messaging repos MUST originate from the owning `secondaryAdapters` node (never `domain` or `application`), while upstream external systems connect into `primaryAdapters`.
  * `templates/status-board.html` adds muted/dashed `· CONTEXT` styling, a `Full flow | Changes only` toggle (per-audience `localStorage`, defaulting to `Full flow` in Dev view and `Changes only` in PM view) with deduplicated dashed bridge edges, and SVG orthogonal arrow/wrapping fixes (removing `width/height: 100%` on `.flow-svg`, `overflow-wrap: anywhere`, clamped rounded elbows with straight arrowhead lead-in, and left-to-right backward edges).
  * `templates/status.json` includes an unchanged domain port example (`port-example`) illustrating neighbouring-column wiring (`application → domain → secondaryAdapters`).

This release is **100% backward-compatible** — existing living docs require no changes. Any in-flight cross-repo proposal, plan, or `status.json` under `working-on/active/` can adopt the new column, checkboxes, and edge rules when resumed.

### Optional Migration Prompt (Updating In-Flight Cross-Repo Plans & `status.json` Edges)

If you have active cross-repo proposals/plans or a `status.json` under `working-on/active/`, paste this prompt into your agent:

```markdown
We upgraded `sdlc-skills` to v0.20.0 (`Cross-Repo Dependencies` now includes `Local adapter / touchpoint`, plans track `Deploy first? = ✅` contract prerequisites and event adapters/serialization tests, and `/status-board` requires downstream shared-contract edges to start from `secondaryAdapters`).

Update the active change `<change-slug>` under `docs/product/working-on/active/` **without losing any existing content or checked progress**:

1. **Audit (no edits yet):** Read `proposal.md`, `implementation-plan*.md`, and `status.json` (if present). List:
   - each external repo row missing `Local adapter / touchpoint` or CI/test prerequisite clarity,
   - any published or changed event (or new enum/discriminator/payload value) whose adapter, schema version, or serialization/version test is missing from the plan,
   - any `status.json` `architectureImpact.edges` entry pointing to a downstream `shared-repo`/`messaging` touchpoint from `domain` or `application` instead of `secondaryAdapters`.
   **STOP and wait for my approval.**
2. **Update:** After I approve, add the `Local adapter / touchpoint` column and missing conditional checkboxes (`N/A — [1-line rationale]` where inapplicable) to the proposal/plan, preserving every existing `[x]` checkbox. Then refresh `status.json` and re-render `status.html` via `/status-board` so every downstream contract edge originates from its owning `secondaryAdapters` node.
```

---

## Migrating from `v0.12.0` to `v0.13.0` *(Optional)*

### What Changed

This release adds two read-only pre-PR review skills and expands `/modify-flow` with security, external-consumer, observability, and review checkpoints:

* **New Skills — `/security-review` & `/code-review` (`skills/auditing/`):**
  * `/security-review`: diff-scoped security audit (`Untrusted Input → Sink Trace`, PII/secrets exposure, AuthN/AuthZ/IDOR, TOCTOU/replay/abuse, trust boundaries, crypto/config, dependencies) with a 4-column findings table and `/defer-item` handoff for accepted risks.
  * `/code-review`: independent pre-PR engineering review (avoiding confirmation bias from `proposal.md`, preferring a clean subagent or fresh session) covering correctness/boundaries, external consumers/contracts, DDD architecture, test quality, observability, and diff hygiene.
* **`/modify-flow` Hardening:**
  * New grounding checks `STEP_01.11` (untrusted input → sinks & personal data, enforced in `Light` tier too) and `STEP_01.12` (external consumers, production signal, and acceptance criteria coverage).
  * Additive rows in `templates/proposal.md` (`Untrusted Input → Sinks`, `Personal Data Exposure`, `External Consumers`, `Production Signal`, and `### Acceptance Criteria Coverage`) and new validation checkboxes in `templates/implementation-plan.md` & `templates/parallel-change-plan.md` (untrusted-input tests, formatter after every phase, `/security-review`, independent `/code-review`, relative link check).

This release is **100% backward-compatible** — existing living docs require no changes. Any in-flight `proposal.md` under `working-on/active/` can adopt the new rows when resumed.

---

## Migrating from `v0.11.0` to `v0.12.0` *(Optional)*

### What Changed

This release introduces a structured taxonomy and dedicated Level 3 skill for deferred engineering and product items so flat `deferred-decisions/` folders do not turn into a mixed junk drawer:

* **Canonical Taxonomy & 4 Templates (`guidelines/deferred-items.md` + `guidelines/templates/deferred/`):** Organizes deferred items into 4 lifecycle-driven buckets under `<docsRoot>/deferred/` plus a synced `README.md` index:
  * `accepted-risks/` (`accepted-risk.md` — `Revisit Trigger`, `Current Guard / Mitigation`, `Fix Shape`)
  * `product-decisions/` (`product-decision.md` — `Decision Owner`, `Blocking Milestone / Gate`, `Options & Trade-offs`)
  * `investigations/` (`investigation.md` — `Observed Evidence`, `Working Hypothesis`, `Next Diagnostic Step`)
  * `scheduled-cleanups/` (`scheduled-cleanup.md` — `Type`, `Trigger / Sunset Date`, `Execution / Removal Checklist`, feeding directly into `/decommission` for code removals)
* **New Skill — `/defer-item` (`skills/evolution/defer-item/`):** Level 3 XML skill with `create`, `update`/`reclassify`, and `resolve` modes, enforcing `TEMPLATE LOCK`, `Last verified` (`HEAD` SHA), synced `deferred/README.md`, and **zero `✅ Resolved` zombies** (delete on resolution; promote permanent architectural choices to `docs/adr/`).
* **Hardened XML Control Planes:** Added `DEFERRED ITEMS LOCK` / `DEFERRED ITEMS HYGIENE CHECK` inside `<execution_invariants>` / `<output_contract>` across `/modify-flow`, `/implement-flow`, `/decommission`, `/audit-docs`, and `/setup-sdlc`.

This release is **100% backward-compatible** — existing `deferred-decisions/` folders continue to be audited by `/audit-docs`.

### Optional Migration Prompt (Reorganizing a Flat `deferred-decisions/` Folder into `deferred/`)

If your repository already has a flat `deferred-decisions/` folder with mixed risks, product questions, investigations, cleanups, or already-resolved items, paste this prompt into your agent:

```markdown
We upgraded `sdlc-skills` to v0.12.0 (`guidelines/deferred-items.md` + `/defer-item` organize deferred items into `deferred/{accepted-risks,product-decisions,investigations,scheduled-cleanups}/` + `deferred/README.md`, and delete `✅ Resolved` zombies).

Reorganize `<docsRoot>/deferred-decisions/` into `<docsRoot>/deferred/` **without losing any evidence, context, or links**:

1. **Read contracts & audit (no edits yet):** Read `guidelines/deferred-items.md` and the 5 templates under `guidelines/templates/deferred/`. Inspect every file in `<docsRoot>/deferred-decisions/` against current `HEAD` (`git rev-parse --short HEAD`). Present a classification table mapping every file to:
   - `DELETE (already resolved)` — any `✅ Resolved` / fixed-in-code item,
   - `accepted-risks/` — known technical trade-offs accepted until a measurable `Revisit Trigger`,
   - `product-decisions/` — business/product/contract questions waiting on an owner before a gate,
   - `investigations/` — unconfirmed anomalies/hypotheses/runtime configs needing a diagnostic step,
   - `scheduled-cleanups/` — concrete deferred cleanups (rollout code, dead code, tests, metrics, docs) with a trigger/sunset date.
   **STOP and wait for my approval.**
2. **Migrate losslessly:** After I approve, create `<docsRoot>/deferred/{accepted-risks,product-decisions,investigations,scheduled-cleanups}/`, move and normalize each surviving file to its matching template (preserving all evidence, ticket links, and `Affects`, updating `Last verified` to current `HEAD`), delete confirmed resolved zombies, generate `<docsRoot>/deferred/README.md` from the index template, and update any relative links in other docs pointing to the old `deferred-decisions/` paths (`grep -rn "deferred-decisions/" <docsRoot>`).
3. **Verify:** Run `audit-docs/scripts/check-links.sh <docsRoot>` and confirm `0 broken links` and 100% parity between `deferred/README.md` and files on disk.
```

---

## Migrating from `v0.10.0` to `v0.11.0` *(Optional)*

### What Changed

This release introduces a dedicated subtractive workflow (**`/decommission`**) and clarifies the living-doc rule for retired/superseded rules so zombie docs never accumulate in `bounded-contexts/`:

* **New Skill — `/decommission` (`skills/evolution/decommission/`):** The reverse mirror of the forward SDLC (`Inception -> Specs -> Code`), supporting 3 tiers (`Light` pure code deletion, `Standard` feature/flow retirement, and `Full` product/module/persona retirement). Traces blast radius top-down to catch shared-path traps, executes outside-in compile-safe deletions in **2 checkpoints** with pin tests, fixture swaps, and **one commit per layer** (no additive TDD ritual), verifies with an 8-category leftover grep checklist, and closes docs bottom-up back to `docs/inception/` and ADRs.
* **Additive-Only Redirect Guards:** `/implement-flow` and `/modify-flow` now redirect pure removals/decommissioning to `/decommission` (and `/decommission` can adopt an already-approved `proposal.md` from `/modify-flow`).
* **Living-Doc Deletion Rule (`guidelines/traceability.md`, `/decommission`, `/modify-flow`):** Living docs under `bounded-contexts/` describe **currently shipped code only**. When a `BR-*`, `INV-*`, `flow-*`, or entity doc has **zero unique live code enforcing it** (removed or fully absorbed/superseded by other active rules), **delete the file** (`rm`), clean all reciprocal links (`0 broken links / 0 half-edges`), **never reuse the retired ID**, and optionally add a 1-line tombstone row in a `Retired IDs` table at the bottom of the folder's `README.md` index. Reserve `Deprecated` / `Superseded` status for **ADRs** (`docs/adr/`), which are an append-only decision log.

This release is **100% backward-compatible** — existing living docs require no mandatory schema changes.

### Optional Cleanup Prompt (Removing Zombie "Deprecated / Superseded" Rules from `bounded-contexts/`)

If your repository currently has `Deprecated` or `Superseded` `BR-*` / `INV-*` / `flow-*` files sitting in `bounded-contexts/` with zero unique live code behind them, paste this prompt into your agent:

```markdown
We upgraded `sdlc-skills` to v0.11.0 (`bounded-contexts/` describes currently shipped production code only — retired or fully superseded rules with zero unique live code should be deleted rather than kept as zombie "Deprecated" docs, while never reusing retired IDs).

Audit `docs/product/bounded-contexts/<context>/` for zombie deprecated/superseded docs:

1. **Audit (no edits yet):** Find every `BR-*`, `INV-*`, `flow-*`, or `entity` doc marked `Deprecated`, `Superseded`, or `Decommissioned`, or whose `Enforced by` rows are empty or fully duplicated in another active rule. For each candidate, confirm against real code (`grep`) that zero unique live guards remain, and list every file/index that links to it. **STOP and wait for my approval.**
2. **Clean Up:** After I approve, delete the confirmed zombie files, remove all reciprocal links pointing to them, verify any surviving behaviour is already documented in its owning active rule/doc, and add a 1-line row per retired ID to a `Retired IDs` table at the bottom of the folder's `README.md` index (e.g. `| BR-014 | YYYY-MM-DD | Superseded by BR-003, BR-017 (#PR) |`) so the ID is never reused.
3. **Verify:** Run `audit-docs/scripts/check-links.sh` and `audit-docs/scripts/check-reciprocity.sh` and confirm 0 broken links and 0 half-edges.
```

---

## Migrating from `v0.9.1` to `v0.10.0` *(Optional)*

### What Changed

This release closes the post-implementation documentation drift gaps between `/implement-flow`, `/modify-flow`, and `/audit-docs`:

* **`/implement-flow` (Phase 4):** Added mandatory **`Step 4: Sync Living Docs & Traceability`** and **`Step 5: Close Working-On Lifecycle`** (plus **`Phase 6`** in `templates/flow-development-plan.md` and matching `<self_validation_gate>` evidence). Greenfield and `/modify-flow` implementations now reconcile `bounded-contexts/` flows, entities, VOs, domain services, `BR-*`, and `INV-*` (`⏳ Planned` → `✅ Built` / `✅ Verified`), populate `Enforced by` across all layers and `Verified by` with real test titles, promote approved `🧠 Agent Design Decisions`, run link/reciprocity checks, and transition `working-on/active/[change]/` → `grace-period/` on the final slice.
* **`/modify-flow` (`STEP_05`):** Added an explicit **Mini Claim Sweep & Mechanical Checks** step (sweeping changed values/statuses/behaviours across living docs and checking relative links + reciprocity) and synced `templates/implementation-plan.md` Section 4 with a Post-Update Verification Checklist.
* **`/audit-docs`:** Aligned with `/modify-flow` `STEP_01.4` by distinguishing **Bucket A (Living Upstream Docs)** from **Bucket B (`🧊 Historical Snapshot` — frozen dated workshops/brainstorming/original MVP canvas)** so historical records are no longer flagged as perpetual `⚠️ Stale` drift.
* **`guidelines/traceability.md`:** Documented Phase 4 (`/implement-flow`) traceability closure.

This release is **100% backward-compatible** — existing living docs require no mandatory schema changes.

### Optional Cleanup Prompt (Reconciling Already-Implemented Flows Left in `⏳ Planned`)

If you already implemented flows under `v0.9.x` and `/audit-docs` reports `⏳ Planned` statuses, empty `Verified by` tables, or shipped folders still sitting in `working-on/active/`, paste this prompt into your agent:

```markdown
We upgraded `sdlc-skills` to v0.10.0 (`implement-flow` now closes living docs, traceability, and `working-on/` lifecycle in Step 4 & Step 5).

Reconcile the already-shipped flow `<bounded-context>/<flow-or-change-name>` against real code without losing any documented rules:

1. **Inspect (no edits yet):** Read the shipped source files, tests, `docs/product/bounded-contexts/<ctx>/{flows,entities,value-objects,domain-services,business-rules,invariants}/`, and any `docs/product/working-on/active/<change>/` folder. List every `⏳ Planned` row that is now built in code, every missing `Enforced by` / `Verified by` entry, any `🧠 Agent Design Decisions` that should be promoted to living docs, and whether `working-on/active/<change>/` has remaining unshipped slices. **STOP and wait for my approval.**
2. **Sync Living Docs:** After I approve, execute `implement-flow` Step 4 & Step 5: flip implemented rows to `✅ Built` / `✅ Verified` (present tense), fill `Enforced by` across all real layers and `Verified by` with `grep`-verified test titles, promote approved design decisions, and move `working-on/active/<change>/` to `working-on/grace-period/` if all slices are shipped.
3. **Verify:** Run `audit-docs/scripts/check-links.sh` and `audit-docs/scripts/check-reciprocity.sh` and confirm 0 broken links and 0 one-way traceability edges.
```

---

## Migrating from `v0.6.0` to `v0.6.1` *(Optional)*

### What Changed

* **`/create-entity-lifecycle` (Phase 3):** Added the **State Litmus Test** invariant and **`### Non-Transitioning & Policy-Rejected Outcomes`** under `State Transition Matrix`. Policy rejections that leave an entity in its current state while recording a reason are no longer modeled as fake lifecycle states (you may optionally draw at most 1 collapsed self-loop `State --> State : policy rejected (records reason)`).
* **`/create-features` (Phase 3b):** Added **`## 🗺️ Technical Sequence Diagram (By Layer)`** (`Interface → Application → Domain → Repository / Outbox → Worker`) and expanded `## 🔗 HTTP / API Contract` with an explicit **`### Endpoint & Payload Contract`** (endpoint, auth, idempotency, request & success response shapes) alongside `### Error Contract` so backend, frontend, and mobile agents can work contract-first in parallel.

This release is **100% backward-compatible** — existing entity docs require no mandatory changes.

### Optional Cleanup Prompt (Refactoring Fake Rejection States in Existing Entities)

If any existing `entities/*.md` doc modeled policy-rejection reasons as separate lifecycle states (e.g., `BLOCKED_BY_POLICY_A`, `REJECTED_BY_RULE_B`), paste this prompt into your agent:

```markdown
We upgraded `sdlc-skills` to v0.6.1 (`create-entity-lifecycle` now separates pure lifecycle states from `Non-Transitioning & Policy-Rejected Outcomes`).

Review `docs/product/bounded-contexts/<context>/entities/<Entity>.md` against `create-entity-lifecycle/SKILL.md` and `templates/entity-lifecycle.md`:

1. **Audit (no edits yet):** Check every state in `stateDiagram-v2` and `State Transition Matrix` against the State Litmus Test (does this state change which future operations/transitions are allowed?). List any states that are actually non-transitioning policy rejections or multiple states representing different reasons for the same block. **STOP and wait for my approval.**
2. **Refactor:** After I approve, remove fake rejection states from `stateDiagram-v2` (optionally replacing them with at most 1 collapsed self-loop `State --> State : policy rejected (records reason)`), move the individual policy rejections into `### Non-Transitioning & Policy-Rejected Outcomes`, and verify real code (`Code Is Truth`) for every `Status` cell.
3. **Verify:** Run `audit-docs/scripts/check-links.sh` and `audit-docs/scripts/check-reciprocity.sh` and confirm 0 issues.
```

---

## Migrating from `v0.5.x` to `v0.6.0`

### What Changed

`v0.6.0` cleanly decouples **Phase 2 (the "What")** from **Phase 3 (the "How")** and repositions **Feature Slicing (Phase 3b)** after Domain Modeling so flows never invent draft entities/states that have to be rewritten later:

| Artifact / Skill | `v0.5.x` (Previous) | `v0.6.0` (Current) |
| :--- | :--- | :--- |
| **Phase 2 (`/create-flow-documentation`)** | 3 Mermaid diagrams (Sequence, Flowchart, **State**), **Technical Notes** (endpoints, DB, DTOs), extracts both `BR-*` and `INV-*`. | **Black-box behavioral spec**: 2 Mermaid diagrams (`Actor ↔ System` Sequence + Decision Flowchart), **no State Diagram**, **no Technical Notes**, extracts **`BR-XXX` only**, captures strict rules as `Candidate Domain Constraints`. |
| **Phase 3 (`/create-entity-lifecycle`)** | Runs after `/create-features`; often contradicts Phase 2 drafts. | **Single source of truth** for Entity State Machines and **Domain Invariants (`INV-XXX`)**. Adds **Step 4 (`Close Links`)** to write reciprocal Entity and `INV-XXX` links into the parent Flow's `## 🔗 Linked Documentation` without rewriting the flow body. |
| **Phase 3b (`/create-features`)** | Ran before Phase 3 (had to guess Domain Exceptions, Entities, and Services). | Runs **after Phase 3** with a domain model prerequisite gate; grounded in real modeled Entities, VOs, Domain Services, `BR-XXX`, and `INV-XXX`. |
| **Auditing (`/audit-docs`)** | Expected technical notes & state diagrams inside Flow Docs. | Audits black-box Flow Docs natively while remaining backward-compatible with legacy/brownfield technical notes when present. |

---

### Step 1: Update the Skills Pack

Update `sdlc-skills` using your agent's installation method:

* **Claude Code:** `claude plugin update sdlc-skills`
* **Universal (Cursor / Windsurf / Antigravity / OpenCode / Pi):** `npx skills@latest add faparicior/sdlc-skills -a <agent>`
* **Local clone:** `git pull && bash scripts/link-skills.sh`

If `/setup-sdlc` copied shared guidelines into your repository (e.g. `docs/guidelines/traceability.md`, `docs/guidelines/flow-documentation-structure.md`), refresh those copies from the updated `guidelines/` directory.

---

### Step 2: Run the Lossless Migration Prompt (Optional — Per Flow or Bounded Context)

To migrate existing `v0.5.x` Flow documents to `v0.6.0` **without losing any domain knowledge** (such as State Diagrams, Domain Events, or technical constraints that may only exist in the old flow doc), paste the following prompt into your coding agent inside your project repository:

```markdown
We just upgraded `sdlc-skills` to v0.6.0:
- Phase 2 (`/create-flow-documentation`) is now a black-box behavioral spec (2 Mermaid diagrams: Actor ↔ System Sequence + Decision Flowchart; no Entity State Diagram; no Technical Notes; extracts `BR-XXX` only).
- Phase 3 (`/create-entity-lifecycle`) is the single source of truth for Entity State Machines and Domain Invariants (`INV-XXX`), and closes reciprocal Entity + `INV-XXX` links inside the parent Flow's `## 🔗 Linked Documentation` section.
- Phase 3b (`/create-features`) runs after Phase 3.

Migrate the existing documentation for `<bounded-context-name or path/to/journey-XX.md>` to the v0.6.0 format **without losing any information**. Follow these steps strictly:

1. **Read the updated v0.6.0 contracts:**
   - Read `create-flow-documentation/SKILL.md`, `create-flow-documentation/templates/flows.md`, and `create-entity-lifecycle/SKILL.md`.
2. **Pre-migration audit (DO NOT edit any files yet):**
   - Read the target `flows/journey-*.md` doc(s) and compare them against existing `entities/*.md`, `value-objects/*.md`, `domain-services/*.md`, `invariants/INV-*.md`, and `business-rules/BR-*.md`.
   - Report what internal design content currently in the Flow (State Diagram, Domain Events, DB/API Technical Notes, invariants) is **already covered** in `entities/` / `invariants/` / ADRs, and what exists **only in the Flow** and must be rescued first.
   - **STOP and wait for my approval before modifying any file.**
3. **Rescue to Phase 3 first (lossless):**
   - After I approve, merge any unique state transitions, domain events, or invariants from the Flow into the owning `entities/*.md` and `invariants/INV-*.md` docs (respecting `Code Is Truth`: verify against real code before marking `✅ Built`, otherwise mark `⏳ Planned`).
4. **Convert the Flow to Phase 2 black-box format:**
   - Rewrite the Flow using `create-flow-documentation/templates/flows.md` (2 behavioral Mermaid diagrams, walkthrough, Gherkin acceptance criteria, edge cases, `BR-XXX`).
   - Close all reciprocal links in `## 🔗 Linked Documentation` (`Enforced Business Rules`, `Enforced Invariants`, `Linked Domain Models & ADRs`).
5. **Mechanical verification:**
   - Run `audit-docs/scripts/check-links.sh <docs-root>` and `audit-docs/scripts/check-reciprocity.sh <docs-root>` and confirm `broken links: 0` and 0 one-way traceability edges.
```

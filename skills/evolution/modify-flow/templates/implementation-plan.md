# Implementation Plan: [Change Title]

<!--
Everything in [brackets] is a placeholder: replace with this repo's real files, commands, and names.
Remove all HTML comments (<!-- ... -->) in the delivered document.
-->

* **Status:** 📋 Planned | 🔄 In Progress | ✅ Complete
* **Proposal:** [proposal.md](./proposal.md)

### Resolved Open Questions

<!-- Carry each row over from the proposal's Open Questions table with its resolution filled in — if any are still unresolved, resolve them before starting. -->

| # | Question | Resolution |
| :---: | :--- | :--- |
| 1 | [Question from proposal] | [How it was resolved] |
| 2 | [Question from proposal] | [How it was resolved] |

---

## 0. Cross-Repo Dependencies

<!-- Fill this section only if the Scope of Change table in proposal.md spans more than one repository. Leave it blank (or remove the table) for single-repo changes. -->

| # | Repo | Role in this change | Local adapter / touchpoint | Deploy first? |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `[repo-name or path]` | [What changes there and why] | `[file/symbol in this repo, or —]` | ✅ / — |
| 2 | `[repo-name or path]` | [What changes there and why] | `[file/symbol in this repo, or —]` | — |
| 3 | this repo | [What changes here] | — | — |

> **Deploy order note:** [Describe any hard ordering constraint — both **runtime deploy order** and **CI/test prerequisites** (e.g. "repo 2 must deploy/publish before this repo — the new event payload references a contract/schema that must be published or pinned in repo 2 before bumping the local adapter").]

---

## 1. Pre-Implementation Checklist

- [ ] All Open Questions in `proposal.md` are answered
- [ ] Confirmed via a project-wide search that the Scope of Change table lists every real caller/usage site (not just the obvious ones)
- [ ] Concurrency, TOCTOU, and invariant integrity safeguards from `proposal.md` are addressed in the test and implementation plan
- [ ] Migration and backward compatibility impact evaluated (data backfill, schema migrations, and API contract versioning planned)
- [ ] **Cross-repo prerequisites ready** *(or `N/A — single-repo / no deploy-first dependency`)*: for every row marked `Deploy first? = ✅` in Section 0 (e.g. shared event schema, contract package, external API), confirmed the prerequisite PR/version is published, pinned, or sequenced as an explicit prerequisite phase before changing the local adapter
- [ ] Confirmed whether this repo has an architecture-decision-record or equivalent index relevant to this change — if none exist, note that and proceed on this repo's own documented conventions (e.g. its top-level agent/contributor guide) alone

---

## 2. Phases

<!-- Derive phases from the proposal's Scope of Change table — one phase per file/component cluster, ordered inside-out (core/domain logic -> orchestration/application logic -> infrastructure/persistence -> interfaces), matching this repo's actual layering. If the change publishes or modifies events (including new/changed enum values or payload fields), the infrastructure/adapter phase MUST include: (a) test-first serialization & schema-version checks (e.g. event registry / payload contract test), and (b) each local event adapter changed (`[file]`, schema version `new | <old> → <new>`, contract repo & PR). -->

### Phase 1: [Core / domain logic change]

**Goal:** [What this phase achieves]

**Tasks:**

- [ ] Write/update tests for `[RealUnitName]` describing the new behaviour first (test-first if this repo follows TDD; otherwise match its existing test-authoring convention)
- [ ] Implement the change in `[real/path/to/source-file.ext]`
- [ ] Remove now-dead code identified in the proposal (functions, constants, unused params) — don't leave it commented out or behind a flag unless the proposal explicitly calls for a staged rollout

**Deliverables:**

- [ ] `[real/path/to/source-file.test.ext]` updated
- [ ] `[real/path/to/source-file.ext]` updated

### Phase 2: [Orchestration / application-layer change, if any]

**Goal:** [What this phase achieves]

**Tasks:**

- [ ] [...]

### Phase 3: Integration & Acceptance Tests

**Goal:** Verify the end-to-end behaviour described in the proposal's "Desired Behaviour" table, including concurrency safeguards, migration compatibility, and invariant protections.

**Tasks:**

- [ ] Update `[real/path/to/integration-or-acceptance-test.ext]` to match new behaviour
- [ ] Add a case for the specific edge case called out in the proposal (e.g. "entity with zero matches now yields an empty result, not a fallback")
- [ ] Add tests for concurrency/TOCTOU mitigations (e.g. concurrent race condition handling, duplicate key / uniqueness collision mapping, optimistic locking conflict)
- [ ] Add tests for idempotency & replay safety (e.g. duplicate webhook payload, repeated command submission)
- [ ] Add tests for the untrusted-input rows in `proposal.md` Section 4 (e.g. a value with CR/LF or a very long value reaching a log line, response or query)
- [ ] Add/update event serialization & schema-version tests for each published or changed event (e.g. event registry / payload contract test), and verify each local event adapter (`[file]`, schema version `new | <old> → <new>`, contract repo & PR) matches the published schema *(or `N/A — [1-line rationale]`, e.g. change publishes or modifies no events)*

---

## 3. Validation

<!-- Use this repo's actual test/lint/typecheck commands — check its README or contributor guide (e.g. CLAUDE.md, AGENTS.md) rather than assuming a stack. -->

- [ ] `[repo's unit test command]` passes
- [ ] `[repo's integration/e2e test command]` passes
- [ ] `[repo's architecture/lint check command, if any]` passes (architecture boundaries unaffected)
- [ ] Manual/local verification if the change has an observable runtime effect (scheduled job output, API response, emitted event/message payload)
- [ ] `[repo's formatter, run after every phase, not only at the end]` leaves no diff
- [ ] Security review of the diff (`/security-review` or this repo's equivalent) run; every finding fixed, or recorded and accepted through `/defer-item`
- [ ] Independent review of the diff (`/code-review` or a human reader who has not seen the proposal) run before opening the PR
- [ ] Relative links in every edited doc resolve (`check-links.sh` or `test -e` per link)

---

## 4. Documentation Update (after implementation ships)

<!-- Execute the "Impact on Existing Documentation" table from proposal.md. Update the existing files in place using whichever mechanism this repo already uses to author that kind of doc — do not create new doc files for a change to an already-documented flow/entity/rule. -->

| Doc | How to update | Status |
| :--- | :--- | :---: |
| `[business-rule-doc]` | [This repo's mechanism, e.g. a paired skill, or "hand-edit in place"] | 📋 |
| `[entity-doc]` | [Same] | 📋 |
| `[flow-doc]` | [Same] | 📋 |
| `[flow/documentation index, if one exists]` | Manual edit if the flow's summary/status needs updating | 📋 |

### Post-Update Verification Checklist

- [ ] Bidirectional traceability edges (`Traces up to` $\leftrightarrow$ `Enforces`) and `Enforced by` / `Verified by` test titles verified via `grep` (`0 half-edges`)
- [ ] Mini claim-sweep executed across `<docs root>` for every changed value/status/behaviour in `proposal.md` Section 3 (`0 stale living hits`)
- [ ] Relative links verified (`check-links.sh` or equivalent — `0 broken links`)
- [ ] Sibling statuses synced (`features/*.md` $\rightarrow$ `✅ Implemented`, `proposal.md` Section 9 $\rightarrow$ `✅ Shipped`, plan $\rightarrow$ `✅ Complete`)

---

## 5. Rollout Notes

[Feature flag details if applicable, deployment order, any manual data backfill/migration steps identified as an Open Question in the proposal, and how to confirm the rollout worked (e.g. "next execution produces zero records for inactive entities").]

---

## 🔗 Related Documentation

- [Proposal](./proposal.md)
- [Flow NN: Name](../../bounded-contexts/[context]/flows/flow-NN-name.md)

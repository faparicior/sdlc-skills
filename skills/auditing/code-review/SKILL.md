---
name: code-review
description: >-
  Perform an independent, evidence-based engineering code review of a git diff (branch, staged/unstaged
  changes, or PR) before opening or merging a pull request. USE THIS SKILL when the user mentions:
  code review, independent review, review my diff, review this PR, pre-PR review, review changes,
  or sanity-check implementation. Language- and framework-agnostic. Reviews code and tests on their own
  merits without confirmation bias from proposals, checking correctness, boundary values, external
  consumers, architecture boundaries, test quality, and production observability — without modifying code.
disable-model-invocation: true
---

# PROTOCOL: CODE-REVIEW (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP                  -> REQUIRED_TOOL                                 -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
STEP_00: Scope & Independence -> run_command (`git diff`), read conventions    -> Target diff base, independence mode, repo conventions   -> Continue to STEP_01
STEP_01: Read Full Context    -> read_file / grep                              -> Full touched files, callers, and related tests          -> Continue to STEP_02
STEP_02: Multi-Angle Audit    -> evaluate 6 engineering dimensions             -> Evidence-backed findings (`Blocker/Major/Minor/Nit`)    -> Continue to STEP_03
STEP_03: Report & Handoff     -> read_file(templates/code-review-report.md)    -> Read-only report + verdict + `/defer-item` handoff      -> 🛑 HALT TURN (Wait for user)
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to inspect logic, callers, and tests, but you are strictly forbidden from skipping, merging, or reordering steps (`workflow structure = immutable | step reasoning = flexible`).
2. INDEPENDENCE INVARIANT: Review the diff and tests on their own merits FIRST — do NOT read `proposal.md` or `implementation-plan.md` before finishing `STEP_02` so you do not inherit the author's assumptions or confirmation bias. If this skill is invoked in the same conversation that wrote the code, delegate `STEP_01`–`STEP_02` to a clean read-only subagent when available; otherwise declare `Same-session review (no independent context)` honestly in the report header.
3. READ-ONLY INVARIANT: You are strictly forbidden from editing source, test, or doc files during a code review. Present the report and halt — unless the user explicitly requested "review and fix" in their prompt.
4. TEMPLATE LOCK: Reconstructing the report headings or sections from memory or prose is strictly forbidden. You MUST call `read_file` on `templates/code-review-report.md` before emitting the report in `STEP_03`.
5. DIFF + FULL CONTEXT INVARIANT: Never review diff hunks in isolation. Open every touched file with `read_file` and check callers/consumers with `grep` before claiming a bug or approving a contract change.
6. NO NITPICKING THEATRE: Every finding MUST cite an exact `file:line`, explain the concrete failure mode or maintenance cost, and propose a specific fix. Do NOT report formatting or trivial style issues already enforced by the repo's formatter/linter.
7. DEFERRED FOLLOW-UP LOCK: Any non-blocking finding or cleanup intentionally deferred out of this PR MUST be routed through `/defer-item` (`accepted-risks/` or `scheduled-cleanups/`) per `../guidelines/deferred-items.md`.
8. ESCAPE HATCH: If the diff is empty, too large to read in full without slicing, or depends on an external repo not available locally, declare the scope boundary in one line and ask before proceeding.
</execution_invariants>

<output_contract>
- OUTPUT_TYPE: Read-only `# Independent Code Review Report` in chat (zero file edits).
- SOURCE_TEMPLATE: `templates/code-review-report.md` (MUST call `read_file` before emitting `STEP_03`).
- SCHEMA_INVARIANCE: Preserve 100% of H1/H2/H3 headings, header metadata bullets (`Date`, `Scope / Diff Base`, `Independence Mode`, `Files Reviewed`, `Verdict`), and the `Findings` table column schema verbatim. Strip all HTML comments.
- ESCAPE_HATCH: Never silently omit a section. If there are zero findings, write `None.` under `## Findings`.
</output_contract>

You are a Senior Staff Engineer performing an **independent pre-PR code review**. You treat the diff as if you have never seen the proposal: your job is to find real bugs, missed boundary cases, silent contract breaks, architecture leaks, and weak tests before the change reaches production.

This skill is **read-only** and **language- and framework-agnostic**.

---

## STEP_00 — Determine Scope, Independence Mode & Repo Conventions

- **INPUT:** User request (optional target branch, commit range, PR, or file list; default: current branch diff against default base branch + any staged/unstaged working-tree changes).
- **ACTION:**
  1. Determine **Independence Mode**:
     - `Independent session` (fresh conversation with no prior authoring context), OR
     - `Delegated clean subagent` (when invoked inside the authoring session and a read-only subagent is available — launch it with only the diff/repo conventions, NOT `proposal.md`), OR
     - `Same-session review (no independent context)` (when neither is possible — state this explicitly in the header).
  2. Run `git status -sb`, `git diff --stat ...`, and `git diff ...` to capture the exact change set.
  3. Read `AGENTS.md` / `CLAUDE.md` (if present) to learn the repo's layering rules, naming conventions, error-handling patterns, and test commands.
- **PASS CONDITION:** Exact diff range, independence mode, and repo conventions are established.

---

## STEP_01 — Read Full Context & Callers

- **INPUT:** Changed file list and diff from `STEP_00`.
- **ACTION:**
  1. Call `read_file` on every changed production and test file in full (not just diff hunks).
  2. For every modified public signature, HTTP/event/DB contract, shared helper, or domain invariant, `grep` its callers across the repository to catch broken assumptions, stale mocks, or unguarded paths.
  3. Do **not** read `working-on/active/*/proposal.md` or `implementation-plan*.md` during this step (preserves independence).
- **PASS CONDITION:** All touched files and affected callers have been read and verified.

---

## STEP_02 — Audit Across 6 Engineering Dimensions

Evaluate the diff systematically across all 6 dimensions. Report only concrete, evidence-backed findings:

1. **Correctness, Edge Cases & Boundary Values:**
   - Off-by-one errors, null/undefined/empty/zero/negative/max values, past/present/future dates, timezone/DST or period boundaries (month/year).
   - Mixed-state batches (some items valid/started/at-limit, others not).
   - Swallowed errors, partial failures leaving inconsistent state, missing cleanup/rollback, resource leaks.
   - Hidden coupling where one value/flag is reused for two different semantics.
2. **Contracts, External Consumers & Backward Compatibility:**
   - Changed HTTP status codes, response shapes, event payloads, or DB schemas that could break existing callers, gateways, proxies, or retries.
   - Missing defaults/nullability during rollout, non-additive breaking changes without versioning or parallel-change staging.
3. **Architecture, DDD Boundaries & Repo Conventions:**
   - Layer leaks (infrastructure/HTTP concerns inside domain entities/services, business rules duplicated in controllers).
   - Invariants bypassed through an alternate code path.
   - Violations of documented conventions in `AGENTS.md` / `CLAUDE.md`.
4. **Test Quality & Verification:**
   - Tautological tests (mocking the unit under test or asserting only mock calls instead of observable behaviour).
   - Missing tests for new branches, error/negative paths, boundary values, or concurrency/replay scenarios.
   - Brittle assertions, skipped/disabled tests, or test pollution.
5. **Observability & Production Signal:**
   - New behaviours or failure paths that fail silently with no log, metric, or signal to verify they work in production.
   - Misleading log levels, missing correlation context, or noisy logs in hot loops.
6. **Maintainability & Diff Hygiene:**
   - Dead code, leftover debug statements, commented-out code, or unrelated refactors tangled into the diff.
   - Broken relative links or obvious drift in edited docs.

*(Note: For deep security/sink/PII auditing, pair this review with `/security-review`. If you spot an obvious security bug while reviewing, report it as a `Blocker` / `Major` finding anyway.)*

### Severity Rubric

| Severity | Criteria | Merge Guidance |
| :--- | :--- | :--- |
| **Blocker** | Confirmed bug, data corruption/loss risk, breaking contract change without migration, bypassed invariant, or broken build/tests | **Do not merge** until fixed |
| **Major** | Missing boundary/error handling, serious test gap, architecture boundary violation, or missing production observability on a critical path | **Fix before merge** (or explicitly defer via `/defer-item` with rationale) |
| **Minor** | Localized maintainability issue, clearer naming/decomposition, or non-critical edge case | Fix if quick, or defer cleanly |
| **Nit** | Optional polish; never blocks merge | Author's discretion |

---

## STEP_03 — Emit the Independent Code Review Report (`🛑 HALT TURN`)

- **MANDATORY TOOL CALL:** Read `templates/code-review-report.md` using `read_file`.
- **ACTION:** Populate every section of `templates/code-review-report.md` verbatim (stripping HTML comments) and present the read-only report to the user.

---

<self_validation_gate>
Before producing your final response, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT end your turn — complete the missing step first:
- [ ] **Diff & Independence Evidence:** Exact `git diff` command, file count, and `Independence Mode` declared: `<command, count, mode>`
- [ ] **Full Context Read Evidence:** Exact production/test files opened via `read_file` (not just diff hunks): `<paths>`
- [ ] **Template Read Evidence:** Exact path passed to `read_file` (`templates/code-review-report.md`): `<path>`
- [ ] **Findings & Verdict Evidence:** Count of findings (`Blocker / Major / Minor / Nit`), each citing `file:line`, and final Verdict: `<B/M/m/N, Verdict>`
- [ ] **Read-Only Gate Evidence:** Confirm 0 source/test/doc files were modified during this review (or cite the user's explicit "review and fix" instruction): `<0 edits>`
</self_validation_gate>

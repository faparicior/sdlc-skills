---
name: fix-bug
description: >-
  Fix a confirmed defect or hotfix with a lightweight, evidence-first, test-first flow: verify every claim
  against code/logs/consumers, reproduce with a failing test built from real data, apply the minimal fix at
  the root cause, verify, and close the ticket. Works in repos with or without docs/product/.
  USE THIS SKILL when the user mentions: fix bug, hotfix, defect, regression, wrong value, wrong result,
  bug ticket, reproduce this, "this returns X but should be Y", or a production incident with a known symptom.
disable-model-invocation: true
---

# PROTOCOL: FIX-BUG (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP            -> REQUIRED_TOOL                                              -> REQUIRED_OUTPUT                                              -> MANDATORY_HALT
Step 0: Intake & Verify -> read ticket/evidence + grep/read_file (code, consumers, logs) -> Verified-facts table (claim / evidence / status)              -> Continue to Step 1
Step 1: Triage          -> evaluate 4 criteria                                        -> Hotfix confirmed, or redirect to /modify-flow | /decommission -> 🛑 HALT if any criterion fails or is uncertain
Step 2: Plan            -> read_file (affected code and tests) + chat plan            -> Root cause, single change point, failing tests, edge cases    -> 🛑 HALT TURN (Wait for user plan approval)
Step 3: Red -> Green    -> edit_file / run_command (Test -> Code -> Arch -> Lint)     -> Failing test, minimal fix, verification output (exit code 0)  -> Continue to Step 4
Step 4: Close           -> edit_file (only contradicted docs) / tracker MCP-CLI       -> PR change note, ticket scope sync proposal, review handoff    -> 🛑 HALT TURN (Final report)
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to find the root cause and design the fix, but you are strictly forbidden from skipping, reordering, or merging steps (`workflow structure = immutable | step reasoning = flexible`).
2. EVIDENCE BEFORE CLAIMS: Every statement about scope (which endpoints, versions, consumers, gateways, or traffic exist) MUST be verified in this turn with `grep` / `read_file` / a log query. Project docs (`CLAUDE.md`, `AGENTS.md`, READMEs) and ticket text are **leads, not evidence**: they go stale. A claim you could not verify is written as `Unverified` and MUST NOT appear in a ticket, plan, or PR note as fact.
3. REAL-DATA REPRODUCTION: The failing test MUST be built from the real data of the report (an anonymised payload, row, or response), not from a value invented to fit the fix. Run it and confirm it fails **for the reported reason** before writing any fix.
4. MINIMAL, SINGLE CHANGE POINT: Fix at the root cause, at the narrowest shared point (check whether several code paths reach it before choosing where). No refactors, renames, or unrelated cleanup in the same change. Park follow-ups with `/defer-item`.
5. HOTFIX ESCAPE (NO SELF-SELECTION): Never self-select the hotfix path when any triage criterion is uncertain. If a criterion fails, STOP and redirect to `/modify-flow` (behaviour or contract change) or `/decommission` (removal). The user confirms the hotfix tier.
6. STOP GATE IS ABSOLUTE (WITH EXPLICIT BATCH OVERRIDE): You are strictly forbidden from editing production or test code in the same turn as Step 2 (plan), unless the user explicitly requested unattended execution in their prompt.
7. NO DOCS REQUIRED: Do NOT create `docs/product/` or any proposal, feature spec, or plan file for a hotfix. Edit a living doc only if one exists and the fix makes a specific row of it false; change only that row.
8. PRIVACY: Real-data fixtures MUST be stripped of personal data (names, emails, phones, user IDs) before they enter tests, tickets, PR notes, or any external service.
9. ESCAPE HATCH: If the situation does not fit the contract, do not silently improvise and do not force-fit: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- NO TEMPLATE FILES: This skill writes no `templates/*.md` artifact. Its outputs are the chat plan (Step 2), the code and tests (Step 3), and the PR change note (Step 4).
- PLAN SCHEMA (Step 2): `Symptom`, `Verified facts`, `Root cause`, `Change point` (file and symbol, and why it is the narrowest shared point), `Tests` (names and fixtures), `Edge cases`, `Verification commands`, `Out of scope`.
- PR CHANGE NOTE SCHEMA (Step 4): `Symptom`, `Root cause`, `Fix`, `Tests`, `Not changed` (and why), `Ticket`.
- ESCAPE_HATCH: Never silently drop a plan or note field. If a field does not apply, write `"N/A — [1-line rationale]"`.
</output_contract>

---

## Step 0: Intake & Verify

1. **Collect the evidence**: the ticket (fetch it with the tracker MCP/CLI if available, otherwise use the pasted text), the reported symptom, expected vs actual value, and any raw payload.
2. **Locate the code**: `grep` for the field, endpoint, or message in the report and `read_file` the code that produces it. Map every path that reaches the same value (several controllers, mappers, or result classes often share one source).
3. **Check who consumes it** (only what the fix could affect): gateways, clients, events, caches. Use `grep`, the repo's cross-repo notes, and log queries if available. Distinguish values the service **computes** from values it **echoes** from the request.
4. **Build the verified-facts table**:

| # | Claim | Evidence (file:line, query, or command) | Status (`Verified` / `Unverified` / `Refuted`) |
| :-: | :--- | :--- | :---: |

   Any `Refuted` claim from the ticket or the docs MUST be called out to the user in Step 1, together with the proposed correction of the ticket.

---

## Step 1: Triage

Answer all four. The hotfix path requires every answer to be **no**:

1. Does the fix add or change a public contract (endpoint, event, response shape, schema, DB migration)?
2. Does it span more than one bounded context, or more than about three production files?
3. Does it need a product or business decision that has not been made yet (e.g. which value is "correct")?
4. Does it need a feature flag, data backfill, or a cross-repo deploy order?

- All **no**: continue directly to Step 2 and let the user confirm both the hotfix tier and the plan together at the Step 2 `🛑 HALT TURN` (no double halt).
- Any **yes** or uncertain: 🛑 HALT and redirect to `/modify-flow` (or `/decommission` for removal), stating which criterion failed.
- Report any `Refuted` claim from Step 0 here, with the ticket correction you propose. Ask before changing the tracker.

---

## Step 2: Plan (chat only)

Present the plan using the schema in `<output_contract>`. Include:

- **Root cause** in one or two sentences, tied to a verified fact.
- **Change point**: the narrowest shared location, and the other paths that reach it.
- **Tests first**: one failing test per reported case (from real fixtures), plus tests for every edge case (missing or null input, non-numeric input, boundary values, results that would become negative or zero). If the correct behaviour for an edge case is not specified, state your proposed default and mark it as a decision for the user.
- **Verification commands**: read them from `AGENTS.md` / `CLAUDE.md` (tests, architecture checks, linter, type checks). Do not invent commands.

🛑 **HALT TURN**: wait for explicit approval of the plan.

---

## Step 3: Red -> Green

1. **Test first**: write the failing tests; run them; confirm they fail for the reported reason (not for a compile error or a wrong fixture).
2. **Fix**: the minimal change at the approved change point.
3. **Verify**: run the full set of commands from the plan (tests, architecture checks, linter, type checks). All must exit `0`. If an unrelated test was already failing, report it and do not fix it here.
4. If the fix needs more than the approved plan (a new file, a second change point, a contract change), stop and go back to Step 1.

---

## Step 4: Close

1. **Review diff**: re-read the final diff. Confirm no unrelated edits. Recommend `/code-review` in a fresh session, and `/security-review` when the change reads or writes request-derived or personal data.
2. **Living docs**: if a doc exists that the fix makes false, update only that row. Otherwise write `N/A — no doc affected`.
3. **Ticket sync**: if the verified facts changed the ticket's scope, propose the corrected wording and ask before updating the tracker. Do not mention unverified claims.
4. **PR change note**: produce it in chat using the schema in `<output_contract>`.
5. 🛑 **HALT TURN**: present the final report.

---

<self_validation_gate>
Before ending your turn, verify every applicable item below with concrete evidence (not just a checkmark). If any item for your current stage cannot be cited with real evidence from this turn, DO NOT end your turn: return to the failed step and fix the violation first:
- [ ] **Verified-Facts Evidence (Step 0):** Every scope claim in the plan or note has a verified row, with the exact `grep` / `read_file` / query used, and every `Unverified` or `Refuted` claim is reported: `<table or count>`
- [ ] **Triage Evidence (Step 1):** The four answers, and the user's confirmation of the hotfix tier (or the redirect target): `<answers, confirmation>`
- [ ] **Plan Gate Evidence (Step 2):** Plan presented with all schema fields, and 0 code files edited in that turn (or the cited batch override): `<0 edits or override>`
- [ ] **Red-Green Evidence (Step 3):** The exact failing test and its failure reason, the file edited for the fix, and each verification command with exit code `0`: `<test, file, commands>`
- [ ] **Close Evidence (Step 4):** PR change note delivered with all fields, living-doc disposition (`row updated` or `N/A`), and ticket-sync proposal or `N/A`: `<note, disposition>`
</self_validation_gate>

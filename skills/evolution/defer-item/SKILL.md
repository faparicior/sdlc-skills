---
name: defer-item
description: >-
  Capture, classify, reclassify, or resolve deferred engineering and product items cleanly under
  docs/deferred/ (accepted-risks, product-decisions, investigations, scheduled-cleanups) instead of
  dumping mixed notes into a flat folder.
  USE THIS SKILL when the user mentions: defer item, defer this, deferred decision, accepted risk,
  product decision, log investigation, scheduled cleanup, track rollout removal, reclassify deferred,
  or close/resolve deferred item.
disable-model-invocation: true
---

# PROTOCOL: DEFER-ITEM (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP              -> REQUIRED_TOOL                                                -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
Step 1: Detect & Mode     -> ls / read_file / git rev-parse --short HEAD                  -> Deferred root path, HEAD SHA, mode (create/update/resolve)-> Continue to Step 2
Step 2: Classify & Ground -> grep / read_file (affected code & docs + deferred-items.md)  -> Confirmed category + real code/doc references           -> Continue to Step 3 (or 🛑 HALT if category ambiguous)
Step 3: Execute Contract  -> read_file(../guidelines/templates/deferred/*.md) + write/rm    -> Created/moved/deleted item + updated deferred/README.md -> 🛑 HALT TURN (Present summary & evidence)
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to verify code paths and classify the item accurately, but you are strictly forbidden from skipping steps (`workflow structure = immutable | step reasoning = flexible`).
2. TEMPLATE LOCK: Reconstructing deferred-item templates from memory is strictly forbidden. In `create` or `reclassify` mode, you MUST call `read_file` on `../guidelines/templates/deferred/<category-template>.md` (and `../guidelines/templates/deferred/README.md` if creating the index for the first time) before writing any file.
3. ZERO RESOLVED ZOMBIES (`resolve` mode): Never mark a deferred item `✅ Resolved` and leave it sitting in `deferred/`. In `resolve` mode, you MUST delete the file (`rm`) and remove its row from `deferred/README.md`. History lives in git, PRs, and tickets; if the resolution established a permanent architectural choice, recommend `/adr-create`.
4. CODE IS TRUTH (`Last verified` LOCK): Always ground `Affects` and the premise against real files at current `HEAD`, and record `* **Last verified:** YYYY-MM-DD — commit <short-sha>` from real git output.
5. INDEX SYNC INVARIANT: Every `create`, `update`/`reclassify`, or `resolve` operation MUST update `<deferredRoot>/README.md` in the same turn so the index never drifts from files on disk.
6. ESCAPE HATCH: If the item's category is genuinely ambiguous between two buckets, or the repository uses a custom deferred folder layout that conflicts with the 4-bucket contract, declare the ambiguity in one line and ask before writing.
</execution_invariants>

<output_contract>
- TARGET_DIR: `<docsRoot>/deferred/` (or existing `<docsRoot>/deferred-decisions/` if not yet migrated, honouring `.sdlc/config.json` overrides):
  - `accepted-risks/<kebab-slug>.md` ← `../guidelines/templates/deferred/accepted-risk.md`
  - `product-decisions/<kebab-slug>.md` ← `../guidelines/templates/deferred/product-decision.md`
  - `investigations/<kebab-slug>.md` ← `../guidelines/templates/deferred/investigation.md`
  - `scheduled-cleanups/<kebab-slug>.md` ← `../guidelines/templates/deferred/scheduled-cleanup.md`
  - `README.md` ← `../guidelines/templates/deferred/README.md`
- SCHEMA_INVARIANCE: Preserve 100% of metadata bullets and H2 headings from the selected template verbatim; strip all HTML comment instructions.
- ESCAPE_HATCH: Never silently omit or invent template sections. If a field has no value yet (e.g. `Ticket`), write `None — revisit on trigger` or `TBD` explicitly rather than dropping the bullet.
</output_contract>

---

## Step 1: Detect Deferred Root, `HEAD` & Mode

1. Inspect `.sdlc/config.json` (if present) and the repo's docs root to locate `<deferredRoot>` (default `<docsRoot>/deferred/`; if only a legacy `deferred-decisions/` exists, note it and ask whether to use `deferred/` or the legacy path).
2. Run `git rev-parse --short HEAD` to capture the real commit SHA for `Last verified`.
3. Determine the operating mode from the user's request:
   - **`create`** *(default)*: record a new deferred item found during code review, incident triage, rollout rehearsal, or an SDLC flow.
   - **`update` / `reclassify`**: re-verify an existing deferred item against `HEAD` and either refresh its `Last verified` / evidence or move it to its new category (e.g. `investigations/` → `scheduled-cleanups/` or `accepted-risks/`).
   - **`resolve`**: close an item that has been fixed, cleaned up, or made obsolete.

---

## Step 2: Classify & Ground Against Code

Read `../guidelines/deferred-items.md` and classify using the 4-question decision tree in order:

1. **Root cause or production impact still unconfirmed (hypothesis, missing logs/config)?** → `investigations/` (`investigation.md`)
2. **Needs a business, product, or cross-team contract decision before engineering can act?** → `product-decisions/` (`product-decision.md`)
3. **Concrete, already-decided cleanup waiting on a sunset date, wave, or ticket (rollout code, dead code, test gap, missing metric, doc cleanup)?** → `scheduled-cleanups/` (`scheduled-cleanup.md`)
4. **Known technical trade-off consciously accepted under today's volume/SLA until a measurable threshold fires?** → `accepted-risks/` (`accepted-risk.md`)

Ground `Affects` and `Related` by verifying the real source files, symbols, and living docs (`flows/`, `BR-*`, `INV-*`, `docs/adr/`) with `grep` / `read_file`.

---

## Step 3: Execute Contract & Sync Index

- **In `create` mode:**
  1. Call `read_file` on `../guidelines/templates/deferred/<selected-template>.md`.
  2. Write `<deferredRoot>/<category>/<kebab-slug>.md` with real paths, real `HEAD` SHA, and stripped HTML comments.
  3. Update `<deferredRoot>/README.md` (creating it from `../guidelines/templates/deferred/README.md` if absent) with the new row in the matching category table.
- **In `update` / `reclassify` mode:**
  1. Re-verify the premise against real code at `HEAD`.
  2. If the category changed, call `read_file` on the target category's template, write the migrated file in the new folder, delete the old file, and move its row in `<deferredRoot>/README.md`.
  3. If the category stays the same, update `Last verified` and any changed evidence/premise in place, and sync `<deferredRoot>/README.md`.
- **In `resolve` mode:**
  1. Confirm the fix/cleanup/decision is actually reflected in code or docs (or that the premise is obsolete).
  2. Delete the file (`rm <deferredRoot>/<category>/<slug>.md`) and remove its row from `<deferredRoot>/README.md`.
  3. If the resolution established a lasting architectural decision, recommend running `/adr-create`.

---

<self_validation_gate>
Before ending your turn, verify every applicable item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT end your turn — return to the failed step and fix the violation first:
- [ ] **Mode & Classification Evidence:** State mode (`create` / `update` / `reclassify` / `resolve`), selected category, and `HEAD` SHA: `<mode, category, sha>`
- [ ] **Template Read Evidence (`create`/`reclassify`):** Exact `../guidelines/templates/deferred/*.md` path passed to `read_file`: `<path or N/A for resolve>`
- [ ] **File & Index Sync Evidence:** Exact item file created/moved/deleted AND `<deferredRoot>/README.md` updated in this turn: `<paths>`
- [ ] **Zero-Zombie Evidence (`resolve`):** Confirm resolved file was deleted (`rm`) rather than left with `✅ Resolved`: `<confirmed or N/A>`
</self_validation_gate>

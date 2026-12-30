---
name: arch-ratchet
description: >-
  Plan and execute phased, behaviour-preserving architectural refactoring and modularization
  protected by an Architectural Ratchet (exact violation freeze baseline that can only shrink).
  USE THIS SKILL when user mentions: architectural ratchet, arch ratchet, modularize repo,
  reorganize modules, discover modules, structural refactor, untangle bounded contexts,
  freeze architecture violations, refactor by phases, package by feature, or fix disorganized
  hexagonal/layered codebases without changing runtime behaviour.
disable-model-invocation: true
---

# PROTOCOL: ARCH-RATCHET (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP                 -> REQUIRED_TOOL                                      -> REQUIRED_OUTPUT                                               -> MANDATORY_HALT
STEP_00: Discover            -> grep / find / read_file                            -> Stack, test/arch cmds, current layout, disorganization kind   -> Continue to STEP_01
STEP_01: Discover Modules    -> read_file(templates/ratchet-roadmap.md)            -> working-on/active/[slug]/ratchet-roadmap.md (clusters/waves)  -> 🛑 HALT TURN (Gate 1: approve boundaries & roadmap)
STEP_02: Freeze Ratchet      -> edit_file / run_command (rules + baseline + proof) -> Exact freeze store + green suite + proof fail + AGENTS note   -> 🛑 HALT TURN (Gate 2: approve ratchet baseline PR)
STEP_02B: Resume & Re-Ground -> git log / grep / read_file                         -> Re-grounded slice vs HEAD + updated roadmap (re-discovery)    -> Continue to STEP_03
STEP_03: Plan Slice          -> read_file(templates/ratchet-plan.md)               -> working-on/active/[slug]/ratchet-plan-sN.md                   -> 🛑 HALT TURN (Gate 3: approve slice plan)
STEP_04: Execute & Tighten   -> edit_file / run_command / git commit               -> Pin tests -> Moves commit -> Splits commit -> tightened store   -> 🛑 HALT TURN (Gate 4: slice report; repeat or close)
STEP_05: Lock & Close        -> rm (empty freeze store) / edit_file / mv           -> Strict 0-violation rules + synced docs + grace-period/ move   -> END
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to uncover hidden imports, database coupling, and candidate bounded contexts, but you are strictly forbidden from skipping, merging, or reordering steps (`workflow structure = immutable | step reasoning = flexible`).
2. STOP GATES ARE ABSOLUTE (WITH EXPLICIT BATCH OVERRIDE): You MUST halt at Gate 1 (`STEP_01` roadmap & boundaries), Gate 2 (`STEP_02` ratchet freeze PR), Gate 3 (`STEP_03` slice plan), and Gate 4 (`STEP_04` slice completion) — unless the user explicitly requested unattended batch execution.
3. BEHAVIOUR-PRESERVING INVARIANT (NO FEATURE CREEP): `/arch-ratchet` changes **structure only**, never observable behaviour. If you uncover a bug, missing validation, or feature idea during discovery or refactoring, DO NOT silently fix or implement it inside the structural slice — route it to `/fix-bug`, `/modify-flow`, or `/defer-item`.
4. EXACT FREEZE LIST > BARE COUNTER (MONOTONIC RATCHET): Never implement a ratchet as a bare numeric cap (`maxViolations = N`), because a developer could delete one trivial violation and introduce a worse one. Freeze the **exact list of offending edges/files** in version control. The baseline may **ONLY shrink** (`delta <= 0`), and resolved entries MUST be pruned immediately so no ghost quota survives.
5. HUMAN OWNS BOUNDED CONTEXT BOUNDARIES: In `STEP_01`, propose candidate modules and migration waves grounded in real import/data coupling, but NEVER freeze rules or move packages before the human approves the module boundaries at Gate 1.
6. SEPARATE MECHANICAL MOVES FROM LOGIC SPLITS: Inside `STEP_04`, keep pure file/package relocations (renames/imports only) in their own commit (`Commit A`) separate from interface extractions, splits, or dependency inversions (`Commit B`), so diffs stay reviewable and bisectable.
7. TEMPLATE LOCK: Reconstructing roadmap or plan headings from memory is strictly forbidden. You MUST call `read_file` on `templates/ratchet-roadmap.md` before `STEP_01`, and `read_file` on `templates/ratchet-plan.md` before `STEP_03`.
8. DEFERRED ITEMS LOCK: When a legacy violation is consciously postponed or accepted as permanent tech debt instead of refactored, follow `../guidelines/deferred-items.md` (or invoke `/defer-item`) by reading the matching template under `../guidelines/templates/deferred/*.md` and updating `deferred/README.md` in the same commit.
9. ESCAPE HATCH: If the repository layout or tooling does not fit a step or template section, do not silently improvise and do not force-fit: preserve the heading and write `"N/A — [1-line rationale]"`, or halt and ask the user.
</execution_invariants>

<output_contract>
- ROADMAP ARTIFACT (`STEP_01`):
  - TARGET_PATH: `docs/product/working-on/active/[refactor-slug]/ratchet-roadmap.md` *(honour `.sdlc/config.json` `productDocsDir`; if `docs/product/` does not exist, use `docs/working-on/active/[refactor-slug]/`)*
  - SOURCE_TEMPLATE: `templates/ratchet-roadmap.md` (MUST call `read_file` first)
  - SCHEMA_INVARIANCE: Preserve all metadata bullets and Sections `1`–`7` + `## 🔗 Related Documentation` verbatim.
- SLICE PLAN ARTIFACT (`STEP_03`):
  - TARGET_PATH: `docs/product/working-on/active/[refactor-slug]/ratchet-plan-sN.md` *(or `ratchet-plan.md` for single-slice refactors)*
  - SOURCE_TEMPLATE: `templates/ratchet-plan.md` (MUST call `read_file` first)
  - SCHEMA_INVARIANCE: Preserve metadata bullets, `### Resolved Open Questions`, Sections `0`–`4` (including `### Phase 1`–`4` headings so `/status-board` tracks checkboxes automatically), and `## 🔗 Related Documentation` verbatim.
- ESCAPE_HATCH: Never silently omit or invent template sections or phases. If a phase genuinely does not apply (e.g., `Phase 3: Boundary Extraction` for a pure package-move slice), preserve the heading and write `"N/A — [1-line rationale]"`.
</output_contract>

> **Paths & Config:** Defaults follow `docs/product/working-on/active/[refactor-slug]/`. If `.sdlc/config.json` exists, honour its `productDocsDir` / `docsRoot` / `adrDir` overrides. If the repository has no `docs/product/` tree, fall back to `docs/working-on/active/[refactor-slug]/`.

---

## 🔄 The Architectural Ratchet Lifecycle

```mermaid
flowchart TD
    S0["STEP_00: Discover Stack & Guardrails"] --> S1["STEP_01: Module & Coupling Discovery\n(ratchet-roadmap.md)"]
    S1 --> G1{{"🛑 Gate 1\nApprove module boundaries"}}
    G1 -->|Approved| S2["STEP_02: Freeze the Ratchet\n(Rules + Exact Freeze Store + Proof Test)"]
    G1 -->|Adjust| S1
    S2 --> G2{{"🛑 Gate 2\nApprove baseline PR"}}
    G2 -->|Approved| S3["STEP_03: Plan Slice N\n(ratchet-plan-sN.md)"]
    S3 --> G3{{"🛑 Gate 3\nApprove slice plan"}}
    G3 -->|Approved| S4["STEP_04: Execute & Tighten\n(Pin Tests -> Move Commit -> Split Commit -> Shrink Baseline)"]
    S4 --> G4{{"🛑 Gate 4\nMore slices?"}}
    G4 -->|"Yes (re-discover)"| S2B["STEP_02B: Resume & Re-Ground"] --> S3
    G4 -->|"Baseline = 0"| S5["STEP_05: Lock Strict Rules & Close\n(Remove freeze store -> grace-period/)"]
```

---

## Supported Disorganization Patterns

| Pattern | Symptom | Typical Target Shape |
| :--- | :--- | :--- |
| **Layer-first monolith** | Top-level `domain/`, `application/`, `infrastructure/`, `interfaces/` mix multiple unrelated business capabilities together | Package-by-module / bounded context (`modules/<ctx>/{domain,application,infrastructure,interfaces}`) |
| **Tangled modules / bloated `shared`** | Modules exist, but import each other's internals directly or dump business logic into `common/`, `shared/`, or `utils/` | Explicit public API / contracts + ACL / domain events; lean `shared-kernel` only |
| **Leaky hexagonal / layer violations** | Domain imports ORM annotations, HTTP clients, framework decorators, or infrastructure implementations | Pure domain core + ports/adapters enforced mechanically |
| **Hybrid** | Combination of the above (common in growing brownfield repositories) | Staged roadmap tackling the lowest-coupling module first |

---

## Stack-Agnostic Ratchet Tooling Reference

Use the repository's existing architecture test tool whenever one is already installed; otherwise propose the idiomatic option for the stack at Gate 2:

| Ecosystem | Recommended Tool | Exact Freeze Mechanism |
| :--- | :--- | :--- |
| **Java / Kotlin** | ArchUnit | `FreezingArchRule.freeze(rule)` with committed `archunit_store/` (strictly rejects new violations and auto-prunes resolved ones when configured) |
| **TypeScript / JS** | `dependency-cruiser` / `ts-archunit` / ESLint boundaries | `--ignore-known` baseline JSON committed in git (plus CI diff check asserting baseline never grows) |
| **Python** | `import-linter` | `ignore_imports` contract entries kept minimal and pruned per slice |
| **Go** | `depguard` / custom `go list` import-graph test | Committed allowlist of exact `(fromPkg -> toPkg)` legacy edges in `_test.go` |
| **.NET** | NetArchTest / ArchUnitNET | Committed exact violation snapshot file asserted in unit test (`actual ⊆ frozen` + fail if `frozen \ actual` is non-empty) |

> **No ghost-quota rule:** Whichever tool is chosen, configure CI/tests so that (1) any violation NOT in the freeze store fails, **AND** (2) any entry remaining in the freeze store that no longer occurs in code fails (or is immediately removed in the same PR).

---

## Step-by-Step Execution Workflow

### STEP_00 — Discover Stack, Guardrails & Layout
1. Read `AGENTS.md` / `CLAUDE.md`, `docs/ARCHITECTURE.md` (if present), `docs/adr/README.md`, and build/package manifests to discover:
   - Language(s), package/module layout, build/test/lint/formatter commands,
   - Any existing architecture test suite or linter rules,
   - Any existing `docs/product/bounded-contexts/` documentation (to know which living docs will need path updates later).
2. Classify the **disorganization pattern** (`Layer-first monolith`, `Tangled modules / bloated shared`, `Leaky hexagonal`, or `Hybrid`).
3. Verify `git status` is clean before proposing structural moves.

---

### STEP_01 — Discover Modules & Build Roadmap (`OUTPUT CONTRACT`)
1. **MANDATORY TOOL CALL:** Read `templates/ratchet-roadmap.md` via `read_file`.
2. Ground module discovery in **real code** (do not guess from folder names alone):
   - Map **entrypoints** (HTTP controllers/routes, message consumers, scheduled jobs, CLIs).
   - Map **data ownership** (database tables, repositories, migrations, aggregates).
   - Map **import graphs & cross-references** (shared services, `common/`/`utils/` callers, domain events, cycles).
   - Flag **tangled hotspots** (files that belong to 2+ candidate modules or hold mixed responsibilities).
3. Propose **migration slices ordered from lowest coupling to highest coupling** (quick wins build momentum and tighten the ratchet early before tackling core hubs).
4. Write `docs/product/working-on/active/[refactor-slug]/ratchet-roadmap.md` (or `.sdlc/config.json` fallback).
5. **🛑 Gate 1 — HALT TURN:** Present the candidate modules, coupling hotspots, target directory structure, and proposed slice order. Ask the user to confirm or adjust the module boundaries (and decide whether to record the target architecture via `/adr-create`). **Do NOT write ratchet rules or move code yet.**

---

### STEP_02 — Freeze the Ratchet (Dedicated Baseline PR)
Execute **only after** Gate 1 approval. **Move ZERO production files in this step.**
1. *(Optional)* If the team wants a formal decision record for the target module layout, invoke `/adr-create` (Structural ADR) first and link it from `ratchet-roadmap.md`.
2. Define the minimal set of **target architecture rules** matching the approved boundaries:
   - Module isolation (no cross-module internal imports — only public contracts/events),
   - Hexagonal/layer purity (where not already enforced),
   - **No new files in legacy zones** (optional rule preventing growth of the old root folders).
3. Generate the **exact freeze store** capturing today's violations (commit it to git) and verify the **Ratchet Proof Test**:
   - **(a) Green today:** full test + architecture suite passes with the committed freeze store.
   - **(b) Fails on new violation:** temporarily add a dummy offending import (or run against a probe file), confirm the check **FAILS**, then revert the probe immediately.
   - **(c) No ghost quota:** confirm resolved entries are rejected or pruned automatically.
4. Update `ratchet-roadmap.md` Section 4 with the exact `Rule ID`, tool/test path, freeze store path, and `Initial` violation counts.
5. Add a brief **`Active Architectural Ratchet`** note to `AGENTS.md` / `CLAUDE.md` pointing to the freeze store and stating: *"New code MUST follow the target module layout; never add entries to the freeze store (`baseline delta <= 0`)."*
6. **🛑 Gate 2 — HALT TURN:** Present the freeze baseline counts, rule definitions, and proof-test output. Recommend landing this as its own clean PR before starting `Slice 1`.

---

### STEP_02B — Resume & Re-Ground Before Next Slice
Run whenever resuming an active roadmap for slice `S2+`:
1. Compare `Last checked against code` SHA in `ratchet-roadmap.md` against `HEAD` (`git log <sha>..HEAD --stat`).
2. Re-read the current freeze store counts (they may have shrunk organically from feature PRs).
3. Record any newly discovered hidden coupling or split opportunity in `## 6. Re-Discovery Log` and re-order remaining slices if needed.

---

### STEP_03 — Plan a Single Slice (`OUTPUT CONTRACT`)
1. **MANDATORY TOOL CALL:** Read `templates/ratchet-plan.md` via `read_file`.
2. Pick **one module or tightly bounded cluster** for this slice (keep PRs reviewable).
3. Write `docs/product/working-on/active/[refactor-slug]/ratchet-plan-sN.md` (`ratchet-plan.md` for single-slice refactors) with:
   - Exact files to relocate vs split,
   - Characterization/pin test gaps (required whenever existing tests do not pin observable behaviour),
   - Exact freeze-store entries expected to be removed in `## 3. Expected Ratchet Delta`,
   - Any living docs / `Enforced by` / `Verified by` paths that will change.
4. **🛑 Gate 3 — HALT TURN:** Present the slice plan and wait for approval before touching production code.

---

### STEP_04 — Execute Slice & Tighten the Ratchet
Execute **only after** Gate 3 approval:
1. **Phase 1 — Characterization / Pin Tests:** Add missing tests protecting current observable behaviour (NO behaviour changes). Run tests → must **PASS** against untouched code.
2. **Phase 2 — Mechanical Moves (`Commit A`):** Relocate files/packages and update imports/config **without** altering internal logic or splitting methods. Run build + unit + integration + lint. Commit separately (`refactor(<module>): move <module> to target layout`).
3. **Phase 3 — Boundary Extraction / Splits (`Commit B`):** *(skip with `N/A — move-only slice` if none needed)* Extract narrow interfaces/ports, invert cross-module calls, or move shared domain logic out of `common/`. Run full test suite. Commit separately (`refactor(<module>): decouple <boundary>`).
4. **Phase 4 — Tighten Ratchet Baseline & Verify:**
   - Prune every resolved entry from the freeze store.
   - Verify **strict monotonicity**: `after < before` (or `after == before` only if the slice was preparatory pin tests/scaffolding; **NEVER** `after > before`).
   - Run the **full** unit, integration, architecture, typecheck, and lint/formatter suites.
5. **Sync Living Docs & Paths:**
   - Update affected file paths in `AGENTS.md`, `ARCHITECTURE.md`, and `bounded-contexts/` (`Enforced by`, `Verified by`, relative links).
   - Run `check-links.sh` / `check-reciprocity.sh` if available.
   - Update `ratchet-roadmap.md` (`Current` counts, slice status `✅ Shipped`, `Last checked against code`, and `Re-Discovery Log` if hidden coupling surfaced).
   - Optional: refresh `/status-board` if `status.json` exists.
6. **🛑 Gate 4 — HALT TURN:** Report commits, test/arch/lint exit codes, exact **Before → After** baseline delta, and any re-discovered coupling. Ask whether to proceed to the next slice (`STEP_02B → STEP_03`) or close (`STEP_05`).

---

### STEP_05 — Lock Strict Rules & Close Roadmap
Execute once all baseline counts hit **`0`** (or every remaining exception has been explicitly accepted via `/defer-item` with owner and revisit trigger):
1. Remove the empty freeze store (or convert rules to strict non-frozen assertions) so zero violations are permanently enforced.
2. Confirm full test + architecture + lint suites pass with `0` violations and no freeze store remaining (or only explicitly deferred entries documented in `docs/deferred/`).
3. Update `AGENTS.md` / `CLAUDE.md`: replace the *Active Architectural Ratchet* banner with the permanent target architecture layout and strict rule command.
4. Mark `ratchet-roadmap.md` `✅ Complete`, verify relative links, and move the folder:
   ```bash
   mv docs/product/working-on/active/[refactor-slug] docs/product/working-on/grace-period/
   ```
5. Refresh `/status-board` if maintained in this repo.

---

<self_validation_gate>
Before ending your turn at ANY gate, cite concrete tool evidence (never bare checkmarks):
- [ ] **Gate 1 (`STEP_01`):** Template read (`templates/ratchet-roadmap.md`), real source/import/DB inspection paths, written `ratchet-roadmap.md` path, and `0` code/rule edits: `<evidence>`
- [ ] **Gate 2 (`STEP_02`):** Exact rule test file, committed freeze store path, baseline count, **Ratchet Proof Test** output (green today + failed on temporary probe + reverted probe), and `AGENTS.md` pointer: `<evidence>`
- [ ] **Gate 3 (`STEP_03`):** Template read (`templates/ratchet-plan.md`), written `ratchet-plan*.md` path, expected ratchet delta, and `0` code edits before approval: `<evidence>`
- [ ] **Gate 4 (`STEP_04`):** Separate commit SHAs for moves vs splits, exact test/arch/lint commands exiting `0`, **monotonic baseline delta (`before -> after`)**, updated `ratchet-roadmap.md`, and synced living-doc paths: `<evidence>`
- [ ] **Close (`STEP_05`):** Removed freeze store (or `/defer-item` links), strict `0`-violation command exit `0`, updated `AGENTS.md`, and `grace-period/` transition: `<evidence>`
</self_validation_gate>

---

## 📚 Bundled Resources & Related Skills

| Resource / Skill | Purpose |
| :--- | :--- |
| `templates/ratchet-roadmap.md` | **Mandatory `OUTPUT CONTRACT`** for `STEP_01` module discovery & burndown ledger |
| `templates/ratchet-plan.md` | **Mandatory `OUTPUT CONTRACT`** for `STEP_03` single-slice refactoring plan |
| `/adr-create` | Record the approved target module layout as a Structural ADR after Gate 1 |
| `/reverse-engineer-domain` | Extract `BR-*` / `INV-*` rules from tangled modules discovered during `STEP_01` |
| `/defer-item` | Track consciously postponed violations, bugs, or feature ideas found during refactoring |
| `/status-board` | Visualize slice progress and burndown (`ratchet-roadmap.md` + `ratchet-plan-sN.md`) |
| `/modify-flow` / `/fix-bug` | Route any behaviour change or defect discovered during structural refactoring |

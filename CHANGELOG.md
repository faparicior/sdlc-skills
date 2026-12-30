# sdlc-skills

## 0.22.0

### Minor Changes

- Add `/arch-ratchet` evolution skill (`skills/evolution/arch-ratchet/`) for phased, behaviour-preserving modularization and architectural refactoring protected by an Architectural Ratchet:

  - **New skill [`skills/evolution/arch-ratchet`](skills/evolution/arch-ratchet/SKILL.md)** (Level 3 Execution Protocol with `templates/ratchet-roadmap.md` and `templates/ratchet-plan.md`): discovers candidate modules and coupling hotspots from real code, freezes the **exact violation baseline** (never a bare numeric cap) with a mandatory **Ratchet Proof Test** before moving code, executes one module/cluster per PR separating mechanical moves (`Commit A`) from boundary splits (`Commit B`), enforces monotonic baseline shrinking (`delta <= 0`, no ghost quota), and locks strict `0`-violation rules on close (`active/ → grace-period/`).
  - **Stack-agnostic & universal:** covers layer-first monoliths, tangled modules / bloated `shared`, leaky hexagonal violations, and hybrid codebases across Java/Kotlin (ArchUnit `FreezingArchRule`), TypeScript/JS (`dependency-cruiser` / `ts-archunit`), Python (`import-linter`), Go (`depguard` / import-graph tests), and .NET (NetArchTest / ArchUnitNET).
  - **Registration & integration:** registered `/arch-ratchet` in `.claude-plugin/plugin.json`, `skills/core/sdlc-guide/SKILL.md`, and `README.md` (Phase 5 Evolution diagram + Skills Catalog); added active-ratchet awareness to `/implement-flow` (Step 1.2) and `/modify-flow` (`STEP_00.6`); extended `/status-board` (`render-board.mjs` & `status-board.html`) to count `ratchet-plan*.md` phase checkboxes and group `ratchet-roadmap.md` under `Proposal & Tickets`.

## 0.21.0

### Minor Changes

- Add embedded Markdown viewing, Mermaid diagram rendering, and structured artifact navigation to `/status-board` (Level 1 `status.html`):

  - **`scripts/render-board.mjs`:** automatically embeds referenced local `.md` artifacts (`artifacts[].path` and `stage.steps[].artifact`, up to `512 KB` each) into `status.html` under `_embeddedDocs` without modifying `status.json`, plus a `--no-embed-docs` opt-out flag.
  - **`templates/status-board.html`:**
    - Slide-over Markdown drawer visible in **both PM View and Dev View** with XSS-safe rendering (headings, GFM tables, `[x]`/`[ ]` task checkboxes, callout alerts, fenced code blocks, HTML comment stripping, **Copy MD**, internal doc-to-doc links with `← Back`, `Esc`/backdrop close, and theme-synced re-rendering).
    - Progressive **Mermaid** diagram rendering inside the drawer matching `/domain-map` (Light/Dark `themeVariables`, per-diagram **Copy**, offline `<pre>` fallback).
    - **Structured `Source Artifacts` cards** grouped into `Proposal & Tickets`, `Feature Specs`, `Implementation Plans`, and `Other Docs & Links` with natural numeric sorting, relative monospace paths, and status badges.
    - **Multi-plan quick navigation:** drawer tab switcher across embedded docs, multi-plan stepper hint (`· N plans`), and per-slice `📄 Plan` button on slice cards matching `*plan-sN.md`.
  - **`SKILL.md`:** documented embedded Markdown viewing and `--no-embed-docs` in `<output_contract>` and Step 3.

## 0.20.1

### Patch Changes

- Add non-fatal deterministic lint warnings to `/status-board` (`scripts/render-board.mjs`) and document reviewing them in `SKILL.md` Step 3:
  - Flag `domain` / `application` nodes wired directly to or from `externalTouchpoints` instead of going through `secondaryAdapters` / `primaryAdapters`.
  - Flag `upstream` / `downstream` touchpoint directions that contradict edge orientation (e.g. `direction: "upstream"` with only incoming edges).
  - Flag local `artifacts[].path` entries that do not exist on disk.
  - Check `slices[].phases[]` `tasksDone` / `tasksTotal` internal consistency (`done > total`, `status: "done"` with incomplete tasks, `status: "todo"` with completed tasks) and compare totals against `[x]` / `[ ]` checkboxes under `### Phase` headings in sibling `implementation-plan*.md` / `parallel-change-plan*.md` files.
- Add deterministic **barycenter lane-ordering** to `/status-board` (`templates/status-board.html`): order each Architecture & Flow Impact Map lane left-to-right by the average vertical position of incoming upstream nodes (with same-lane parent→child adjacency preserved) across both `Full flow` and `Changes only` bridged edges, grouping each flow into its own horizontal band and minimizing cross-flow crossings even when `status.json` mixes node order across slices.

## 0.20.0

### Minor Changes

- Add event-adapter tracking, cross-repo CI/contract prerequisites, and `status-board` edge-wiring rules across `/implement-flow`, `/modify-flow`, and `/status-board`:

  - **`/implement-flow` (`SKILL.md`, `templates/flow-development-plan.md`):**
    - Add `Local adapter / touchpoint` column to `🔗 Cross-Repo Dependencies` and clarify `Deploy order note` for both runtime deploy order and CI/test contract prerequisites (flagged before Phase 3 at Gate 2).
    - Add a generic schema/contract check in Step 1.4 and Phase `0.0` asking whether new or changed values (enum variant, discriminator/type, payload field, or error code) require an external schema update and backward-compatibility check.
    - Add conditional checkboxes (`N/A — [1-line rationale]`) in Phase `3.1` (event serialization & schema-version tests) and Phase `3.2` (confirm `Deploy first? = ✅` contract PRs are published/pinned before bumping local adapters; list changed event adapter(s), schema version `new | <old> → <new>`, and contract repo/PR).
  - **`/modify-flow` (`SKILL.md`, `templates/proposal.md`, `templates/implementation-plan.md`, `templates/parallel-change-plan.md`):**
    - Add `Local adapter / touchpoint` column to `Cross-Repo Dependencies` across all three templates (and sync `proposal.md` §7 `OUTPUT CONTRACT`) with CI/test contract prerequisite wording.
    - Add a conditional `Cross-repo prerequisites ready` checkbox to `## 1. Pre-Implementation Checklist` in `implementation-plan.md` and `parallel-change-plan.md`.
    - Extend `STEP_00.5`, `STEP_01.7`, `STEP_03` `OUTPUT CONTRACT`, and `implementation-plan.md` Phases to cover event schema bumps, backward-compatibility checks, test-first serialization/version tests, and local event adapter tracking.
  - **`/status-board` (`SKILL.md`, `templates/status-board.html`, `templates/status.json`):**
    - Cover both `/modify-flow` (`§0`, `§2–§4`) and `/implement-flow` (`🔗 Cross-Repo Dependencies`, `Phase 0–6`) plan formats in Step 1, reading `Local adapter / touchpoint` to link external touchpoints to `dddLayers`.
    - Derive untouched context nodes (`action: "unchanged"`) in Step 1 by walking real code upwards to entry points and across domain ports on the flow(s) in scope (keeping edges between neighbouring columns and noting async broker re-entry instead of drawing long backward edges), and update `templates/status.json` with an example unchanged domain port.
    - Add explicit Step 2 rules for `architectureImpact.edges`: edges to downstream shared-contract/messaging repos MUST originate from the owning `secondaryAdapters` node (never `domain` or `application`), while upstream external systems connect into `primaryAdapters`.
    - Add muted/dashed `· CONTEXT` styling and a `Full flow | Changes only` toggle (shown only when context nodes exist, persisted per audience in `localStorage`, defaulting to `Full flow` in Dev view and `Changes only` in PM view) that replaces hidden context chains with deduplicated dashed bridge edges while preserving hover path tracing.
    - Fix SVG arrow rendering: remove `width/height: 100%` on `.flow-svg` so `viewBox` never scales on wide canvases, add `min-width: 0; overflow-wrap: anywhere` on flow nodes/titles/notes, enlarge `#flow-arrow` (`8×8`), route cross-lane edges orthogonally with clamped rounded corners and a `~7px` straight lead-in before arrowheads, route same-lane loops orthogonally, and exit/enter backward edges from left-to-right sides.
  - **Migration guide:** Added optional `v0.19.6` → `v0.20.0` notes and Boy Scout prompt to `MIGRATION.md`.

## 0.19.6

### Patch Changes

- Visual polish across HTML boards verified in headless Chrome (`status-board`, `story-map-board`, `domain-map`):
  - **`status-board`**: fix collapsed `.progress-bar` width, fit all 6 Architecture & Flow Impact Map lanes inside 1440px desktop viewports without horizontal clipping, insert `<wbr>` on CamelCase/punctuation boundaries for clean identifier wrapping, hide edge labels at rest until hover, and route non-adjacent same-lane edges around intervening nodes.
  - **`story-map-board`**: wrap card status badges (`flex-wrap: wrap`) with `overflow: hidden` so narrow release columns never clip badges like `• In Progress`.
  - **`domain-map`**: skip fenced code blocks in `extractPrimaryActors` so Mermaid `actor` declarations are not parsed as phantom Persona nodes, suppress duplicated `BR-xxx` / `INV-xxx` / `FLOW-xx` heading prefixes, and fit all 6 domain lanes cleanly inside 1440px.

## 0.19.5

### Patch Changes

- Clarify mutual exclusivity between `Amended By` (base ADR stays `Accepted`) and `Superseded By` (base ADR becomes `Superseded`) in `/adr-amend` Step 3 so the same ADR pair is never tagged with both relations simultaneously.

## 0.19.4

### Patch Changes

- Deduplicate overlapping `(from, to)` lineage edges in `/adr-board` (`render-adr-board.mjs`): when an ADR declares both `Superseded By` and `Amended By` pointing to the same target ADR, keep `superseded_by` so two curves never render on top of each other.

## 0.19.3

### Patch Changes

- Refine `/adr-board` Lineage Graph readability:

  - Switch hover highlighting from undirected BFS to **directed ancestry + descendants tracing** so hovering an ADR highlights only its direct lineage (`← ancestors` and `→ descendants`) and dims unrelated sibling branches in shared chains.
  - Soften resting edge opacity and reveal `superseded` / `amended` edge labels only on hover for a cleaner, clutter-free graph at rest.

## 0.19.2

### Patch Changes

- Add ergonomic defaults to `/adr-board`:

  - Default `By Category` view to `Active Only` (auto-switching to `All` when entering `Lineage Graph` so full evolution history is always visible).
  - Add quick-jump category pills and collapsible `<details open>` sections in `By Category` view for fast navigation in large ADR repositories.

## 0.19.1

### Patch Changes

- Visual & parser polish for `/adr-board` verified against real ADR repositories:

  - **Per-chain Lineage Graph:** groups connected ADR evolution chains into independent horizontal tracks with zero cross-card arrow collisions, moving standalone ADRs to a collapsible section below.
  - **Overflow & Typography:** truncates long `Chosen Option` badges cleanly inside lineage cards, humanizes kebab-case titles with an acronym map (`Next.js`, `CI/CD`, `GitHub`, `CSS`, `UI`, `TypeScript`, `DDD`, `ts-archunit`), prioritizes real `Justification` lines over intro colons for card summaries, and matches category keywords on title/chosen option first.

## 0.19.0

### Minor Changes

- 32b78f6: Add `/adr-board` architecture skill (`skills/architecture/adr-board/`) that deterministically compiles `docs/adr/` Markdown ADRs directly into an interactive, zero-drift visual HTML board (`adr-board.html`) with zero intermediate JSON:

  - **3 interactive views in neutral Light/Dark theme:** **By Category** (grouped into clean technology/architecture domains with `Active Only` / `Proposed` / `Superseded & Rejected` and `Structural` / `Problem-Driven` filters), **Lineage Graph** (SVG directed evolution graph for `Superseded by` and `Amended by` chains with hover path tracing), and chronological **Ledger**.
  - **Rich ADR anatomy in the detail drawer:** extracts Decision Summary, Justification, Decision Drivers, numbered & bulleted Considered Options vs Chosen Option, 2-column Positive/Negative Consequences & Risks, full **AI & Agentic Ergonomics (AX)** guardrails table, hierarchical amendment IDs (`NNN-00`, `NNN-01`), and consistency warnings for status mismatches.
  - Registered `/adr-board` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.

## 0.18.0

### Minor Changes

- 64136b1: Add `/domain-map` auditing skill (`skills/auditing/domain-map/`) that deterministically compiles `docs/product/bounded-contexts/` Markdown files directly into an interactive, zero-drift visual HTML Living Domain Map (`domain-map.html`) with zero intermediate JSON:

  - **6-lane interactive architecture graph:** `00 · Personas` (`* **As a:**`, `* **Primary Actor:**`, or `3-personas/*.md` links) $\rightarrow$ `01 · Flows` $\rightarrow$ `02 · Entities & Value Objects` $\rightarrow$ `03 · Domain Services` $\rightarrow$ `04 · Business Rules (BR-*) & Invariants (INV-*)` $\rightarrow$ `05 · Domain Events`, with hover path tracing and Bounded Context / Issues / Search filters.
  - **Live Mermaid rendering in the detail drawer:** automatically extracts and renders `stateDiagram-v2` (entities), `flowchart TB` & `sequenceDiagram` (domain services & flows) synced to the neutral Light/Dark theme, with offline code fallback and Copy button.
  - **Built-in traceability health radar:** detects broken links, one-way (non-reciprocal) links per `guidelines/traceability.md`, and `⚠️ Unverified` enforcement rules, surfaced in both the Graph Map and the Audit Table.
  - Registered `/domain-map` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.

## 0.17.0

### Minor Changes

- 82ae397: Add `/story-map-board` discovery skill (`skills/discovery/story-map-board/`) generating an interactive, self-contained 2D User Story Map HTML board (`story-map.html`) from `docs/user-story-mapping/` Markdown artifacts via structured `story-map.json` and a zero-dependency Node renderer (`scripts/render-story-map.mjs`):

  - Covers all 6 Jeff Patton User Story Mapping steps with a neutral Light/Dark editorial theme, 6-step clickable progress bar, and tabbed navigation: **2D Story Map Grid** (Activities × User Steps × Release Slices with slide-over Story Detail Drawer showing User Story, Acceptance Criteria, effort/priority/risk, and linked tickets), **Frame & Goals**, **Learning Strategy** (validation experiments), **Dev Strategy** (sprint sequencing & technical risks), Persona/Risk/Search filters, and full-document **Print / PDF** export.
  - Includes deterministic referential validation in `render-story-map.mjs` verifying every story's `stepId` and `releaseId` against `backbone` and `releases`.
  - Registered `/story-map-board` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.

## 0.16.0

### Minor Changes

- d11abb6: Add `/inception-board` discovery skill (`skills/discovery/inception-board/`) generating a self-contained visual HTML board (`inception.html`) from `docs/inception/` Markdown artifacts via structured `inception.json` and a zero-dependency Node renderer (`scripts/render-inception.mjs`):

  - Covers all 8 Lean Inception steps with an interactive 8-phase progress bar, neutral Light/Dark editorial theme, and tabbed navigation: **Vision & Boundaries** (Elevator Pitch + 2×2 `IS / IS NOT / DOES / DOES NOT` matrix + visual Trade-off Sliders), **Personas & Empathy Maps**, **User Journeys** (horizontal step flow with Pain/Opportunity callouts and Persona filter), **Features & Sequencer Waves** (`Wave 1 · MVP`, `Wave 2`, `Wave 3` with search and Persona filter), **MVP Canvas** (7-block grid), and full-document **Print / PDF** export.
  - Includes deterministic payload & `personaId` cross-reference validation in `render-inception.mjs`.
  - Registered `/inception-board` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.

## 0.15.0

### Minor Changes

- 4e2918f: Add `/status-board` delivery skill (`skills/delivery/status-board/`) with two-level self-contained HTML projections backed by structured `status.json` data and a zero-dependency Node renderer (`scripts/render-board.mjs`):

  - **Level 1 (`status.html`)**: Per-change visual board with neutral editorial Light/Dark theme, lifecycle stepper (`Proposal → Tickets → Plan → Implementation → Reviews & Docs → Grace / Close`), Right Now / Up Next focus strip, Open Decisions & Blockers banner, Product Rationale, switchable `Kanban` / `Milestones` slice views with collapsible phase details and clickable ticket badges, interactive SVG **Architecture & Flow Impact Map** (External Upstream → Primary Adapters → Application → Domain → Secondary Adapters → External Downstream with hover path tracing and slice filtering), `PM View` / `Dev View` toggle, and Print/PDF support.
  - **Level 2 (`board.html`)**: Repo-wide portfolio board aggregating `working-on/active/*/status.json`, `working-on/grace-period/*/status.json`, and `docs/deferred/README.md` with KPIs, aggregated PM decisions banner, external touchpoints badges, Bounded Context / Blocked / Search filters, `Kanban` / `Table` layouts, and an offline slide-over detail drawer.
  - **Deterministic Validation & Git Hygiene**: `render-board.mjs` validates `status.json` required fields and `architectureImpact.edges` node references before rendering; `SKILL.md` documents committing lightweight `status.json` while regenerating `*.html` locally on demand.
  - Integrated `/status-board` into `.claude-plugin/plugin.json`, `README.md`, `sdlc-guide`, `setup-sdlc` (`ticketing.baseUrl`), `create-tickets`, `modify-flow`, and `implement-flow`.

## 0.14.0

### Minor Changes

- Add `/fix-bug`, a lightweight evidence-first hotfix skill:

  - **New skill [`skills/evolution/fix-bug`](skills/evolution/fix-bug/SKILL.md)** (Level 3 Execution Protocol, no template files): verifies every scope claim against code, consumers, and logs before it reaches a ticket or plan (project docs and ticket text are leads, not evidence); triages the change with four criteria and redirects to `/modify-flow` or `/decommission` when it grows; reproduces the defect with a failing test built from real, anonymised data; applies the minimal fix at the narrowest shared change point; and closes with a PR change note and a ticket-scope sync proposal.
  - **Works without `docs/product/`:** creates no proposal, spec, or plan files, and edits a living doc only when the fix makes a specific row of it false.
  - **Integration & registration:** added a Bug / Hotfix redirect in `/modify-flow` (`STEP_00B`) and registered `/fix-bug` in `.claude-plugin/plugin.json`, `/sdlc-guide`, and `README.md` (catalog and Evolution diagram).

## 0.13.0

### Minor Changes

- Add `/security-review` and `/code-review` auditing skills, and add security, external-consumer and review checkpoints to `/modify-flow`:

  - **New skill [`skills/auditing/security-review`](skills/auditing/security-review/SKILL.md)** (Level 3 Execution Protocol with `templates/security-review-report.md`): read-only pre-PR security review of a git diff covering untrusted input → sinks, PII/secrets exposure, auth/tenant isolation, TOCTOU/replay/abuse, trust boundaries, crypto/config, and dependencies, with `/defer-item` handoff for accepted risks.
  - **New skill [`skills/auditing/code-review`](skills/auditing/code-review/SKILL.md)** (Level 3 Execution Protocol with `templates/code-review-report.md`): independent read-only engineering review of a git diff (avoiding proposal confirmation bias, preferring a clean subagent or fresh session) covering correctness/boundaries, external consumers/contracts, DDD architecture, test quality, observability, and diff hygiene.
  - **`/modify-flow` STEP_01 checks 11 and 12:** untrusted-input and personal-data check (every request-derived value a change reads or newly writes, and every sink it reaches), and external-consumer, production-signal and acceptance-criteria check. Check 11 also applies in the Light tier.
  - **`templates/proposal.md`:** new rows `Untrusted Input → Sinks` and `Personal Data Exposure` (Section 4), `External Consumers` and `Production Signal` (Section 4.1), and a `### Acceptance Criteria Coverage` table under Section 5.
  - **`templates/implementation-plan.md` & `templates/parallel-change-plan.md`:** untrusted-input tests, formatter after every phase, `/security-review`, independent `/code-review`, and relative link check in the validation checklist.
  - **`/modify-flow` STEP_04 and gates:** `/security-review` and independent `/code-review` before the PR (with explicit `pending human PR review` fallback); new evidence items in the Gate 1 and Gate 3 checklists.
  - **Registration & docs:** registered `/security-review` and `/code-review` in `.claude-plugin/plugin.json`, `/sdlc-guide`, and `README.md` (catalog + lifecycle Mermaid diagram), refreshed `skills/evolution/modify-flow/README.md`, and added `v0.12.0` → `v0.13.0` notes to `MIGRATION.md`.

## 0.12.0

### Minor Changes

- Add `/defer-item` skill and canonical deferred-items taxonomy (`guidelines/deferred-items.md` + `guidelines/templates/deferred/`) with hardened XML invariants across the SDLC pack:

  - **New skill [`skills/evolution/defer-item`](skills/evolution/defer-item/SKILL.md)** (Level 3 Execution Protocol) with `create`, `update`/`reclassify`, and `resolve` modes enforcing template lock, `Last verified` (`HEAD` SHA), index sync, and zero `✅ Resolved` zombies.
  - **Canonical taxonomy & 5 templates (`guidelines/deferred-items.md` + `guidelines/templates/deferred/`):** `accepted-risks/` (`accepted-risk.md`), `product-decisions/` (`product-decision.md`), `investigations/` (`investigation.md`), `scheduled-cleanups/` (`scheduled-cleanup.md`), and master index (`README.md`).
  - **Hardened XML control planes:** added `DEFERRED ITEMS LOCK` / `DEFERRED ITEMS HYGIENE CHECK` in `<execution_invariants>` / `<output_contract>` across `/modify-flow`, `/implement-flow`, `/decommission`, `/audit-docs`, and `/setup-sdlc`.
  - **Registration & migration:** registered `/defer-item` in `/sdlc-guide`, `.claude-plugin/plugin.json`, and `README.md`, and added a lossless `v0.11.0` → `v0.12.0` migration prompt to `MIGRATION.md`.

## 0.11.0

### Minor Changes

- Add `/decommission` skill (`skills/evolution/decommission/`) for safely retiring deprecated features, flows, modules, personas, and products using a reverse SDLC workflow, and establish the living-doc rule to delete retired/superseded rules with zero live code:

  - **New skill [`skills/evolution/decommission`](skills/evolution/decommission/SKILL.md)** (Level 3 Execution Protocol) with `templates/decommission-proposal.md` and `templates/decommission-plan.md`, supporting 3 tiers (`Light` pure code deletion, `Standard` feature/flow retirement, `Full` product/module/persona retirement from `docs/inception/`).
  - **Subtractive 2-checkpoint execution:** top-down blast-radius analysis to catch shared-path traps, outside-in compile-safe deletions (`Layer 0` pin tests & fixture swaps → `Interfaces` → `Infrastructure` → `Application` → `Domain`) with separate commits per layer, an 8-category leftover grep checklist, and bottom-up documentation closure back to living specs, ADRs, and Inception docs.
  - **Living-doc deletion rule (`guidelines/traceability.md`, `/decommission`, `/modify-flow`):** delete retired/superseded `BR-*`, `INV-*`, `flow-*`, and entity files in `bounded-contexts/` once zero unique live code remains (never leave zombie "Deprecated" docs, never reuse retired IDs, optional 1-line `Retired IDs` index tombstone; reserve `Deprecated`/`Superseded` for ADRs).
  - **Integration & registration:** added additive-only redirect guards in `/implement-flow` and `/modify-flow`, registered `/decommission` in `/sdlc-guide`, `.claude-plugin/plugin.json`, and `README.md`, and added a `v0.10.0` → `v0.11.0` cleanup prompt to `MIGRATION.md`.

## 0.10.0

### Minor Changes

- Close post-implementation living-docs drift gaps across the SDLC cycle:

  - **`implement-flow`**: Added mandatory `Step 4: Sync Living Docs & Traceability`, `Step 5: Close Working-On Lifecycle`, `Phase 6` in `templates/flow-development-plan.md`, and corresponding `<self_validation_gate>` evidence so greenfield and `/modify-flow` implementations reconcile `⏳ Planned` statuses, `Enforced by` / `Verified by`, design decisions, link/reciprocity checks, and `working-on/active/` → `grace-period/` transitions before finishing.
  - **`modify-flow`**: Added Mini Claim Sweep & Mechanical Checks (links, reciprocity, changed-claim grep) to `STEP_05`, `Gate 3 Validation`, and `templates/implementation-plan.md` Section 4.
  - **`audit-docs`**: Aligned upstream auditing with `modify-flow` Bucket A (living upstream docs) vs Bucket B (`🧊 Historical Snapshot` frozen dated workshops/brainstorming) to eliminate false-positive drift on historical artifacts, and extended `scripts/claim-inventory.sh` `lifecycle` scanning to catch `⏳ Planned` and `⚠️ Unverified` table cells.
  - **`guidelines/traceability.md` & `MIGRATION.md`**: Documented Phase 4 (`/implement-flow`) traceability closure and added a lossless `v0.9.1` → `v0.10.0` reconciliation prompt.

## 0.9.1

### Patch Changes

- Add compact Mermaid visual diagrams to `/create-tickets` templates with a strict Diagram Budget (`ticketing.diagrams: "mermaid" | "none"`):

  - **`templates/epic.md`:** Added a Delivery & Dependency Map (`flowchart LR`, max 6–8 nodes) above the slices table to visualize BE/FE execution order and blockers at a glance.
  - **`templates/story.md`:** Added an optional `### Visual Flow` black-box diagram (max 3 actors `User`/`FE`/`BE` in `sequenceDiagram` or max 6–8 nodes in `flowchart LR`), with explicit `N/A — linear change` escape hatch for trivial tickets and prohibition against copying internal DDD layer diagrams.
  - **`setup-sdlc` & `create-tickets`:** Added `ticketing.diagrams` (`"mermaid"` default, `"none"` for trackers without Mermaid support) to `.sdlc/config.json`.

## 0.9.0

### Minor Changes

- Add `delivery` skill category with `/create-tickets` to bridge Spec-Driven SDLC workflows with issue trackers (Jira, Linear, GitHub Issues) for PM and EM visibility:

  - **New skill [`skills/delivery/create-tickets`](skills/delivery/create-tickets/SKILL.md)** (Level 3 Execution Protocol) with three stakeholder-ready templates (`templates/intention.md`, `templates/epic.md`, `templates/story.md`).
  - **Two operating modes:**
    - `intake` (pre-spec): drafts or refines an existing PM ticket (via MCP/CLI or pasted text) directly in chat with 0 repository writes or git branch changes.
    - `project` (post-spec): projects grounded `proposal.md` / `features/*.md` slices into a bounded Epic and child Stories in `working-on/active/[change]/tickets.md`, supporting both `be-fe` (linked Backend/Frontend tickets only when a slice touches both layers) and `vertical` split strategies, plus key sync back into `proposal.md` §9 and `domain-services/` Part A4.
  - **Non-breaking integration hooks:** added optional `* **Epic / Ticket:**` header metadata and PM ticket intake support to `/modify-flow`, optional `/create-tickets` suggestion in `/create-features`, optional `ticketing` config block in `/setup-sdlc`, and registered `/create-tickets` in `/sdlc-guide`, `README.md`, and `.claude-plugin/plugin.json`.

## 0.8.0

### Minor Changes

- Upgrade `/adr-validate` to a `0–100` atomic rubric with a 4-Veto Quality Gate and add Antigravity global skills linking:

  - **`skills/architecture/adr-validate/SKILL.md` & `templates/TEMPLATE-ADR_VALIDATOR.md` (v2.0):** Replace the subjective `High/Medium/Low` (`3.0`) scale with two independent axes — an objective **0–100 Quality Score** (Grades `A–D`) built from atomic verifiable sub-checks across all 7 criteria, and a **4-Veto Quality Gate** (`✅ PASS` / `⚠️ CONDITIONAL` / `❌ BLOCKED`) enforcing hard vetos for AX guardrails (`V1`), verifiable rules/sourced measurements (`V2`), catalog & bidirectional link integrity (`V3`), and viable non-strawman options (`V4`). Compact the validator report template by removing boilerplate sign-off/appendix sections.
  - **`scripts/link-skills.sh`:** Add `~/.gemini/config/skills` (Antigravity global skills) alongside `~/.claude/skills` and `~/.agents/skills`.

## 0.7.1

### Patch Changes

- Document migration guidance in `AGENTS.md` (for pack maintainers) and route doc-upgrade requests to `MIGRATION.md` in `/sdlc-guide` (for consumer repositories).

## 0.7.0

### Minor Changes

- Add `/architecture-workshop` skill for facilitating greenfield architecture & tech stack kickoff debates before creating Structural ADRs:

  - **`skills/architecture/architecture-workshop/SKILL.md`:** 4-step Level 3 facilitator workflow (Architectural Drivers → Day-1 vs. Deferred Decision Backlog across 6 pillars → Pillar-by-pillar facilitated debate with AX trade-offs → Batch generation of Structural ADRs via `/adr-create`).
  - **Bundled templates:** `templates/architecture-workshop-canvas.md` (persists drivers, backlog, debate log, and revisit triggers across sessions) and `templates/adr-readme.md` (bootstraps `docs/adr/README.md` on new repositories).
  - **Catalog & router integration:** Registered in `.claude-plugin/plugin.json`, `skills/core/sdlc-guide/SKILL.md`, and `README.md`.

## 0.6.1

### Patch Changes

- Add State Litmus Test invariant and `Non-Transitioning & Policy-Rejected Outcomes` section to `create-entity-lifecycle`:

  - Prevent modeling policy rejections as fake lifecycle states in `stateDiagram-v2` (allowing at most 1 collapsed self-loop `State --> State : policy rejected (records reason)` while detailing each policy in `### Non-Transitioning & Policy-Rejected Outcomes`).
  - Add `State Litmus Test Evidence` to `<self_validation_gate>` so both frontier and open-weight models verify state purity before completing a turn.
  - Add `## 🗺️ Technical Sequence Diagram (By Layer)` and expand `## 🔗 HTTP / API Contract` with `### Endpoint & Payload Contract` (endpoint, auth, idempotency, request/response shapes + `Error Contract`) in `create-features/templates/feature-specification.md` (and `implement-flow/templates/feature-specification.md`) for contract-first backend/frontend/mobile collaboration, and update `MIGRATION.md` with an optional `v0.6.0 → v0.6.1` cleanup prompt.

## 0.6.0

### Minor Changes

- Decouple Phase 2 behavioral flow specification from Phase 3 domain modeling and reposition feature slicing after domain modeling:

  - **`create-flow-documentation` (Phase 2 — Black-Box "What"):** Keep flows agnostic of internal domain design by removing Entity State Diagrams, Technical Notes, code-level ADR checklists, and `INV-XXX` extraction from Phase 2. Flows now contain 2 behavioral Mermaid diagrams (Actor ↔ System sequence + decision flowchart), extract `BR-XXX` business rules only, capture strict constraints as `Candidate Domain Constraints (Input for Phase 3)`, and expose `Linked Documentation` placeholders for Phase 3 link closure.
  - **`create-entity-lifecycle` (Phase 3 — White-Box "How"):** Establish Phase 3 as the single source of truth for Entity State Machines and Domain Invariants (`INV-XXX`). Added `Step 4: Close Links` to close reciprocal Entity and `INV-XXX` links in parent Flow `Linked Documentation` (and `BR-XXX` `Enforced by`) without rewriting the flow body.
  - **`create-features` (Phase 3b — Technical Feature Slicing):** Repositioned after Phase 3 (`/create-entity-lifecycle`) with a domain model prerequisite gate so vertical slices, Domain Exceptions, HTTP Error Contracts, and TOCTOU guards are grounded in real modeled entities and invariants.
  - **`audit-docs`, `sdlc-guide`, `guidelines/`, and `README.md`:** Updated Flow Doc audit checks, traceability guidelines, flow structure guidelines, and lifecycle diagrams to reflect the `Phase 2 → Phase 3 → Phase 3b → Phase 4` workflow while keeping full compatibility with legacy/brownfield flow docs and `check-reciprocity.sh`.

## 0.5.0

### Minor Changes

- `adr-create` now has two ADR templates: `TEMPLATE-STRUCTURAL.md` (structure and technology decisions whose rules feed architecture tests, with an Enforceable Rules table) and `TEMPLATE-PROBLEM-DRIVEN.md` (decisions that answer an observed problem, with Measurements, a Mermaid flow and a Design table). Both add a Summary table, a risk table and a comparison matrix. The skill asks for the type before writing, and `adr-validate` checks the new sections.

## 0.4.2

### Patch Changes

- Declare explicit `skills` array in `.claude-plugin/plugin.json`:
  - Enumerate all 19 skill directory paths explicitly (`./skills/<category>/<skill-name>`) to ensure native auto-discovery and loading by Claude Code when installed as a plugin from the marketplace, preserving the logical categorized directory layout.

## 0.4.1

### Patch Changes

- Add Greenfield maturity status and anti-hallucination execution invariants to create-flow-documentation skill and template:
  - Add `EARNED STATUS & GREENFIELD TRUTH INVARIANT` (Invariant 3) and `NO PROACTIVE BUSINESS DECISIONS` (Invariant 4) to `<execution_invariants>` in `create-flow-documentation/SKILL.md`.
  - Add `Maturity & Greenfield Evidence` check to `<self_validation_gate>`.
  - Add `Maturity Status` metadata badge (`⏳ Planned` | `⚠️ In Progress` | `✅ Built`) and instructions for handling unmodeled entities and tentative technical notes in `templates/flows.md`.

## 0.4.0

### Minor Changes

- Upgrade all 19 SDLC skills to the Level 3 XML Execution Protocol and align all templates and validators 1-by-1:

  - **Level 3 XML Control-Plane Protocol (`guidelines/execution-protocol.md`)**: Added `<state_machine>`, `<execution_invariants>`, `<output_contract>`, and `<self_validation_gate>` blocks across all 19 skills, enforcing `workflow structure = immutable | step reasoning = flexible`.
  - **Evidence-Based Self-Validation Gates**: Replaced passive boolean checkboxes in `<self_validation_gate>` with concrete evidence slots (`<path>`, tool call citations, section/rubric counts, and command exit codes).
  - **Contextual Escape Hatches & Fast-Track Overrides**: Added skill-specific `ESCAPE HATCH` rules in `<execution_invariants>` and `<output_contract>` (`"N/A — [1-line rationale]"` or declare deviation and ask; never silently omit or force-fit) plus explicit `Light`-tier and user batch overrides on `🛑 HALT TURN` gates.
  - **1-by-1 Skill, Template & Validator Alignment**: Synchronized headings, step numbers (Lean Inception Step 5 User Journey vs. Step 6 Brainstorming), 7-criteria weighted ADR validation rubric, Value Object & Entity `Implementation Source Path` and `Enforcement & tests` tables, brownfield `BR`/`INV` `Traceability` schemas, and wrapped AI-only instructions inside `<!-- ... -->` HTML comments across templates.

## 0.3.1

### Patch Changes

- Decouple claim inventory patterns from proprietary tools and expand domain coverage:
  - Replace product-specific mentions (`kafka`, `datadog`, `unleash`) with stack-agnostic patterns in `claim-inventory.sh`.
  - Expand domain event past-tense verb allowlist across lifecycle, financial, and messaging domains.
  - Document pattern tuning guidelines and extension points in `claim-kinds.md`.

## 0.3.0

### Minor Changes

- Expand `audit-docs` skill with comprehensive claim verification, mechanical checks, and planning scripts:
  - Introduce **Plan mode** for audit execution on large documentations or smaller models via structured slices.
  - Add audit planning and execution scripts: `make-plan.sh`, `next-slice.sh`, `check-worksheet.sh`, `merge.sh`, `claim-inventory.sh`, and `claim-sweep.sh`.
  - Add automated mechanical validation scripts: `check-links.sh`, `check-reciprocity.sh`, and `check-mermaid.mjs`.
  - Add references for claim classification (`claim-kinds.md`) and subagent prompts (`slice-prompt.md`).

## 0.2.0

### Minor Changes

- Add instructions to honor `.sdlc/config.json` path overrides across specification, implementation, and evolution skills:
  - `create-features`
  - `create-flow-documentation`
  - `create-entity-lifecycle`
  - `implement-flow`
  - `modify-flow`

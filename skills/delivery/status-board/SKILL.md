---
name: status-board
description: >-
  Generate or refresh self-contained, PM- and Dev-friendly visual HTML status boards backed by
  structured status.json projections at two levels: Level 1 (single-change status.html for proposal,
  tickets, plan, implementation, reviews) and Level 2 (repo-wide portfolio board.html aggregating all
  active changes, grace-period changes, and deferred items). USE THIS SKILL when the user mentions:
  status board, portfolio board, visual status, where am I, HTML dashboard, share progress with PM,
  kanban view of my plan, milestone view, refresh status.html, or update board.html.
disable-model-invocation: true
---

# PROTOCOL: STATUS-BOARD (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP           -> REQUIRED_TOOL                                                -> REQUIRED_OUTPUT                                              -> MANDATORY_HALT
Step 0: Discover       -> read_file (.sdlc/config.json) / ls (working-on/active/)      -> Mode (`change` vs `portfolio`) + target dir(s) + config     -> 🛑 HALT TURN only if `change` mode has multiple active changes and target is ambiguous
Step 1: Ground         -> read_file / grep (proposal, tickets, *-plan*.md, features/*, code) -> Verified stage, rationale, blockers, slices, phases, links  -> Continue to Step 2
Step 2: Project Data   -> read_file (templates/status.json) -> write_file (status.json)-> working-on/active/[change]/status.json (per target change)   -> Continue to Step 3
Step 3: Render HTML    -> run_command (node scripts/render-board.mjs ...)              -> status.html (Level 1) AND/OR working-on/board.html (Level 2)-> Continue to Step 4
Step 4: Report         -> summarize stage(s), Now/Next, blockers, and share path(s)    -> Clickable path(s) to HTML board(s) + PM/Dev summary         -> END
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to distill clear PM-friendly summaries and accurate Dev phase progress, but you are strictly forbidden from skipping, reordering, or merging steps (`workflow structure = immutable | step reasoning = flexible`).
2. PROJECTION, NOT DUPLICATION: Living docs (`docs/product/bounded-contexts/`) and change specs (`proposal.md`, `tickets.md`, `implementation-plan*.md`, `features/*.md`, `docs/deferred/README.md`) remain the Single Source of Truth. `status.json`, `status.html`, and `board.html` are disposable, regenerable visual projections — never edit Markdown specs to match the board; always update the board from the Markdown specs.
3. TEMPLATE & RENDERER LOCK: Reconstructing `status.json` keys from memory or hand-writing HTML/CSS is strictly forbidden. You MUST call `read_file` on `templates/status.json` before writing any `status.json`, and you MUST execute `scripts/render-board.mjs` against `templates/status-board.html` (Level 1) and/or `templates/portfolio-board.html` (Level 2) to produce HTML.
4. NO INVENTED STATE: Never fabricate ticket keys, tracker URLs, completed checkboxes, or decision resolutions. If a ticket key is not synced yet, write `"Pending"` and `url: null`. If a section has no source yet (e.g. `implementation-plan.md` does not exist during Proposal stage), leave `phases: []` and mark the `plan` step `"pending"`.
5. STRICT OUTPUT LOCATION & GIT HYGIENE:
   - **Level 1 (`change` mode):** Write exclusively to `<productDocsDir>/working-on/active/[change-name]/status.json` and `status.html`.
   - **Level 2 (`portfolio` mode):** Refresh any missing/stale `status.json` under `working-on/active/*/` (and optionally `grace-period/*/`), then write `<productDocsDir>/working-on/board.html`.
   - **Git hygiene recommendation:** Commit `status.json` alongside each slice so change state travels cleanly in git with minimal diffs; keep generated `status.html` and `board.html` out of git (add `**/working-on/**/status.html` and `**/working-on/board.html` to `.gitignore`) and regenerate them on demand in milliseconds via `render-board.mjs` (unless the team explicitly wants committed HTMLs for static hosting).
   - Never write inside `docs/product/bounded-contexts/`.
6. ESCAPE HATCH: If the repository does not have Node.js available or the change directory does not fit the standard layout, do not silently improvise and do not force-fit: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- DATA PROJECTION (`Step 2`):
  - TARGET_PATH: `<productDocsDir>/working-on/active/[change-name]/status.json`
  - SOURCE_TEMPLATE: `templates/status.json` (MUST call `read_file` first)
  - SCHEMA_INVARIANCE: Preserve all top-level keys (`schemaVersion`, `generatedAt`, `change`, `stage`, `focus`, `rationale`, `blockers`, `slices`, `risksAndRollout`, `architectureImpact`, `artifacts`) verbatim. Remove the `$comment` key in generated output.
- LEVEL 1 HTML ARTIFACT (`Step 3 — change mode`):
  - TARGET_PATH: `<productDocsDir>/working-on/active/[change-name]/status.html`
  - SOURCE_TEMPLATE: `templates/status-board.html` (rendered exclusively via `scripts/render-board.mjs`)
  - SELF_CONTAINED: Single shareable HTML file with embedded referenced Markdown docs (`artifacts[].path`, `stage.steps[].artifact`) viewable formatted in a slide-over drawer in both `PM View` and `Dev View` (plus progressive Mermaid rendering with offline code fallback, matching `/domain-map`); supports `Kanban` / `Milestones` and `Print / PDF`.
- LEVEL 2 HTML ARTIFACT (`Step 3 — portfolio mode`):
  - TARGET_PATH: `<productDocsDir>/working-on/board.html`
  - SOURCE_TEMPLATE: `templates/portfolio-board.html` (rendered exclusively via `scripts/render-board.mjs --mode portfolio`)
  - SELF_CONTAINED: Zero external dependencies; aggregates all `active/*/status.json`, `grace-period/*/status.json`, and `docs/deferred/README.md` into a single offline-shareable file with KPIs, aggregated PM blockers, Bounded Context / Blocked / Search filters, `Kanban` / `Table` layouts, `PM View` / `Dev View`, and an embedded slide-over detail drawer for every initiative.
- ESCAPE_HATCH: If a field genuinely has no source data yet (e.g., `outOfScope` or `personas` not yet documented), use `[]` or `"N/A — [1-line rationale]"` rather than omitting the key or inventing facts.
</output_contract>

> **Paths & Config:** Defaults follow `docs/product/working-on/`. If `.sdlc/config.json` exists, honour its `productDocsDir`, `docsRoot`, and optional `ticketing.baseUrl` (used to auto-link ticket keys like `PROJ-101` into clickable URLs).

---

## Two-Level Visual Architecture

```mermaid
flowchart LR
    subgraph L1 ["Level 1: Single Change (active/[change]/)"]
        MD["proposal.md\ntickets.md\nimplementation-plan*.md\nfeatures/*.md"] --> J["status.json"]
        J --> R1["render-board.mjs\n(change mode)"]
        R1 --> H1["status.html\n(Deep-dive PM/Dev Board)"]
    end

    subgraph L2 ["Level 2: Repo Portfolio (working-on/)"]
        J --> R2["render-board.mjs\n(--mode portfolio)"]
        G["grace-period/*/status.json"] --> R2
        D["docs/deferred/README.md"] --> R2
        R2 --> H2["board.html\n(Multi-change Portfolio + Drawer)"]
    end
```

---

## Step-by-Step Execution Workflow

### Step 0: Discover Mode, Target Change(s) & Config

1. Read `.sdlc/config.json` if present:
   - Resolve `productDocsDir` (default: `docs/product`) and `docsRoot` (default: `docs`).
   - Check `ticketing.baseUrl` (if present, use it as `change.ticketBaseUrl` so ticket keys become clickable links).
2. Determine **Mode**:
   - **`portfolio` mode**: Triggered when the user asks for the global/portfolio board, `board.html`, "all active changes", or "what we are working on across the repo".
   - **`change` mode** *(default)*: Triggered for a specific active change.
     - If the user named a change slug or only one active change folder exists under `<productDocsDir>/working-on/active/`, select it and proceed to Step 1.
     - If multiple active change folders exist and the user did not specify one, list them (and mention `portfolio` mode) and **🛑 HALT TURN** asking which change (or portfolio) to render.

---

### Step 1: Ground State in Real Markdown Artifacts

For each target change folder (one folder in `change` mode; every folder under `working-on/active/` that is missing `status.json` or whose Markdown files are newer than `status.json` in `portfolio` mode), read all existing artifacts:

| Source Artifact | What to Extract |
| :--- | :--- |
| `proposal.md` | Metadata (`Status`, `Epic / Ticket`, `Branch`, `Bounded Context`, `Last checked against code`), §1 Product Rationale (`As a / I want / So that`, Personas table, Business Driver, Trade-off), §4.1 Migration/Rollout, §6 Scope of Change (feeds `architectureImpact.dddLayers`), §7 Cross-Repo (feeds `architectureImpact.externalTouchpoints`), §9 Delivery Slices, §10 Open Questions (`blockers`). |
| `tickets.md` | Epic key/URL, In Scope / Out of Scope, Slice-to-Ticket mapping (`PROJ-XXX`, `BE`/`FE` layer, ticket summary, `Blocked By`, ticket status), Open Decisions & Blockers (§5). |
| `implementation-plan*.md` *(or `decommission-plan.md`)* | Resolved Open Questions, `§0 Cross-Repo Dependencies` / `🔗 Cross-Repo Dependencies` (including `Local adapter / touchpoint` and `Deploy first?` for `externalTouchpoints` deploy order), `§2 Phases` / `Phase 0–6` (`name`, `goal`, real checked `[x]` vs unchecked `[ ]` task counts, touched files & adapters -> `dddLayers`), `§3 Validation` / Phase 5 status, `§4 Documentation Update` / Phase 6 status. |
| `features/*.md` *(if Full tier)* | Vertical feature slices (`F01..Fn`) and their statuses (`📋 Planned`, `🔄 In Progress`, `✅ Implemented`). |
| Existing `status.json` *(if refreshing)* | Preserve any user-provided `epicUrl` / `ticketBaseUrl` / ticket `url` values that are not in Markdown. |

**Deriving Unchanged Context Nodes (`action: "unchanged"`):**
To show where a changed flow enters and exits without mislabelling untouched code as `~ MOD`:
1. **Walk the flow in real code (`grep` / `read_file`):** Starting from each changed node referenced in the plan/proposal, trace upwards to the entry point(s) (HTTP controller, message consumer, scheduled job) and sideways across the use cases and domain ports **on the flow(s) in scope of this change**. Do *not* pull unrelated callers of shared services across the repo, and never invent nodes that cannot be verified in source code.
2. **Mark untouched nodes as `"action": "unchanged"`:** Add them to `architectureImpact.dddLayers` with a concise `note` explaining why they are on the map (e.g., `"Trigger of the flow"`, `"Port implemented by ExampleRepository"`).
3. **Keep edges between neighbouring columns:** Include each domain port (`domain` lane) between an `application` use case and its `secondaryAdapters` implementation (`application → domain → secondaryAdapters`) instead of drawing lines that jump across a column.
4. **Asynchronous broker re-entry:** When a flow re-enters through a message broker (the publisher in `secondaryAdapters` and the consumer in `primaryAdapters` are different nodes), state that link in the consumer's `note` rather than drawing a long backward edge across all lanes.
5. **Downstream shared contract repos:** Add the shared contract repo to `externalTouchpoints` with an edge originating from the event adapter (`secondaryAdapters`), never from `domain` or `application`.

**Inferring Lifecycle Stage (`stage.steps`):**
Mark each of the 6 stages as `"done"`, `"active"`, `"pending"`, or `"skipped"` based on real file existence and statuses:
1. `proposal`: `"done"` if `proposal.md` is Approved / Partially Shipped / Implemented; `"active"` if Draft / In Review; `"skipped"` if Light tier without proposal.
2. `tickets`: `"done"` if `tickets.md` exists and keys are synced; `"active"` if `tickets.md` exists with `Pending` keys; `"pending"` if not created yet.
3. `plan`: `"done"` if `implementation-plan*.md` exists and implementation has started or completed; `"active"` if plan exists and is Planned / In Review; `"pending"` otherwise.
4. `implement`: `"done"` if all slice phases are complete; `"active"` if any phase task is `[x]` or slice is `in_progress`; `"pending"` otherwise.
5. `reviews`: `"done"` if §3 Validation (security/code review) & §4 Living Docs are checked; `"active"` if implementation is done and reviews/docs are underway; `"pending"` otherwise.
6. `close`: `"done"` if moved to grace-period/closed; `"active"` if ready for grace-period transition; `"pending"` otherwise.

---

### Step 2: Project `status.json`

1. **MANDATORY:** Call `read_file` on `templates/status.json` inside this skill's directory first.
2. Write `<productDocsDir>/working-on/active/[change-name]/status.json` (for each target change):
   - Fill `focus.now` and `focus.next` in plain, clear language.
   - Keep `rationale` and `slices[].why` **PM-friendly** (outcomes, not class names).
   - Put technical details (`phases[]`, `files[]`, `keyInvariants[]`, `branch`, `lastCheckedCommit`) into their dedicated Dev fields.
   - **Wire `architectureImpact.edges` from real adapter boundaries:** Ground edges in Step 1 (`Local adapter / touchpoint` in `Cross-Repo Dependencies` plus the plan's touched files). For any downstream shared contracts or event-schema repo (`kind: "shared-repo"` or `"messaging"`), the edge **MUST** originate from the owning `secondaryAdapters` node (the event adapter, serializer, or outbox listed in the plan) — **never** from `domain` or `application` (unless the codebase genuinely couples domain/application directly, in which case note the coupling violation explicitly). For upstream external systems (gateways, inbound queues/webhooks), edges connect into the corresponding `primaryAdapters` node.
   - **Preserve `action: "unchanged"` for context nodes:** Untouched entry points, use cases, and domain ports derived in Step 1 use `"action": "unchanged"`, which renders as muted/dashed `· CONTEXT` and automatically enables the `Full flow | Changes only` toggle (defaulting to `Full flow` in Dev view and `Changes only` in PM view, with dashed bridge edges when hidden).
   - Normalize slice and ticket `status` values to one of: `"todo"`, `"in_progress"`, `"in_review"`, `"done"`, `"blocked"`.
   - Set `generatedAt` to the current ISO-8601 timestamp (`YYYY-MM-DDTHH:MM:SSZ`).

---

### Step 3: Render Self-Contained HTML

Run the zero-dependency renderer bundled with this skill:

**Level 1 (`change` mode):**
```bash
node <path-to-status-board-skill>/scripts/render-board.mjs \
  --data <productDocsDir>/working-on/active/[change-name]/status.json \
  --out <productDocsDir>/working-on/active/[change-name]/status.html
```
*(By default, `render-board.mjs` embeds referenced local `.md` artifacts from `artifacts[].path` and `stage.steps[].artifact` into `status.html` without touching `status.json` so readers can inspect formatted Markdown + Mermaid diagrams offline in both PM and Dev views. Pass `--no-embed-docs` to skip embedding.)*

**Level 2 (`portfolio` mode):**
```bash
node <path-to-status-board-skill>/scripts/render-board.mjs \
  --mode portfolio \
  --working-on <productDocsDir>/working-on \
  --out <productDocsDir>/working-on/board.html \
  --project "<Project Name>" \
  --deferred <docsRoot>/deferred/README.md
```
*(In `portfolio` mode, if you refreshed any change's `status.json` in Step 2, also re-render its Level 1 `status.html` so both levels stay in sync.)*

Verify every renderer call exits with code `0`.

`render-board.mjs` also runs lightweight, non-fatal `[status-board] Warning:` checks on Level 1 `status.json`:
- `domain` / `application` nodes linked directly to or from `externalTouchpoints` (expected to go through `secondaryAdapters` / `primaryAdapters`),
- `upstream` / `downstream` direction contradicting edge orientation,
- missing local `artifacts[].path` files,
- `tasksDone` / `tasksTotal` sanity and drift against `[x]` / `[ ]` checkboxes under `### Phase` headings in sibling `implementation-plan*.md` / `parallel-change-plan*.md` files.

Inspect every warning before Step 4: fix real mistakes in `status.json` and re-render (or explicitly confirm any intentional codebase coupling in your report).

---

### Step 4: Report & Share Instructions

Present a concise summary to the user:
- Clickable link(s) to `status.html` and/or `board.html` (plus `status.json`).
- Current lifecycle stage(s), **Right Now**, **Up Next**, and count of open PM/EM blockers.
- Quick reminder: both `status.html` and `board.html` are 100% self-contained single files — open locally in any browser or attach directly in Slack/email for your PM (in `board.html`, clicking any initiative card opens its full detail drawer offline).

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — return to the failed step and fix it first:
- [ ] **Template Read Evidence:** Exact `templates/status.json` path passed to `read_file` in this turn: `<path>`
- [ ] **Source Artifacts Read Evidence:** List every Markdown artifact read from `working-on/active/*/` (and `docs/deferred/README.md` if portfolio mode): `<paths>`
- [ ] **Data Projection Evidence:** Exact `status.json` path(s) written via `write_file`: `<paths>`
- [ ] **Renderer Execution Evidence:** Exact `render-board.mjs` command(s) executed and exit code `0` producing `status.html` and/or `board.html`: `<command + output path>`
- [ ] **No Invented State Evidence:** Confirm all ticket keys, blockers, and phase counts come verbatim from source Markdowns (or are explicitly marked `"Pending"` / `null`): `<status>`
</self_validation_gate>

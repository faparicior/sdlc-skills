---
name: inception-board
description: >-
  Generate or refresh a self-contained, stakeholder-ready visual HTML board for Lean Inception
  (docs/inception/) backed by structured inception.json. Covers all 8 Lean Inception steps:
  Product Vision & Boundaries (Is/Is Not/Does/Does Not), Trade-off Sliders, Personas & Empathy Maps,
  User Journeys, Brainstorming & Sequencer Waves, and MVP Canvas. USE THIS SKILL when the user mentions:
  inception board, visual inception, inception dashboard, share inception HTML, discovery board,
  render inception.html, or visual summary of Lean Inception.
disable-model-invocation: true
---

# PROTOCOL: INCEPTION-BOARD (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP          -> REQUIRED_TOOL                                              -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
Step 0: Discover      -> read_file (.sdlc/config.json) / ls (docs/inception/)       -> Verified inception directory + existing step files      -> 🛑 HALT TURN only if docs/inception/ has 0 artifacts
Step 1: Ground        -> read_file (1-vision through 8-mvp-canvas Markdown files)   -> Extracted 8-step state, personas, journeys, waves, MVP  -> Continue to Step 2
Step 2: Project Data  -> read_file (templates/inception.json) -> write_file         -> <docsRoot>/inception/inception.json                     -> Continue to Step 3
Step 3: Render HTML   -> run_command (node scripts/render-inception.mjs ...)        -> <docsRoot>/inception/inception.html                     -> Continue to Step 4
Step 4: Report        -> summarize completed phases & share path                    -> Clickable path to inception.html + phase summary        -> END
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to distill clear, scannable summaries of personas, journeys, features, and MVP Canvas blocks, but you are strictly forbidden from skipping, reordering, or merging steps (`workflow structure = immutable | step reasoning = flexible`).
2. PROJECTION, NOT DUPLICATION: The Markdown files under `<docsRoot>/inception/` remain the Single Source of Truth. `inception.json` and `inception.html` are regenerable visual projections — never edit Markdown inception docs to match the board; always update the board from the Markdown docs.
3. TEMPLATE & RENDERER LOCK: Reconstructing `inception.json` keys from memory or hand-writing HTML/CSS is strictly forbidden. You MUST call `read_file` on `templates/inception.json` before writing `inception.json`, and you MUST execute `scripts/render-inception.mjs` against `templates/inception-board.html` to produce `inception.html`.
4. NO INVENTED CONTENT: If a Lean Inception step (e.g., Step 7 Sequencer or Step 8 MVP Canvas) has not been completed yet, mark that phase `"pending"` in `phases[]` and leave its corresponding data block empty (`[]` or `{}`) — never fabricate personas, journeys, or MVP metrics.
5. STRICT OUTPUT LOCATION & GIT HYGIENE:
   - Write exclusively to `<docsRoot>/inception/inception.json` and `<docsRoot>/inception/inception.html` (honouring `.sdlc/config.json` overrides).
   - **Git hygiene note:** Always commit `inception.json` alongside your inception Markdown docs. Because Lean Inception docs are long-lived and change infrequently, committing `inception.html` directly under `<docsRoot>/inception/` is completely fine (especially when there is no custom CI pipeline or when serving static docs from `docs/`); if you prefer keeping HTML out of git, add `**/inception/inception.html` to `.gitignore` and regenerate on demand via `render-inception.mjs`.
6. ESCAPE HATCH: If Node.js is unavailable or the repository uses a non-standard discovery folder layout, do not silently improvise and do not force-fit: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- DATA PROJECTION (`Step 2`):
  - TARGET_PATH: `<docsRoot>/inception/inception.json`
  - SOURCE_TEMPLATE: `templates/inception.json` (MUST call `read_file` first)
  - SCHEMA_INVARIANCE: Preserve all top-level keys (`schemaVersion`, `generatedAt`, `project`, `phases`, `vision`, `boundaries`, `tradeoffs`, `personas`, `journeys`, `sequencer`, `mvpCanvas`, `artifacts`) verbatim. Remove the `$comment` key in generated output.
- HTML ARTIFACT (`Step 3`):
  - TARGET_PATH: `<docsRoot>/inception/inception.html`
  - SOURCE_TEMPLATE: `templates/inception-board.html` (rendered exclusively via `scripts/render-inception.mjs`)
  - SELF_CONTAINED: Zero external dependencies; neutral Light/Dark theme, 8-step clickable progress bar, tabbed navigation (`Vision & Trade-offs`, `Personas & Empathy`, `User Journeys`, `Features & Sequencer`, `MVP Canvas`, `All`), Persona & Search filters, and full-document Print/PDF export.
- ESCAPE_HATCH: For any step not yet completed in `docs/inception/`, set its phase `state: "pending"` and leave its data fields empty (`[]` / `{}` / `null`) rather than omitting top-level keys.
</output_contract>

---

## Step-by-Step Execution Workflow

### Step 0: Discover Inception Artifacts

1. Read `.sdlc/config.json` if present to resolve `docsRoot` (default: `docs`).
2. List `<docsRoot>/inception/` and identify which of the 8 Lean Inception artifacts exist (`1-*` through `8-*`).
3. If no inception documents exist yet, **🛑 HALT TURN** and recommend running `/inception-workshop` first.

---

### Step 1: Ground State in Real Markdown Docs

Read every existing file in `<docsRoot>/inception/` and map them to the 8 phases:

| Step | Source Artifact(s) | What to Extract |
| :---: | :--- | :--- |
| 1 | `1-product-vision-and-boundaries.md` | Elevator pitch (`For / Who / The / Is a / That / Unlike / Our product`) and 2×2 matrix (`IS / IS NOT / DOES / DOES NOT`). |
| 2 | `2-tradeoffs.md` | Trade-off slider dimensions (`left`, `right`, `score` 1–5, `rationale`). |
| 3 | `3-personas.md` *(or `3-personas/*.md`)* | Persona IDs (`P1..Pn`), name, role, short profile, goals, pain points. |
| 4 | `4-empathy-map.md` | Per-persona Empathy Map (`says`, `thinks`, `does`, `feels`). |
| 5 | `5-user-journey-mapping.md` *(or `5-user-journeys/*.md`)* | Journeys (`J1..Jn`), linked `personaId`, sequential steps (`title`, `action`, `touchpoint`, `pain`, `opportunity`). |
| 6–7 | `6-brainstorming.md`, `7-features-and-sequencing.md` | Release waves (`Wave 1 · MVP`, `Wave 2`, ...) and features (`id`, `title`, `description`, `personaId`, `journeyId`, `effort`, `businessValue`, `uxValue`, `confidence`, optional `epicKey`). |
| 8 | `8-mvp-canvas-definition.md` | 7 MVP Canvas blocks (`personas`, `proposal`, `result`, `features`, `journeys`, `costAndSchedule`, `metrics`). |

Mark each phase in `phases[]` as `"done"`, `"active"`, or `"pending"` based on real completeness.

---

### Step 2: Project `inception.json`

1. **MANDATORY:** Call `read_file` on `templates/inception.json` inside this skill's directory first.
2. Write `<docsRoot>/inception/inception.json` removing `$comment` and setting `generatedAt` to the current ISO-8601 timestamp.
3. Ensure every `personaId` referenced in `journeys[]` and `sequencer.waves[].features[]` matches an `id` in `personas[]`.

---

### Step 3: Render Self-Contained HTML

Run the zero-dependency renderer bundled with this skill:

```bash
node <path-to-inception-board-skill>/scripts/render-inception.mjs \
  --data <docsRoot>/inception/inception.json \
  --out <docsRoot>/inception/inception.html
```

Verify exit code `0` and fix any validation warning reported by `render-inception.mjs`.

---

### Step 4: Report & Share Instructions

Present a concise summary to the user:
- Clickable links to `inception.html` and `inception.json`.
- Count of completed phases (`N/8`), personas, journeys, sequencer waves, and MVP features.
- Reminder: `inception.html` is a single offline file — open locally in any browser, switch tabs or print to PDF (Print automatically expands all 8 phases).

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — return to the failed step and fix the violation first:
- [ ] **Template Read Evidence:** Exact `templates/inception.json` path passed to `read_file` in this turn: `<path>`
- [ ] **Source Artifacts Read Evidence:** List every Markdown artifact read from `<docsRoot>/inception/`: `<paths>`
- [ ] **Data Projection Evidence:** Exact `inception.json` path written via `write_file`: `<path>`
- [ ] **Renderer Execution Evidence:** Exact `render-inception.mjs` command executed and exit code `0` producing `inception.html`: `<command + output path>`
- [ ] **No Invented Content Evidence:** Confirm all unfinished phases are marked `"pending"` with empty data blocks (0 fabricated personas/journeys/metrics): `<status>`
</self_validation_gate>

---
name: story-map-board
description: >-
  Generate or refresh a self-contained, interactive 2D User Story Map HTML board (story-map.html)
  backed by structured story-map.json from docs/user-story-mapping/. Covers all 6 Jeff Patton
  User Story Mapping steps: Problem Framing, Backbone (Activities × Steps), Story Body cards,
  Release Slices, Learning Experiments, and Development Strategy. USE THIS SKILL when the user mentions:
  story map board, visual story map, user story mapping HTML, story-map.html, render story map,
  or interactive 2D story map.
disable-model-invocation: true
---

# PROTOCOL: STORY-MAP-BOARD (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP          -> REQUIRED_TOOL                                                -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
Step 0: Discover      -> read_file (.sdlc/config.json) / ls (docs/user-story-mapping/)-> Verified story-mapping dir + existing step files        -> 🛑 HALT TURN only if docs/user-story-mapping/ has 0 artifacts
Step 1: Ground        -> read_file (1-frame through 6-dev-strategy Markdown files)    -> Extracted framing, backbone, releases, stories, exps    -> Continue to Step 2
Step 2: Project Data  -> read_file (templates/story-map.json) -> write_file           -> <docsRoot>/user-story-mapping/story-map.json            -> Continue to Step 3
Step 3: Render HTML   -> run_command (node scripts/render-story-map.mjs ...)          -> <docsRoot>/user-story-mapping/story-map.html            -> Continue to Step 4
Step 4: Report        -> summarize backbone, releases, stories & share path           -> Clickable path to story-map.html + summary              -> END
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE each step to distill clear Activities, Steps, Story cards, and Release Slices, but you are strictly forbidden from skipping, reordering, or merging steps (`workflow structure = immutable | step reasoning = flexible`).
2. PROJECTION, NOT DUPLICATION: The Markdown files under `<docsRoot>/user-story-mapping/` remain the Single Source of Truth. `story-map.json` and `story-map.html` are regenerable visual projections — never edit Markdown story-mapping docs to match the board; always update the board from the Markdown docs.
3. TEMPLATE & RENDERER LOCK: Reconstructing `story-map.json` keys from memory or hand-writing HTML/CSS is strictly forbidden. You MUST call `read_file` on `templates/story-map.json` before writing `story-map.json`, and you MUST execute `scripts/render-story-map.mjs` against `templates/story-map-board.html` to produce `story-map.html`.
4. REFERENTIAL INTEGRITY & NO INVENTED STORIES: Every story's `stepId` MUST match an `id` in `backbone[].steps[]` and its `releaseId` MUST match an `id` in `releases[]` (enforced by `render-story-map.mjs`). Never invent stories, experiments, or sprints not grounded in the Markdown docs; mark unfinished phases `"pending"`.
5. STRICT OUTPUT LOCATION & GIT HYGIENE:
   - Write exclusively to `<docsRoot>/user-story-mapping/story-map.json` and `<docsRoot>/user-story-mapping/story-map.html` (honouring `.sdlc/config.json` overrides).
   - **Git hygiene note:** Always commit `story-map.json` alongside your story-mapping Markdown docs. Because a Story Map is a long-lived product reference, committing `story-map.html` directly under `<docsRoot>/user-story-mapping/` is completely fine (especially when there is no custom CI pipeline or when serving static docs); if you prefer keeping HTML out of git, add `**/user-story-mapping/story-map.html` to `.gitignore` and regenerate on demand via `render-story-map.mjs`.
6. ESCAPE HATCH: If Node.js is unavailable or the repository uses a non-standard discovery folder layout, do not silently improvise and do not force-fit: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- DATA PROJECTION (`Step 2`):
  - TARGET_PATH: `<docsRoot>/user-story-mapping/story-map.json`
  - SOURCE_TEMPLATE: `templates/story-map.json` (MUST call `read_file` first)
  - SCHEMA_INVARIANCE: Preserve all top-level keys (`schemaVersion`, `generatedAt`, `project`, `phases`, `framing`, `backbone`, `releases`, `stories`, `learningExperiments`, `devStrategy`) verbatim. Remove the `$comment` key in generated output.
- HTML ARTIFACT (`Step 3`):
  - TARGET_PATH: `<docsRoot>/user-story-mapping/story-map.html`
  - SOURCE_TEMPLATE: `templates/story-map-board.html` (rendered exclusively via `scripts/render-story-map.mjs`)
  - SELF_CONTAINED: Zero external dependencies; neutral Light/Dark theme, 6-step progress bar, interactive 2D Story Map Grid (Activities × Steps × Release Slices) with slide-over Story Detail Drawer, Persona/Risk/Search filters, Learning & Dev Strategy tabs, and full-document Print/PDF export.
- ESCAPE_HATCH: For any step not yet completed in `docs/user-story-mapping/`, set its phase `state: "pending"` and leave its data block empty (`[]` / `{}`) rather than omitting top-level keys.
</output_contract>

---

## Step-by-Step Execution Workflow

### Step 0: Discover User Story Mapping Artifacts

1. Read `.sdlc/config.json` if present to resolve `docsRoot` (default: `docs`).
2. List `<docsRoot>/user-story-mapping/` and identify which of the 6 step files exist (`1-frame-the-problem.md` through `6-slice-out-a-development-strategy.md`).
3. If no story-mapping documents exist yet, **🛑 HALT TURN** and recommend running `/user-story-mapping` first.

---

### Step 1: Ground State in Real Markdown Docs

Read every existing file in `<docsRoot>/user-story-mapping/`:

| Step | Source Artifact | What to Extract |
| :---: | :--- | :--- |
| 1 | `1-frame-the-problem.md` | Problem statement, target outcomes, constraints, target personas (`P1..Pn`). |
| 2 | `2-map-the-big-picture.md` | Backbone: high-level Activities (`A1..An`) and ordered User Steps (`ST1..STn`) under each Activity. |
| 3 | `3-explore-to-fill-the-body.md` | User Story cards (`US-01..US-NN`) with `As a / I want / So that`, Acceptance Criteria, Effort, Priority, Risk, and `stepId`. |
| 4 | `4-slice-out-a-release-strategy.md` | Release slices (`R1`, `R2`, `R3`...) with release goal, target window, and each story's `releaseId`. |
| 5 | `5-slice-out-a-learning-strategy.md` | Risky assumptions, validation hypotheses, experiment methods, metrics, related story IDs, and status. |
| 6 | `6-slice-out-a-development-strategy.md` | Sprint sequencing (`name`, `goal`, `storyIds`, `dependencies`), linked ticket keys, and technical risks. |

---

### Step 2: Project `story-map.json`

1. **MANDATORY:** Call `read_file` on `templates/story-map.json` inside this skill's directory first.
2. Write `<docsRoot>/user-story-mapping/story-map.json` removing `$comment` and setting `generatedAt` to the current ISO-8601 timestamp.
3. Verify every story's `stepId` and `releaseId` match real IDs in `backbone[].steps[]` and `releases[]`.

---

### Step 3: Render Self-Contained HTML

Run the zero-dependency renderer bundled with this skill:

```bash
node <path-to-story-map-board-skill>/scripts/render-story-map.mjs \
  --data <docsRoot>/user-story-mapping/story-map.json \
  --out <docsRoot>/user-story-mapping/story-map.html
```

Verify exit code `0`. If `render-story-map.mjs` reports any invalid `stepId` or `releaseId`, fix `story-map.json` and re-run.

---

### Step 4: Report & Share Instructions

Present a concise summary to the user:
- Clickable links to `story-map.html` and `story-map.json`.
- Counts of Activities, Steps, Releases, Stories, and Learning Experiments.
- Reminder: click any story card in the 2D grid to open its full Acceptance Criteria & details drawer offline.

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — return to the failed step and fix the violation first:
- [ ] **Template Read Evidence:** Exact `templates/story-map.json` path passed to `read_file` in this turn: `<path>`
- [ ] **Source Artifacts Read Evidence:** List every Markdown artifact read from `<docsRoot>/user-story-mapping/`: `<paths>`
- [ ] **Data Projection Evidence:** Exact `story-map.json` path written via `write_file`: `<path>`
- [ ] **Renderer Execution Evidence:** Exact `render-story-map.mjs` command executed and exit code `0` producing `story-map.html`: `<command + output path>`
- [ ] **No Invented Content Evidence:** Confirm all stories, releases, and experiments come verbatim from source Markdowns and unfinished phases are marked `"pending"`: `<status>`
</self_validation_gate>

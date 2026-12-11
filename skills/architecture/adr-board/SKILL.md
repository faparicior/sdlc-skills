---
name: adr-board
description: >-
  Deterministically compile docs/adr/ Markdown ADRs directly into an interactive, zero-drift visual
  HTML Architecture Decision Board (adr-board.html) with ZERO intermediate JSON. Groups technologies
  and decisions by category, visualizes Supersedes / Amends lineage chains, filters Active vs
  Superseded/Rejected decisions, and flags inconsistent supersession statuses. USE THIS SKILL when
  the user mentions: adr board, visual adr, adr graph, adr lineage, adr-board.html, tech radar from
  adrs, or visualize architecture decisions.
disable-model-invocation: true
---

# PROTOCOL: ADR-BOARD (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP          -> REQUIRED_TOOL                                              -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
Step 0: Discover      -> read_file (.sdlc/config.json) / ls (docs/adr/)             -> Verified ADR directory path + count of ADR-*.md files   -> 🛑 HALT TURN only if docs/adr/ does not exist or has 0 ADRs
Step 1: Compile Board -> run_command (node scripts/render-adr-board.mjs ...)        -> <adrDir>/adr-board.html                                 -> Continue to Step 2
Step 2: Report        -> summarize active/superseded counts & consistency warnings  -> Clickable path to adr-board.html + health summary       -> END
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE Step 0 and Step 2 to resolve `.sdlc/config.json` paths and explain any consistency warnings, but you are strictly forbidden from skipping or replacing the deterministic compiler (`workflow structure = immutable | step reasoning = flexible`).
2. ZERO INTERMEDIATE JSON & ZERO DRIFT: Never ask an LLM to hand-maintain an `adr-board.json` or hand-craft HTML/SVG. `scripts/render-adr-board.mjs` parses `docs/adr/ADR-*.md` and `docs/adr/README.md` directly so the visual board is always 100% faithful to the Markdown ADRs.
3. READ-ONLY ON ADRS: `/adr-board` NEVER edits ADR Markdown files. If it flags consistency warnings (e.g., an ADR still marked `Accepted` while another ADR lists `Supersedes` pointing to it), report them and suggest `/adr-amend` or `/adr-validate`.
4. STRICT OUTPUT LOCATION: Write exclusively to `<adrDir>/adr-board.html` (or user-specified `--out` path).
5. ESCAPE HATCH: If Node.js is unavailable or the repository uses a non-standard ADR naming scheme, do not silently improvise: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- HTML ARTIFACT (`Step 1`):
  - TARGET_PATH: `<adrDir>/adr-board.html` (default: `docs/adr/adr-board.html`)
  - SOURCE_TEMPLATE: `templates/adr-board.html` (compiled exclusively via `scripts/render-adr-board.mjs --docs <adrDir>`)
  - SELF_CONTAINED: Zero external dependencies; neutral Light/Dark theme, 3 views (`By Category`, `Lineage Graph`, `Ledger`), Status & Type (`Structural` / `Problem-Driven`) filters, live Search, SVG lineage arrows (`Superseded by` / `Amended by`) with hover tracing, slide-over detail drawer (Summary, Chosen vs Discarded options, Lineage, Consistency Warnings), and Print/PDF support.
- ESCAPE_HATCH: If `docs/adr/README.md` does not group ADRs by category, categories are automatically inferred from each ADR's `Scope`, `Decision`, and `Chosen Option`.
</output_contract>

---

## Step-by-Step Execution Workflow

### Step 0: Discover ADR Directory

1. Read `.sdlc/config.json` if present to resolve `adrDir` (default: `docs/adr`).
2. Verify `<adrDir>` exists and contains at least one ADR Markdown file (`ADR-*.md` or `NNNN-*.md`).
3. If no ADRs exist yet, **🛑 HALT TURN** and recommend `/architecture-workshop` or `/adr-create` first.

---

### Step 1: Deterministically Compile `adr-board.html`

Run the zero-dependency parser & renderer directly against `<adrDir>`:

```bash
node <path-to-adr-board-skill>/scripts/render-adr-board.mjs \
  --docs <adrDir> \
  --out <adrDir>/adr-board.html \
  --project "<Project Name>"
```

Verify exit code `0` and note the printed summary (`ADRs, categories, lineage edges, warnings`).

---

### Step 2: Report & Consistency Summary

Present a concise summary to the user:
- Clickable link to `<adrDir>/adr-board.html`.
- Breakdown of Accepted (Active), Proposed, and Superseded/Deprecated/Rejected ADRs across categories.
- Any consistency warnings detected (e.g., supersession status mismatches or missing ADR targets) with recommendation to run `/adr-amend` or `/adr-validate`.

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — return to the failed step and fix the violation first:
- [ ] **Discovery Evidence:** Exact `<adrDir>` path verified: `<path>`
- [ ] **Deterministic Compile Evidence:** Exact `render-adr-board.mjs` command executed and exit code `0`: `<command + output stats>`
- [ ] **Zero-Drift Evidence:** Confirm 0 intermediate JSON files were created and 0 ADR Markdown files were modified: `<0 JSON, 0 ADR edits>`
</self_validation_gate>

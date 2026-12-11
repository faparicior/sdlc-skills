---
name: domain-map
description: >-
  Deterministically compile docs/product/bounded-contexts/ Markdown files directly into an
  interactive, zero-drift visual HTML Living Domain Map (domain-map.html) with ZERO intermediate
  JSON and ZERO LLM synthesis. Maps Flows -> Entities & Value Objects -> Domain Services ->
  Business Rules (BR-*) & Invariants (INV-*) -> Domain Events, and highlights broken links,
  one-way links, and unverified rules. USE THIS SKILL when the user mentions: domain map,
  visual domain graph, domain-map.html, map bounded contexts, visualize flows and entities,
  or interactive traceability map.
disable-model-invocation: true
---

# PROTOCOL: DOMAIN-MAP (EXECUTION LEVEL 3)

<state_machine>
CURRENT_STEP          -> REQUIRED_TOOL                                              -> REQUIRED_OUTPUT                                         -> MANDATORY_HALT
Step 0: Discover      -> read_file (.sdlc/config.json) / ls (bounded-contexts/)     -> Verified bounded-contexts directory path                -> 🛑 HALT TURN only if bounded-contexts/ does not exist or is empty
Step 1: Compile Map   -> run_command (node scripts/render-domain-map.mjs ...)       -> <productDocsDir>/domain-map.html                        -> Continue to Step 2
Step 2: Report        -> summarize contexts, nodes, edges & traceability issues     -> Clickable path to domain-map.html + health summary      -> END
</state_machine>

<execution_invariants>
1. WORKFLOW IMMUTABILITY: You may reason freely INSIDE Step 0 and Step 2 to locate the bounded contexts tree and explain traceability findings, but you are strictly forbidden from skipping or replacing the deterministic compiler (`workflow structure = immutable | step reasoning = flexible`).
2. ZERO INTERMEDIATE JSON & ZERO DRIFT: Never ask an LLM to write a manual `domain-map.json` or hand-craft HTML/SVG. `scripts/render-domain-map.mjs` parses the living Markdown files under `bounded-contexts/` directly so the visual graph is guaranteed 100% faithful to the repository's Markdown Single Source of Truth.
3. READ-ONLY ON LIVING DOCS: `/domain-map` NEVER modifies files inside `bounded-contexts/`. If it reports broken links, one-way links, or `⚠️ Unverified` rules, report them to the user and recommend `/audit-docs` to fix them.
4. STRICT OUTPUT LOCATION: Write exclusively to `<productDocsDir>/domain-map.html` (or user-specified `--out` path), NEVER inside `bounded-contexts/`.
5. ESCAPE HATCH: If Node.js is unavailable or the repository stores bounded-context docs outside the standard layout, do not silently improvise: declare the deviation in one line and ask.
</execution_invariants>

<output_contract>
- HTML ARTIFACT (`Step 1`):
  - TARGET_PATH: `<productDocsDir>/domain-map.html` (default: `docs/product/domain-map.html`)
  - SOURCE_TEMPLATE: `templates/domain-map.html` (compiled exclusively via `scripts/render-domain-map.mjs --docs <boundedContextsDir>`)
  - SELF_CONTAINED: Neutral Light/Dark theme, interactive 6-lane Domain Graph (`Personas → Flows → Entities & VOs → Domain Services → BR/INV → Domain Events`) with hover path tracing, slide-over detail drawer rendering extracted Mermaid diagrams (`stateDiagram-v2` on entities, `flowchart` / `sequenceDiagram` on domain services & flows, with offline code fallback + Copy button), Bounded Context / Issues / Search filters, Audit Table view, and Print/PDF support.
- ESCAPE_HATCH: If a bounded context has no Markdown links yet, the map still renders all discovered nodes cleanly with 0 edges and flags disconnected rules in the Audit Table.
</output_contract>

---

## Step-by-Step Execution Workflow

### Step 0: Discover Bounded Contexts Directory

1. Read `.sdlc/config.json` if present to resolve `productDocsDir` (default: `docs/product`).
2. Verify `<productDocsDir>/bounded-contexts/` exists and contains at least one context folder with Markdown docs (`flows/`, `entities/`, `value-objects/`, `domain-services/`, `business-rules/`, `invariants/`, `events/`).
3. If no bounded-context docs exist yet, **🛑 HALT TURN** and recommend `/create-flow-documentation` or `/reverse-engineer-domain` first.

---

### Step 1: Deterministically Compile `domain-map.html`

Run the zero-dependency parser & renderer directly against the living Markdown tree:

```bash
node <path-to-domain-map-skill>/scripts/render-domain-map.mjs \
  --docs <productDocsDir>/bounded-contexts \
  --out <productDocsDir>/domain-map.html \
  --project "<Project Name>"
```

Verify exit code `0` and note the printed summary (`contexts, nodes, edges, one-way, broken links`).

---

### Step 2: Report & Traceability Health Summary

Present a concise summary to the user:
- Clickable link to `<productDocsDir>/domain-map.html`.
- Counts of Bounded Contexts, Flows, Entities/VOs/Services, Rules/Invariants, and Domain Events.
- Traceability radar: number of **one-way links** (missing reciprocal link per `guidelines/traceability.md`), **broken links**, and **`⚠️ Unverified`** rules. If > 0, suggest running `/audit-docs` to clean them up.
- Reminder: `domain-map.html` is compiled deterministically from Markdown in milliseconds — keep it in `.gitignore` or regenerate any time after `/modify-flow` or `/create-entity-lifecycle`.

---

<self_validation_gate>
Before ending your turn, verify every item below with concrete evidence (not just a checkmark). If any item cannot be cited with real evidence from this turn, DO NOT produce your final response — return to the failed step and fix the violation first:
- [ ] **Discovery Evidence:** Exact `<boundedContextsDir>` path verified: `<path>`
- [ ] **Deterministic Compile Evidence:** Exact `render-domain-map.mjs` command executed and exit code `0`: `<command + output stats>`
- [ ] **Zero-Drift Evidence:** Confirm 0 intermediate JSON files were created and 0 living docs under `bounded-contexts/` were modified: `<0 JSON, 0 living-doc edits>`
</self_validation_gate>

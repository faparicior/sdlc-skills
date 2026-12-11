---
"sdlc-skills": minor
---

Add `/adr-board` architecture skill (`skills/architecture/adr-board/`) that deterministically compiles `docs/adr/` Markdown ADRs directly into an interactive, zero-drift visual HTML board (`adr-board.html`) with zero intermediate JSON:

- **3 interactive views in neutral Light/Dark theme:** **By Category** (grouped into clean technology/architecture domains with `Active Only` / `Proposed` / `Superseded & Rejected` and `Structural` / `Problem-Driven` filters), **Lineage Graph** (SVG directed evolution graph for `Superseded by` and `Amended by` chains with hover path tracing), and chronological **Ledger**.
- **Rich ADR anatomy in the detail drawer:** extracts Decision Summary, Justification, Decision Drivers, numbered & bulleted Considered Options vs Chosen Option, 2-column Positive/Negative Consequences & Risks, full **AI & Agentic Ergonomics (AX)** guardrails table, hierarchical amendment IDs (`NNN-00`, `NNN-01`), and consistency warnings for status mismatches.
- Registered `/adr-board` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.

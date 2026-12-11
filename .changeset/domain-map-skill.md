---
"sdlc-skills": minor
---

Add `/domain-map` auditing skill (`skills/auditing/domain-map/`) that deterministically compiles `docs/product/bounded-contexts/` Markdown files directly into an interactive, zero-drift visual HTML Living Domain Map (`domain-map.html`) with zero intermediate JSON:

- **6-lane interactive architecture graph:** `00 · Personas` (`* **As a:**`, `* **Primary Actor:**`, or `3-personas/*.md` links) $\rightarrow$ `01 · Flows` $\rightarrow$ `02 · Entities & Value Objects` $\rightarrow$ `03 · Domain Services` $\rightarrow$ `04 · Business Rules (BR-*) & Invariants (INV-*)` $\rightarrow$ `05 · Domain Events`, with hover path tracing and Bounded Context / Issues / Search filters.
- **Live Mermaid rendering in the detail drawer:** automatically extracts and renders `stateDiagram-v2` (entities), `flowchart TB` & `sequenceDiagram` (domain services & flows) synced to the neutral Light/Dark theme, with offline code fallback and Copy button.
- **Built-in traceability health radar:** detects broken links, one-way (non-reciprocal) links per `guidelines/traceability.md`, and `⚠️ Unverified` enforcement rules, surfaced in both the Graph Map and the Audit Table.
- Registered `/domain-map` in `.claude-plugin/plugin.json`, `README.md`, and `/sdlc-guide`.

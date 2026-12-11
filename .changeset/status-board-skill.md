---
"sdlc-skills": minor
---

Add `/status-board` delivery skill (`skills/delivery/status-board/`) with two-level self-contained HTML projections backed by structured `status.json` data and a zero-dependency Node renderer (`scripts/render-board.mjs`):

- **Level 1 (`status.html`)**: Per-change visual board with neutral editorial Light/Dark theme, lifecycle stepper (`Proposal → Tickets → Plan → Implementation → Reviews & Docs → Grace / Close`), Right Now / Up Next focus strip, Open Decisions & Blockers banner, Product Rationale, switchable `Kanban` / `Milestones` slice views with collapsible phase details and clickable ticket badges, interactive SVG **Architecture & Flow Impact Map** (External Upstream → Primary Adapters → Application → Domain → Secondary Adapters → External Downstream with hover path tracing and slice filtering), `PM View` / `Dev View` toggle, and Print/PDF support.
- **Level 2 (`board.html`)**: Repo-wide portfolio board aggregating `working-on/active/*/status.json`, `working-on/grace-period/*/status.json`, and `docs/deferred/README.md` with KPIs, aggregated PM decisions banner, external touchpoints badges, Bounded Context / Blocked / Search filters, `Kanban` / `Table` layouts, and an offline slide-over detail drawer.
- **Deterministic Validation & Git Hygiene**: `render-board.mjs` validates `status.json` required fields and `architectureImpact.edges` node references before rendering; `SKILL.md` documents committing lightweight `status.json` while regenerating `*.html` locally on demand.
- Integrated `/status-board` into `.claude-plugin/plugin.json`, `README.md`, `sdlc-guide`, `setup-sdlc` (`ticketing.baseUrl`), `create-tickets`, `modify-flow`, and `implement-flow`.

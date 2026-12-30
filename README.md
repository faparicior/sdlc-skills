# SDLC Skills for Real Engineering

Universal, spec-driven, DDD & TDD agent skills that govern the entire software development life cycle. Plug-and-play across Claude Code, GitHub Copilot, Codex, Cursor, Gemini CLI, Windsurf, Antigravity, and Pi.

Developing complex software with AI agents is difficult. Without strict boundaries, agents hallucinate architectures, skip edge cases, ignore domain constraints, and write throwaway code. 

**SDLC Skills** provides a rigorous, modular framework covering product discovery, story mapping, flow specifications, domain modeling, layered implementation, and drift auditing.

---

## ⚡ Quick Setup (30 seconds)

<details>
<summary><strong>Claude Code</strong></summary>

```bash
claude plugin install sdlc-skills@faparicior
```
*Or clone and link locally:*
```bash
git clone https://github.com/faparicior/sdlc-skills.git ~/.sdlc-skills
bash ~/.sdlc-skills/scripts/link-skills.sh
```

</details>

<details>
<summary><strong>GitHub Copilot</strong> (VS Code & CLI)</summary>

```bash
copilot plugin marketplace add faparicior/sdlc-skills
copilot plugin install sdlc-skills@faparicior
```

Or add to `~/.copilot/settings.json`:
```json
{
  "extraKnownMarketplaces": {
    "faparicior": { "source": { "source": "github", "repo": "faparicior/sdlc-skills" }, "autoUpdate": true }
  }
}
```

</details>

<details>
<summary><strong>Codex & OpenCode</strong></summary>

```bash
codex plugin marketplace add faparicior/sdlc-skills
codex plugin add sdlc-skills@faparicior
```

</details>

<details>
<summary><strong>Gemini CLI</strong></summary>

```bash
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/discovery
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/specification
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/delivery
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/implementation
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/evolution
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/architecture
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/auditing
gemini skills install https://github.com/faparicior/sdlc-skills.git --path skills/core
```

</details>

<details>
<summary><strong>Cursor, Windsurf, Antigravity, Devin, or Local Files</strong></summary>

Using the universal skills installer:
```bash
npx skills@latest add faparicior/sdlc-skills -a <agent> # cursor, windsurf, opencode, pi, antigravity
```

Or via direct repository linking:
```bash
git clone https://github.com/faparicior/sdlc-skills.git ~/src/sdlc-skills
bash ~/src/sdlc-skills/scripts/link-skills.sh
```

</details>

---

## 🚀 Getting Started in your Repository

In your agent chat within your project workspace, run:

```bash
/setup-sdlc
```

This interactive wizard will:
1. Detect whether your project is a Monorepo or Single App.
2. Configure your documentation root (`docs/`), bounded contexts location, and ADR directories.
3. Scaffold initial directories and copy the canonical guidelines (`traceability.md`, `business-rules-vs-invariants.md`).

Not sure where to begin? Run:
```bash
/sdlc-guide
```

Upgrading from an older version of `sdlc-skills`? See **[`MIGRATION.md`](./MIGRATION.md)** for version-by-version upgrade notes and lossless migration prompts.

---

## 🔄 The Complete SDLC Lifecycle

```mermaid
flowchart TD
    subgraph Discovery ["Phase 1: Product Discovery"]
        direction LR
        P1["Lean Inception\n(/inception-workshop)"] --> D1["docs/inception/"]
        P1b["User Story Mapping\n(/user-story-mapping)"] --> D1b["docs/user-story-mapping/"]
        P1c["PRD Workshop\n(/prd-workshop)"] --> D1c["docs/product/prd/"]
    end

    Discovery --> Specs

    subgraph Specs ["Phase 2: Behavioral Flow Specs (The 'What')"]
        P2["/create-flow-documentation"] --> D2["docs/product/bounded-contexts/[context]/flows/\n(Black-box Flows + Business Rules BR-XXX)"]
    end

    subgraph DomainModel ["Phase 3: Domain Modeling (The 'How')"]
        P3["/create-entity-lifecycle"] --> D3["docs/product/bounded-contexts/[context]/\n(Entities, State Machines, VOs, Services, Invariants INV-XXX)"]
    end

    subgraph FeatureSlices ["Phase 3b: Technical Feature Slicing & Delivery"]
        P3b["/create-features"] --> D3b["docs/product/working-on/active/[change]/features/\n(Vertical Slices, HTTP Error Contracts, TOCTOU, Layer Scope)"]
        D3b --> P3c["/create-tickets\n(Epics & BE/FE Stories)"]
        P3c -.-> P3d["/status-board\n(status.html & board.html)"]
    end

    Specs --> DomainModel
    DomainModel --> FeatureSlices

    subgraph Implementation ["Phase 4: TDD & Layered DDD Delivery"]
        D3b & D3 --> P4["/implement-flow\n(Approval gates per layer)"]
        P4 --> D4["packages/ or src/\nDomain -> App -> Infra -> Interfaces -> Tests"]
    end

    subgraph Evolution ["Phase 5: Evolution & Change Management"]
        Triage{"Triage Tier?\n(Light / Standard / Full)"}
        Triage -->|"Light"| LightExec["Test-First Code & Edit Living Doc in Same PR"]
        Triage -->|"Confirmed bug / hotfix"| P5b["/fix-bug\n(Verify Facts + Red-Green + PR Note)"]
        Triage -->|"Standard / Full"| P5["/modify-flow\n(Delivery Slices + Security & Review Gates)"]
        Triage -->|"Retire / Sunset"| P5d["/decommission\n(Reverse SDLC: Outside-In + 2 Checkpoints)"]
        Triage -->|"Modularize / Structural"| P5r["/arch-ratchet\n(Discover -> Freeze Baseline -> Tighten per PR)"]
        P5 --> D5["docs/product/working-on/active/[change-name]/"]
        P5d --> D5
        P5r --> D5
        P5 -.->|"Accepted Risks / Follow-ups"| P5f["/defer-item\n(docs/deferred/)"]
    end

    subgraph Governance ["Governance, Reviews & Auditing"]
        O0["/architecture-workshop\n(Tech Stack & Foundation Kickoff)"]
        O1["/adr-create & /adr-amend\n(Architecture Decisions)"]
        O2["/security-review & /code-review\n(Pre-PR Security & Independent Diff Reviews)"]
        O3["/audit-docs\n(Drift Detection: Code vs Docs)"]
        O4["/explore-domain\n(Query rules & events)"]
        O5["/reverse-engineer-domain\n(Legacy Code Archaeology)"]
    end

    D4 --> Evolution
```

---

## 🖥️ Visual Living Boards (Zero-Build HTML)

Markdown stays the single source of truth — and whenever you want to inspect progress, trace domain rules, or share an executive view with PMs/EMs, these skills compile your repository docs into **self-contained, offline-shareable HTML boards** (Light/Dark mode, Print/PDF, zero runtime dependencies):

### Living Domain Map (`/domain-map`)
Deterministically compiles `docs/product/bounded-contexts/` directly from Markdown (**zero intermediate JSON, zero drift**) into an interactive 6-lane architecture graph (`Personas → Flows → Entities & VOs → Domain Services → BR/INV → Domain Events`) with traceability health audit and live Mermaid diagrams in the detail drawer.

![Living Domain Map](assets/boards/domain-map.png)

<details>
<summary><strong>Interactive Detail Drawer (<code>/domain-map</code>)</strong> — Click any Entity, Flow, or Domain Service to inspect its live Mermaid State Machine &amp; reciprocal traceability</summary>

<br/>

Clicking a node opens a slide-over inspector that renders embedded Mermaid diagrams (Entity State Machines, Flow sequence diagrams, Domain Service flowcharts) directly from the underlying Markdown files alongside reciprocal upstream/downstream references.

![Living Domain Map — State Machine Detail Drawer](assets/boards/domain-map-drawer.png)

</details>

<details>
<summary><strong>Delivery Status & Architecture Impact Board (<code>/status-board</code>)</strong> — PM/Dev views, Slice Kanban & 6-lane DDD Flow Impact Map</summary>

<br/>

Tracks active changes end-to-end (Lifecycle Stage, Open Blockers, Slice Kanban with BE/FE ticket links, and an interactive SVG **Architecture & Flow Impact Map** from Upstream Systems through Primary/Application/Domain/Secondary layers to Downstream Repos).

![Status Board](assets/boards/status-board.png)

</details>

<details>
<summary><strong>Architecture Decision Records Board (<code>/adr-board</code>)</strong> — Compiled directly from <code>docs/adr/</code> with Lineage Graph</summary>

<br/>

Deterministically parses your ADR Markdown files into a filterable catalog grouped by category (`Active Only`, `Structural` vs `Problem-Driven`), a `Supersedes` / `Amends` **Lineage Graph** with directed ancestry highlighting, and an audit ledger.

![ADR Board](assets/boards/adr-board.png)

</details>

<details>
<summary><strong>2D User Story Map Board (<code>/story-map-board</code>)</strong> — Backbone × Release Slices with Story Detail Drawer</summary>

<br/>

Interactive 2D Story Map grid aligning Personas, Backbone Activities, Steps, and Release Waves (Walking Skeleton / MVP / Follow-up) with risk/persona filters, story detail drawer, and learning experiments.

![User Story Map Board](assets/boards/story-map-board.png)

</details>

<details>
<summary><strong>Lean Inception Board (<code>/inception-board</code>)</strong> — All 8 Lean Inception steps in one navigable board</summary>

<br/>

Presents Vision & Boundaries (`IS / IS NOT / DOES / DOES NOT`), Trade-off Sliders, Personas, Empathy Maps, User Journeys, Feature Brainstorming, Sequencer Waves, and the MVP Canvas in a clean shareable HTML board.

![Lean Inception Board](assets/boards/inception-board.png)

</details>

---

## 📦 Skills Catalog

| Command | Category | Purpose |
| :--- | :--- | :--- |
| **`/setup-sdlc`** | Core | Bootstraps project settings, directories, and canonical guidelines. |
| **`/sdlc-guide`** | Core | Interactive wayfinder to help you pick the right skill for your task. |
| **`/inception-workshop`** | Discovery | Facilitates full 8-step Lean Inception workshops (Vision to MVP Canvas). |
| **`/inception-board`** | Discovery | Generates a self-contained visual HTML board (`inception.html`) from `docs/inception/` covering all 8 Lean Inception steps. |
| **`/user-story-mapping`** | Discovery | User story mapping, backbone activities, INVEST cards, and release waves. |
| **`/story-map-board`** | Discovery | Generates an interactive 2D User Story Map HTML board (`story-map.html`) with release slices, story detail drawer, and learning experiments. |
| **`/prd-workshop`** | Discovery | Structured Product Requirements Document creation and validation. |
| **`/create-flow-documentation`** | Specification | Phase 2 (What): Black-box user journeys, Mermaid diagrams (sequence & flowchart), and Business Rules (`BR-XXX`). |
| **`/create-entity-lifecycle`** | Specification | Phase 3 (How): State machines, entities, value objects, domain services, and Domain Invariants (`INV-XXX`). |
| **`/create-features`** | Specification | Phase 3b (Slices): Vertical feature specs grounded in Flow + Domain Model with HTTP error contracts and TOCTOU analysis. |
| **`/create-tickets`** | Delivery | Generates bounded, PM/EM-ready Epics, Intention briefs, and BE/FE or Vertical Stories (`tickets.md`) synced with `proposal.md` / `features/`. |
| **`/status-board`** | Delivery | Generates self-contained, offline-shareable HTML status boards backed by `status.json` at two levels: per-change (`status.html`) and repo-wide portfolio (`board.html`) with PM/Dev views, lifecycle Kanban, blockers, detail drawer, and clickable ticket links. |
| **`/create-module`** | Implementation | Scaffolds clean DDD bounded context packages with layer isolation. |
| **`/implement-flow`** | Implementation | TDD/DDD delivery step-by-step with approval gates at each layer. |
| **`/modify-flow`** | Evolution | Manages changes to existing flows via Slices (Light / Standard / Full) with security, consumer, and pre-PR review checkpoints. |
| **`/decommission`** | Evolution | Safely retires deprecated features, flows, modules, personas, or products (top-down blast radius, outside-in deletion in 2 checkpoints with per-layer commits, leftover grep, and bottom-up doc closure back to Inception). |
| **`/arch-ratchet`** | Evolution | Plans and executes phased, behaviour-preserving modularization and architectural refactoring protected by an exact-violation freeze baseline (discovers modules & coupling, freezes baseline with proof test, separates move vs split commits, and tightens baseline monotonically per PR). |
| **`/defer-item`** | Evolution | Captures, classifies, reclassifies, or resolves deferred items cleanly under `docs/deferred/` (`accepted-risks`, `product-decisions`, `investigations`, `scheduled-cleanups`) with zero resolved zombies and synced `README.md`. |
| **`/fix-bug`** | Evolution | Lightweight, evidence-first hotfix flow: verifies every scope claim against code and consumers, reproduces the defect with a failing test built from real data, applies the minimal fix at the root cause, and closes with a PR change note. Works without `docs/product/`; redirects to `/modify-flow` when the change grows. |
| **`/reverse-engineer-domain`** | Evolution | Extracts business rules and invariants from brownfield/legacy code. |
| **`/architecture-workshop`** | Architecture | Facilitates an interactive tech stack & architecture kickoff debate (drivers, pillars, trade-offs, AX) and generates foundational Structural ADRs. |
| **`/adr-create`** | Architecture | Records new Architectural Decision Records with AI friction analysis. |
| **`/adr-amend`** | Architecture | Amends existing ADRs non-destructively with reciprocal links. |
| **`/adr-review-alternatives`** | Architecture | Evaluates technology stack currency against modern engineering standards. |
| **`/adr-validate`** | Architecture | Scores ADR quality, consequences, and trade-off rigor. |
| **`/adr-board`** | Architecture | Deterministically compiles `docs/adr/` Markdowns into an interactive HTML ADR Board (`adr-board.html`) grouped by category with Supersedes/Amends lineage graph. |
| **`/audit-docs`** | Auditing | Health check detecting drift between living documentation and actual code. |
| **`/security-review`** | Auditing | Read-only pre-PR security audit of a git diff (untrusted input → sinks, PII/secrets, auth/tenant isolation, TOCTOU/abuse) with `/defer-item` handoff. |
| **`/code-review`** | Auditing | Independent read-only engineering review of a git diff before PR (correctness, boundaries, contracts, DDD architecture, test quality, observability). |
| **`/explore-domain`** | Auditing | Read-only exploration of domain rules, events, and entity lifecycles. |
| **`/domain-map`** | Auditing | Deterministically compiles `docs/product/bounded-contexts/` Markdowns directly into an interactive HTML Living Domain Map (`domain-map.html`) with zero JSON and zero drift. |
| **`/agents-maintainer`** | Auditing | Audits and updates agent instructions (`AGENTS.md`) and project conventions. |

---

## 🛠️ Development & Linking

If you are developing or customizing skills locally:

```bash
# Link all skills to ~/.claude/skills and ~/.agents/skills
npm run link

# List all skills and verify their headers
npm run list
```

## 🧭 Portability & Stack-Specific Skills

The pack's conventions are language- and framework-agnostic: traceability, flow structure and the
BR/INV/flow templates use placeholders (`<source-root>`, `<test-root>`, `<docs-root>`) instead of any
stack's real paths, and the skills that write into a repository discover its layout (Step 0) instead
of assuming one. A few skills are deliberately stack- or origin-specific — know what you are
installing:

| Skill | Scope | Notes |
|-------|-------|-------|
| `create-module` | **TypeScript / Turborepo only** | Scaffolds npm-workspace packages with `tsconfig.json` project references and Drizzle examples. Not usable as-is in other stacks. |
| `adr-create`, `adr-review-alternatives`, `adr-validate` | Generic process; **examples reference the TypeScript ecosystem** (Zod, Next.js, Supabase, Drizzle) | Replace the sample technology rows in the ADR templates with your own stack before use — they get copied into real ADRs. |
| `inception-workshop` | Generic workshop method; **assumes the origin repo's automation layout** (`docs/templates/inception/`, `docs/commands/inception/`) | Validators/commands must exist in the target repo or those steps must be dropped. |
| `agents-maintainer` | Generic purpose; **example AGENTS.md sections are npm/TypeScript-flavoured** (`npm run lint`, Zod, ts-archunit) | Treat the examples as patterns to adapt, not literal content. |
| `evals/` fixtures | Reference the origin product's flows | Test data only; never copied into target repositories. |

### Paths & configuration

Skills default to the pack's canonical layout (`docs/product/bounded-contexts/`, `docs/product/working-on/`,
`docs/adr/`). `/setup-sdlc` writes `.sdlc/config.json`, which can override `docsRoot`, `productDocsDir`,
`guidelinesDir`, `adrDir` and `modulesDir`; when that file exists, honour it over the defaults shown in
the skills. Skills that operate on existing documentation (`audit-docs`, `modify-flow`,
`reverse-engineer-domain`) never assume paths — they discover the docs tree fresh on every run.

## 📄 License

MIT © [Fernando Aparicio](https://github.com/faparicior)

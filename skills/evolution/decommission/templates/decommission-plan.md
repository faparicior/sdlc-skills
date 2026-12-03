# Decommission Plan: [Feature / Flow / Product / Persona Name]

<!--
Everything in [brackets] is a placeholder: replace with this repo's real files, commands, and names.
Remove all HTML comments (<!-- ... -->) in the delivered document.
If a layer genuinely does not apply, preserve the heading and write "N/A — [1-line rationale]".
-->

* **Status:** 📋 Planned | 🔄 In Progress | ✅ Complete
* **Tier:** Standard (Feature / Flow) | Full (Product / Persona Retirement)
* **Proposal:** [proposal.md](./proposal.md)
* **Grounded against commit:** `[short-sha]` (YYYY-MM-DD)

### Resolved Open Questions

| # | Question | Resolution |
| :---: | :--- | :--- |
| 1 | [Question from proposal] | [How it was resolved] |

---

## 0. Cross-Repo Dependencies

| # | Repo | Role in this decommission | Deploy order? |
| :---: | :--- | :--- | :---: |
| 1 | `[repo-name]` | [What changes there and why] | Deploy first / After / — |

> **Deploy order note:** [Describe ordering constraint, or write "N/A — Single-repo decommission."]

---

## 1. Pre-Decommission Safety Checklist

- [ ] All Open Questions in `proposal.md` are resolved
- [ ] Every shared path / trap in `proposal.md` Section 3 has an assigned pin test or fixture swap in Layer 0
- [ ] Confirmed via project-wide search that no hidden caller, reflection hook, scheduled job, or event consumer still relies on deleted symbols
- [ ] Real verification commands confirmed from repo config:
  - Build / Compile: `[repo build/compile command]`
  - Unit Tests: `[repo unit test command]`
  - Integration Tests: `[repo integration test command]`
  - Architecture / Lint: `[repo arch/lint command]`

---

## 2. Checkpoint A — Code & Test Removal (Outside-In, Compile-Safe)

> **Execution Protocol:** Execute Layers 0 through 4 in compile-safe order with **one separate commit per layer** (easy `git bisect` and piece-by-piece diff review). Run build/unit tests at compile boundaries between layers and the full suite (build + unit + integration + ArchUnit + lint) at the end of Checkpoint A. **Stop once** at the end of Checkpoint A for user review.

### Layer 0: Pin Tests & Seeding Fixture Swap

**Commit target:** `test([scope]): pin surviving shared paths and decouple fixtures`

- [ ] Add characterization / pin tests for every surviving shared path identified in `proposal.md` Section 3: `[real/path/to/pin-test.ext]`
- [ ] Decouple or swap test fixtures / seed data that depended on the retired feature: `[real/path/to/fixture.ext]`
- [ ] Verify green before deleting production code: `[repo unit test command]`
- [ ] Commit Layer 0 cleanly

### Layer 1: Interfaces / Entrypoints / Transport

**Commit target:** `refactor([scope]): remove [target] interfaces and entrypoints`

- [ ] Remove/prune controllers, routes, event listeners, GraphQL/RPC handlers, CLI commands, and boundary DTOs: `[real/paths]`
- [ ] Remove/update corresponding interface tests: `[real/test/paths]`
- [ ] Compile & unit check: `[repo compile/unit command]`
- [ ] Commit Layer 1 cleanly

### Layer 2: Infrastructure / Persistence / Clients / Config

**Commit target:** `refactor([scope]): remove [target] infrastructure and config`

- [ ] Remove/prune repositories, external clients (Feign/HTTP/gRPC), message publishers, email/template builders, feature flags, and config bindings: `[real/paths]`
- [ ] Remove/update corresponding infrastructure tests: `[real/test/paths]`
- [ ] Compile & unit check: `[repo compile/unit command]`
- [ ] Commit Layer 2 cleanly

### Layer 3: Application / Use Cases / Handlers

**Commit target:** `refactor([scope]): remove [target] application layer`

- [ ] Remove/prune command/query handlers, application services, sagas, and mappers: `[real/paths]`
- [ ] Remove/update corresponding application tests: `[real/test/paths]`
- [ ] Compile & unit check: `[repo compile/unit command]`
- [ ] Commit Layer 3 cleanly

### Layer 4: Domain / Entities / Value Objects / Rules

**Commit target:** `refactor([scope]): remove [target] domain model`

- [ ] Remove/prune domain entities, value objects, domain services, domain events, exceptions, and repository ports: `[real/paths]`
- [ ] Remove/update corresponding domain unit tests: `[real/test/paths]`
- [ ] Commit Layer 4 cleanly

### Checkpoint A Verification Gate

- [ ] Full build & unit test suite passes: `[repo build/unit command]`
- [ ] Full integration / acceptance test suite passes: `[repo integration command]`
- [ ] Architecture & lint checks pass (ArchUnit / dependency rules / linter / typecheck): `[repo arch/lint command]`
- [ ] `git log --oneline` confirms separate, bisectable commits per layer
- [ ] **🛑 STOP — Present Checkpoint A summary and commit list for user review before Checkpoint B**

---

## 3. Checkpoint B — Leftover Grep, Bottom-Up Docs & Closure

### 3.1 Leftover Grep Checklist

| Category | Search Pattern(s) | Matches Found | Disposition (`Removed` / `Intentional — Kept`) |
| :--- | :--- | :---: | :--- |
| **Class / Symbol / Package names** | `[patterns]` | 0 | — |
| **Feature flags & config keys** | `[patterns]` | 0 | — |
| **Env vars & secrets** | `[patterns]` | 0 | — |
| **Routes / endpoints / topics / queues** | `[patterns]` | 0 | — |
| **Metrics / alerts / dashboards / logs** | `[patterns]` | 0 | — |
| **i18n / email / template keys** | `[patterns]` | 0 | — |
| **Test fixtures, builders & mocks** | `[patterns]` | 0 | — |
| **DB migrations / tables / columns** | `[patterns]` | 0 | — |

### 3.2 Bottom-Up Documentation Closure

<!-- Execute strictly Bottom-Up ONLY after Checkpoint A is green, so living docs always describe currently shipped code.
For exclusive bounded-contexts/ docs with zero live code: DELETE the file + clean reciprocal links + never reuse the ID (optional 1-line row in README.md Retired IDs table). Never leave zombie "Deprecated" BR/INV/flow files. -->

| Level | Doc Path | Action (`Delete` / `Prune` / `Move DOES->DOES NOT` / `Amend ADR` / `Leave Frozen`) | Status |
| :---: | :--- | :--- | :---: |
| 1 — Living Specs | `[docs/product/bounded-contexts/[ctx]/flows/...]` | Delete file + clean index / prune | 📋 |
| 1 — Living Specs | `[docs/product/bounded-contexts/[ctx]/entities/...]` | Delete file / prune | 📋 |
| 1 — Living Specs | `[docs/product/bounded-contexts/[ctx]/business-rules/BR-XXX.md]` | Delete file + clean links (optional 1-line `Retired IDs` row) / prune | 📋 |
| 1 — Living Specs | `[docs/product/bounded-contexts/[ctx]/invariants/INV-XXX.md]` | Delete file + clean links (optional 1-line `Retired IDs` row) / prune | 📋 |
| 2 — Architecture | `[docs/adr/NNN-*.md]` | Amend via `/adr-amend` (`Deprecated`/`Superseded`) or N/A | 📋 |
| 3 — Inception (Living) | `[docs/inception/1-product-vision-and-boundaries.md]` | Move retired items from `DOES` to `DOES NOT` | 📋 |
| 3 — Inception (Living) | `[docs/inception/3-personas/...]` | Delete file (if exclusive) / prune | 📋 |
| 3 — Inception (Living) | `[docs/inception/5-user-journeys/...]` | Delete file (if exclusive) / prune | 📋 |
| 3 — Inception (Living) | `[docs/inception/7-features-and-sequencing.md]` | Prune retired features from active list | 📋 |
| 3 — Inception (Frozen) | `[docs/inception/6-brainstorming.md / 8-mvp-canvas.md]` | Leave frozen (do not rewrite history) | 📋 |

### 3.3 Traceability, Links & Working-On Lifecycle

- [ ] Audit-trail decisions from `proposal.md` Section 6 (e.g. D1, D9) promoted to living docs or ADRs where needed so they survive `working-on/` purge
- [ ] Relative link check passes across docs root (`check-links.sh` or manual `test -e` — `0 broken links`)
- [ ] Bidirectional traceability check passes (`check-reciprocity.sh` or `grep` — `0 half-edges` pointing to retired artifacts)
- [ ] `proposal.md` updated to `🚀 Decommissioned (Grace Period)` with `Shipped Date`, and `decommission-plan.md` updated to `✅ Complete`
- [ ] Move change folder to grace period: `mv docs/product/working-on/active/[change-name] docs/product/working-on/grace-period/`
- [ ] Commit Checkpoint B cleanly (`docs([scope]): close decommission docs and traceability`)

---

## 4. Rollout & Post-Deploy Cleanup Notes

- [ ] [Any deferred DB table/column drop after retention window]
- [ ] [Feature flag removal in external provider / dashboard archival]
- [ ] [Post-deploy verification: confirm zero errors/alerts on surviving shared paths]

---

## 🔗 Related Documentation

- [Proposal](./proposal.md)
- [Vision & Boundaries](../../../../inception/1-product-vision-and-boundaries.md)

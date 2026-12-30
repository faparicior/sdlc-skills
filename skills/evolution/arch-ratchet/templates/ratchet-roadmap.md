# Architectural Ratchet Roadmap: [Refactor Title]

<!--
Everything in [brackets] is a placeholder: replace with this repo's real paths, modules, tools, and counts.
Remove all HTML comments (<!-- ... -->) in the delivered document.
-->

* **Status:** 📋 Discovery | 🔒 Frozen (In Progress) | ✅ Complete
* **Disorganization Pattern:** Layer-first monolith | Tangled modules / bloated shared | Leaky hexagonal | Hybrid
* **Ratchet Tool:** `[e.g. ArchUnit FreezingArchRule / dependency-cruiser / ts-archunit / import-linter / depguard]`
* **Freeze Store:** `[path/to/freeze-store]`
* **Initial Frozen Violations:** `[N or TBD — set at STEP_02]`
* **Current Frozen Violations:** `[N or TBD — updated after every slice]`
* **Last checked against code:** `[YYYY-MM-DD @ commit abc1234]`
* **Target ADR:** `[docs/adr/NNN-module-layout.md or Pending / N/A]`
* **Branch:** `[git-branch-name]`

---

## 1. Structural Problem & Target Architecture

> **Zero-Behaviour-Change Invariant:** This roadmap changes **code structure and module boundaries only**. Bugs, missing validations, or feature requests surfaced during refactoring are routed to `/fix-bug`, `/modify-flow`, or `/defer-item` — never folded into structural slices.

| Dimension | Today (Current Topology) | Target (Approved Layout) |
| :--- | :--- | :--- |
| **Directory / package layout** | `[e.g. src/{domain,application,infrastructure} mixing all domains]` | `[e.g. src/modules/<context>/{domain,application,infrastructure,interfaces}]` |
| **Cross-module communication** | `[e.g. direct internal imports across modules]` | `[e.g. public API contracts / ACL / domain events]` |
| **Shared / common code** | `[e.g. src/common/ holds mixed domain logic]` | `[e.g. lean shared-kernel only; module logic moved home]` |
| **Legacy growth guard** | `[None]` | `[Rule blocking new files in legacy directories]` |

---

## 2. Discovered Modules & Candidate Boundaries

<!-- Proposed from real entrypoints, database tables/aggregates, and import graphs. Human approves boundaries at Gate 1 before STEP_02 freezes rules. -->

| Module / Context | Responsibility | Entrypoints (HTTP / Consumer / Job) | Owned Tables / Aggregates | Confidence | Notes / Hotspots |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `[module-a]` | `[Core business capability]` | `[POST /..., ConsumerA]` | `[table_a, AggregateA]` | High / Med / Low | `[e.g. lowest coupling — good S1 candidate]` |
| `[module-b]` | `[Core business capability]` | `[ConsumerB, JobB]` | `[table_b, AggregateB]` | High / Med / Low | `[e.g. shares ServiceX with module-a]` |

---

## 3. Coupling & Smell Matrix

<!-- List concrete offending paths and coupling hotspots discovered in STEP_01. -->

| # | Coupling / Smell | Offending Path(s) | Kind | Resolution Strategy | Target Slice |
| :---: | :--- | :--- | :--- | :--- | :---: |
| C1 | `[e.g. module-a reads module-b repo directly]` | `[path/a -> path/b]` | Cross-module import / Shared table / Bloated common / Layer leak / Cycle | `[Public port / Event / Move / Split]` | S2 |
| C2 | `[e.g. domain entity imports ORM decorator]` | `[path/entity]` | Layer leak | `[Move persistence mapping to infra]` | S1 |

---

## 4. Architectural Ratchet Rules

<!-- Populated/verified in STEP_02. Freeze exact violation entries — never bare numeric caps. -->

| Rule ID | Enforced Constraint | Tool / Test File | Freeze Store Path | Initial | Current |
| :--- | :--- | :--- | :--- | :---: | :---: |
| R1 | `[e.g. No cross-module internal imports]` | `[path/to/arch-test]` | `[path/to/freeze-store]` | `[N]` | `[N]` |
| R2 | `[e.g. Domain layer remains framework-free]` | `[path/to/arch-test]` | `[path/to/freeze-store]` | `[N]` | `[N]` |
| R3 | `[e.g. No new files added in legacy/]` | `[path/to/arch-test]` | `[path/to/freeze-store]` | `[N]` | `[N]` |

> **Proof test verified (`STEP_02`):** `[Date @ commit — confirmed green today, failed on temporary probe violation, probe reverted, no ghost quota.]`

---

## 5. Migration Slices (Burndown Ledger)

<!-- Ordered from lowest coupling to highest coupling. One slice = one reviewable PR. -->

| Slice | Target Module / Goal | Blocked by | Expected Baseline Delta | Status | Shipped | PR / Commit |
| :---: | :--- | :---: | :---: | :--- | :---: | :--- |
| S0 | Freeze ratchet baseline & proof test (zero moves) | Gate 1 | `0` (sets baseline) | 📋 Planned / ✅ Shipped | — | — |
| S1 | `[Lowest-coupling module]` | S0 | `-[k]` | 📋 Planned / 🔄 In Progress / ✅ Shipped | — | — |
| S2 | `[Next module / shared split]` | S1 | `-[k]` | 📋 Planned | — | — |

---

## 6. Re-Discovery Log

<!-- Record hidden coupling, unexpected callers, or scope shifts discovered during STEP_02B / STEP_04. -->

| Date / Slice | Hidden Coupling Discovered | Roadmap Adjustment |
| :--- | :--- | :--- |
| `[YYYY-MM-DD / S1]` | `[What was discovered when moving/splitting]` | `[New coupling row C# / split slice / reordered wave]` |

---

## 7. Open Questions

| # | Question | Blocks slice |
| :---: | :--- | :---: |
| 1 | `[Boundary decision still needing human confirmation]` | `[S2 / Gate 1]` |

---

## 🔗 Related Documentation

- [Target Module Layout ADR](../../../adr/README.md)
- [Architecture Guide](../../../ARCHITECTURE.md)

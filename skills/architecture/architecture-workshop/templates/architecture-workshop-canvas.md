# Architecture Kickoff Canvas

* **Project:** `[Project Name]`
* **Date:** `[YYYY-MM-DD]`
* **Status:** `[🔄 In Progress | ✅ Completed]`
* **Facilitated From:** `[Link to Inception / USM / PRD docs, or "Direct Stakeholder Interview"]`
* **Participants / Decision Makers:** `[Names / Roles]`

---

## 1. Architectural Drivers & Constraints

*Prioritized forces that every technical decision in this workshop must satisfy.*

| # | Driver / Constraint | Priority | Detail / Measurable Target |
| :--- | :--- | :---: | :--- |
| D1 | **Team & Skills** | High | [Team size, primary languages/stacks, learning-curve tolerance] |
| D2 | **Budget & Infrastructure** | High | [e.g., Zero-cost free tier / self-hosted / cloud budget cap] |
| D3 | **Scale & Performance** | Medium | [Expected concurrent users, traffic profile, latency/data volume] |
| D4 | **Time-to-Market / Delivery** | High | [MVP timeline, iteration speed requirements] |
| D5 | **Architecture & Longevity** | High | [e.g., Modular monolith, DDD/Hexagonal isolation, architecture tests] |
| D6 | **AI & Agentic Ergonomics (AX)** | High | [Will AI coding agents build/maintain this repo? Guardrail tolerance] |
| D7 | **Security / Compliance** | [High/Med/Low] | [Auth, PII, GDPR, tenancy, audit requirements] |

---

## 2. Foundational Decision Backlog (By Pillar)

*Scope agreed by the team. **Day-1** items are debated and recorded as Structural ADRs now; **Deferred** items are explicitly parked with a revisit trigger to avoid premature over-engineering.*

| # | Pillar | Decision Topic | Scope | Status | Target ADR |
| :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | **1. Style & Structure** | Architecture style & layering (e.g., Modular Monolith, Hexagonal/DDD) | Day-1 | ⏳ Pending | `ADR-001` |
| 2 | **1. Style & Structure** | Repository layout & module conventions (Monorepo vs Single App, folder structure, arch tests) | Day-1 | ⏳ Pending | `ADR-002` |
| 3 | **2. Stack & Runtime** | Language, runtime & backend/frontend frameworks | Day-1 | ⏳ Pending | `ADR-003` |
| 4 | **3. Data & Persistence** | Primary database, ORM/query builder & transaction/outbox strategy | Day-1 | ⏳ Pending | `ADR-004` |
| 5 | **4. API & Contracts** | API style (REST/tRPC/GraphQL), contract sharing & boundary validation | Day-1 | ⏳ Pending | `ADR-005` |
| 6 | **5. Auth & Security** | Authentication & authorization strategy | Day-1 | ⏳ Pending | `ADR-006` |
| 7 | **6. Quality & Delivery** | Testing strategy (TDD/E2E/Arch), CI/CD, deployment & observability | Day-1 | ⏳ Pending | `ADR-007` |
| 8 | **Deferred** | [e.g., Caching / Distributed Queue / Multi-region] | Deferred | ⏸ Deferred | — |

---

## 3. Facilitated Debate Log

*Summary of each debated pillar, options evaluated, team consensus, and resulting ADR.*

### Pillar 1: Architecture Style & Code Organization
* **Options Debated:** `[Option A]` vs `[Option B]` vs `[Option C]`
* **Key Trade-offs Discussed:** [Brief summary of developer debate]
* **Team Decision:** `[Chosen Option]`
* **AX Impact:** `[Low / Medium / High supervision tax — guardrail chosen]`
* **Recorded In:** [ADR-001](../001-decision-title.md)

*(Repeat one H3 subsection per debated pillar.)*

---

## 4. Deferred Decisions & Revisit Triggers

*Decisions intentionally postponed (YAGNI) so the team does not over-engineer Day 1.*

| Topic | Why Deferred | Revisit Trigger |
| :--- | :--- | :--- |
| [e.g., Redis caching layer] | [MVP traffic fits easily in primary DB] | [When p95 read latency > 300ms or DB CPU > 60%] |
| [e.g., Event broker / Kafka] | [Transactional Outbox + worker is sufficient for MVP] | [When multiple independent services consume events at >1k msg/s] |

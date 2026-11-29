<!--
# Template: ADR Validator
Template Version: 2.0
Updated: 2026-11-29
Purpose: Validate ADR quality using an objective 0–100 rubric + 4-Veto Quality Gate
-->

# ADR Quality Validator

**Validator Version:** 2.0  
**Analysis Date:** [YYYY-MM-DD]  
**Validator:** [Name/Role]

---

## Overview

This validator assesses Architecture Decision Records (ADRs) on two independent axes:
1. **Quality Score (`0–100`, Grade `A–D`):** Earned from verifiable, objective sub-checks across 7 weighted criteria.
2. **Quality Gate (`✅ PASS` / `⚠️ CONDITIONAL` / `❌ BLOCKED`):** Enforces 4 hard vetos so a high numeric average can never mask a critical defect.

---

## Validation Criteria (100 Points Total)

### Criteria 1: Metadata & Catalog Integrity (15 pts)

**What to Check:**
- [ ] **Core Metadata (2 pts):** Valid `Status`, `Date` (`YYYY-MM-DD`), `Decision Makers`, and `Supersedes` / `Amended By` fields completed (even if `N/A`).
- [ ] **Template Parity & Numbering (3 pts):** Gapless `0XX` numbering, complete template heading parity, and `## Summary` agreeing with the body.
- [ ] **Bidirectional Lifecycle Links (5 pts):** `Supersedes` / `Amended By` links present in both directions (new ADR and superseded/amended ADR) whenever applicable.
- [ ] **Catalog Synchronization (5 pts):** `docs/adr/README.md` (Quick Reference, Categories, Statistics, narrative summary) fully synchronized with working relative links.

**Score:** `[X] / 15`  
**Notes:** [Document any metadata or catalog sync issues found]

---

### Criteria 2: Context, Drivers & Enforceable Rules / Measurements (20 pts)

**What to Check:**
- [ ] **Unbiased Context & Problem (4 pts):** Context is clear and value-neutral; problem statement is specific and references real pain points or constraints.
- [ ] **Explicit Decision Drivers (4 pts):** `Decision Drivers` are explicitly stated and actionable.
- [ ] **Verifiable Rules or Measured Evidence (12 pts):**
  - *Structural ADR:* Every rule in `### Enforceable Rules` names an accurate verifier matching actual repo tooling, or is marked `— manual review` with a reason.
  - *Problem-driven ADR:* `### Measurements` cites source, period, and date for every figure, and figures match across sections.

**Score:** `[X] / 20`  
**Notes:** [Document strengths or weaknesses in context, drivers, rules, or measurements]

---

### Criteria 3: Options & Trade-offs (15 pts)

**What to Check:**
- [ ] **Viable Alternatives (5 pts):** At least 2–3 realistic options; zero strawman options.
- [ ] **Balanced Pros & Cons (5 pts):** `Good, because...` / `Bad, because...` bullets per option, matching `## Considered Options` in name and order.
- [ ] **Driver Comparison & Trade-offs (5 pts):** `### Comparison at a Glance` compares options against decision drivers and adoption effort, with trade-offs explicitly discussed.

**Score:** `[X] / 15`  
**Notes:** [Document the quality of options analysis]

---

### Criteria 4: Decision Outcome & Justification (15 pts)

**What to Check:**
- [ ] **Clear Choice (5 pts):** Chosen option is clearly identified.
- [ ] **Driver-Backed Rationale (6 pts):** Rationale is logical, evidence-based, and directly references the stated decision drivers.
- [ ] **Constraint Alignment (4 pts):** Confirms alignment with project constraints (cost, timeline, architecture boundaries).

**Score:** `[X] / 15`  
**Notes:** [Document the strength of the decision justification]

---

### Criteria 5: Consequences & Risks (10 pts)

**What to Check:**
- [ ] **Positive & Negative Consequences (4 pts):** Both positive and negative outcomes explicitly listed, specific, and considering long-term implications.
- [ ] **Actionable Risk Register (6 pts):** Risks table documents concrete impact and actionable mitigations (or explicit accepted risks).

**Score:** `[X] / 10`  
**Notes:** [Document the quality of consequences and risk mitigation]

---

### Criteria 6: Traceability & References (5 pts)

**What to Check:**
- [ ] **Internal Traceability (3 pts):** Working links to inception/product docs, business requirements, and related ADRs.
- [ ] **External References (2 pts):** Direct citations to official documentation, standards, or benchmarks used.

**Score:** `[X] / 5`  
**Notes:** [Document traceability completeness]

---

### Criteria 7: AI & Agentic Ergonomics (AX) [Mandatory] (20 pts)

**What to Check:**
- [ ] **Corpus Alignment (5 pts):** `LLM Corpus Alignment` states an estimated training-corpus match (`High >80%` / `Medium 30-80%` / `Atypical/Exotic <30%`).
- [ ] **Bias → Guardrail Pairing (10 pts):** `Expected Agent Bias | Automated Guardrail` table pairs each expected deviation with a named automated countermeasure; rows marked `—` are explicitly justified.
- [ ] **Guardrail Tax (5 pts):** `Supervision & Guardrail Tax` (`Low`, `Low-Medium`, `Medium`, `High`) is assessed.

**Score:** `[X] / 20`  
**Notes:** [Document AX quality; list any unmitigated bias→guardrail gaps]

---

## Overall Quality Assessment

### Quality Score Summary (`0–100`)

| Criteria | Max Points | Score | Notes |
| :--- | :---: | :---: | :--- |
| 1. Metadata & Catalog Integrity | 15 | `[X]` | |
| 2. Context, Drivers & Rules/Measurements | 20 | `[X]` | |
| 3. Options & Trade-offs | 15 | `[X]` | |
| 4. Decision Outcome & Justification | 15 | `[X]` | |
| 5. Consequences & Risks | 10 | `[X]` | |
| 6. Traceability & References | 5 | `[X]` | |
| 7. AI & Agentic Ergonomics (AX) | 20 | `[X]` | |
| **Total** | **100** | **`[X] / 100`** | **Grade: `[A / B / C / D]`** |

**Grade Scale:** `A` (90–100) · `B` (75–89) · `C` (60–74) · `D` (<60)

---

### Quality Gate (4 Hard Vetos)

| Veto | Rule | Status | Finding |
| :---: | :--- | :---: | :--- |
| **V1** | **AX Veto:** AX section present and no unjustified bias→guardrail gaps | `[✅ Clear / ❌ VETO]` | |
| **V2** | **Rules / Measurements Veto:** All enforceable rules accurately verified (or measurements sourced & consistent) | `[✅ Clear / ❌ VETO]` | |
| **V3** | **Catalog Integrity Veto:** Bidirectional `Supersedes`/`Amended By` links and `docs/adr/README.md` synchronized | `[✅ Clear / ❌ VETO]` | |
| **V4** | **Options Veto:** ≥2 realistic options with zero strawman alternatives | `[✅ Clear / ❌ VETO]` | |

---

### Final Quality Rating

```
┌─────────────────────────────────────────────────────────────┐
│               QUALITY SCORE & GATE RATING                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Quality Score:  [X] / 100  (Grade [A / B / C / D])         │
│  Quality Gate:   [✅ PASS / ⚠️ CONDITIONAL / ❌ BLOCKED]      │
│  Active Vetos:   [0 / N]                                    │
│  Recommendation: [Accept / Accept with Revisions / Revise]  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Gate Guidelines:**
- **✅ PASS (`Accept`):** `0 Vetos` AND Score `≥ 85` (or `75–84` with only optional enhancements)
- **⚠️ CONDITIONAL (`Accept with Revisions`):** `0 Vetos` AND Score `60–84` with concrete action items
- **❌ BLOCKED (`Revise / Reject`):** `≥ 1 Veto` OR Score `< 60`

---

## Detailed Assessment

### ADR: [ADR-XXX - Decision Title]

**Status:** [Proposed / Accepted / Approved / Deprecated / Superseded]  
**Date:** [YYYY-MM-DD]

#### Strengths

1. **[Strength 1]** — [Specific evidence from the ADR]
2. **[Strength 2]** — [Specific evidence from the ADR]

#### Areas for Improvement

1. **[Area 1]** (`[Veto / Non-blocking]`)
   - Issue: [Specific problem identified]
   - Suggestion: [Concrete fix]

---

## Recommendations

### Immediate Actions (Required for `✅ PASS`)

- [ ] [Action item 1]
- [ ] [Action item 2]

### Optional Enhancements

- [ ] [Enhancement 1]

---

## Validation Summary

| Metric | Value |
| :--- | :--- |
| Quality Score | `[X] / 100` |
| Grade | `[A / B / C / D]` |
| Active Vetos | `[0 / N]` |
| Quality Gate | `[✅ PASS / ⚠️ CONDITIONAL / ❌ BLOCKED]` |
| Recommendation | `[Accept / Accept with Revisions / Revise]` |

**Rationale:** [1–2 sentence summary of why this verdict was issued.]

---

## Batch Validation Summary (Multiple ADRs)

*(If auditing a single ADR, write `N/A — Single ADR audit`.)*

### Overall Statistics

| Gate Status | Count | Percentage |
| :--- | :---: | :---: |
| ✅ PASS | `[X]` | `[X]%` |
| ⚠️ CONDITIONAL | `[X]` | `[X]%` |
| ❌ BLOCKED | `[X]` | `[X]%` |
| **Total** | **`[X]`** | **100%** |

**Average Score:** `[X] / 100`

### ADR-by-ADR Results

| ADR | Title | Score | Grade | Gate | Active Vetos | Recommendation |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| `0XX` | [Title] | `[X]/100` | `[A–D]` | `[✅/⚠️/❌]` | `[None / V1..V4]` | [Action] |

### Common Issues Found

1. **[Issue 1]** — Found in `[X]` ADRs: [Pattern & fix]

### Best Practices Observed

1. **[Practice 1]** — Exemplified by `ADR-XXX`: [Why it works]

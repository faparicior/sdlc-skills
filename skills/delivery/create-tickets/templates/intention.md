# Intention: [Short, Actionable Change Title]

<!--
Pre-proposal seed ticket (Intake Mode).
Use this lightweight brief to align with PM/EM and open an initial Epic or Ticket in Jira/Linear
BEFORE grounding in code or drafting proposal.md / flow specs.
Everything in [brackets] is a placeholder. Remove all HTML comments (<!-- ... -->) in the delivered document.
-->

* **Ticket Key:** `[PROJ-XXX or Pending]`
* **Change Type:** `Modify Existing Flow` | `New Feature` | `Light Tweak / Bug`
* **Bounded Context:** `[Context or TBD]`
* **Affected Flow / Area:** `[Flow name or relative link to docs/product/bounded-contexts/... if known]`
* **Requested By:** `[PM / EM / Stakeholder / Tech Debt]`
* **Target Workflow:** `/modify-flow` | `/create-flow-documentation` -> `/create-entity-lifecycle` -> `/create-features`

---

## 1. Problem & Intention

* **Current situation:** [1–2 sentences describing what happens today or what is missing.]
* **Desired outcome:** [1–2 sentences describing the change or capability we want to achieve.]
* **Why now:** [Business, product, operational, or technical driver.]

## 2. Preliminary Scope

### In Scope
- [Concrete capability or behaviour change 1]
- [Concrete capability or behaviour change 2]

### Out of Scope
- [Explicit boundary 1 — what this intention will NOT touch]
- [Explicit boundary 2]

## 3. Expected Impact (Preliminary)

* **Layers likely touched:** `Backend` | `Frontend` | `Backend + Frontend` | `TBD`
* **Known dependencies / constraints:** [External teams, cross-repo services, feature flags, or "None known yet"]

## 4. Initial Open Questions (For PM / EM)

| # | Question | Owner (`PM` / `EM`) |
| :---: | :--- | :---: |
| 1 | [Key ambiguity to clarify before or during proposal grounding] | `PM` |
| 2 | [Technical/rollout constraint to align on] | `EM` |

---

## Next Engineering Step

- [ ] Ground against code & living docs -> generate `docs/product/working-on/active/[change-name]/proposal.md` (via `/modify-flow`) or flow/domain specs (for a new feature).
- [ ] Run `/create-tickets` (Project Mode) once grounded to produce the bounded **Epic** and **Child Stories** (`BE` / `FE` / `Vertical`).

# Deferred Items: Taxonomy, Templates & Lifecycle

> **Single Source of Truth for Deferred Engineering & Product Items.**
> Whenever a code review, `/audit-docs`, `/modify-flow`, `/implement-flow`, or `/decommission` surfaces something that should **not** block the current PR, classify it into one of the **4 categories** below instead of dumping everything into a flat `deferred-decisions/` folder.

---

## 1. Folder Layout

Default location: `<docsRoot>/deferred/` (e.g. `docs/deferred/` or `etc/docs/deferred/`):

```text
<docsRoot>/deferred/
├── README.md                 # Master index: 1 table per category (status, trigger, ticket, last verified)
├── accepted-risks/           # Known trade-offs & limitations consciously accepted today
├── product-decisions/        # Business, product, or cross-team contract questions waiting on an owner
├── investigations/           # Unconfirmed production anomalies, hypotheses, or unverified runtime configs
└── scheduled-cleanups/       # Concrete deferred work with a sunset date or trigger (rollout code, dead code, tests, metrics, docs)
```

---

## 2. Classification Decision Tree

Ask these 4 questions in order:

```text
1. Is the root cause or production behaviour still UNCONFIRMED (hypothesis, missing logs/config)?
   ├── YES ──> investigations/         (template: investigation.md)
   └── NO  ──> continue

2. Does it need a BUSINESS, PRODUCT, or CROSS-TEAM CONTRACT decision before engineering can act?
   ├── YES ──> product-decisions/      (template: product-decision.md)
   └── NO  ──> continue

3. Is it concrete, already-decided work waiting on a SUNSET DATE, WAVE, or TICKET
   (temporary rollout code, dead code, missing metric, test coverage gap, doc cleanup)?
   ├── YES ──> scheduled-cleanups/     (template: scheduled-cleanup.md)
   └── NO  ──> continue

4. Otherwise, engineering knows the imperfection and ACCEPTS it under current volume/SLA
   until a specific threshold changes:
   └── YES ──> accepted-risks/         (template: accepted-risk.md)
```

---

## 3. What Distinguishes Each Category

| Category | Core Question It Answers | Primary Action Field | Template |
| :--- | :--- | :--- | :--- |
| **`accepted-risks/`** | *"Why are we consciously living with this today, and when does that stop being true?"* | **`Revisit Trigger`** (volume, SLA, or commercial threshold) | [`accepted-risk.md`](./templates/deferred/accepted-risk.md) |
| **`product-decisions/`** | *"What must PM / another team decide, and what milestone does it block?"* | **`Decision Owner`** + **`Blocking Milestone / Gate`** | [`product-decision.md`](./templates/deferred/product-decision.md) |
| **`investigations/`** | *"What evidence do we have, what is our hypothesis, and what diagnostic step confirms it?"* | **`Next Diagnostic Step`** | [`investigation.md`](./templates/deferred/investigation.md) |
| **`scheduled-cleanups/`** | *"What concrete code/test/metric/doc cleanup is deferred, and when is it due?"* | **`Trigger / Sunset Date`** + **`Execution Checklist`** | [`scheduled-cleanup.md`](./templates/deferred/scheduled-cleanup.md) |

---

## 4. Lifecycle & Hygiene Rules

1. **Delete when resolved (`rm`) — zero `✅ Resolved` zombies:**
   - The `deferred/` folder describes **currently open** items only.
   - When an item is fixed, cleaned up, or decided and implemented, **delete its file** and remove its row from `deferred/README.md`.
   - History lives in git, the PR, and the issue tracker. If the resolution established a permanent architectural choice, promote it to an **ADR** (`docs/adr/`) via `/adr-create`.
2. **Track `Last verified` (date + commit SHA):**
   - Deferred items rot when code evolves underneath them (e.g. a dead branch becomes a dead consumer, or an entry point is removed).
   - Every file carries `* **Last verified:** YYYY-MM-DD — commit <sha>` so `/audit-docs` can spot stale premises quickly.
3. **Link temporary rollout cleanups to `/decommission`:**
   - Any `scheduled-cleanups/` file tracking temporary rollout code (feature flags, tie-breaks, migration shims) MUST include a concrete `Sunset Date` (e.g. "30 days after go-live") and a removal checklist ready to feed into `/decommission`.
4. **Keep `deferred/README.md` in sync:**
   - Adding, moving, or deleting a file in any of the 4 subfolders MUST update `deferred/README.md` in the same commit.
5. **Reclassify when an item matures:**
   - An `investigation/` whose root cause is confirmed moves to `accepted-risks/`, `product-decisions/`, `scheduled-cleanups/`, or directly to a bugfix PR (and is deleted from `investigations/`).

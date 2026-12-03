# Deferred Items Index

> Open items deferred out of active PRs, grouped by lifecycle.
> **Rule:** When an item is resolved or executed, **delete its file** and remove its row here (history lives in git/PRs/tickets; permanent architecture choices go to `docs/adr/`).

---

## 1. Accepted Risks (`accepted-risks/`)

*Known technical trade-offs consciously accepted under current volume/SLA. Revisit only when the trigger fires.*

| Item | Severity | Revisit Trigger | Ticket | Last Verified |
| :--- | :---: | :--- | :---: | :---: |
| [Example: Zone cap not atomic](./accepted-risks/example.md) | Low | Volume > 5x or cap becomes contractual | — | YYYY-MM-DD |

---

## 2. Product & Contract Decisions (`product-decisions/`)

*Open business, product, or cross-team contract questions waiting on an owner before a milestone or flag rollout.*

| Item | Owner | Blocking Milestone / Gate | Ticket | Last Verified |
| :--- | :--- | :--- | :---: | :---: |
| [Example: Brand identity check](./product-decisions/example.md) | PM / Auth | Before enabling enforcement flag | `PROJ-123` | YYYY-MM-DD |

---

## 3. Investigations (`investigations/`)

*Unconfirmed production anomalies, suspected races, or unverified runtime configs.*

| Item | Severity | Next Diagnostic Step | Ticket | Last Verified |
| :--- | :---: | :--- | :---: | :---: |
| [Example: Downstream 60s 500s](./investigations/example.md) | Low vol | Log exception class & stacktrace | `PROJ-124` | YYYY-MM-DD |

---

## 4. Scheduled Cleanups (`scheduled-cleanups/`)

*Concrete deferred work (temporary rollout code, dead code, observability, test gaps, doc cleanup) with a clear trigger or sunset date.*

| Item | Type | Trigger / Sunset Date | Ticket | Last Verified |
| :--- | :---: | :--- | :---: | :---: |
| [Example: Remove rollout shim](./scheduled-cleanups/example.md) | Rollout code | YYYY-MM-DD (30d post go-live) | `PROJ-125` | YYYY-MM-DD |

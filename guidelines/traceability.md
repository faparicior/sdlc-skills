# Traceability: Linking Rules to Flows, Entities and Code

> **This file is the single source of the convention.** It lives in the skills pack, shared by
> `create-entity-lifecycle`, `create-flow-documentation`, `modify-flow`, `decommission` and `audit-docs` via
> `../guidelines/traceability.md`. Product docs must not link to it: they carry the sections it
> defines, not a pointer to this file. The convention is language- and framework-agnostic; paths
> and names in the examples are placeholders (`<source-root>`, `<test-root>`, `<docs-root>`, `Item`).

A business rule or invariant is only useful if you can answer two questions in one hop:

- **Up (`⬆️`)** — why does this rule exist? Which journey and flow realize it?
- **Down (`⬇️`)** — if I change this rule, what breaks? Which entities, code layers and tests enforce it?

Both directions are **relative markdown links inside the documents themselves**. No index file, no
generated artifact, no tooling: the documents are the traceability system.

## The One Rule: an Edge Exists at Both Ends

> If a link exists on one side only, the edge does not exist.

Adding `[BR-004]` to a flow document is **half a change**. The other half is adding that flow to
BR-004's `Traces up to` list, in the same commit. An agent that starts from the rule and finds
nothing there will conclude — wrongly — that the rule is unimplemented.

## Edge Vocabulary

Use these names for the edges. Synonyms fragment the graph; consistency is what makes it readable.

| Direction | Edge | Written in | Means |
| --- | --- | --- | --- |
| ⬆️ | `Traces up to` | rule doc | Journey / flow that realizes the rule. Never a feature spec: features live in `working-on/` and are purged after shipping, so use `In flight` while a change is active |
| ⬆️ | `Enforces` | entity, value-object & flow docs | Rule this artifact is responsible for upholding |
| ⬆️ | `Related rules` | rule doc | Other `BR-*` / `INV-*` it depends on or overlaps |
| ⬇️ | `Enforced by` | rule doc | Every layer where the policy actually lives |
| ⬇️ | `Verified by` | rule doc | Tests that fail when the policy changes |
| ⬇️ | `In flight` | rule doc | Active `working-on/*/proposal.md` touching it |

Rules are addressed by their ID as written in the file name — `BR-004`, `INV-002` — never by a bare
number and never by prose ("the free-tier rule"), because an ID is greppable and prose is not.

## What Each Document Type Must Carry

| Document | Must contain |
| --- | --- |
| `business-rules/BR-*.md`, `invariants/INV-*.md` | `Traces up to`, `Enforced by`, `Verified by` |
| `entities/*.md` | `🔒 Invariants & Business Rules` (`Enforces`) + `Enforcement & tests` + `Linked User Stories & Flows` |
| `value-objects/*.md` | `🔒 Invariants & Business Rules` (`Enforces`) |
| `flows/*.md` | `Enforced Business Rules` (Phase 2), `Enforced Invariants` (closed in Phase 3), `Linked Domain Models & ADRs` (closed in Phase 3) |
| `working-on/active/[change]/features/*.md` | Not part of the living graph; copied into the living docs in the PR that ships the slice |

An ID cited in prose does **not** count as an edge — `enforces BR-003 (checked before the free-tier
rule)` inside a sequence diagram is commentary. The edge is the link in the section above it.

## The `Enforced by` Table: One Rule Can Be Split Across Layers

Most policies are enforced more than once — boundary validation (request, schema or DTO), a domain guard, a database
constraint, the UI surfacing the failure. List **every** layer; a reader deciding what to edit needs
the complete picture, and "it's also checked somewhere" is not actionable.

```markdown
### Enforced by

| Layer | Where | Guard | Status |
| ----- | ----- | ----- | ------ |
| Boundary validation (request, schema or DTO) | `<source-root>/<boundary>/[file]` | `[Schema]` refinement | ✅ Verified |
| Domain — value object | `<source-root>/<domain>/[value-object]` | `[ValueObject].create()` | ✅ Verified |
| Database | `<migrations>/<NNN>_create_items` | `[unique index / constraint name]` | ⚠️ Unverified |
| UI | `<ui-root>/item-form` | error rendering | ✅ Verified |
| Domain — aggregate | `<source-root>/<domain>/[entity]` | `[Entity].[method]()` | ⏳ Planned |
```

Status vocabulary — the honest states, and the only reason the table stays trustworthy:

| Status | Meaning | Implies |
| --- | --- | --- |
| ✅ **Verified** | You opened the file and saw the guard | Safe to treat as current |
| ⚠️ **Unverified** | Believed to be enforced (legacy/brownfield, hearsay, or inferred from behaviour) | Goes on the audit queue; **never** treat as fact |
| ⏳ **Planned** | Documented, not built yet (later wave) | a known gap; expected, not drift |

Anything unlabeled is a rumor. An empty `Enforced by` table on a rule that a flow already exercises
is the single most dangerous row in the tree: either the code is unlinked or the policy is missing,
and nobody knows which.

## Brownfield and Legacy Code

Tagging legacy source with `BR-*` comments is not required and usually won't happen — you may not be
allowed to touch those files, one rule spans ten call sites, and a comment nobody verifies rots.
**Declare the edge from the document side instead**: a rule doc listing five enforcement sites is one
edit; five source comments are five edits in five places you may not own.

When you can't confirm a site by reading it, use ⚠️ **Unverified** rather than omitting it or
claiming ✅. The link is the claim; the status is your confidence in it. That combination is
auditable, while silence is not.

Code tags remain useful where they already exist (`(BR-001)` in a comment or test title) — they are
free corroboration and they make a file greppable. They are **evidence, not the record**: never the
only way an edge is expressed, because deleting a comment would silently erase a requirement.

## Working With the Links

**Creating a business rule** (`/create-flow-documentation` — Phase 2): extract `BR-*` with `Traces up to` pointing back to the Flow and Journey, and list the `BR-*` in the Flow's `Enforced Business Rules`. In Greenfield, `Enforced by` starts with a `⏳ Planned` row (do not invent classes before Phase 3).

**Creating an invariant or domain model** (`/create-entity-lifecycle` — Phase 3): `INV-*` are formally created here inside their owning Aggregate Root (`business-rules-vs-invariants.md`). Fill `Traces up to`, `Enforced by` and `Verified by` (`⏳ Planned` if Greenfield, `✅ Verified` if read in code), AND close the reciprocal links in the parent Flow's `## 🔗 Linked Documentation` (`Enforced Invariants` + `Linked Domain Models & ADRs`) without rewriting the flow body. Update existing `BR-*` `Enforced by` tables with the modeled entity/service.

**Implementing a flow or slice** (`/implement-flow` — Phase 4, Step 4): once code and tests pass, reconcile every touched living doc against shipped code before closing the PR. Promote `⏳ Planned` rows in Flows, Entities, VOs, Domain Services, `BR-*`, and `INV-*` to `✅ Built` / `✅ Verified` (present tense), fill `Enforced by` across all real layers, populate `Verified by` with exact `grep`-verified test titles, promote approved design decisions out of `working-on/`, and verify bidirectional links + relative links with 0 half-edges before moving the final slice to `working-on/grace-period/`.

**Modifying a rule** (`/modify-flow`): open the rule doc **first** and read its Traceability section
— that is your blast radius. Every row is a candidate for the proposal's impact tables, and every
`Verified by` test is a test you may have to rewrite. Ship only when both ends are updated and a mini claim-sweep confirms no stale copy survives in other living docs.

**Retiring or superseding a rule** (`/decommission` or `/modify-flow` when a change removes/supersedes a rule): living docs under `bounded-contexts/` describe **currently shipped production code only**. If a `BR-*`, `INV-*`, `flow-*`, or entity doc has **zero unique live code enforcing it** (either removed outright or fully absorbed/superseded by other active rules), **delete the file** (`rm`) and remove every reciprocal link pointing to it (`0 broken links / 0 half-edges`). Do **not** leave a "Deprecated / Superseded" zombie file in `bounded-contexts/` — history already lives in git, the archived `proposal.md`, and ADRs (which are an append-only decision log and *do* keep `Deprecated`/`Superseded` status). **Never reuse a retired ID**; optionally add a single 1-line tombstone row in a `Retired IDs` table at the bottom of the folder's `README.md` index (e.g. `| BR-014 | 2026-11-26 | Superseded by BR-003, BR-017 (#1613) |`).

**Auditing** (`/audit-docs`): three mechanical checks, all of them drift you can see without running
anything:

1. **Reciprocity** — every ⬆️ link has a matching ⬇️ link, and vice versa.
2. **Existence** — every path and symbol in an `Enforced by` row still resolves; every test in
   `Verified by` still exists.
3. **Staleness** — ⚠️ Unverified rows that have sat there for a release, and ✅ Verified rows whose
   cited guard no longer exists in the file.

## Worked Example: One Edge, Both Ends

Rule side — `business-rules/BR-004-open-items-limit.md`:

```markdown
## 5. Traceability

### Traces up to

* Journey: [Journey 01 — Manage Items](<docs-root>/inception/5-user-journeys/journey-01-manage-items.md)
* Flow: [Journey 01 — Manage Items](../flows/journey-01-manage-items.md)

### Enforced by

| Layer | Where | Guard | Status |
| ----- | ----- | ----- | ------ |
| Application | `<source-root>/<application>/CreateItem` | `CreateItem.execute()` | ✅ Verified |
| Infrastructure | `<source-root>/<infrastructure>/item-repository` | `ItemRepository.countOpenByOwner()` | ✅ Verified |

### Verified by

* `<test-root>/<application>/CreateItemTest` — "runs the BR-003 duplicate-name check before the BR-004 open-items limit"
```

Entity side — `entities/item.md`, in the `🔒 Invariants & Business Rules` section that already
exists:

```markdown
* **Business Rules:**
  * [BR-004](../business-rules/BR-004-open-items-limit.md): Open Items Limit

### Enforcement & tests

| Rule | Enforcing member | Test |
| ---- | ---------------- | ---- |
| [BR-004](../business-rules/BR-004-open-items-limit.md) | `CreateItem.execute()` + `ItemRepository.countOpenByOwner()` | `<test-root>/<application>/CreateItemTest` |
```

Each edge is written twice — once per side — and each side is written by whoever knows it. Nothing
else to maintain.

## Anti-Patterns

| ❌ Don't | ✅ Instead |
| --- | --- |
| Cite a rule only in prose or a diagram note | Link it in the `Enforces` / `Traces up to` list |
| List a rule in an entity but not its rule doc | Write both ends in the same commit |
| Say "enforced in the domain layer" | Name the file and the guard method |
| Mark a legacy guess ✅ Verified | Mark it ⚠️ Unverified and audit it |
| Add a new ID for a modified rule | Keep the ID, add a dated `History & Evolution` entry |
| Keep a "Deprecated / Superseded" zombie `BR-*`/`INV-*` file with zero live code in `bounded-contexts/` | Delete the file, clean reciprocal links, never reuse the ID, and optionally add a 1-line row to the index's `Retired IDs` table |
| Hand-maintain a second copy of the graph elsewhere | Keep edges in the docs; link, don't copy |
| Rename a file and fix only your own links | Fix the reciprocal links too — `grep -rn "old-name.md" <docs-root>` |

## Related

Read alongside this convention (sibling files in this pack, deliberately not links so copies stay
byte-identical):

- `business-rules-vs-invariants.md` — deciding whether a constraint is a `BR-*` or an `INV-*`
- `flow-documentation-structure.md` — the shape of a flow document
- Templates that emit the sections defined here — each skill bundles its own copies under `templates/`
- Where the convention is applied: `create-entity-lifecycle` Step 5 and Step 6.3, `create-flow-documentation`
  Step 6, `implement-flow` Step 4 (Phase 6), `modify-flow` Step 1.8–1.9 and Step 5.5–5.6, `audit-docs` Traceability check table

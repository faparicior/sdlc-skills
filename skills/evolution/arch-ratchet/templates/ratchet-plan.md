# Ratchet Slice Plan: [Slice ID] — [Module / Goal]

<!--
Everything in [brackets] is a placeholder: replace with this repo's real paths, commands, and baseline entries.
Remove all HTML comments (<!-- ... -->) in the delivered document.
-->

* **Status:** 📋 Planned | 🔄 In Progress | ✅ Complete
* **Roadmap:** [ratchet-roadmap.md](./ratchet-roadmap.md)
* **Slice:** `[S1]`
* **Grounded against commit:** `[abc1234]`

### Resolved Open Questions

| # | Question | Resolution |
| :---: | :--- | :--- |
| 1 | `[Question from roadmap Section 7]` | `[How it was resolved]` |

---

## 0. Cross-Repo Dependencies

<!-- Fill only if this slice touches another repository (e.g. a shared contract or client package). Otherwise write "N/A — Single-repo structural slice." -->

| # | Repo | Role in this slice | Local adapter / touchpoint | Deploy first? |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `[repo-name or path]` | `[What changes there and why]` | `[file/symbol in this repo, or —]` | ✅ / — |
| 2 | this repo | `[Structural move / decoupling]` | — | — |

> **Deploy order note:** `[Describe any runtime deploy order or CI/test contract prerequisite, or "N/A — Single-repo structural slice."]`

---

## 1. Pre-Slice Safety Checklist

- [ ] All Open Questions blocking this slice are resolved in `ratchet-roadmap.md`
- [ ] Confirmed **zero behaviour change** (any discovered bugs/features deferred via `/fix-bug`, `/modify-flow`, or `/defer-item`)
- [ ] Existing test coverage checked for every file to move or split (missing coverage assigned to Phase 1)
- [ ] Current freeze-store baseline counts recorded in Section 3 before editing
- [ ] Commit separation confirmed: mechanical moves (`Commit A`) separate from logic/boundary splits (`Commit B`)

---

## 2. Phases

### Phase 1: Characterization / Pin Tests

<!-- Skip with "N/A — [1-line rationale]" if existing unit/integration tests already pin the observable behaviour of every file in scope. -->

- [ ] Identify uncovered observable behaviour on files being moved or split
- [ ] Add characterization / pin tests asserting current behaviour (no behaviour edits)
- [ ] Verify pin tests **PASS** against untouched code

### Phase 2: Mechanical Moves & Package Relocation (Commit A)

- [ ] Move files into target layout: `[old/path -> new/path]`
- [ ] Update imports, DI/container wiring, and build/tsconfig/package paths only (zero logic changes)
- [ ] Run build, unit, integration, and lint/formatter commands
- [ ] Commit separately: `refactor([module]): move [module] to target layout`

### Phase 3: Boundary Extraction & Coupling Break (Commit B)

<!-- Skip with "N/A — move-only slice" if no interface extraction, split, or dependency inversion is needed. -->

- [ ] Extract narrow public interface / contract or invert dependency: `[file / symbol]`
- [ ] Remove cross-module internal imports or relocate mixed logic out of `shared/`/`common/`
- [ ] Verify full unit & integration suites **PASS** with zero behaviour change
- [ ] Commit separately: `refactor([module]): decouple [boundary]`

### Phase 4: Tighten Ratchet Baseline & Verify

- [ ] Prune resolved entries from freeze store (`[path/to/freeze-store]`) — **never add new entries**
- [ ] Verify monotonic baseline delta matches Section 3 (`after < before`, or `after == before` for scaffolding-only slices)
- [ ] Run full architecture / ratchet check (`[repo arch command]`) $\rightarrow$ 0 errors, no ghost quota
- [ ] Run full unit & integration test suites (`[repo test commands]`) $\rightarrow$ 0 errors
- [ ] Run typecheck & linter/formatter (`[repo lint/typecheck commands]`) $\rightarrow$ 0 errors

---

## 3. Expected Ratchet Delta

| Rule ID | Freeze Entries Removed | Before | After |
| :--- | :--- | :---: | :---: |
| R1 | `[exact file/edge entries removed]` | `[N]` | `[N - k]` |
| R2 | `[exact file/edge entries removed, or none]` | `[M]` | `[M]` |

---

## 4. Living Docs & Path Sync

- [ ] Update file/folder paths in `AGENTS.md` / `CLAUDE.md` and `ARCHITECTURE.md` (if changed)
- [ ] Update `Enforced by` / `Verified by` paths and relative links in any affected `bounded-contexts/` docs (`check-links.sh` / `check-reciprocity.sh` $\rightarrow$ 0 errors)
- [ ] Update `ratchet-roadmap.md` (`Current` violation counts, slice status $\rightarrow$ `✅ Shipped`, `Last checked against code`, and `Re-Discovery Log` if hidden coupling surfaced)
- [ ] Refresh `/status-board` if `status.json` exists in this folder

---

## 🔗 Related Documentation

- [Ratchet Roadmap](./ratchet-roadmap.md)
- [Target Module Layout ADR](../../../adr/README.md)

<!-- Remove all HTML comments in the delivered report. Preserve every heading and table column verbatim. Sort findings highest-severity first (Blocker -> Major -> Minor -> Nit). If there are zero findings, replace the Findings table with "None.". -->

# Independent Code Review Report

- **Date:** YYYY-MM-DD
- **Scope / Diff Base:** `<git diff command / branch range>`
- **Independence Mode:** `Independent session` | `Delegated clean subagent` | `Same-session review (no independent context)`
- **Files Reviewed:** `<count>` (`<file list>`)
- **Verdict:** `APPROVE` | `APPROVE WITH FOLLOW-UPS` | `REQUEST CHANGES`

## Summary

[2–4 sentences: what the diff does from a fresh reader's perspective, overall engineering quality, and main concerns.]

## Findings

<!-- Sort highest-severity first (Blocker -> Major -> Minor -> Nit). Prefix Issue & Impact with a bold dimension tag (e.g. **Boundary:**, **Contract:**, **Architecture:**, **Tests:**, **Observability:**, **Hygiene:**). If zero findings, write "None." instead of the table. -->

| Severity | Location | Issue & Impact | Fix |
| :--- | :--- | :--- | :--- |
| `Blocker` / `Major` / `Minor` / `Nit` | `path/to/file.ext:LINE` | **<Dimension>:** [What goes wrong and under what concrete condition] | [Concrete change or direction] |

### Detailed Notes (Code / Traces)

<!-- Include ONLY for findings that need a multi-line code snippet or trace; otherwise write "None.". -->

None.

## Test & Verification Assessment

- **Coverage of new paths & boundaries:** [Concrete assessment citing test files]
- **Gaps identified:** [Specific missing test cases, or "None."]

## Blind Spots

- [Anything outside this repo/diff that could not be verified, e.g. downstream consumer behaviour; or "None."]

## Next Steps

- Resolve all `Blocker` findings and address or explicitly triage `Major` findings before opening/merging the PR.
- Route any intentionally deferred follow-up or cleanup through `/defer-item` (`accepted-risks/` or `scheduled-cleanups/`).

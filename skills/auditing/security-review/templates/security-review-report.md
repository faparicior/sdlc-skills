<!-- Remove all HTML comments in the delivered report. Preserve every heading and table column verbatim. Sort findings highest-severity first (Critical -> High -> Medium -> Low). If there are zero findings, replace the Findings table with "None.". -->

# Security Review Report

- **Date:** YYYY-MM-DD
- **Scope / Diff Base:** `<git diff command / branch range>`
- **Files Reviewed:** `<count>` (`<file list>`)
- **Verdict:** `PASS` | `PASS WITH FOLLOW-UPS` | `BLOCKED (Critical/High findings)`

## Summary

[2–4 sentences summarizing the overall security posture of the change and key risk areas.]

## Untrusted Input → Sink Trace

<!-- List every request-derived, webhook-derived, DB-derived, or externally supplied value that the diff reads or newly writes (including fields newly interpolated into log lines, responses, events, or emails). If none exist, replace this table with "N/A — [1-line rationale]". -->

| Input (Source) | Sink(s) | Validation / Encoding | Status |
| :--- | :--- | :--- | :--- |
| `<field>` (`<request / webhook / DB>`) | `<log / SQL / response / event / email>` | `<exact guard at file:line or NONE>` | `✅ Safe` / `⚠️ Risk` |

## Findings

<!-- Sort highest-severity first (Critical -> High -> Medium -> Low). Prefix Issue & Impact with a bold category tag (e.g. **Log injection:**). If zero findings, write "None." instead of the table. -->

| Severity | Location | Issue & Impact | Fix |
| :--- | :--- | :--- | :--- |
| `Critical` / `High` / `Medium` / `Low` | `path/to/file.ext:LINE` | **<Category>:** [Concrete untrusted input or attack path and what happens] | [Specific, minimal fix aligned with repo conventions] |

### Detailed Notes (Code / Traces)

<!-- Include ONLY for findings that need a multi-line code snippet or exploit trace; otherwise write "None.". -->

None.

## Checked & Clean

- [Short bullet list of security dimensions verified with no issues found]

## Blind Spots

- [Anything outside the diff/repo that could not be verified, e.g. API gateway config, runtime env vars; or "None."]

## Next Steps

- Fix all `Critical` / `High` findings before opening or merging the PR.
- For any finding intentionally accepted instead of fixed now, run `/defer-item` to record it under `deferred/accepted-risks/` with an owner and revisit trigger.

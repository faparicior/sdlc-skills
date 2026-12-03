# Investigation: [Short Symptom or Anomaly Title]

<!--
Use this template when the root cause, runtime config, or production impact is STILL A HYPOTHESIS.
Once confirmed, delete this file and either fix it directly or move it to accepted-risks/, product-decisions/, or scheduled-cleanups/.
Remove HTML comments in the delivered file.
-->

* **Raised:** YYYY-MM-DD
* **Last verified:** YYYY-MM-DD — commit `[short-sha]`
* **Severity:** Pending assessment | Low | Medium | High
* **Ticket:** `[TICKET-ID]`
* **Affects:** `[Client / Endpoint / Consumer / Config]`
* **Related:** `[relative links]`

---

## Observed Evidence

- **Window & Source:** `[Dates, OpenSearch index / Datadog / CI run / branch]`
- **Counts & Rates:** `[e.g. 26/1447 POST 500s (1.8%), all 59–61s]`
- **Key Signals:**
  - [Exact log lines, status codes, timing, or test reproduction]

## Working Hypothesis

[What we suspect is happening and what is NOT yet proven.]

## Next Diagnostic Step

- [ ] [Exact log/metric/config inspection or experiment required to confirm or rule out the hypothesis]
- [ ] [Decision criterion: if X is confirmed -> fix/move to `scheduled-cleanups/`; if benign -> move to `accepted-risks/` or close]

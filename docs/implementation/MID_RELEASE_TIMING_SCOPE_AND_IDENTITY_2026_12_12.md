# Adaptive Release Pipeline: scoped timing reads and complete run identity

## Scope and immutable baseline

This is a read-only measurement improvement for existing issue [#526](https://github.com/MeteoMartini/MID/issues/526). It is prepared on promoted MID **v0.9.85.605**, Main = mid-stable `a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`, tree `ee58f63b858e9fd5a203a0620a758b9170fdc698`. It is not a version reservation, release authorization, new workflow or scheduler.

The existing lead owns [PR #1178](https://github.com/MeteoMartini/MID/pull/1178), head `ae5c26a08ede2b476d7ec233c7e03d8037b7231a`, for native operational governance. At the coordination read, all 37 open PR file inventories were checked and none touched the existing timing implementation, phase implementation or timing test entry. This patch changes only the timing collector, its existing test entry and this evidence document. The lead can selectively integrate it with the existing focus after a fresh owner/HEAD/Stable check.

## Verified problem and chosen correction

The collector previously requested every event and state before applying its exact workflow/event/completed filters locally. Irrelevant push or active events could therefore occupy the ten-page search window and enlarge transferred metadata despite being ineligible. The requested sample remains exactly the configured number of successful runs plus the same capped non-success diagnostics.

A separate integrity gap was reproduced: missing `run_attempt` implicitly selected no previous attempts and skipped the final run readback entirely. A final response with a different run ID, workflow path, event or creation time was also accepted when its attempt, status, conclusion and head SHA happened to match.

The small correction:

1. Adds documented server query parameters `event=<expected>`, `status=completed` and `exclude_pull_requests=true` before the existing 100-row pagination. Every local workflow/event/status/skip/outcome/duplicate check remains in place. `exclude_pull_requests` empties embedded PR expansions; it does not exclude PR-triggered workflow runs.
2. Requires a selected live run to have an integer attempt in the existing range 1–20 and a lowercase 40-hex source SHA before any job reads. Missing or malformed data aborts the collection; it is not guessed or treated as zero.
3. Reads every selected run back unconditionally after complete current/prior job pagination. Exact equality now also covers `id`, `path`, `event` and `created_at`, together with the existing attempt/status/conclusion/head checks.

Serial GETs, the ten-page and 20-attempt bounds, 20-second request timeout, at most three retries only for HTTP 502/503/504, and immediate authentication/rate-limit failures are unchanged. No timestamps, quantile arithmetic, retry accounting, permissions, workflow mirrors, claims, releases or cost limits are changed.

## Validation

Local runtime: **Node v24.24.0**, within the repository's `>=22.12 <25` engine range. The production CI pin remains separately qualified on the combined integration head.

| Check | Result |
| --- | --- |
| Complete existing timing entry, including phase, chain, wakeup, resource, reservation and broker suites | **402 passed, 0 failed, 0 skipped** |
| Same new 29 Node test entries against exact original collector | **24 failed, 5 passed**; failures include parent aggregates, not 24 independent defects |
| Controlled same-corpus comparison | Same selected IDs/order, same failure/cancellation diagnostics and identical complete statistics |
| List pages in that controlled corpus | **3 -> 1** |
| Returned run records in that controlled corpus | **207 -> 7** |
| Selected job/final-readback requests in that corpus | **4 + 4**, unchanged |
| Source PR event with empty embedded PR array | Retained and measured |
| Replayed original .605 Source/Publisher/Installer JSON | **40 original jobs**, exact same complete summary; **9 GETs -> 9 GETs** |

The 29 new test entries include malformed attempt/head cases, each final identity field, a true unchanged-original case, filtering/order/outcome parity and a PR-event case. Existing auth/rate/transient-retry, pagination completeness, duplicate identity, missing-time and skipped-job regressions remain active.

Original .605 API responses were independently read at their exact run/attempt and checked for complete inventory, run ID, attempt and head SHA before offline replay. These are replay checks of real original data, not a second production execution.

## Measured production baseline and limits

The existing [timing audit 49028753643/1](https://github.com/MeteoMartini/MID/actions/runs/49028753643), report job [150807454439](https://github.com/MeteoMartini/MID/actions/runs/49028753643/job/150807454439), succeeded on .605. The report job lasted 65 seconds; the actual measurement step lasted **54 seconds**.

| Actual .605 original | Run / attempt | Observed executed-job span | Sum of job execution time | Initial queue |
| --- | --- | ---: | ---: | ---: |
| Source | [49025702437/1](https://github.com/MeteoMartini/MID/actions/runs/49025702437) | 790 s | 4650 s | 3 s |
| Publisher | [49027044210/1](https://github.com/MeteoMartini/MID/actions/runs/49027044210) | 101 s | 101 s | 2 s |
| Installer | [49027218452/1](https://github.com/MeteoMartini/MID/actions/runs/49027218452) | 904 s | 4315 s | 4 s |
| Postqualification | [49028753683/1](https://github.com/MeteoMartini/MID/actions/runs/49028753683) | 390 s | 467 s | 3 s |

Runner seconds are not billed minutes. Skipped synthetic timestamps are excluded, including observed backward timestamps on skipped Source and Pages jobs. The actual catalog completion at 21:30:51Z and controller completion at 21:37:27Z differ by 396 seconds. The controller returned `NO_QUEUED_SUCCESSOR`; this interval is not a measured activation or successor Source-start latency.

The existing audit's 44-row sample selects ten successes per workflow and capped non-success diagnostics. It mixes historical Legacy and native executions and is not the required cohort of ten comparable complete natural native release chains. Its publisher successful-run P95 is 2518 seconds; active-wall P95 is 174 seconds and job-free-total P95 is 2344 seconds. Percentiles of separate components are not generally additive and job-free time is not proven avoidable delay.

The filtering test demonstrates fewer list pages and records under a controlled corpus, not a production speedup. The replay of the three actual .605 runs needs the same nine calls. No percentage or seconds saved from the 54-second live audit is claimed. Native post-promotion effect must be measured on a natural following release; the connector did not expose per-workflow listing URLs for a direct live A/B collection in this session.

## Independent review and primary documentation

One explicitly authorized OpenRouter MID request `mid-rc153-20261212-timing-review-01` returned a complete answer, but it was **not accepted as a review PASS**. Its assertion that `exclude_pull_requests=true` drops PR-associated runs contradicts the official API contract. A new counterexample retains a `pull_request` Source run with an empty embedded PR array. The assertion that `completed` automatically excludes skipped completed runs was also rejected; the original local skip check remains mandatory.

The backend enforced the existing zero-dollar cap and returned usage cost 0. The independent provider receipt remained `UNAVAILABLE` after six bounded read-only reconciliations, so verified provider cost/identity proof is not claimed. No second inference or paid fallback was started. Full original output and readback evidence are preserved separately in the handoff.

Primary references:

- [Workflow run API parameters](https://docs.github.com/en/rest/actions/workflow-runs#list-workflow-runs-for-a-workflow): event/completed filtering, bounded search and empty embedded PR arrays.
- [REST API best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api): serial requests and secondary rate-limit discipline.
- [Re-running workflows and jobs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs): retained previous-job outputs; previous-attempt work must remain distinguishable.

## Prioritized handoff and remaining acceptance

1. **Integrate this small measurement correction** through the existing lead, after a fresh exact Stable/Main/owner/HEAD and path-overlap check. Preserve all unrelated .605 changes. This donor does not itself run native Draft, Source, A/B or release CI.
2. Complete the existing exact-head native gates on the combined integration candidate. The original source/installer identities remain typed; this collector creates no activation rights.
3. Observe the next natural successful audit and compare scope, pagination, output identity and duration. Do not start a build or release solely to manufacture timing evidence.
4. Continue the existing real automatic successor-enrollment/claim/Ready/Source-start acceptance and at least ten comparable natural release chains under #526.
5. The 396-second postqualification interval warrants a separate measured investigation of redundant reads or serial work. It does not justify removing verifiers, blindly increasing concurrency or raising budgets.

**Budget recommendation:** no financial, concurrency, retry, timeout or test-budget increase is justified by this change or current evidence. Preserve the existing limits. Performance quantification and production activation remain distinct from the demonstrated local component qualification.

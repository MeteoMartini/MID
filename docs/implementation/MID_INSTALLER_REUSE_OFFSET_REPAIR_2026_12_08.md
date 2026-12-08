# MID LC 2.10: bounded installer recovery (.594)

## Verified baseline and intake

Main = mid-stable = v0.9.85.593 at
`6ffbf2b6658aca37dd6b76dad1d35375cb65816c`.
The original .593 package is `ee4c0c7f98c992f6e720954711c689ea31c97986`,
source parent `49b10a69cd32fe4b566a1521d5734297c8342ebc` (PR #1125).
Original installer 48102005731 full attempt 3 passed Build, Audit, iOS,
protected signing, all four Core and six Heavy groups, Worker and Pages3.
Finalizer job 147829464168 initially failed at non-force Stable PATCH despite
an accepted candidate status from the required Release App. A targeted rerun
(job 147831854934) passed unchanged gates, promoted Stable, and catalog
147832013968 published v0.9.85.593 at the exact SHA. No force or ruleset change.

This .594 candidate starts from that actual promoted Stable and preserves all
RainViewer and workload-balancing changes. Six exact code/test blobs are taken
from Draft #1126 `0d9fc05f7b71499c89069296ad52dbb20f897982` after checking their
original source base blobs against the new Stable. No historical full tree or ZIP.
Draft #1126 preserves the prior provenance; new canonical release target .594.

## REST timestamp compatibility

Donor #526 comment 7525168202; all four original blob pins and ten hunks checked.
GitHub REST documents offset timestamps:
https://docs.github.com/en/rest/actions/workflow-jobs?apiVersion=2026-03-10
External producer/signer/promoted metadata normalizes valid offsets to UTC,
retaining seconds/milliseconds precision. Invalid dates, malformed precision,
unknown -00:00 and out-of-range values are rejected. Signed internal evidence
remains strict UTC. Fixed slot/reason diagnostics replace generic CORE_STEP.
All identities, successful steps, chronology, digests and signature gates remain.

Attempts 1/2 originally failed with CORE_STEP. Their original failing API
responses are unavailable; later observed UTC metadata passes old code.
Offset tests reproduce a specific compatibility defect, not historical causality.
Unmodified full attempt 3 passed signing; do not claim this patch fixed that run.
The alternative missing-metadata reobservation proposal remains excluded.

## RUC transport

Pages2 job 147819210497 escaped the existing retry with native
http.client.RemoteDisconnected after redirect. Add only that exception to the
existing bounded network retry. Retries, backoff, worker cap, immutable SHA/size
validation, path guards and atomic replacement are unchanged. Tests cover close
at open/read, recovery and exhaustion; malformed protocol errors are terminal.
Public MID_RUC_PAGES_BASE_URL=https://www.midwx.app/ruc/ was expressly approved
and saved; canonical CNAME unchanged. Two original immutable objects had equal
bytes/SHA via both addresses. No measured latency claim or security workaround.

## Stable status propagation

At 21:28:36Z GitHub accepted the Release App candidate status on the release SHA;
the subsequent PATCH failed with HTTP422 required-status expected. The unchanged
finalizer succeeded on targeted retry. This supports transient visibility as an
inference, not proof of GitHub's internal cause.
Retry only the exact required-status 422, at most five PATCH calls and 30 seconds
of backoff. Each call repeats exact Main and Stable ancestry fences; GitHub still
enforces the unchanged integration-bound required status and force=false.
A persistent absence, permission failure, other rule violation, malformed reply,
ref drift or divergent ancestry stops closed. No gate success is synthesized.
Canonical ci/github workflow is mirrored using npm run sync:github-workflows.
Nine actual extracted-shell fixture scenarios exercise these boundaries.
Exact new Installer blob f19bca35799d1b7402153fccde7c0e74f6fbb18f is registered
in the existing inert-push and RUC catalog observers after graph review: same
jobs, signing, steps, triggers, permissions and dependencies; only the bounded
promotion body changes. Existing profiles remain intact, unknown blobs stay
rejected. Full fixture coverage adds the new signed graph to positive and
missing/foreign/failed/duplicate signer and inert-inventory cases.

## Validation and release boundary

Prior #1126 native Draft/Vitest 48164794270 passed on exact donor head; it does
not qualify this combined .594 tree. Local focused REUSE, full build parity,
RUC Python and promotion shell checks are rerun for this candidate. New combined
native Draft, required 25-job A/B and full Source gates must pass before the
existing bot/ZIP/Installer/signing/Worker/Pages/Stable/catalog path. No human
or CI check is replaced by local fixtures. Native outcomes stay pending until
observed. #526/#983/#541 retain their broader scopes. Parallel specialist drafts
#922/#1043 remain untouched. No new paid service, privilege or second train.

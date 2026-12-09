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


## Post-merge bootstrap recovery: evidence and prevention

#1127 at 2af3d7b5865f578ad38a7c08a869f49b3329ec8c passed native
Draft48167459572, RUC Fast48167459703, complete 25-job A/B48167459552
and Source48172124399. Bot48174812784 controlled merge bcfdd82d4617825fab374be67ff37f376abbc47c
and ZIP61d7e0d38b95abf0203043420be977990a1270c7. Its dispatcher was correctly
loaded from old protected workflow SHA6ffbf2b6658aca37dd6b76dad1d35375cb65816c;
the new f19bca35799d1b7402153fccde7c0e74f6fbb18f profile was not installed there.
The original claim remains 8daa4eda714cc539cc2e88fdfbf52bf7a4b133f0; final fence
halted before POST, after intent was recorded. No claim was deleted or refunded.

The explicitly documented existing manual Installer input was used once, bound
to exact ZIP61d7e0d38b95abf0203043420be977990a1270c7 (48176295501). Existing
Self-Heal produced attempt2. Both failed at active Pages baseline authentication,
before signing/build reuse, installation commit or deployment. Current canonical
RUC variable was observed in the actual native Core environment. The unchanged
read-only failed-release assessor observes PREDEPLOY_FAILURE_CONFIRMED on full
native inventories for both attempts. This diagnostic grants no merge/release
authority; the existing trusted guard must independently audit the new Recovery.

The .593 deployment log points at actual original attempt3 Pages job147826191605.
GitHub's later attempt4 retained copies have new job IDs and attempt labels; these
are NOT new product executions. The run remains failure because Pages2 failed,
even though original Pages3 and the later finalizer/catalogue succeeded. Existing
historical resolver correctly refuses unknown failed historical attempts.

The repair qualifies only this exact already-published .593 tuple. Every original
product gate, independent signing and all ten executing consumer receipts stay
bound to attempt3. Only finalizer147831854934 and catalogue147832013968 are taken
from attempt4. Whole inventories, exact known installer profile, original job,
Release App-authored stable commit, tag and release474362571 are required. The
original digest-checked archive and all existing live public-byte checks remain
mandatory; historical and current evidence is reread after actual public proof.
No failed overall run becomes success; no broad mixed-attempt policy is added.
The exception is inert for every other stable/package/run/job/attempt tuple.
Selected real native REST fields form a regression fixture only, never operational
authority. Existing unknown-history and archive/public-byte negative checks stay.

The premerge guard additionally authenticates the candidate's exact Git-tree path
and installed profile twice before any merge/claim. It never loads candidate code
or trusts a profile added in the same candidate. Workflow changes must first have
their exact blob registered in a separate normally promoted release. This moves
unknown-profile failure before merge, preserving the trusted-code boundary.

All required Source and Installer gates must run fresh for the Recovery head.
No new workflow, permissions, ruleset, secret, or paid service is introduced.


Local independent public-byte observation: original Pages artifact16220327059
(`github-pages-48102005731-3`, 508762949 bytes) downloaded through the existing
GitHub connection. SHA256 55bb27dc5d4f1e2af0f9cc8e8ee7bb63400bdff5c423f280c897a8f1b7933fcf
matches the native immutable artifact digest. The unchanged public_pages_match
routine compared all required and optional proof files with https://www.midwx.app
and returned True. Direct public REST job147826191605 is byte-equivalent as a
JSON object to its complete original attempt3 inventory entry. This local
observation is not hosted signing, Source admission, or release authority.

Admission limitation remains explicit: the installed premerge A/B adapter
requires snapshot.stableSha == snapshot.scope.baseSha before classifying any
paths. Its current SNAPSHOT guard therefore still blocks a Main!=Stable recovery,
even when the older read-only failed-release audit says eligibleForReview. No
normal Ready/merge authorization is inferred from that diagnostic. A verified
existing owner-maintenance recovery must preserve this boundary and all genuine
new Source/A-B/Installer gates; do not loop the failed bot or reset a claim.

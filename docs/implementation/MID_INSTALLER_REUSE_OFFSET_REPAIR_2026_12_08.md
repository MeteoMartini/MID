# Installer REST timestamp compatibility repair — LC 2.10

## Verified baseline and scope

Promoted Stable is v0.9.85.592 at
`6fab9e78f5fe52c278c6946ced30b0177418d6f2`.
Main is the .593 package commit
`ee4c0c7f98c992f6e720954711c689ea31c97986`, whose sole parent is
`49b10a69cd32fe4b566a1521d5734297c8342ebc` (source merge #1125).
The repair starts from that exact source merge; all RainViewer and browser-shard
changes are retained. The generated ZIP stays only on the failed Main lineage.
No version reservation, version-mirror edit, workflow or permission change.

Primary donor: #526 comment 7525168202. All four original blob pins and all ten
patch hunks were verified against the repository. The alternative missing-metadata
reobservation patch in comment 7525373147 remains deferred and is not included.

## Defect and evidence limits

Installer 48102005731 attempts 1 and 2 failed before signing with
`MID_INSTALLER_REUSE_CORE_STEP`. The second signer was job 147622126746;
its preceding Core/build job 147621465946 succeeded. Both failures stopped before
deployment. The original failing API response was not retained. Later native
step/artifact inventories pass the original validator when replayed with an
explicitly simulated in-progress run envelope. This does not make the failed
native run successful and does not establish historical root cause.

GitHub documents REST step timestamps with offsets, for example
`2020-01-20T09:42:40.000-08:00`:
https://docs.github.com/en/rest/actions/workflow-jobs?apiVersion=2026-03-10
The previous UTC-only adapter rejects this legitimate representation. Equivalent
offset representations reproduce rejection; canonical UTC conversion fixes that
specific compatibility defect. More precise fixed diagnostics are included so a
future failure identifies missing/duplicate step, number, result, time or ordering
and its fixed contract slot without exposing raw metadata.

## Implementation

Strictly parse native REST timestamps, reject invalid calendar dates, unknown
offset -00:00, malformed precision and out-of-range years/offsets. Convert to UTC
while preserving seconds versus explicit milliseconds. Apply only at native
producer, signer and promoted-payload metadata boundaries. Signed internal
evidence remains strict canonical UTC. Repository/run/attempt/source, success,
chronology, digest, signature, artifact identity and size gates remain mandatory.
No inference of success from missing metadata, no new retry or alternate build.

## Validation

Local Node v24.22.3: focused real repository suites
`node --test tools/ci/installer-build-reuse.test.mjs tools/ci/installer-reuse-native.test.mjs`
passed 177/177. They include actual CLI capture/seal/attest/consume using controlled
GET/archive/signature fixtures; this is not genuine hosted signing or deployment.
The complete registered build-parity suite must also pass; native exact-head
Draft, Source, 25-job A/B, signing, consumer, Installer, affected Worker/Pages,
Stable and catalogue remain unverified until their actual results are recorded.

## Recovery admission gap — separate from timestamp correctness

There is a bootstrap deadlock on the existing promoted pipeline:

* The read-only A/B base job requires Main=Stable before any build.
* The trusted premerge A/B admission likewise requires the promoted baseline.
* Predecessor closure requires successful Installer/finalizer/catalogue.
* The independent protected recovery root handles its pinned pre-merge bot
  failure, requires Main=Stable, and does not handle this failed post-merge
  Installer. Ruleset 28641040 prohibits updates except its existing owner actor.
* The older failed-release diagnostic does not classify an isolated signer
  failure as a Core/Heavy failure; broadening its regex alone cannot authorize
  the missing native A/B, claim, signing or release admission.

Therefore this patch cannot repair the already immutable failed Installer by
rerunning it. A new approved recovery admission must first be reviewed and
natively installed through the existing owner-controlled maintenance boundary.
It must bind the exact failed source/package/Stable, all attempts and absence of
deployment, original successful Source and reviews, secured repair tree, fresh
complete A/B and Source, one immutable recovery reservation and repeated ref
fences. Then the existing SHA-bound bot/ZIP/Installer/signing/consumer/deployment/
promotion chain must run. It must not substitute old tests, disable reuse
authentication, silently change a signature identity, delete a claim, move
Stable by hand, or run the unmodified failed package a third time.

No such operational recovery is claimed by this Draft. Existing #526 and #983
remain open. Preserve #922 and #1043 preparation branches; no successor label
or competing productive release while this repair is held.

## LC 2.10 continuation: exact approved rerun and native RUC failure

The user explicitly approved one full rerun of Installer 48102005731 at the
unchanged package SHA, including all jobs, signing, deployments and promotion
only after all gates pass. Attempt 3 successfully completed Prepare/Core,
signing, all four Core and all six Heavy jobs. It reached Pages publication;
this is not yet a successful Stable release or acceptance of this patch.
No protected recovery-root or ruleset change was needed for that rerun.

Pages job 147819210497 then failed in the full RUC snapshot restore before
upload/deployment: Python `http.client.RemoteDisconnected` after a redirect
escaped the existing bounded network retry. This is a separate, natively
established transport cause. The existing retry now also handles precisely that
exception, with unchanged retry count, delays, worker cap, immutable object
SHA/size validation and atomic snapshot replacement. Malformed protocol errors
still stop immediately. New tests failed on the original code with the actual
exception, then passed after the single exception-list change; open/read
recovery and bounded exhaustion are covered in the existing registered suite.
No additional manual Installer rerun is authorized by this change.

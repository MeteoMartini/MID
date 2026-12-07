# Installer ReUSE: bounded read recovery and safe diagnostics

## Evidence and scope

The original .581 Installer run 47715849736, attempt 1, package
`c9b173370ad94a061485ff8161bb7f86fb9031f9`, failed in job 146292379293
(heavy-unified-map 3/3), before its regressions. Its only adapter diagnostic was
`MID_INSTALLER_REUSE_UNVERIFIED`. The inner cause cannot be reconstructed from
that log. Nine other consumers accepted the signed build. Do not label this an
established signature, API, artifact, or meteorological failure.

The existing attempt-2 recovery was already running when LW 1.13 took over.
It passed all ten consumer signature checks, four Core and six Heavy jobs.
These observations support recovery of that run, not proof of the old cause or
native acceptance of this new patch.

## Change

The existing protected adapter now uses one bounded GET helper. Its host,
repository, method and endpoint shapes are fixed to run/attempt/job/artifact
reads. Each call has at most three executions, a 30-second execution timeout,
and delays of 1 and 3 seconds. Only explicit HTTP 502/503/504 or narrowly
recognized transport resets/timeouts qualify. Permanent/authorization/rate-limit
errors, HTTP 500, ambiguous statuses, unknown failures and malformed JSON stop.
The helper never mutates a GitHub object or retries an entire release.

Online signature verification executes once, with the original pinned identity
arguments. A verifier subprocess failure receives a safe signature-phase error;
signature failures do not enter retry. Existing source/attempt/chronology,
inventory, digest, signature, expiration, producer readback and payload
activation validators are unchanged and remain mandatory after every read.
Input mismatch can require the existing full independent build only after
authentication; it cannot bypass authentication.

Diagnostics contain fixed phase/reason codes and retry counters. They never
print subprocess stdout/stderr, response bodies, URLs, credentials or command
text. Capture, seal, attest, consumer local I/O, input preparation, signature
execution/JSON and payload activation have distinct safe phase errors.

## Validation and release boundary

`node --test tools/ci/installer-reuse-native.test.mjs`: 29/29 pass on local
Node v24.22.3. The existing required parity regression already imports this test
file. Tests execute the real adapter CLI against isolated Git/NPM/GET-only
fixtures, including synthetic signature output; they are not real Sigstore,
hosted Node 22, A/B, Pages, physical iOS or production acceptance.

Coverage includes transient API/artifact recovery, exactly three exhausted
reads, permanent/unknown/malformed responses, no arbitrary/mutating endpoint,
signature rejection without retry, safe diagnostics, foreign source after
retry, and corrupted payload after retry. All previous negative cases remain.

OpenRouter request `mid-lw113-reuse-read-review-20261207-01` returned
`OUTCOME_UNKNOWN` (HTTP 200, no delivered review/generation receipt), unchanged
on read-only reconciliation. No repeat inference or external approval is claimed.

This patch follows #526 and #983; neither broad issue is closed by local tests.
Release target .582 starts from freshly promoted .581, Main=Stable
`175506cfcd8d8313eb9b89a09e33cc91dc6508c4`; Installer 47715849736/2,
Pages and finalizer completed successfully. The existing native Draft/Source/A-B/Installer/Worker/Pages/Stable
gates remain required. No workflow, signing identity, permissions, budgets,
mandatory tests or product weather behavior changes.

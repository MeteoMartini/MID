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

## Additional release-blocking map regression

At HEAD `b6a1657d955a3a63d69e979221b4e9752f948281`, Source47756985790
passed completely. A/B47756515197 passed both builds, payload/input parity and
19 of 20 regression arms; b/map-2 job146421927925 failed the original exact
source-validity assertion at 1440/light/classic: expected1796618580, actual
1796619600. The execution metadata timestamps differed explicitly; full artifact
byte identity was never established. The candidate returned to Draft, without
an infrastructure retry or release.

A local fixture held the real initial MapLibre moveend until after the first
manual time selection and delayed the ensuing metadata read. On unchanged
production code this deterministically reproduced the same 17-minute switch.
DOM states show the requested observation present and selected, then removed
from the available catalogue while its requested timestamp remains stored and
the existing missing-source message is displayed. The initial center50.82/7.14
was rounded to50.8/7.15, changing metadata ownership despite no user pan. The
first native log did not contain viewport tracing; the controlled reproduction
establishes this concrete production defect rather than reconstructing an
unlogged historical event order.

The product correction preserves the exact place for a center that matches it
within floating-point tolerance (1e-8 degrees, also across the antimeridian).
Actual pans retain the existing rounding and location-specific source checks.
No previous-location data is admitted for a genuinely different location.
The existing registered map regression tests the actual pure helper for exact
centering, floating-point round-off, antimeridian identity and real pans.
Its real browser fixture delivers the delayed moveend in1440/light/classic;
all original time/range assertions remain strict, with bounded diagnostic
snapshots on failure. No viewport, theme, source, NoData or memory case is removed.

Local TypeScript build and registered map contract checks pass. The local
Playwright1.56.1/Chromium141 headless-shell pilot reproduces the failure before
the fix and passes the390/light/next and1440/light/classic functional cases
afterward; the separate20-cycle case also passes (heap delta+2.82%, nodes-14,
listeners0, documents0; synthetic post-GC observation, not a leak or field-CWV
verdict). The negative reproduction log SHA256 is
`69cf3558629e73d78849d0aa5f401a45847ea1a89669dab9f1a4295eef3207af`. Node24.22.3
and local Chromium results are not hosted Node22, physical iOS or VoiceOver
acceptance. All combined native gates must run again at the actual new HEAD.

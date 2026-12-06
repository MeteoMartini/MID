# MID .575 successor attestation recheck: exact invocation binding

## Observed native failure

Canonical released Main=Stable remains .574, aaaa389823b8c92e7c7a8f5ac82b2d7badb88b0a. Candidate #1101 parent f12fc2ab5f2198b43b39d1ab6b43d84db1c25f37 had native Draft/SHA/RUC success and full A/B47618254047 success (25/25 jobs, 2218 actual regression executions). Its sole queue enrollment was read back before the one explicitly authorized producer recheck.

Original qualification47568464895 attempt1 completed successfully with NO_QUEUED_SUCCESSOR. The one bounded recheck used producer145825568361 through the existing GitHub single-job rerun endpoint, preserving the original genuine workflow_run event and rerunning all dependent verifiers. Attempt2: producer145990856883 and independent Source signature145991527904 success; independent A/B signature145991527930 failed MID_PROTECTED_AB_SIGNATURE; controller145991972072 skipped. Exact successor claim remained native HTTP404 and #1101 stayed Draft. No further retry, direct Ready or release was performed from this failed chain. Queue enrollment was removed pending corrected-head qualification.

## Evidence and defect

- Original A/B attestation [76917188](https://github.com/MeteoMartini/MID/attestations/76917188), original producer log145825568361: subject sha256:3b91754c8773b4d84aaabd84a43d9b3242b80d0abd5a15f62356f776aa53f340.
- Recheck attestation [77026716](https://github.com/MeteoMartini/MID/attestations/77026716), producer145990856883: identical subject bytes/digest.
- Both native GitHub attestation pages independently show the protected workflow at refs/heads/main, Source/Build Config/Build Signer digest aaaa389..., repo1305110795, owner75040651, workflow_run, github-hosted. Their authenticated Runner Invocation URIs bind respectively to https://github.com/MeteoMartini/MID/actions/runs/47568464895/attempts/1 and /attempts/2.
- The old consumer first rebuilt the complete independent report and compared the downloaded subject bytes, then ran gh attestation verify with existing exact signer/source/ref and deny-self-hosted flags. The typed failure follows that command's zero exit and JSON parse. It then accepts only verified.length===1. Multiple valid attestations of immutable bytes therefore fail this local assertion even when the cryptographic command succeeds.
- The old failure path did not retain the raw gh result array; do not invent its exact length or claim a separately repeated native CLI read. The native equal-digest attestations and deterministic cardinality rejection are recorded separately from that limitation.

## Correction and invariant

The online gh verification command and its flags remain unchanged. Every result must retain the exact subject SHA256, repository URI/ID, protected source SHA/ref, authenticated issuer, signer/config URI and digest, workflow_run trigger, github-hosted environment and nonempty verified timestamps. A bounded list of historical valid attestations is allowed only with exactly ONE certified runInvocationURI matching the current native GITHUB_RUN_ID and GITHUB_RUN_ATTEMPT. No latest-green search, old-only substitution, missing/foreign invocation or duplicate current match is accepted. Missing runtime identity and malformed/oversized results fail closed.

The caller passes the native run and attempt explicitly and emits a typed signature-verification receipt only after the actual online check succeeds. No API scope, signing authority, trigger, rule, Source/Installer/Worker/Pages gate, credential handling, subject bytes or artifact/test reuse policy changes. This is a more precise authenticated-origin check, not acceptance of an arbitrary additional signature. The existing original digest/ref/timestamp negative cases are retained and extended.

Reference for the authenticated certificate field: [Sigstore Go VerificationResult](https://github.com/sigstore/sigstore-go/blob/main/docs/verification.md), signature.certificate.runInvocationURI. Browser evidence is the two original GitHub pages, not an external model review.

## Qualification and bootstrap boundary

Local focused extraction of the actual registered test cases: 17 Node24.22.3 tests passed; synthetic verification-result fixtures test parser policy only and are NOT native cryptographic or end-to-end activation proof. The full registered scripts/test-build-parity-0985377.mjs remains mandatory in normal native QA. The corrected SHA needs new combined Draft, full A/B and ordinary Source/Bot/Installer/affected deployment/Stable gates. Prior successful candidate results are historical, not transferable to a changed head.

Attempt2 remains a real failure; do not rerun it unchanged or refund/replace a claim. A correction can enter the ordinary authorized source-first path only after its own required qualification; manual Source entry is not a successful automatic successor activation and must never be reported as one. The next genuine protected promotion and a qualified current successor must establish fresh native signature/claim/Ready/Source-start evidence before the automation is declared operational.

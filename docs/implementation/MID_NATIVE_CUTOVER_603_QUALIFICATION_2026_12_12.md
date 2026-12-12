# Final native cutover candidate on promoted .603 — protected production gates pending

Base/Main/Stable: `b8d6fc27364fdc86dbec6d560ab727e1ff4394f0`. The proposed .604 target is not a version reservation or permission to queue. This Draft is the single native successor preparation. No native production activation has occurred.

## Original protected evidence

Postpromotion run `48951959632/1` completed SUCCESS with all four original jobs. Source signer `150561055500`, independent A/B consumer `150561879264`, Source verifier `150561879318`, successor controller `150562514316` all SUCCESS. Source `48948013037/1`, A/B `48948013071/1` 25/25, production Installer `48950367252/1`, Source merge `2652c10b57c0de1e995878837b59a53fb1d3564e`, legacy package `ad4af2b6fa83aff88d154a88a02f59b92f180549`.

Q3f: `PRODUCTION_GIT_PAYLOAD_PARITY_OBSERVED`, productionProfileMatched/preparedParity/payloadParity true, no input/payload/identity differences. 150 payload files, 13635960 bytes; assetsSha256 `6a9f831da09f18c8d93e321cce50108ccf60028dffd99c980af5d96dbbd6e655`. Actual merge tree `6478ecf6b95fb65a548fe3cf25dbdd9edd67e8de`; projection `mid.prebuild-source.v1`, 4365 source paths, 53387693 bytes, inventory `daac302a9f0cc486d85ea03494bcab06842c8b7f91269235f0e92496e84f8d23`. Different source identities remain explicit. This diagnostic result does not authorize release/reuse.

Q3g: authenticated historical bridge `HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS`, bootstrapReadbackVerified true. Original legacy claim `adf615ff3d7f1a37d04f0d520f4c04e0dab2a0059aa67596f645589c176aea49`, canonical merge slot `2718a62e1eef64795fa1724440f7963b0e4f58d26bb17e1d9c7bc34d443ede38`; claim commit `ef45c48b9dd4d758af1abd574a27a301b1e70003`, Source claim `78bfdb9c70ff11907138cc2bb018e0f2218433ba`. legacyReceiptMatched and originalReceiptDownloaded false by the existing GET-only host design. This proves authenticated historical non-replay observation, not a new native reservation, receipt, signature or publisher acceptance. Controller reported `NO_QUEUED_SUCCESSOR`, not native successor activation.

## Proposed profile and mandatory admission boundary

All three proposed operative Installer mirrors are byte-identical to the .603 registered staged blob `be39a205c29eef23481544b38c9b2534be924955`; the proposed merge-bound policy selects git-tree-v2. Production .603 remains legacy until the candidate passes all binding prerequisites and the protected chain actually promotes it. Existing typed runtime, registry contracts, Legacy readers, historical archives and strict gates are preserved.

This is the final cutover candidate authorized by the owner after exact-HEAD prequalification, rather than a further Legacy bootstrap. The explicit one-time Owner-Ready exception is recorded in PR comment 7649478615; it replaces only the defective late-Ready recheck. It does not declare native production qualification, waive a review, or waive any Source/claim/signer/consumer/deployment/promotion requirement. Local tests must never be treated as productive native evidence. In particular legacy-only diagnostic classifiers in `failed-release-evidence.mjs`, `post-install-recovery-evidence.mjs` and the protected recovery-root controller must not be fed native merge SHAs as package identities. Independently validate the applicable native recovery path before release; any unsupported state stays HOLD without redispatch or refunded claim.

After actual native promotion update the existing central migration status, normative references and the three existing automation prompts according to the existing cutover handoff; preserve their schedules/roles and historical evidence. #526 remains open until all contractual acceptance including natural-release measurements is complete.


## Native recovery observation component

The candidate adds `tools/ci/native-installer-observation.mjs`, an explicit GET-only observation entry point. Input `MID_NATIVE_INSTALLER_OBSERVATION` contains exactly `identity`, `branch`, `receipt` and absolute `sourceRoot` pointing to the verified original merge checkout. Existing read credentials are consumed only through the exact GitHub GET allowlist, with the original 42-request ceiling. The helper independently recomputes the complete raw Git projection and uses the original signed immutable claim validator, exact v2 receipt, full Installer run/job inventory and repeated readback. Its merge/installed/promoted-ref stages are tracking only: no dispatch, reservation, rerun, claim refund, signing, gate or catalogue acceptance. Legacy observation remains separate.

Ten focused regression tests include original claim parsing, raw Git objects, wrong receipt/claim/profile/run/attempt/inventory, post-read drift and repeated observation of an actual failed-run fixture without replay. Fixtures are not protected production evidence. The registered staged and all three candidate Installer mirrors remain exactly `be39a205c29eef23481544b38c9b2534be924955`.

## Concrete protected late-successor connection hold

The completed original .603 controller `150562514316` reported `NO_QUEUED_SUCCESSOR`. The promoted late-enrollment contract requires the original first producer (`attest_source`, job `150561055500`) and fresh dependent signature/A/B verifiers, as enforced by `planSuccessorRecheck` and `successor-recheck-native.mjs`. It forbids controller-only reruns. However the same promoted .603 `promotion-probe-intent.mjs` selects its nominated .603 automatic Q3f/Q3g plan only on run attempt 1 and rejects attempt 2. A deterministic call to the original pure selector with the actual .603 context confirms `MID_NATIVE_PROBE_INTENT_UNVERIFIED` at attempt 2. This was not an actual recheck or protected host execution.

The owner explicitly approved the requested one-time existing Owner-Ready route for #1164 instead of this defective automatic Ready recheck, and it was performed once after full exact-HEAD Draft QA. No producer replay, forged freshness, direct Main/Stable write or review approval was used. All other protected gates remain binding. A candidate-only change cannot change the old code loaded on unchanged .603 Stable; the historical defect is preserved here for provenance, not as a current prohibition on the owner-authorized Source gate.


## Final cutover admission and retained production gates

The native transport policy is deliberate in this final integration release. Owner approval authorizes execution of the protected candidate, not an assertion that the first native production run already succeeded. The original .603 production reference, genuine Q3f direct-Git profile/payload parity, historical Q3g non-replay observation, exact registered be39 Installer, typed adapter tests and exact-HEAD independent A/B are distinct evidence; none is relabeled as a completed native production signature or reservation.

The existing graph enforces the remaining checks at their real execution boundary: full Source/reviews/A-B before the immutable Source reservation and conditional merge; exact merge/tree/projection and publisher/ref fences before the single native dispatch; actual native capture/seal, independent GitHub/Sigstore signer and ten independent consumers with full regressions before the install commit or any Worker/Pages publication; required Worker/Pages/data checks before Stable promotion and the verified catalogue. The actual native claims, receipt, inventories, signatures, consumers, event/tree/projection and final promotion must subsequently be read back from original runs. A failure stays HOLD/recovery, never an implicit Legacy fallback or a second dispatch. #526 is not closed by successful candidate tests or owner approval.

The Source server-package precheck remains unchanged in both modes. It is separate from the post-merge choice of actual release transport; only the obligatory source-ZIP commit is replaced. No Source packaging or quality gate is skipped.

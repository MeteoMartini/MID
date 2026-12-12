# Native cutover candidate on promoted .603 — qualification only

Base/Main/Stable: `b8d6fc27364fdc86dbec6d560ab727e1ff4394f0`. The proposed .604 target is not a version reservation or permission to queue. This Draft is the single native successor preparation. No native production activation has occurred.

## Original protected evidence

Postpromotion run `48951959632/1` completed SUCCESS with all four original jobs. Source signer `150561055500`, independent A/B consumer `150561879264`, Source verifier `150561879318`, successor controller `150562514316` all SUCCESS. Source `48948013037/1`, A/B `48948013071/1` 25/25, production Installer `48950367252/1`, Source merge `2652c10b57c0de1e995878837b59a53fb1d3564e`, legacy package `ad4af2b6fa83aff88d154a88a02f59b92f180549`.

Q3f: `PRODUCTION_GIT_PAYLOAD_PARITY_OBSERVED`, productionProfileMatched/preparedParity/payloadParity true, no input/payload/identity differences. 150 payload files, 13635960 bytes; assetsSha256 `6a9f831da09f18c8d93e321cce50108ccf60028dffd99c980af5d96dbbd6e655`. Actual merge tree `6478ecf6b95fb65a548fe3cf25dbdd9edd67e8de`; projection `mid.prebuild-source.v1`, 4365 source paths, 53387693 bytes, inventory `daac302a9f0cc486d85ea03494bcab06842c8b7f91269235f0e92496e84f8d23`. Different source identities remain explicit. This diagnostic result does not authorize release/reuse.

Q3g: authenticated historical bridge `HOLD_ALREADY_DISPATCHED_ACROSS_TRANSPORTS`, bootstrapReadbackVerified true. Original legacy claim `adf615ff3d7f1a37d04f0d520f4c04e0dab2a0059aa67596f645589c176aea49`, canonical merge slot `2718a62e1eef64795fa1724440f7963b0e4f58d26bb17e1d9c7bc34d443ede38`; claim commit `ef45c48b9dd4d758af1abd574a27a301b1e70003`, Source claim `78bfdb9c70ff11907138cc2bb018e0f2218433ba`. legacyReceiptMatched and originalReceiptDownloaded false by the existing GET-only host design. This proves authenticated historical non-replay observation, not a new native reservation, receipt, signature or publisher acceptance. Controller reported `NO_QUEUED_SUCCESSOR`, not native successor activation.

## Proposed profile and mandatory admission boundary

All three proposed operative Installer mirrors are byte-identical to the .603 registered staged blob `be39a205c29eef23481544b38c9b2534be924955`; the proposed merge-bound policy selects git-tree-v2. Production .603 remains legacy until the candidate passes all binding prerequisites and the protected chain actually promotes it. Existing typed runtime, registry contracts, Legacy readers, historical archives and strict gates are preserved.

Do not mark Ready, add a queue label, or treat local tests as productive native evidence. Before activation, complete genuine native signer/consumer/Sigstore, shared reservation and legacy publisher exclusion, complete inventory/readback, native recovery and A/B/Q1–Q4 acceptance. In particular legacy-only diagnostic classifiers in `failed-release-evidence.mjs`, `post-install-recovery-evidence.mjs` and the protected recovery-root controller must not be fed native merge SHAs as package identities. Independently validate the applicable native recovery path before release; any unsupported state stays HOLD without redispatch or refunded claim.

After actual native promotion update the existing central migration status, normative references and the three existing automation prompts according to the existing cutover handoff; preserve their schedules/roles and historical evidence. #526 remains open until all contractual acceptance including natural-release measurements is complete.

# LW 1.11: scoped Installer signature review

Baseline: main=mid-stable 43b22c3f9dca35478e48d87cfa7bcb2db9811ffa, v0.9.85.572. The original signer47533368406 and both independent consumers succeeded; productive reuse remains disabled.

This review-only patch targets the unfinished local .573 consumer, not released code. It was captured without modifying the parallel writer's worktree. The exact input/result blob identities are in MID_LW111_SIGNATURE_REVIEW.json. Apply only after revalidating these identities, or independently rebase and test; do not overwrite intervening work.

The patch requires the issuer-bound certificate's exact workflow, source digest, protected ref, hosted runner, dispatch trigger and run/attempt invocation URI. The predicate invocation is only an additional consistency check. Every verified timestamp must have a valid HTTPS authority URI, nonempty type and canonical time in the subject's validity window, with explicit second-precision handling. Cryptographic trust still requires successful online gh attestation verify; synthetic JSON fixtures alone never prove a real attack or a live verified signature.

Actual qualification: Node24.22.3 original88/88 tests; scoped correction112/112. Node22.23.5 corrected112/112; then selectively reapplied onto the parallel owner's fresh additional cases, 138/138, no failures or skips. This count includes the owner's 26 additional tests and is not an independent full pipeline qualification. No native Installer, signing, A/B or deployment ran for this patch.

Original field shape independently read from ci/github/ab-system-image-attestation.json on the exact baseline; this historical image record is not an Installer reuse attestation. Primary semantics: https://cli.github.com/manual/gh_attestation_verify#additional-policy-enforcement . Certificate and verified timestamps are issuer/log evidence; predicate content is workflow-controlled.

Remaining integration: the existing owner must import the scoped correction, expose native signer-step/upload chronology to the consumer, verify it against the actual signed invocation/time, run the complete adapter with real archive bytes and bounded GET-only mocked transport, then complete fresh combined native QA and the established release path. No second consumer, publisher, Ready transition or source-release train is introduced. This review-only branch has no release target or application version bump.

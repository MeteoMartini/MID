# MID .565 bootstrap and acceptance

## Verified base and candidate

The released base is v0.9.85.564, a222be52e4defa95a8c84d4aeb69d798235b9d1e. PR #1090 is the single .565 integration candidate. All checks must refer to its final head, not an earlier passing draft.

## Recovery implementation

`node tools/ci/mid-installer-dispatch.mjs --observe` reads the explicit JSON manifest in MID_INSTALLER_OBSERVATION and uses the existing GH_TOKEN for GET requests only. The manifest contains scope, sourceRunId, publisherRunId, publisherAttempt, sourceHead, branch and claimCommitSha, plus an optional originalReceipt.

Observation independently revalidates the live immutable claim policy, exact package-global claim ref, claim commit parent, bounded canonical claim bytes and Git blob hash, owner and scope. It then verifies the merged PR, successful Source run, original Publisher identity, merge/package lineage, exact workflow and complete singleton installer inventory. A separate detail GET must agree with the inventory. Policy and claim ref are checked again before returning.

Its result is OBSERVED_INSTALLER_RUN_ONLY with releaseAuthorized=false, replayAuthorized=false and receiptOriginalVerified=false. A supplied receipt must match every expected field; matching supplied bytes do not themselves prove authenticated original receipt provenance. Empty, duplicate, partial, missing, foreign, inaccessible or conflicting evidence holds. There are no claim/ref mutations, dispatches, refunds, write retries or scheduled polls in this path.

Local Node tests exercise this path through the actual streamed HTTP adapter, including positive observation and missing claim, damaged claim bytes, source failure, empty/duplicate inventory, foreign SHA/attempt, HTTP429 and receipt conflict. These are synthetic HTTP fixtures, not a protected live dispatch or actual GitHub artifact-retention proof.

## Receipt retention

A validated original dispatch receipt is written create-only to a private run/attempt-bound file before its first Run readback and logged separately from stdout. The existing Publisher uploads that file with 30-day artifact retention, including after a later step failure. Runner loss before upload remains possible. GET-only observation supplies execution identity recovery without asserting original HTTP response durability or unlimited retention.

## Bootstrap and native acceptance

The .564 Publisher checks out its own protected epoch and therefore cannot run the candidate dispatcher. Before Ready, verify the existing manual installer capability and a single-owner recovery procedure for the eventual exact package SHA. The candidate must first pass the full Source gate and the existing bot alone must merge and create the ZIP. Inspect actual effects before any recovery. A terminal pre-dispatch failure is not permission to replay an uncertain POST.

Re-read main/stable/package/source/publisher/claim and every installer inventory immediately before the single explicitly authorized SHA-bound installer start. Hold on uncertainty. Do not execute candidate code under a forged protected identity, shorten package.json to evade the old limit, or manually promote Stable.

Require native Core4/Heavy6/build/iOS/Worker/Pages/finalizer/catalog checks, Stable promotion and fresh signature/A-B consumer verification for this exact release. The corrected protected Dispatcher first becomes available for subsequent releases after .565 promotion. Use the next legitimate product integration to qualify that live automatic path; do not make a release solely for a success badge.

## Queue race and completion record

Detail/list queue-label consistency is checked before activation. GitHub Ready is not an atomic compare-and-swap on labels; subsequent Source and merge-time controls remain mandatory. Record full head/merge/package/stable SHAs, run/attempt/job IDs, artifact IDs/hashes and signature/consumer output. Keep false and skipped evidence fields explicit. Do not close related issues without satisfying their actual scope.

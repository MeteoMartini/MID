# MID .565 bootstrap and acceptance

This document records the remaining work for PR #1090. It grants no permissions and relaxes no release gate.

## Verified starting point

Main and mid-stable: a222be52e4defa95a8c84d4aeb69d798235b9d1e (.564). Candidate before this documentation commit: 9fa09652fdbcb6b9c6328bf59523d35943c5cd03. SHA run 47283331891 and Unit run 47283331940 succeeded. These checks are not a full release qualification.

## Required execution order

1. Complete native adapter/claim transport fixtures, including separate 30/12/12 request limits, uncertain POST, delayed receipt, sink failure, host/content/stream errors and no replay after any uncertain mutation.
2. Qualify GET-only recovery against the existing protected recovery controller. Require immutable claim/owner/scope and source/publisher/package lineage. Independently validate a complete singleton installer inventory and its run details. Missing original receipt must remain receiptOriginalVerified=false; observed execution never authorizes another POST.
3. Keep the existing guarded bootstrap explicit: the .564 publisher checks out its own protected epoch and therefore cannot execute the corrected candidate adapter. Before Ready, verify the existing manual installer capability and a single-owner recovery procedure for the eventual exact package SHA. Do not execute candidate code under the protected publisher identity or shrink package.json to evade the old limit.
4. After qualification, enter the normal Source-PR Gate. Let the existing bot merge and produce the ZIP. Inspect actual effects before any recovery. For a terminal pre-dispatch failure, re-read exact main/stable/package/source/publisher/claim and all installer inventories immediately before the single explicitly authorized SHA-bound installer start. Any ambiguity holds; do not retry an uncertain start.
5. Require all native installer Core/Heavy/build/iOS/Worker/Pages/finalizer/catalog gates and stable promotion. Then verify fresh native source signature and independent A/B consumer evidence for that exact promoted candidate. .564 evidence cannot substitute for .565 evidence.

## Receipt retention limits

The candidate writes a create-only private file and schedules an artifact upload with 30-day retention. Runner loss before upload remains possible. GET-only reconciliation can recover observed execution identity, not the original HTTP response. No unlimited retention or crash-proof original receipt guarantee is claimed.

## Queue race

Detail/list label consistency is checked before activation. GitHub Ready is not an atomic compare-and-swap on labels; the Source gate and merge-time controls remain required after activation. Do not claim the label fix closes the final check-to-mutation interval.

## Completion evidence

Record full candidate/merge/package/stable SHAs, run/attempt/job IDs, artifact IDs and hashes, signature/consumer output and any false or skipped evidence fields. Close related issues only after their actual requirements are satisfied. Performance tuning and batching follow successful recovery; do not create extra releases merely to collect timing samples.

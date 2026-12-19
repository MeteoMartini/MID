# Release-process follow-up on Stable .562

Base: c230bc6a0d512682eff46909f65504dd03ef575f. Shared input: 5a9fce0de88b47efdb4c6abbc7b2f5ea66db66fe; preserve its complete ancestry and specialist changes.

## Verified failure and correction
The complete local Node24.22.3 controller suite on the shared input produced 34 PASS / 1 FAIL: the one-shot pre-image transformer test read the already activated workflow and failed Consumer drift. It now consumes the original pre-activation fixture with its exact SHA256, preserving every assertion on job identity, deadlines, dependency installation and independent builds. Final complete suite:35 PASS /0 FAIL /0 SKIP. This is local evidence, not native CI or release authorization.

## Native signer evidence
Run47124821776 uploaded Source attestation75821018 and original observation artifact15731719061, but then failed MID_PROTECTED_AB_RUN_IDENTITY. Independent verifiers and consumers were skipped. Do not equate the earlier Source signature with full A/B/Installer signature acceptance. The shared candidate contains the narrow original-API PR association and actual Installer payload comparison from LC175/RC125; it needs full combined native qualification.

## Queue inventory (read-only, 3 December 2026)
| Run | Run list | Attempt1 | Attempt1 jobs | Current jobs |
|---|---|---|---|---|
|46925661135|queued|completed/success|16|0|
|43915331174|queued|queued/null|0|0|
|43915331254|queued|queued/null|0|0|
|43915331135|queued|queued/null|0|0|
|37655508130|queued|queued/null|0|0|
|35299003653|queued|queued/null|0|0|
|35298977776|queued|queued/null|0|0|
|31124900248|queued|completed/failure|2|0|

Six entries are still consistently queued with no native jobs. Two have terminal historical attempt1 evidence while the outer run remains queued and its current jobs list is empty. None is automatically classified as orphan-safe, cancelled or completed. No run was deleted or cancelled, no retry was dispatched, and no global Idle rule was relaxed. Explicit API inconsistencies remain a HOLD for consumers requiring complete idle evidence.

## Remaining mandatory acceptance
- Advanced ZIP/Stable observation implemented in this Draft: exact single-parent ZIP-only diff, original publisher attempt2 track-only, and for promotion an exact unique package-bound successful Installer plus all mandatory Core/Heavy/Worker/Pages/Finalizer/Catalogue gates. Main/Stable and publisher are reread before return. No claim/merge/rerun is issued by these GET-only helpers. Combined local suite36 PASS/0 FAIL/0 SKIP; native and live-chain acceptance still pending. Entry into a fresh recovery invocation after promotion remains blocked by original preflight; this change handles advancement during post-merge reconciliation only.
- A create-only immutable publisher continuation reservation is prepared in this Draft: repository/workflow/original run/attempt 1 determine one global key; the existing verified recovery record binds the source and owner approval. Claim collision/unknown response/readback drift fails closed, no claim deletion or reacquisition. Recheck exact merge, claim, policy and original run/attempt before the single rerun request; if delivery has already advanced, track only. Five isolated actual Node 22.16.0 tests on the exact new helper passed; full native controller/CI and live actor inventory still required. GitHub rerun-failed-jobs accepts a run ID, not a documented expected-attempt CAS; the reservation serializes only protocol participants. Native manual/API reruns outside the shared claim must not compete. No claim of global exclusion or protected root activation. No ruleset/permission change.
- Full native combined Source/Installer/Signer/independent Consumer chain remains required. Do not rerun historical signer code to relabel old results.
- Stage this shared candidate as Draft only. No competing Source release, owner-only root activation, production reuse or successor release follows from local tests.

## Installer dispatch identity (RC127 follow-up, candidate only)
- The package-global immutable claim (repo 1305110795, Installer 315863138, ZIP SHA) is independent of PR, version and publisher attempt. The protected workflow checks the exact source PR/run, publisher run, ZIP-only parent, merge, installer identity, empty complete inventory and main/Stable, acquires once, reads back protection and ref, then rechecks before one POST. Uses GitHub REST API 2026-03-10 HTTP 200 receipt and bounded GET on the exact returned ID. Unknown outcome remains HOLD; no reacquire, no repeated POST. Does not authorize release or replace Installer gates.
- Existing manual/push paths and earlier protected workflow snapshots are not serialized by this claim. The first release containing this code still executes the previously protected publisher; no ambiguous retry is authorized for that older publisher. No protected-root activation, no claim or dispatch exercised in production. Native tests and actual consumer-effect fencing remain open.

# Installer Run readback: observed halt and bounded preparation

## Native evidence (9 December 2026)
Promoted baseline .595: e6940b5e078dfaa53e3a38a35629331d7ef707ee.
PR #1134 at 2e25e409e3a04732cd220f4e5c0d65114fdf0d6a passed complete Source run 48321178897.
Publisher 48323773455 attempt 1 performed the controlled merge dfc322a3e73abbc76042f90f3a183d55a5b27fe6 and package-only ZIP commit 49ba072c6257c8bcbcef59527c722d8ad8dc3f93. Exactly one POST returned Installer 48324047385. The private create-only receipt and phase artifacts were uploaded. The immediate GET then halted with MID_INSTALL_DISPATCH_RUN_IDENTITY.

No field-level initial response was retained; the specific mismatch is UNKNOWN. Do not claim that a particular actor field was the proven root cause. Later independent live GETs using both supported API versions fully match the unchanged exact identity predicate. The 2026 response has all required fields; there is no evidence for broad API-version fallback.

The existing read-only observeInstallerDispatch function was executed against original native public records, immutable signed claim and claim policies. Result: OBSERVED_INSTALLER_RUN_ONLY, receiptMatched true, receiptOriginalVerified false, releaseAuthorized false, replayAuthorized false. The compared receipt came from the authenticated original job log, not an independently downloaded artifact; retain that distinction. No claim refund, POST, publisher re-run or second Installer was performed. Installer build/audit/iOS and independent signer had succeeded when this preparation was recorded; later gates/promotion must be read back separately.

## Proposed hardening (not yet promoted)
Keep the exact full acceptance predicate unchanged. Report only static failed predicate names, never response bodies or credentials. Within the EXISTING three-GET post-receipt budget, auxiliary head-repository/actor/triggering-actor/attempt metadata may become fully visible only if:
- exact run ID, workflow, path, event, main branch, immutable package SHA and repository are already present and correct;
- every present auxiliary identity field matches its expected value;
- final acceptance still satisfies every original predicate.

Complete foreign metadata, wrong or missing core identity, a non-first attempt (including zero), HTTP errors, transport errors or exhausted visibility stop immediately or at the existing bound as appropriate. HTTP404 and incomplete metadata share one budget; no added POST, claim attempt, authority, API-version change or request ceiling.

## Verification and release disposition
134 local exact dispatch/claim/PR tests passed on host Node 24.22.3, including auxiliary visibility, persistent partial state, mixed404/partial sequences, foreign-after-partial and no repeated mutations. Broader provenance/successor/wakeup tests and exact-head native QA are required; local evidence does not substitute for pinned native Node22 or a natural production acceptance.
This is isolated P0 preparation, disjoint from widget donor #1138. Normal Source → SHA bot → ZIP → Installer → all affected gates → Stable → catalogue remains mandatory. Requalify exact deltas on actual promoted .596 before selecting the canonical successor. Existing owner scopes #526/#983/#541 remain open; no complete architecture/SLO/REUSE PASS is implied.

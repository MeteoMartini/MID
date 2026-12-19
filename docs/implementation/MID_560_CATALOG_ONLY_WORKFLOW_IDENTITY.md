# .560: reviewed Installer identity after pinned tooling upgrades

Stable .558 b822ec414aae25ed5bd16b541abc6f669718017d is fully deployed and promoted; only catalogue143529655139 failed (date missing). .559 Source46903194165 passed Core4/Heavy6, Bot46905183113 created ZIPdc84590f7d0e794fdffe2dff72615968bd6ae2a9. Installer46905278543 build143545885377 rejected the existing Pages baseline before deployment because its catalog-only verifier pinned an obsolete Installer blob.

The existing read-only exception is retained. Reviewed exact blobs:
- f524bb0b7eaa9b86c350194472ae56e16b10eac1: original catalogue workflow.
- e679cb19a517e74ccca7ba57e0008e71b46ba74d: actual .558 workflow. Full git blob diff changes only Node22.16.0 to22.23.5, setup-python7.0.0 to7.1.0, and the pinned create-github-app-token revision. Job graph, step identities, permission scopes, conditions and gates are unchanged.

No wildcard or trust in arbitrary newer workflows. Actor, exact Stable parent, single attempt, complete22 unique jobs, all15 production checks, one successful Pages slot, successful Finalizer promotion steps, only-catalogue failure, artifact identity and final evidence reread remain mandatory. Foreign blobs, missing/failed/ambiguous jobs, wrong actor/attempt and evidence drift remain blocked. Both reviewed hashes receive positive tests; all existing adversarial tests also exercise the current hash. The existing mandatory baseline script scripts/test-ruc-lifecycle-0985344.mjs now runs all49 resolver/delivery tests as part of Source and Installer, not merely Python AST validation. A new Git-blob test requires future Installer changes to be reviewed before Source/Installer gates pass, preventing silent proof drift.

Includes all .559 early shared release-note schema validation unchanged. Historical .558 Stable is never rewritten, historical catalogue is never backfilled. Target .558 to .560 through the existing failed-predeploy audit, complete Source-Gate, controlled bot merge, server ZIP, full Installer, Worker/Pages, Stable and catalogue. No manual promotion, generic merge or retry authorization.

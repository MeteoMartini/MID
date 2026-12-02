# MID .559: release-note schema parity before mutation

Stable .558 b822ec414aae25ed5bd16b541abc6f669718017d is genuinely deployed.
Source46895385341 and Installer46897564624 Core4/Heavy6/Worker/Pages2/Finalizer
succeeded, fixing the .557 map-gate failure. Only the post-promotion catalog job
143529655139 failed deterministically with RELEASE_NOTES_INVALID: the .558 note
omitted date. The new note authoring omitted this required field; prebuild only
checked schema/version/content, while the catalog also required title/date/text
bounds. Neither old run success nor a catalog receipt is invented.

A shared pure validMidCatalogNotes predicate now preserves the existing catalog
checks verbatim: schema1, exact version, nonblank title at most160chars, YYYY-MM-DD
date beginning20, 1..30 nonblank external strings at most1000chars each. It is
called by both one-shot and already-versioned release preparation before notes,
package, target, changelog or cleanup can mutate, and by the existing protected
catalog assessor. Additional prebuild internal/sourceOfTruth checks remain.
There is no new catalog/tag/merge/deployment authority and no weaker gate.

Existing no-workflow-self-modification regression covers positive and negative
date fixtures on both entry paths, verifying unchanged package/target/changelogs
and zero cleanup calls when rejected. The existing catalog unit suite covers
missing/malformed date, title/content limits and boundary positives against the
shared validator and the actual catalog assessor. No workflow mirror changes.

The .558 note receives its actual publication date in the new source history;
immutable old Stable b822 is never rewritten. No retrospective tag or catalog
for the failed .558 catalog is generated. A new fully verified .559 release is
required through the existing Source-Gate/Bot/serverZIP/Installer/Stable/catalog
path, with a valid dated .559 note and synchronized materialized version mirrors.

Local Node24: syntax and the real preparation/workflow-isolation regression
PASS, including all new date mutation negatives. Shared pure schema accepts the
real .559 note and rejects missing/malformed date and existing size violations.
Native pinned-toolchain unit/source/installer checks remain required.

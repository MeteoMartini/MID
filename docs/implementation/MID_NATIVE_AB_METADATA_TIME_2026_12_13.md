# Native A/B metadata chronology

## Original incident

Source 49157578058/1 on HEAD 9fff13e38afbe5c650fabdfa61f19f6328fbc123
passed every required job. Publisher 49159001525/1 then stopped before the
Source claim and merge with `MID_PREMERGE_AB_RUN_TIME`.

Original A/B 49154806573/1 had all 25 jobs successful. The independent global
record reports `updated_at=2026-12-13T20:05:32Z`; its attempt-1 record reports
`updated_at=2026-12-13T20:05:33Z`. Run, workflow, PR, branch, source SHA,
attempt, start, all original jobs, artifacts and qualified bytes are identical.
The immutable original archive admission remains valid historical evidence.
The two metadata updates are not two executions or different dataset versions.

The old equality requirement on two separate `updated_at` fields rejects that
native API result. The existing promoted Installer predecessor observer already
validates independent run/attempt metadata intervals without this equality.
The bounded native fixture retains original identities and timestamps; it is
regression evidence only and grants no operational authority.

## Corrected admission

Retain every original timestamp. Both records must use strictly parsed canonical
UTC timestamps and completed successful native identity. The global record keeps
creation <= start <= update <= observation. The attempt must have the exact same
execution start and run/attempt/source/PR/workflow/repository identity, creation
not before global creation, creation on or before the global record's updated_at,
and its own creation/start <= update <= observation.
Post-promotion association independently requires both original intervals to end
before the authenticated merge. No equality or guessed tolerance joins their
metadata update instants.

Every existing 25-job check, 20 original execution receipt, complete Git-derived
test inventory, immutable archive/digest/byte check, double readback, review,
signature, claim and protected publisher requirement remains mandatory. Invalid
dates, future updates, broken intervals, changed starts and substituted identity
remain HOLD. A chronology-only check never authorizes a claim, merge or release.

## Delivery

The failed publisher is not replayed. The corrected trusted integration head
requires fresh complete native A/B and Source qualification. Before Ready, check
the new original records against both the currently promoted premerge verifier
and the proposed verifier, rather than only payload admission. If the promoted
path cannot admit that new original evidence, remain HOLD and use only a newly
qualified incident-bound protected recovery; do not broaden an old incident’s
authority or change production refs directly.

The historical documentation clarifications about unchanged browser/product
assertions and updated partition-contract assertions are included in this child.
The complete 10/9/5 map partition and all time budgets are unchanged.


## Preserve the inherited creation bound explicitly

Late review 4906268343 identified a derived bound that equality of the two update
timestamps had previously implied: attempt creation must not follow the original
global completion metadata time. The corrected independent-update policy must
preserve that bound explicitly in both premerge and post-promotion admission.

The first correction incorrectly admitted this precise countercase: global
updated_at 17:25:04, attempt created_at 17:25:05 and its own updated_at 17:25:06.
The new negative tests reject it in both premerge and post-promotion admission.
The original negative cases only made creation later than its own update. Two new
negative tests now cover the actual cross-record gap; two boundary positives
allow creation exactly at global completion with a later independent update.
All original timestamp bytes, identity/start bindings, inventory, artifact, byte,
Source/Bot/Installer and merge bounds remain unchanged.

Source 49164105534/1 on d28370fc93692e96e6fbf46a1dce31b0bc6056ea succeeded,
but publisher 49166221583/1 halted before reservation/merge on the new open review
thread. It is not retried. The bounded child requires fresh native qualification,
complete current-head review and read-only admission before a new Source entry.
Earlier original A/B/Source successes remain historical, not child authority.

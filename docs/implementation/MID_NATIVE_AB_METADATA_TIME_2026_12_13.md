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
not before global creation, and its own creation/start <= update <= observation.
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

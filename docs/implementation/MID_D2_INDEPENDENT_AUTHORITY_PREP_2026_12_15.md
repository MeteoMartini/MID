# Independent D2 signer candidate (inactive)

Observed actual issue:
- MID D2 approval workflow 405054055, scheduled run 49310384797/1, job
  151726042420 failed at the protected immutable Main/Stable SHA gate.
  This is an authority-boundary failure, not a meteorological computation failure.
- Last observed successful D2 scheduled approval run 49169341037/1,
  artifact 16699244155 (25,677,851 bytes). Its old issue time is not proof
  of current model freshness. Exact Full MID-Data run 49494746438, prepare
  job 152369936433 logged no eligible original DWD artifact and skipped
  the D2 admission; Full core preparation succeeded.
- Current protected MID Stable v0.9.85.615: 377b6e473eb8f705292a1cec4048cfa436224362,
  tree 9cab55086d3ddcabc3615aa38dd47a6c291a10cf. Actual API compare from
  .614 8f4f15d8382f4a8604540bfd4fb8992c113df98b
  (tree a88223a35838700b3b16eb15e9ab1149d91b5e7c) showed ahead=2, behind=0,
  exact merge base .614; the read-only helper retained that exact Science
  identity across forward promotion. No relevant live cryptographic receipt
  is yet produced or consumed by the proposed new caller.

The workflow is dormant and a later F-stage donor, not a new release train.
Do not activate separately from the already in-flight #1205/#13 qualification.
No live Data workflow caller, no active signer pin, no schedule changes.
Workflow token scopes attestations:write and id-token:write are proposed
only for the future narrowly isolated signer; obtain any required exact
permission approval before activation. Existing D2 schedule remains.
The local verifier fixture is not a real Sigstore certificate test; the
native end-to-end cryptographic probe, full original reconstruction and
consumer/rollback acceptance remain mandatory. No change to public model data.

### Cold-consumer provenance recheck (dormant)
The exact current protected Data Main's independently signed successful-run
inventory is now observed before and after original artifact selection.
The selected run/attempt is reselected from the actual current successful
inventory before and after downloaded-archive science verification. An older
valid selection cannot be replayed by a new/cold consumer when a newer
eligible run or attempt exists; inventory drift fails closed, never falling
back to an older or legacy authority. The original signer, subject, artifact,
digest, science, staleness and protected Main checks remain mandatory.
This is selection monotonicity within an exact Data Main epoch, NOT proof
that an original meteorological D2 model time is monotone across different
publisher epochs or that live original Sigstore signing works. The existing
policy remains legacy-only pending genuine App Stable, Data native signer
and original data/rollback acceptance. New tests include replay and live
inventory drift negative fixtures; no producer/schedule or permission change.

### Admission-edge recheck (dormant)
Independent review identified an observation interval after archive resolution.
The trusted context now requires a live latest-inventory guard and rechecks it
after original signature verification, before optional stale skip, and at the
pointer-last local commit. A newer successor injected after archive resolution
or immediately after admission rejects, leaving the original latest pointer
unchanged. This narrows the TOCTOU interval; it is not distributed atomicity or
production cross-epoch monotonicity. The independent production publisher CAS,
actual signer and original-data acceptance remain mandatory.

### Complete exact-head inventory (dormant)
The workflow runs API is scoped by branch, success and exact protected Data
Main head SHA. Read all pages, at most 1000 records (documented GitHub
filtered-search limit); reject an excess, truncation, duplicate IDs, count
drift or cross-head response rather than authorize an older original.
No reliance on the first recent page. Tests place the newest record on page
two and inject missing, duplicated, cross-head and changing page responses.

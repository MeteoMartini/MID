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

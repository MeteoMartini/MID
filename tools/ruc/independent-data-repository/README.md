# MID independent weather data

Public DWD data delivery for [MID](https://github.com/MeteoMartini/MID).
This repository publishes data only. It never builds, merges, installs or
publishes the weather application. There is no independent scheduler.

The existing MID preprocessing schedule dispatches full data after a successful
authenticated `prepare`, or delegates its native Fast intent in qualified
independent mode. The bounded manual entry defaults to
qualification without publication. No credentials or paid storage are added.

`ruc-schema-v1` is the delivery contract. `mid.dwd.ruc.grid.v2` and
`pages-lossless-v1` retain their existing exact wire semantics. Software version,
model initialization and delivery schema are distinct identities. Conservative
implementation fingerprints remain mandatory for original artifact admission;
the new schema label never substitutes for byte or decoder compatibility.

`snapshots/<sha256>.json` contains the exact original manifest; all `runs/*`
objects retain their original keys and SHA-256. `latest.json` remains a complete
legacy-compatible manifest, with additive `dataContract` and `snapshot` fields.
Only a completely staged and verified Pages deployment activates the pointer.
Stale, future, corrupted, regressing and same-run-mutated candidates fail closed.

Pages residency is finite: retain full prior snapshots where capacity permits,
under 950,000,000 bytes. When they cannot fit, eviction requires an authenticated
unexpired original artifact with at least four hours of remaining rollback
availability. Evicted objects return 404: refresh the catalog and retry once;
never combine runs or replace Missing with zero. Historical bytes remain immutable
in the original artifact, not permanently resident on Pages. Original source
artifacts currently expire after two days; publication must not promise a longer
history. A full previous site remains in the Pages deployment artifact for its
own retention; it is not an implicit authorization to replay a workflow.

Before production cutover: original real data, original Python and JS decoder
proof, authenticated cross-repository artifact access, public byte readback,
Worker health on the new base, browser CORS/old-client/reload/rollback acceptance,
and the promoted MID integration gates. Existing legacy publication stays active
until those gates pass. No documentation edit alone activates the data plane.

Native Fast uses the exact promoted MID GRIB, UTC, field and NoData processing,
lossless chunks, independent whole-object byte reassembly and shipped JavaScript
record admission. Its separate immutable `snapshots/fast-<sha256>.json` and
`fastSnapshot` pointer preserve the full snapshot. Full updates preserve Fast.
The GitHub issuer proof binds this repository, workflow, publisher SHA, original
manifest, decoder SHA and exact run/attempt. An explicit rollback requires both
current full/Fast hashes and an authenticated original deployment artifact;
science compatibility, issuer and four-hour model freshness are rechecked.

The native lane requires the corresponding MID source to be promoted first.
Preparation or a passing fixture suite does not qualify activation.

Every dispatch binds `expected_publisher_sha` to the exact reviewed publisher main commit, checked before production work. Native geometry, chunk addresses and signed manifest bytes are independently admitted, and public Fast readback must equal the staged Fast SHA. Published issuer tokens are origin evidence, not bearer reuse; the original four-hour model and issuance windows remain binding.

Published data is additionally read through the unchanged admitted MID catalog
reader in pinned Chromium and WebKit. The bounded cross-origin probe verifies
CORS, the immutable snapshot, complete legacy manifest equivalence, model
freshness and two original object hashes. Its separate browser-proof artifact
records the actual decoder and reader blob identities. It does not substitute
for scientific admission, full public byte readback, native device testing or
the same-origin Worker cutover gate. The existing read-only verification
workflow can reproduce this probe without publishing or recalculating data.

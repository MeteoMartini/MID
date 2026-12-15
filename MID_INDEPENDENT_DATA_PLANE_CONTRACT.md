# MID independent data publication · A + C + D

User-authorized architecture change, 13 December 2026. Registry status is a code
contract, not proof of production activation. Current promoted software remains
authoritative until its replacement passes the existing source/release gates.

## Current operating boundary

The promoted `.613` application establishes the independent data-plane bindings.
The operational source of truth is the versioned publisher authority plus the
actual protected refs, deployment state and original run/attempt evidence; it
is never an old `activationQualified=false` preparation paragraph below.
[Operating procedure and reference audit](docs/implementation/MID_INDEPENDENT_DATA_OPERATIONS_2026_12_15.md)
distinguishes current production, legacy compatibility, historical proof and
read-only observation. A documented target is not a successful runtime test.

Application artifacts omit the RUC namespace only after same-origin proxy
admission. Data updates never build or promote the application. Data scheduling,
calculation and publication require neither idle application Main nor an app
Pages lease; the existing promoted-decoder fence still blocks incompatible source
changes. Worker configuration derives the exact publisher from
`contracts/ruc-data-publisher.json`; an obsolete legacy repository variable does
not override that authority. Full/Fast publication remains serialized by the one
`mid-data-pages` lease and must retain the original scientific and byte gates.

The prior MID production workflow and GitHub watchdog may be disabled only after
new native Full/Fast originals, public bytes, browser/old-client readback and both
replacement control paths are evidenced. Their original source and artifacts stay
available for authenticated historical recovery. Read-only DWD observation, its
archive and native qualification workflows are not production schedulers and
remain separately governed. Never replace historical issuer/workflow identities
with MID-Data identities or reactivate legacy producers from an old handoff.

## Independent identities and authorities

- Application: ordinary promoted `v0.x.y.z`, protected Source → Bot → native
  transport → installer → Worker/Pages → Stable → catalog chain, one train.
- Data delivery: `ruc-schema-v1`, with unchanged `mid.dwd.ruc.grid.v2` wire schema
  and qualified `pages-lossless-v1` codec. Neither name aliases an app version.
- Model: original initialization/run, validity, intervals, grid, EPS20 members,
  field units, source hashes and Missing semantics remain unchanged.
- `MeteoMartini/MID-Data` publishes public data only. Its `mid-data-pages` lease
  is independent of MID's app-site `mid-pages` lease. It cannot merge, build,
  install, publish or promote application code or write Main/Stable in MID.
- In qualified independent mode, production Full/Fast schedules and the existing
  GitHub watchdog belong to `MeteoMartini/MID-Data` (`produce.yml` and
  `mid-ruc-schedule-watchdog.yml`). The existing Cloudflare watchdog targets
  that exact protected publisher and `produce.yml`; its existing cron is retained.
  Original preparation may request one existing data-publisher dispatch. Legacy
  MID triggers are retired only after verified replacement coverage. No new
  scheduler, credential, paid storage or broad access follows from this contract;
  missing scoped access remains HOLD.

## Compatibility, integrity and publication

Authenticate repository, workflow path/event, successful original prepare,
attempt, artifact ID and digest. Verify original producer source/event ancestry
against the pinned promoted consumer and existing conservative implementation
fingerprint. The schema label is an additional reader boundary, never a substitute
for compatibility or original provenance. Full Python byte/codec and independent
JS meteorological record checks remain mandatory before publication.

Publish exact immutable `snapshots/<manifest-sha256>.json` and unchanged original
`runs/*` object keys/bytes. Root `latest.json` remains a complete old-reader
manifest with additive `dataContract` and `snapshot` reference. Only a verified
complete Pages deployment activates it. Source mutation, older model run,
same-run changed content without a separately qualified data revision, unknown
schema, stale/future candidate, path collision, changed target/source pin or
unresolved concurrent mutation fails closed. Data does not require idle app Main;
an actual change of promoted decoder while publishing requires readmission.

Each active dataset stays below the existing 900MB data ceiling; the complete
data site stays strictly below 950MB. Multiple ~530MB original archives cannot
co-reside. Retain complete prior public snapshots where capacity permits; before
eviction authenticate the original exact, unexpired artifact and at least four
hours of remaining rollback availability. Public residency is finite, not an
eternal URL availability guarantee. Evicted immutable keys return 404, never new
bytes under the old identity. Original artifact retention remains two days.
Rollback requires the original authenticated bytes, decoder, current source
compatibility and explicit expected active identity; no blind workflow replay.

## Reader and release migration

`MID_DWD_RUC_STATIC_BASE_URL` selects Worker origin. Independent origin is exactly
`https://meteomartini.github.io/MID-Data/`. Worker/new browser readers accept
`ruc-schema-v1`, verify the immutable manifest bytes and SHA, and keep every
request in that catalog's origin. Unknown contracts/corruption fail closed.
Legacy wire readers remain available. No cross-origin or cross-run silent mix.
Browser catalog requests omit credentials and reject HTTP redirects. The Full
Installer admission rejects redirects before following them and independently
requires the final response URL to equal the requested same-origin object.
Proxy headers or valid manifest hashes cannot substitute for that origin check.

The same-origin `/ruc/*` Worker route preserves deployed old browser clients.
Read-only GET/HEAD; only fixed independent origin and safe runs/snapshot paths;
no upstream credential, cookie or arbitrary client query forwarding. Missing
objects remain explicit failures and the catalog can be reloaded, never zero.

Only after that public route is independently verified may the installer omit
RUC from app artifacts. Both initial preparation and final app Pages guards
verify the route/header/immutable manifest/profile. New data model runs no longer
invalidate an app artifact. Stale structurally valid data does not become fresh
or delay an unrelated app release; runtime freshness remains fail closed.

## Staged activation

1. Default/unset: existing legacy publication and preservation fully active.
2. `MID_RUC_DATA_PLANE_MODE=shadow-v1`: additionally dispatch qualification only;
   target `publish=false`. No app, Worker or legacy publisher cutover.
3. Qualify target rights, original data and byte readback; public CORS, old and new
   clients, failures, concurrent app/data runs, source drift, bounds and rollback.
4. Pin exact reviewed target Main as `MID_RUC_DATA_PUBLISHER_SHA`. Promote MID
   source through its existing gates. Only with all native acceptance change the
   mode to `independent-v1`, deploy qualified Worker bindings and same-origin
   routes through existing tooling, then omit data from application artifacts.
   Existing enabled Fast is retained. Its existing schedule dispatches native
   Fast work to the separate publisher only in the qualified independent mode;
   no application site assembly, idle application Main or second cron. Reuse
   promoted original GRIB/UTC/field/NoData code and lossless chunking. Independently
   reassemble raw bytes and run the shipped JavaScript record consumer. Publish
   a separate immutable Fast manifest and `fastSnapshot` reference atomically
   with the unchanged full pointer. Full updates preserve admitted Fast bytes.
   No new data run is a truthful no-op before expensive GRIB download.
   GitHub-issued Fast proof v2 belongs exclusively to target repository ID
   1495237160, exact reviewed target publisher SHA, main workflow, run/attempt,
   original manifest digest and promoted decoder digest in its audience. Legacy
   MID proof v1 remains separate. Only qualified independent mode may accept v2;
   no explicit-hash/R2 fallback in that mode. Mutable Fast proof/pointer URLs
   must never receive immutable cache policy. The promoted versioned authority
   file binds Worker configuration; qualification evidence precedes activation.
   A genuine authority-file activation/pin change requires a Worker binding
   deployment even with unchanged executable JavaScript. Independent Fast
   acceptance and original-artifact rollback remain mandatory before cutover.
5. Confirm real independent data publication while an app release runs and no
   app build from a data update. Original success/failed/ambiguous evidence stays
   intact. No production-complete claim from fixtures or documentation.

For this qualified mode only, this contract supersedes the former requirement
that data assemble the Stable app shell and share `mid-pages`, as described in
MID_DWD_RUC_PIPELINE_CONTRACT.md and the central release preparation policy.
All scientific, security, cost, review and application release gates remain.

## Event identity while the application releases

The original authenticated MID workflow event may be on protected application
Main while meteorological processing explicitly checks out promoted Stable.
In independent admission only, keep these two SHAs separate: require exact
original run/attempt/event, unchanged full prepared fingerprint and scientific
source ancestry to the promoted consumer. If the event is ahead of Stable,
independently authenticate protected Main, fetch its exact object, verify
science-source → event → current Main ancestry and re-read Main. Unknown refs,
protection, cross-lineage or drift remain HOLD. Legacy admission keeps its
original stricter event/consumer ancestry. An app promotion with the same
release-normalized scientific fingerprint can be re-admitted read-only; a
changed decoder/contract must be freshly qualified. No application write or
publication authority follows from a data event.

The existing GitHub watchdog retains legacy Main=Stable admission outside the
qualified independent mode. In that mode only, exact promoted publisher
authority, protected target Main and complete active-run inventories replace
the unrelated application-idle condition. An active data publication suppresses
duplicate recovery; no scheduler is added. Reused prepared events pass the same
independent ancestry admission as the target; legacy admission stays unchanged.

The already enabled Fast Installer hook uses the versioned activated authority
to verify the actual same-origin endpoint, immutable Fast manifest, exact issuer
and shipped point reader instead of downloading or carrying app Pages archives.
No new Installer workflow bytes/profile are needed for this helper change.
A newer admitted model does not invalidate the application artifact. Established
Fast expiry or a genuinely absent proxy object is explicitly unavailable, never
fresh, signed or zero; runtime falls back under existing semantics. Such missing
data is not evidence for initial activation. Fresh invalid signatures, corruption,
foreign routing, unqualified authority and reintroduced app data fail closed.

## Fast issuer evidence clock

Fast OIDC is a published RSA-signed origin receipt, never reused as a bearer
credential. Its `iat`/`nbf` and short `exp-iat` validate original issuance; consumers
may verify that receipt after `exp` until the original model and issuance are each
at most four hours old. Reissuing a receipt cannot extend the model window.
Future issuance, excessive token duration, changed identity or invalid signatures
remain rejected. Authentication for live API mutations uses separate credentials.

## Historical cutover Installer staging profile

The active Installer must remain on its already promoted, registered blob while
its successor is being qualified. This release preregisters the exact corrected
profile `a62623978b539c9ae1caf5cbb686459a0a1ce698` as
`ci/github/staged/independent-data-cutover-install-mid.yml`, with the complete
reviewable delta in `docs/evidence/independent-data-cutover-installer.patch`.
Only after that registration promotes may the following release apply this delta
to the active canonical/three mirrored Installers. Qualified authority is rejected
by the actual Installer helper until this exact new profile is active. It binds
mode configuration in the Worker diff, prepares app artifacts only after verified
Worker/routes, rolls back newly created routes even with unchanged Worker code,
and permits the Worker revert when route rollback itself fails. No signature,
consumer, claim, scientific or promotion gate is removed. Data activation stays
false until real Full/Fast/issuer/consumer/rollback/concurrency acceptance.

## Historical combined Installer promotion (.609)

This paragraph supersedes the historical staging paragraph above. The exact
combined Installer blob `a241273f6ec08b3d69c0efcc4c74813ed4f87379` is now
promoted in `.github/workflows/install-mid.yml` and its three operative mirrors.
It includes the complete cutover delta and the bounded Worker upload-visibility
barrier. The historical `a62623978b539c9ae1caf5cbb686459a0a1ce698` staging
profile is retained as evidence; it must not replace the promoted Installer.

The original `.609` Installer `49315700274/1` passed its independent signer,
all ten executing consumers, Worker, Pages, Stable and catalogue gates. The
promoted Main/Stable source is `fc2a794ebc90781a4543d570c1973ebeb7cb2b16`.
The exact profile and production identities are recorded in
`docs/evidence/MID_DATA_PLANE_PROFILE_609_2026_12_14.json`.

At that historical .609 checkpoint this proved Installer integration only.
`activationQualified` remained false
and the data-plane mode remains unset until the separate real Full/Fast,
issuer, consumer, public-byte, old-client/CORS, concurrency and rollback
acceptance. Source compatibility must be established against the promoted
decoder; older prepared fingerprints must not be relabelled or whitelisted.
No additional publisher, scheduler, access right or release authority follows
from this profile correction.


## Public browser qualification evidence

The reviewed publisher runs the unchanged admitted MID catalog reader in pinned
Chromium and WebKit after the original scientific and complete public-byte
gates. Admission records the actual decoder and reader blob, fixed-origin CORS,
immutable snapshot integrity, complete legacy manifest equivalence, four-hour
Full model freshness and bounded original object hashes. Its separate browser
artifact is observational evidence, not application release authority or native
device testing. A failed postdeployment observation may be rechecked through
the existing read-only workflow only after original science, issuer, staging
and deployment successes are authenticated; all public bytes and both browser
engines must pass anew. It never authorizes a duplicate data deployment.

The reviewed MID-Data publisher checks the SHA-256 of the entire staged public
root after its single Pages deployment. The digest includes the Fast manifest
and issuer receipt references when present. It may wait through at most six
fixed intervals totaling 90 seconds only while the exact previously admitted
root is still served. An unexpected root or exhausted wait fails the readback.
After the staged root is visible, the original immutable manifests and every
public object must pass verification. The root must still match at the end of
that readback, and the original browser gates still apply. The previously
deployed bytes and the immutable identities remain historical evidence.

This behavior was integrated in MID-Data PR #9 at publisher commit
`f218c956dc2baa44fc33552ad2ce29f5def86c94`. Original run `49356031139/1`
admitted public native Fast 17 UTC on the promoted MID .610 decoder, preserved
the exact Full 16 UTC manifest and verified all Full/Fast bytes and both
browser engines. This observation does not grant MID runtime authority.

## Fast archive recovery runtime

MID-Data PR #10 at publisher commit
`93e01f1bb3316011626eb0f1709132647c450704` prepares the promoted MID science
runtime for both new Fast runs and archive recovery. Original recovery
`49365015115/1` downloaded the exact active and rollback archives and failed
during staging, before publication, because the promoted consumer imports
NumPy. Both paths now initialize the same promoted Python requirements and
ecCodes runtime. The original source, signatures, freshness and complete
public-byte checks still apply to recovery.

## Application cutover candidate

The versioned candidate pins the reviewed MID-Data publisher from PR #10.
The record in `docs/evidence/MID_DATA_PLANE_ACTIVATION_2026_12_14.json` binds
the promoted decoder, original Full/Fast publications, successfully deployed
Fast archive rollback and exact object digests. The archive path accepts only
an earlier model run. After the rollback, the existing native Fast publisher
advances from original DWD data through its normal publication gates. Before
marking the candidate ready, verify that publication through the public root,
exact immutable Full/Fast bytes, original issuer, shipped point reader and
both browser engines. Recheck that Main and Stable match the recorded baseline.

Use the existing application release chain to deploy the same-origin RUC
routes and the Worker bindings. The Installer admits the routes and the
current independent data before assembling Pages without the RUC namespace.
Production activation requires readback from the Worker, Pages, Stable ref
and release catalog. The current repository variables and public application
remain authoritative until the cutover through that release chain.

## Worker runtime compatibility for independent fetches

The protected installer opts the qualified independent Worker into Cloudflare's
`fetch_redirect_error` runtime flag. The remote compatibility date and existing
flags are preserved. An explicit remote opt-out stops the configuration step.
All fixed-origin, redirect, digest, freshness and product gates still apply.

The original .611 Installer 49376242214/1 used the Worker compatibility date
2026-07-19 without the flag. Cloudflare rejected the independent fetch mode
before the RUC health check could admit metadata. Installer job 151973883872
restored the previously active .610 Worker before application Pages or Stable
promotion. The original source, signer and ten consumer outcomes remain valid
historical evidence for that attempt. This configuration change still requires
the complete protected counterrelease and a real Worker smoke test.

## Native Full producer and scheduler migration

The reviewed MID-Data producer runs Full calculation from an exact promoted MID
science checkout. Its original receipt binds the MID-Data repository, workflow,
commit, run and attempt separately from the MID scientific source. The existing
publisher authenticates the successful original prepare and both immutable
artifacts before independent Python, complete codec and JavaScript admission.
Historical MID receipts retain their separate original identity for recovery.
The existing Full/Fast time windows and GitHub watchdog move to MID-Data. The
existing Cloudflare watchdog remains the external scheduler layer, with an exact
reviewed publisher and separate Full/Fast decisions. Only verified replacement
coverage permits retirement of the old MID production triggers.

A publisher handover may retain one explicitly recorded previous Fast original
in the versioned authority. All six original identity fields must match. The
original GitHub signature, issuer, decoder audience, run/attempt and four-hour
model/issuance limits remain mandatory. The record grants no other old publisher
execution, fresh issuance or extended model validity.

The installer Python client identifies itself as MID-RUC-Data. Its actual HTTPS
origin, redirect rejection, proxy header, immutable digest, profile and freshness
checks continue to precede every omission of RUC data from the application site.

The native Fast publisher executes the exact promoted directory selector unchanged. A bounded final-report adapter separates DWD retry diagnostics from the original single JSON report and preserves original stdout. Malformed or ambiguous output remains HOLD. This transport boundary grants no GRIB, signature, freshness, byte or publication admission.

## Publisher-scoped authority (protected successor qualification)

The prior whole-commit pin remains valid for the active legacy publisher and
the separately exact previous-Fast receipt. The optional versioned
`publisherProfiles` list (maximum four exact SHA-256 digests) permits narrowly
scoped commit drift only for independently verified Git root profiles.
A signed GitHub OIDC caller SHA must bind the supplied raw commit and root-tree
Git objects; the signed workflow SHA must equal the caller SHA and the signed
environment must be `github-pages`. Existing issuer, repository/ID, protected
ref workflow identity, run/attempt, manifest/decoder, signature, freshness and
scientific checks remain in force. No repository-wide SHA wildcard is admitted.

The canonical profile hashes all root entries (mode, name, Git object ID),
including the complete transitive `tools/` and `.github/` trees, with just two
exceptions: a root directory `observer/` and a regular root `README.md`. This
isolates read-only observation and documentation from publisher rotation.
Executable publisher/workflow changes require explicitly qualified new profile
authority; an unknown profile or malformed proof fails closed. Historical
reference snapshots under MID's `tools/ruc/independent-data-repository/` do not
override the protected MID-Data source. Native Data publishers check the
promoted profile and protected current branch before dispatch and proof
publication; the Cloudflare recovery watchdog independently checks the same
profile from authenticated GitHub root metadata before its existing dispatch.

Activation is serial: first promote the app authority with the old exact
publisher still valid; verify deployed Worker and installer; then integrate
the exact qualified Data source and verify original Full/Fast publication,
public bytes, old-client readback and both watchdog paths. The two profiled
trees authorize the manually triggered observer relocation and the separately
prepared schedule-transfer variant, not simultaneous scheduling. Only after
native replacement coverage has been demonstrated may the old observer and
archive schedules be retired and the exact schedule transfer activated. Keep
the previous receipt and recovery path; never weaken data gates or create a
second production scheduler. Unpromoted profile candidates are not evidence
of live activation.

### Independent publisher-code rotation (prepared, not activated)

The initial two static profiles deliberately do not allow arbitrary production
code drift. A separate, immutable reusable MID workflow
`mid-data-publisher-authority.yml` is the proposed next trust root: it has
only a callable interface, read-only public repository metadata access and
the existing class of GitHub OIDC issuance capability. It never writes MID
refs, publishes data, inherits secrets or creates a schedule. Its exact full
commit SHA must be pinned by the promoted app and by the calling Data workflow.

The authority signer must independently authenticate current protected Data
Main, exact merged PR and exact PR-head tree equality, a genuine successful
original `publish.yml` PR test job and GitHub Actions required check on the
same SHA, and a single unedited post-merge owner record, author ID 75040651:
`MID_DATA_PUBLISHER_AUTHORITY_V1 <main-sha> <root-tree-sha> <profile-sha256>`.
The corresponding `MID_DATA_PUBLISHER_AUTHORITY_REVOKE_V1` owner record denies
further issuance for this exact identity, as do missing or changed approval,
nonidentical tree, truncated evidence, and Main drift. This is an authenticated
GitHub owner action, not an assumption that a protected branch has a positive
review. The signer seals an OIDC audience over exact policy, repository tree,
review record, CI Run/Attempt, publisher SHA and publication Run/Attempt. A
consumer must verify the original RS256 JWT, immutable reusable job workflow
ref and SHA, caller workflow/ref/SHA and exact run/attempt in addition to the
separate original publisher manifest proof. The receipt is issuance-time
evidence for the existing native model window, not a reusable bearer token.
It cannot authorize a different publisher run or a rollback to another code
identity; no generic branch allowlist may substitute for it.

The isolated signer and optional Worker/Installer verification branch are preparatory only. The exact signer candidate at `26b6dfea910474bbbdb5c2503617700e224a9bd8` is not yet a promoted trust root; the deployed authority contract must not set `publisherAuthoritySignerSha` until end-to-end admission is qualified. Do not
enable dynamic admission until exact deployed Worker and Installer verifier,
Data caller artifact flow, producer/watchdog matching authorization, real
GitHub reusable OIDC claims, owner/revocation, stale/concurrent/negative and
Full/Fast/old-client original compatibility have passed the promoted gates.
Existing exact pins and static profile path remain the operative fallback.
A cold client has no persistent authority high-water mark: the bounded
original model window and same-run proof are not a claim of global monotonic
state. Strict independent Science/D2 approval and durable rotation/recovery
semantics remain separate required qualifications.

The separate Data-rotation preparation branch uses the above immutable signer
in a callable job and has a probe mode that cannot reach the data/deployment
job. Its exact manual/schedule-transfer static roots are predeclared as the
third and fourth candidate profiles; prior static roots remain unchanged.
This permits a coordinated initial static cutover and an original
read-only signer qualification before any dynamic authority is enabled.
The Data producer and both watchdog paths deny unknown profiles until the
promoted signer SHA and original owner/check evidence are present.
Cloudflare recovery performs bounded public metadata reads only when
otherwise dispatching a dynamically authorized profile, and fails closed on
denial/rate limit; it does not broaden its existing token. The existing
native decoder/fingerprint, D2 science, original Full/Fast, rollback, previous
receipt and data Pages lease retain precedence. This staged path is not a
claim that the signer, dynamic deployment, or Science/D2 rotation is live.

### Dormant independent D2 authority candidate (follow-up; no production activation)

The current original MID D2 signer still requires protected Main and Stable
equality. This can prevent native D2 enhancement while the RUC core continues.
The candidate `mid-d2-data-authority.yml` is workflow-call-only with no caller,
scheduler, production deployment, or active contract pin. It independently
checks the reviewed protected MID-Data tree/owner/native checks, pins the
actual protected MID Stable science commit and tree at start, and preserves
those exact original bytes across a verified forward Stable promotion. It
rejects rollback, divergence, incomplete identity or concurrent readback drift.
The original independent 3-cycle / 72-field original-DWD reconstruction,
inventory, unique source commit, field validity, and budget are unchanged.

The independent GitHub SLSA verifier requires the actual Data caller SHA
and exact reusable signer workflow SHA as different certificate fields,
plus protected caller identity, original successful run/attempt, signer
job and artifact digest, signed invocation ID and the original index hash
with the actual Science SHA. Existing original MID signatures and the
existing admission path remain unchanged. The new path is not a trusted
fallback, and is not activated by an untrusted artifact or a caller-declared
pin. The final selector/admitter must validate native GitHub real receipts,
existing freshness, all 72 frames, physical/NoData/UTC/geometry, byte budgets,
old-client/rollback and independent decoder tests. The new signer may not
replace the existing schedule until actual replacement coverage is proven.

The next Data caller initially must use authorized workflow_dispatch only,
be exact SHA-pinned and review/owner-admitted by the existing independent
publisher policy. Native caller job display name and attestation field shape
must be verified before trust activation. A future separate qualified
promoted contract is required before consumer admission. No new workflow
permissions or schedule have been enabled. A standalone science-code release
authority is still subsequent work; this candidate pins original promoted
science and avoids the requirement to keep application Main idle.

#### Dormant native D2 consumer wiring (separate rollout)

The `d2-data-approval-policy.json` file remains **legacy-v1**, with null signer
and workflow pins. The paired Data preparation updates the existing Full job
only: selection and admission read the same promoted policy from the exact
Science checkout. No workflow input, downloaded index, ambient environment or
missing signature can select the independent route or trigger a fallback. The
selection receipt is outside the downloaded artifact and binds repository,
original workflow run/attempt, artifact ID/digest and typed authority. Download
still requires native Actions digest verification. On independent-mode
admission, re-read exact protected Data Main, registered workflow, original
successful signing job/run/attempt, artifact identity and promoted science
ancestry; verify the independent SLSA signer and caller against the exact index
and re-read again before committing any pointer. The signed historical science
commit need not be the newer consumer App Stable, but it must be a provable
ancestor of protected promoted Stable. The same 72 native fields + signed
index, units, UTC, full geometry, NoData, decompression, physical and page
budgets remain mandatory. A stale independent original may be skipped only
after real signature verification; tampering is never a stale skip. No public
manifest schema change, no release authorization and no new scheduler.

Sequence remains strict: first qualify and promote the App consumer with
legacy policy, then qualify the paired Data Full wrapper without changing
schedules and verify old readers/legacy mode. Separately qualify the exact Data
caller and immutable Signer with real GitHub OIDC / original 3-cycle / 72-field
SLSA / artifact / run-attempt evidence, current approved Data publisher profile
and original legitimate owner record. Only then authorize the combined
independent route with the exact signer SHA and registered workflow ID in a
regular protected App release; the signer pin is not automatically advanced by
App releases. The actual old signer schedule must remain until coverage of the
replacement is verified, then transfer exactly one schedule. The present
consumer code and offline fixtures do not establish native activation,
continuous Science-code independence, deployment, or a D2 coverage replacement.

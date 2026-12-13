# MID A+C+D · implementation and qualification checkpoint

Status: implemented candidate, **not promoted, not cut over**.

Verified starting point on 13 December 2026:

- Main and mid-stable: `a00739ef38c4b976a2eab23265c60161b4d2a430`.
- Promoted version: `v0.9.85.606`; tree `329adafbc393a4126127f1234fb41ba133728b07`.
- Integration branch: `chatgpt/v0.9.85.608-independent-data-plane`; the name
  does not reserve a build/version. No MID_RELEASE_TARGET, Ready or queue claim.
- Existing #1181 (`d7147ce5f8a5efee5816c11a828661e02cdd883f`) overlaps
  Worker and installer/preprocessor workflow sources; its promoted successor
  must be rechecked before integration. #1180 and design work remain separate.
- Repository rights and eight active Rulesets read. No Main/Stable write,
  Force-push, protection, claim, monitor or existing scheduler changed.

## Resulting code

Separate public target `MeteoMartini/MID-Data` (repository ID 1495237160) created.
Its canonical bootstrap source is preserved in
`tools/ruc/independent-data-repository/`, including independent workflow,
transport/retention/rollback staging, adversarial tests and operational README.
The target repository is still empty: GitHub's existing connector returned
HTTP403 Resource not accessible by integration on the initial README write.
No content commit, target workflow, target data deployment or Pages activation
was accepted. A separate narrow access/authentication step is required.

`MID_INDEPENDENT_DATA_PLANE_CONTRACT.md`, its registry entry and
`contracts/ruc-schema-v1.json` define the intentional contract migration.
Existing app/data behavior remains default. Shadow dispatch only qualifies;
independent mode is gated and not configured. Existing schedules request at
most one SHA-pinned target dispatch; no timer or second app publisher added.

The shared browser catalog retains legacy reading, bounds input, verifies the
immutable manifest and keeps a single origin. Per-signal 45s coalescing prevents
duplicate established/RUC discovery requests and clears failures. Source tests
were migrated to real Response fixtures with the actual grid.v2 outer schema;
scientific and negative-path assertions remain intact.

Worker verifies the same immutable manifest independently and contains the
conditional read-only `/ruc/*` proxy for old clients. Deployment tooling adds
only the exact intended route patterns after independent activation, refuses
foreign route owners and preserves existing settings. App data omission is
allowed only after real same-origin route/header/profile/SHA verification;
final retry guards no longer read a deliberately omitted dist/ruc file. An
unrelated app release may proceed with structurally valid stale data; runtime
freshness and initial live-cutover freshness remain separate strict gates.

## Actual local checks

- 37 new cases passed: 17 publisher staging/rollback, 15 Node reader/Worker/
  dispatch, five same-origin endpoint/installer acceptance cases.
- `npm ci --ignore-scripts --no-audit --no-fund`: 199 locked packages installed.
- `npm run verify:types`: both app and tooling TypeScript projects passed.
- Original prepared snapshot tests: 13/13, predownload fingerprint tests 9/9,
  P4 serialization 12/12 and Pages publisher owners 2/2 passed.
- Existing restore retry/corruption test, Pages-release race, Worker deploy
  configuration/legacy mapping, corporate-safe route, www proxy, actions
  synchronization, scheduler resilience and native RUC integration passed.
- Existing map/synoptic/totals contract scripts passed after explicitly updating
  fixtures for the shared full catalog transport. Meteorological validation
  has not been weakened.
- Generated Worker aggregates synchronized; JS/Python syntax and diff whitespace
  checked. Four installer mirrors remain byte identical.
- OpenRouter MID additional review request
  `mid-data-plane-acd-20261213-review-01`: HTTP429, OUTCOME_UNKNOWN; **no external
  review proof**. No second inference or paid route used.

These are local focused/code qualification results. No new production build,
full official Source/installer gates, deployment, independent live byte readback,
Cloudflare route mutation, native/device, browser/CORS or cutover QA is claimed.

## Storage decision and operational prerequisites

Authenticated recent original data ZIPs were 529064917, 531494634, 533257936 and
534784825 bytes. Two complete ZIPs already exceed the Pages 1GB published-site
limit before extraction; do not promise dual full-site residency. The candidate
keeps complete prior data while capacity permits. Any eviction requires the
original authenticated, unexpired artifact with four remaining rollback hours.
Explicit rollback additionally pins the active manifest digest and undergoes
full original Python/JS/source/freshness admission. No weather field is removed,
repacked, smoothed or replaced by zero. Public expired objects fail explicitly;
original artifact retention remains two days.

Native completion requires:

1. GitHub authenticated access to the new target; narrowly grant existing
   Connector content/workflow access and Release Bot target Actions access only
   if not already present. No all-repository access, new secrets or paid service.
2. Install exact reviewed target code through the repository's initial bootstrap
   and reviewed branch flow; enable target Pages, protect target code, run actual
   original-producer qualification and complete public byte readback.
3. Reintegrate on actual promoted Stable after the overlapping #1181 work;
   exact-head native QA, reviews and normal MID gates. No competing Ready train.
4. SHA-pin target publisher, run shadow proof and qualify active Worker/new base,
   same-origin old clients, CORS, data/app concurrency, corruption and rollback.
   Independent Fast transfer is an additional prerequisite if Fast is enabled;
   do not disable an enabled existing Fast feature.
5. Activate independent mode only after these gates; perform actual app/data
   independence acceptance and retain original source/target run/attempt proof.

GitHub's installation settings currently stop at Confirm access (Passkey or
GitHub Mobile). The user must authenticate; no credential or authentication
bypass was attempted. Until then retain legacy data publication and all watches.

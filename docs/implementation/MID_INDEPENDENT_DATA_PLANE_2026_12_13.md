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


## Native continuation · 13 December 2026, 17:57 CET

The initial failure is historical, not the current access state. The user
explicitly approved adding only MID-Data to the existing Connector and Release
Bot installations. Both saves were read back: Connector retains its prior three
repositories plus MID-Data, Release Bot retains MID plus MID-Data. No all-repo
scope, new permission category, credential, paid service or autonomous timer.

MID-Data initial reviewed PR1 was merged after target native tests 49136485547
SUCCESS. Target Main is 75fd49e708b87c5c5a46c920b54cc23cec3d143f, exact bootstrap
Tree b1cdfd915e41b2001dcf25d831af05b4827c25b3. Pages source is now GitHub Actions,
HTTPS enforced. Real shadow 49136775200 SUCCESS authenticated original MID
producer 49118693219, downloaded its immutable artifact and passed full original
Python/JS byte/record/source/freshness admission and staging. Separate publish
49137014166 was explicitly requested; its final readback must still be recorded.
No MID Worker/data-origin flag or app-site route was activated.

Original #1182 native focused QA 49135835284, intake49135864333, D2 physical
49135835349 and P1-P5 evidence49135835383 succeeded at HEAD 7248f883d6b23b2c15c9357c42bb31cfdfbf2db4.
Coverage49135835369 failed on one checkout-count assertion (1221 tests passed),
and A/B49135835282 failed on exact installer profile admission. These failures
are retained. The candidate now registers the new required source regression,
updates the exact checkout inventory from 7 to 8 with all credential-negative
mutations retained, archives the original90KB installer fixture to preserve
historical six-pin tests, and explicitly qualifies only two new installer blobs.
All 92 native dispatch/observation/recovery/profile tests and the five actual
artifact-packed Vitest tests pass locally. Both original and setup-node7.2.0 data-plane
profiles preserve the full signed job graph and reject every unreviewed digest.

Pre-registration must precede changes to active installer bytes. The existing
.607 predecessor #1181 now preserves d7147ce5f8a5efee5816c11a828661e02cdd883f as
parent and adds exactly two previously disjoint paths in
4b53f7985a6a48eb0971c45cecfa47265bb6664d, Tree 491db35d5135c3e097948a4818fb9af6cc071141.
Only registration of521e28374d94ac498cd23fc64f37f427ef5f4cd5 and
f6b4ca735e317b8ec655e7d8bd81b8a4d06aeee5 was added. Existing .607 product code,
action pins, release target, notes and all original work remain; fresh exact-head
QA is mandatory. Source Main=Stable remains .606. No new Ready, claim or competing
publisher was started. #1182 must requalify on the actual promoted predecessor.

## Live-Abnahme 13.12.2026, 18:12 MEZ

- Beide vorhandenen GitHub-App-Installationen wurden nach der ausdrücklich einzelnen Nutzerbestätigung ausschließlich um `MeteoMartini/MID-Data` ergänzt; alle bisherigen Repository-Auswahlen bleiben erhalten.
- Ziel-Main nach PR #2: `f50da5ef26df4e4fafbd6d39da9b55c63ff58334`. Native Zieltests 49137620774 erfolgreich (19 Python-Fälle). Öffentliche Originalveröffentlichung 49137014166 hatte erfolgreiches Pages-Deployment, danach vorübergehendes HTTP 503 beim lesenden Bytevergleich. Kein erneutes Deployment ausgelöst.
- Die neu ergänzte, ausschließlich lesende Original-Run-Verifikation 49137862569/1 ist erfolgreich: 3.082 Objekte, 526.253.610 öffentliche Originalbytes, Snapshot SHA-256 `ea45bc9deeaa72cbee61f82e2fa174168c6f5b337d62f54400d33b945064e93a`, `deploymentRepeated=false`. Das ist ein Integritätsbeleg; daraus folgt keine aktuelle Frische oder bereits produktive MID-Umschaltung.
- Zielrepository: aktiver Main-Regelsatz mit PR-Pflicht, quellgebundenem GitHub-Actions-Check `tests`, aktueller Basis, Konversationsauflösung sowie Force-Push-/Löschsperre. Keine Bypass-Akteure.
- Zusätzliche Rückwegsicherung: Nur in diesem Runner neu erstellte `/ruc/`-Routes werden mit ID, Zone und Worker protokolliert. Vor einem Worker-Rollback werden ausschließlich diese eigenen Routes nach frischer Eigentümerprüfung entfernt und die Abwesenheit verifiziert; bei Drift kein Versionsrollback in eine inkompatible alte Proxy-Version. Vorhandene Routes bleiben erhalten. Reale Script-Ausführung mit synthetischen Cloudflare-Receipts prüft Erfolg und fremde Eigentümerschaft ohne Netzwerk.
- Endgültige exakte Installerprofile vor Aktivierung vorregistrieren: `579a89bc1d9c3ef133d59033ca62c35a8fef5655` (sechs bisherige Node-Pins) beziehungsweise `82a850599d9645d89a7b622220000626d54f96a0` (genau sechs qualifizierte Nachfolgepins). Zuvor nur vorbereitete Profile `521e…`/`f6b4…` wurden ersetzt, nicht produktiv freigegeben. Historische promovierte Profile bleiben unverändert anerkannt.
- #1181 enthält die begrenzte Vorregistrierung und dieselben adversarialen Signer-/Katalogtests. #1182 bleibt Draft bis vollständiger neuer nativer QA, tatsächlicher Stable-Integration und vollständiger Aktivierungsabnahme. Main/Stable sind weiterhin `a00739ef38c4b976a2eab23265c60161b4d2a430`, v0.9.85.606.


## Origin-boundary continuation · 13 December 2026, 21:20 CET

Current authority remains Main=Stable `.606`
`a00739ef38c4b976a2eab23265c60161b4d2a430`. Existing `.607` predecessor
#1181 at `9fff13e38afbe5c650fabdfa61f19f6328fbc123` is in Source
`49157578058/1`; no competing Ready, claim, publisher or ref update.
Pending source ancestry starts at latest secured child
`a65dcd7ea5de91dd82710df9921c1d724cbf73d2`, not the old PR head.

Code inspection found that the browser catalog and Full Installer endpoint
reader used default redirect handling. Both now reject redirects; the browser
also omits credentials, and the Python admission checks the final exact URL
independently. A matching proxy header and manifest digest on a redirected
response cannot qualify removal of app data. Tests cover each browser catalog
request and five redirect status codes plus a foreign response with valid headers.
The normative independent-data contract records this boundary explicitly.

Live GET-only observation: target latest.json returned HTTP 200, CORS `*`,
`ruc-schema-v1`, model run `2026-12-13T13:00`, immutable reference
`ea45bc9deeaa72cbee61f82e2fa174168c6f5b337d62f54400d33b945064e93a`
and 1,916,466 manifest bytes. This historical target data is not fresh activation
evidence. The same-origin endpoint returned HTTP 403 from this environment;
no claim of live old-client proxy acceptance is made. Neither publication nor
production flags were changed. Actual promoted `.607` integration, fresh native
QA and the full/Fast live concurrency/rollback/cutover acceptance remain required.

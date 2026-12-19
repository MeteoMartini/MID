# MID Code Scanning: 19 December 2026

User-authorized remediation of `MeteoMartini/MID/security/code-scanning`.
Initial verified promoted base: **0.9.85.634**, commit
`8643147c5970b628db79718eee166a774b328642`, tree
`e930645ed8403c9e4b9edbf2e333d0e42095b108`; main and mid-stable matched.
The initial .633/Main drift was reconciled by observing the actual .634 promotion,
not by importing the unpromoted Main tree. Existing #1254 browser-fixture work
was already included in .634. No duplicate implementation or donor closure.

## Live alert disposition

Initial: **70 open / 106 closed**. Verified after scoped, documented UI actions:
**26 open / 150 closed**. No scanner, rule, workflow, branch protection, review
or approval disabled. No blanket “won't fix” dismissal.

41 independently inspected false positives were dismissed with concise reasons:
`108,109,117,119,120,122,123,124,125,126,127,131,132,133,134,135,136,137,139,140,141,142,143,144,145,147,148,149,150,157,158,159,160,164,167,168,173,174,180,181,182`.

They concern fixed JSON test fixtures/VM execution, negative-fixture assertions,
private test directories, descriptor-verified readers, intended issuer-bound
public provenance, and fixed-provider API requests. Each was inspected in its
actual source context. In particular #134/135 are numerical snowline test inputs,
not concealed executable payloads; #149/150/160 already bind opened descriptor
identity and bounds. Issuance request credentials are not the public OIDC proofs.

Three historical path alerts **#100/#101/#107** were closed as **mitigated** only
after verification of promoted .634: their handlers use immutable preloaded asset
tables and validated stylesheet loading. Request URLs never reach filesystem reads.

## Remaining 26: source corrections, pending protected integration and rescan

| Alerts | Correction |
| --- | --- |
| #178, #179 | Single-pass DWD HTML entity decoding; decoded output is never decoded a second time. HTTPS/DWD hostname fence retained. |
| #175, #176, #177 | Public core weather adapter errors use fixed availability text instead of raw exception messages. HTTP status, stale-cache behavior, model/source status and missing data remain distinct. Generated worker mirrors synchronized from canonical sources. |
| #104, #105, #170, #171 | Native-map fixture exceptions return a fixed text/plain 500, never raw filesystem exceptions or reflected HTML. |
| #102, #116 | Native-map and paired-verification fixture CSS is loaded from validated, fixed stylesheet names before the server starts; request-derived paths no longer reach filesystem APIs. |
| #121 | Polar browser fixture accepts only literal light/dark theme values before HTML interpolation. |
| #155 | Parse the already validated mirror URI and compare its exact hostname. No substring-based hostname classification. |
| #128, #129, #151, #156, #161, #162, #163, #165, #169, #172 | Shared bounded regular-file readers use O_NOFOLLOW/O_NONBLOCK, validate actual descriptor type/size and prior dev/inode/mode/timestamps, and verify state again after the bounded read. Existing hardlink, manifest, digest, signature and authority checks retained. |
| #166 | Open native installer identity metadata without following symlinks or truncating first; validate the descriptor and single link before truncate/write, always close it. |
| #130, #138 | Screenshots/traces use private mkdtemp trees. The existing map timing consumer keeps its canonical filename, created exclusively with wx/0600; pre-existing paths fail closed. No coverage, loops, timeouts or budgets removed. |

## Local verification

- Exact Node **22.23.5**, repository's canonical `run-vitest-pilot.mjs vitest@5.0.2`:
  **1379 passed, 5 explicitly skipped**, 124 files (121 passed / 3 skipped).
- Node 22.23.5, regular-file, native reuse and independent source-verifier suites:
  **47/47 passed**. Includes actual CLI consumption and negative identity cases.
- Existing build-parity regression entry: **1079 passed, 1 skipped**, Node 24.24.0
  (supplemental local runtime, not a substitute for native Node 22 qualification).
- CSS evidence suite: **20/20 passed**, including hardlink and distinct-tree rejection.
- Existing security diagnostic, bounded process/APT, aggregate-source, core forecast,
  fallback, model metadata and snowline/DST/NoData checks passed. Snow interval
  suite retained **178 assertions**.
- TypeScript check, production Vite build, worker syntax and unchanged distribution/
  startup budgets passed. 150 assets, initial JS gzip 717304 B, initial CSS
  gzip-9 248646 B. This is a local candidate build, not a released application.
- New adversarial unit coverage checks one-pass entities, DWD host fence, symlinks,
  inode replacement, hardlinks, file budgets and secret-bearing upstream exceptions.
- Offline maintainer-defense workflow audit: zero findings; proposed patch empty.
  This narrow offline result does not replace live ruleset or CodeQL verification.

Local paired-verification browser: **14/14 viewport/theme cases passed**.
Local search browser: **12/12 viewport/theme cases passed**, including native
CDP interactions, first tap, focus, late responses and keyboard resize.
The complete native-map/units/totals/navigation/WMS browser script exited 0
under Node 22.23.5 and pinned Chromium headless shell: 10 temperature/rain,
10 wind/gust, 10 forecast/observed totals and 10 navigation cases, retaining
all export, original-value, missing-data and responsive assertions.
The full unified-map script was syntax-checked; its unchanged full native CI
matrix remains required. Final protected CI results belong to the PR.
An initially attempted system Chromium launcher was incomplete (missing actual
binary), and the full Chrome binary could not create its process-singleton socket
in this execution environment. Neither failed launch is a browser PASS. The
subsequent successful runs use pinned Playwright 1.56.1 / Chromium 141 headless
shell, without relaxing the repository tests or their assertions.
Physical iOS/Android, WidgetKit and VoiceOver were not tested by this change.

GitHub supplied current source, rulesets, identity/permission and PR evidence;
the authenticated browser supplied unsupported alert-management operations.
OpenRouter MID was checked with hard USD0 limits and 998 free calls remaining.
A single subsequent pinned defensive file-I/O review request
`mid-codeql1261-fileio-review-20261219-01` returned provider 429/OUTCOME_UNKNOWN;
a read-only receipt confirmed that state. No model response, review PASS or cost
receipt exists; no retry or replacement inference was made. Copilot also reported
exhausted review quota. Deterministic native checks remain independently required.

## Native qualification and regression alignment

At original head `40f794a5bd5530cd5efd58771ea2792d704ba4aa`, native Draft
50465381522/1 passed. Full A/B 50465381501/1 passed both independent builds and
byte/input parity, but both core-3 jobs failed on the existing warning geometry
assertion expecting raw `/outage/`. This is not a full A/B PASS or retry warrant.
The two existing geometry/fallback tests now require the exact safe availability
message and explicitly reject internal exception details in the complete public
response. All original warning counts, point/area/polygon authority, language,
severity and fallback assertions remain. Their Node22.23.5 checks passed.
A changed head must receive fresh native qualification; historical successes
remain bound to their original head.

## Fresh .635 integration baseline

The .635 publication is now complete: Main=mid-stable=tag
`6fa46e7eb4d9061faad8439e5fa03e55a05bcc16`, tree
`335a4499158899c4748b19d6087790f5cf53c650`; original installer
50470501218/1 SUCCESS (19 PASS / 4 conditional SKIP), release 488955508.
The canonical .635→.636 candidate preserves that entire promoted tree and applies
only the secured #1261 delta. Both generated worker mirrors were regenerated on
version635, rather than importing older .634 full-file mirrors. All promoted
Widget fixes and exact historical comparison projections remain intact.

Donor head `e4112df94df357fac6e2ed7d36e229861dae6c18`, tree
`ca8fda57ea93ecd44e3f75c65f02f94ba0bb9746`, completed native Draft
50467174954/1 and full A/B50467176725/1: **all 25 jobs SUCCESS**, both builds,
byte/input parity, all 20 original regression shards and final comparison.
These are historical donor results on .634; fresh .635 combined qualification is
required and must not be inferred from them. Current results belong to the PR.

Fresh combined local checks on .635: Node22.23.5 Vitest **1379 PASS / 5 explicit
SKIP**, descriptor/native-consumer/verifier suites **47/47**, CSS artifact
adversarial checks **20/20**, and both original warning-geometry/fallback scripts
PASS. TypeScript app and node projects, worker syntax, Vite production build and
unchanged distribution/startup budgets also PASS on supplemental host Node24.24.0.
Build output was isolated from tracked dist: 150 assets, initial JS gzip717312 B,
initial CSS gzip248630 B. These are local candidate results, not native release,
network/parse-time, physical-device, WidgetKit or VoiceOver evidence.

## Integration boundary

This P0 continuation of #490 is prepared as the sole next security candidate on
actual .635. The original #1261 remains a secured donor until actual transfer;
Audit #1262 is an independent preparation focus. Target .635→.636 and notes do
not reserve a version or authorize a queue, claim, Ready transition or release.
The existing Leit-Integration must run fresh combined native QA/reviews and all
mandatory Source/A/B/worker/data/signer/consumer/deployment gates, then use the
existing protected queue/recheck path. The five immutable planner/observer
modules and normative release contracts are untouched. Do not dismiss the
remaining 26 as fixed until actual protected Stable transfer and a fresh CodeQL
result (or a precisely evidenced current mitigation) exist.


## Actual .636 scan and bounded follow-up

Published .636: `1e534043e53ab88b9e921db33c90d50b5cfd9718`, tree
`cbf8830d968a71c61a616cd4f40eeea6fb346ba8`, installer `50475048417/1`
SUCCESS (19 PASS/4 conditional SKIP), release `488991108`. Stable CodeQL
`50476651697/1` and Main-only `50476784512/1` both succeeded on that commit.
Actual Main UI: 4 open / 175 closed. 22 of the prior 26 disappeared in the
fresh analysis; four remain genuinely actionable, not dismissed.

New #183/#184 concern deliberate rename/recreate and reset of private mkdtemp
node:test fixtures and were closed as Used in tests with explanation. #185
was closed as Mitigated: O_NOFOLLOW/O_NONBLOCK, no truncation on open,
fstat regular/single-link and subsequent truncate/write on that same fd.
This does not claim arbitrary ancestor-path race immunity.

Follow-up on actual .636, targeting .637, completes #104/#105 JSON MIME +
nosniff headers and #176/#177 exception-to-public-response paths in remaining
canonical modules and generated mirrors. Error strings in public diagnostics
use fixed messages; source/status/availability and all data fields remain.
The phase 400/429 classifier keeps the raw reason locally to preserve bounded
retry decisions; only fixed messages enter its public diagnostics. No scanner
exclusions, rule suppression, reduced test budgets or extra publisher.

Regression tests inject a hostile layer/time string into the actual QA handler
and verify JSON content type, nosniff and exact data roundtrip. Actual worker
routes reject upstream promises containing credential/path sentinels and assert
no disclosure, including canary's 503/verified=false/productionEnabled=false.
Fresh local and native outcomes belong to the exact PR evidence, not assumed
from this preparation entry. #490 stays open until actual final scan disposition.

The rejection test exposed an existing temporal-dead-zone bug in site-context:
the route used shared lat/lon before their declaration. Move only that binding
next to URL parsing; retain the existing validation at its original point and
all route-specific validation. The test requires an actual upstream call so a
ReferenceError cannot masquerade as a successful no-disclosure check.

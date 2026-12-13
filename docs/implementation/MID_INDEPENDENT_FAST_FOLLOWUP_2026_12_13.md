# Enabled Fast Lane: required completion of A+C+D

Live repository variable `MID_RUC_FAST_PAGES_ENABLED=true` was read on 13 December
2026. Preserve it. Until independent native Fast acceptance, keep the current
legacy mode and do not omit RUC data from application artifacts.

## Implementation direction, not activation evidence

Keep MID's existing four cron expressions as the only scheduling authority.
Independent mode delegates existing Fast schedule/manual intent through one
bounded target dispatch (`lane=fast`); no new cron. Disable the old MID native
Fast calculation/site publisher only in the qualified independent mode. Shadow
mode retains the original behavior. Full and Fast target publishing use the
same `mid-data-pages` serialization lease.

At the target, pin promoted MID Stable and execute its original native Fast
selector, GRIB producer, pointer staging, exact-field/UTC/NoData validators and
lossless chunker. Reuse those meteorological algorithms, do not implement a
new weather model or relax four-hour validity. Build and independently verify
all native bytes and the existing JS point reader. This target does not build
the application, require idle MID Main, or deploy the application site.

Resolve the previous original data Pages artifact with authenticated run,
attempt, deploy step, artifact ID/digest and expiry; download with digest
verification. Verify its public root/immutable identity before and after staging.
Retain its original full snapshot, catalog and public core bytes while replacing
only Fast with a strictly newer original native run. Original root manifest
stays legacy-compatible. Add a separate SHA-bound `fastSnapshot` reference and
immutable `snapshots/fast-<sha>.json`; root changes are atomic with the Pages
site. Full updates must preserve this independently admitted Fast namespace,
including original proof and byte hashes; never silently drop it.

The target's actual GitHub issuer RSA signature needs a distinct versioned Fast
proof binding exact target repository ID (1495237160), target workflow path,
reviewed target publisher SHA, run/attempt, original native manifest SHA and
promoted MID decoder identity. Existing legacy MID-issued Fast proofs remain
strictly separate. Worker verification must accept the new proof only in the
qualified independent mode with exact configured publisher pin; no generic
repository/issuer widening. Read original proof and immutable chunks from one
fixed configured data origin. Expose old same-origin `fast/*` URLs without
caching mutable Fast pointers/proofs as immutable objects.

Native acceptance must cover public full+Fast union, original byte reassembly,
GitHub issuer proof, current Worker consumer, old URLs, missing/corrupt/expired
objects, concurrent full/Fast intent, app release overlap, lineage drift and
rollback. Until then this is work in progress, not production completion.

## Current evidence/fences

- MID Main/Stable v0.9.85.606: a00739ef38c4b976a2eab23265c60161b4d2a430.
- Target full-data publication verified 49137862569/1: 3082 objects,
  526253610 bytes, original manifest ea45bc9deeaa72cbee61f82e2fa174168c6f5b337d62f54400d33b945064e93a.
- Newer original MID full producer 49134458921/1 completed all calculation,
  preparation and legacy publication gates successfully at 17:04 UTC.
- A target dispatch for that newer full producer was attempted in the browser,
  but no new run or success receipt was returned. Outcome UNKNOWN; do not retry
  this mutation blindly. Read target run history before deciding next action.
- Target native Fast preparation PR #3 merged with protected native tests:
  publisher 86485971da2345f1412acb84b796d57e36c79f53; native run
  49145650172/1 (33 Python tests). No data publication or activation from this PR.
- Source #1182 adds the independent Fast issuer, original-science delegation,
  full/Fast preservation and explicit original-artifact rollback. Local source
  suite: 32 tests; target suite: 33 tests; prepared lineage: 14 tests; types pass.
  The corrected native-map fixture passed the full actual Chromium matrix.
- Prerequisite #1181 exact head c4b1d4b58c1655a1c8a32454d072a6381409cf27:
  native Unit/Coverage success. A/B byte parity success; complete A/B and targeted
  regressions still running in 49144693940 and 49144693988. The original CSS
  failure remains preserved. Fix captures only original live sheet/DOM backend
  identity; 18 existing integrity cases and 5 new adversarial cases pass.
- No Source Ready, queue, app merge, activation or promotion requested yet.
  Productive MID remains the verified .606 Stable. Fast remains enabled.
  Versioned publisher authority activationQualified=false. Native full/Fast
  science, live issuer, consumer, concurrent publication and rollback acceptance
  on promoted source remain mandatory before the later protected cutover.

## Late Source/review and enabled Fast Installer completion

- Prerequisite c4b1 full Source 49147388042/1 passed. Bot 49148859381/1
  stopped at its reviewguard before claim/merge: four late Cubic findings.
- These are addressed in prerequisite 60bf0484f7940d7d2a276018d47c635d9f889a2f
  (tree c796bd70cdc98d77c1b7e39d5ebd91b9539b8af9): detached/inactive and
  unrebound CSS owner only; actual negative diagnostic results; mandatory
  native wrapper imports; exact installer patch/hash derivation. All 42 threads
  resolved. New Draft Unit/Coverage passes; 49149843243 A/B still running.
- Local required parity wrapper: 873 pass, zero failures, one existing skip;
  eight CSS countercases and exact installer derivation pass. Real 390 Light/
  Dark management, navigation, Radar/WebGL and CSS checkpoint pass (45.3s).
- The independent candidate now also removes the enabled Fast Installer's
  remaining legacy app-archive download/copy. The unchanged Installer hook
  reads activated versioned authority, verifies live same-origin routing,
  GitHub issuer, immutable Fast manifest and shipped native point reader.
  Models may advance without invalidating the app. Expired/absent Fast is
  explicitly unavailable under existing fallback semantics, not admission or
  initial activation evidence. Corruption/foreign authority still HOLD.
- Local independent wrapper: 37 Node cases, including real RSA transport,
  publisher/namespace/expiry countercases and real Worker binding change.
  Python additionally covers four Installer cases and five recovery cases.
  This is implementation/fixture evidence, not native live Fast acceptance.
- MID_RUC_DATA_PUBLISHER_SHA=86485971da2345f1412acb84b796d57e36c79f53 was
  saved and read back in repository variables. No mode or activation change.
- Main/Stable remain .606. Do not retry the halted old publisher or old dispatch;
  fresh exact-head Draft/Source review acceptance is mandatory before .607.


## Shipped Worker chunk prefix correction

The complete pre-promotion preparation `60fbee61442090b346617c808891e2b82135630b`
retained a legacy `/ruc/fast/pages/` pathname guard in the actual Worker point
consumer, although independent mode already selected the exact allowlisted
`https://meteomartini.github.io/MID-Data/` base. A positive signed native fixture
therefore returned null before the first chunk request. The new executable
countercase reproduced that failure against the unchanged Worker.

Only the expected pathname prefix now derives from that already fixed Fast base;
the exact origin check, safe original key grammar, publisher authority, original
manifest and chunk digests, native decoder, freshness and Missing/EPS semantics
remain mandatory. Both generated Worker mirrors are regenerated from source.

Five additive cases run the real shipped Worker and its real binary decoder with
locally signed RSA issuer fixtures: complete independent point transport,
foreign/nested origins before I/O, signed unsafe chunk paths, corrupt bytes and
publisher mismatch without manual-digest or R2 fallback. The independent module
instance isolates key caches so all original legacy assertions remain unchanged.
The existing mandatory independent-data wrapper also executes the entire shipped
Worker-point suite. No target publisher pin, active installer profile, production
mode or original data is changed. Local fixture acceptance is not original DWD,
native Source/Installer or live cutover acceptance.

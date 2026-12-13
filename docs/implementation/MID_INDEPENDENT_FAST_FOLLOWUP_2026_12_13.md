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

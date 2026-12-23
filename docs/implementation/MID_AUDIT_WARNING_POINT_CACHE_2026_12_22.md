# Point-bound official warning cache — 22 December 2026

This supplement preserves the entire saved warning donor
`25b4a39c52c8a5ad9ffbbe840c2326a8d7fc46c6`, tree
`685dbe9bc76a983efb3fd56d7d86771db4f0ed14`, including its mobile-P0 parent,
forecast-independent warning startup and accessibility/source-integrity fixes.
It belongs to the existing #1307 design/audit preparation. No new release
target, source branch, queue, publisher or release train is activated.

## Confirmed P1: WARN-POINT-CACHE

Two distinct cache paths can suppress a warning at a newly selected point:

1. App's generic analysis cache reuses a complete warning response within
   650 metres. A named, fresh empty DWD feed for A therefore prevents any
   query for B approximately 445 metres away, even if B's own response
   contains a red official warning. This is a source-identity error, not
   uncertainty in an interpolated weather parameter.
2. The adapter's explicit `alerts:v2` cache key rounds coordinates to three
   decimals. Points 50.8 and 50.8004 at the same longitude/name/country share
   that key despite different original source queries.

The cache code is present in promoted .655 and remained in the saved warning
donor. The new deterministic countercases execute the actual App closure plus
the actual analysis cache, and the actual adapter plus Worker transport/cache.
Both fail against the unchanged donor; the other 42 focused cases pass.

The independent original production-bundle browser reproduction selects A then
B using real favorite buttons. At B, the original App makes no B warning
request and renders "Keine amtlichen Wetterwarnungen". The controlled source
would return a red warning for B. This is an observed missing-warning result;
no real-world warning boundary or actual live warning is fabricated.

## Correction: one existing cache, complete source-query identity

- Remove only App's duplicate official-warning analysis-cache read/write.
  Station, air-quality, radar and other caches keep their existing behavior.
- The already existing Worker client owns warning reuse. Its normal cache-key
  function includes every original query parameter, including the unrounded
  coordinates, country, name, administrative context and language. Remove the
  adapter's redundant rounded explicit key; add no new key builder or cache.
- Keep the three-minute fresh allowance and the previous no-expired-fallback
  correction. Returning to A reuses A's original receipt without making a
  third HTTP request or starting its age again in another cache.
- Preserve sequence/abort guards, independent startup, original official
  content, source checks and all weather arithmetic. App's defensive CAP
  sentinel check is case-insensitive, consistent with the shared adapter.

CAP 1.2 section 3.2.4 defines affected areas through polygons, circles and
geocodes. [OASIS primary specification](https://docs.oasis-open.org/emergency/cap/v1.2/CAP-v1.2-os.html).
The engineering implication here is to keep each source query's identity;
the standard does not prescribe MID's cache TTL or a spatial-reuse radius.
No warning geometry, threshold, interpolation or meteorological model changes.

## Checks and boundaries

- Focused actual-source tests: 45 PASS (18 App/startup/presentation cases,
  27 adapter/transport cases). The two new point-identity failures reproduce
  before correction. Additional controls cover A→B→A reuse and original TTL,
  plus the case-insensitive sentinel guard.
- Complete Vitest 5.0.2 / Node 22.23.5: 1725 PASS, five existing skips.
- Actual production bundle / Chromium 141.0.7390.37 headless-shell: all 12
  phone/tablet/desktop Light/Dark profiles pass real favorite A→B→A selection,
  a separate B warning query and visible original B message, cached A return,
  exactly two HTTP warning requests and no page overflow/runtime error.
  Original-donor reference: one phone-Light reproduction fails the same
  correct expectation, with zero B requests; this is before-evidence, not QA PASS.
- Both TypeScript projects and production build pass. Main JS is
  1484397/1500000 bytes, CSS 1749894/1760000 bytes; existing distribution/startup
  and feature budgets pass. Fifteen existing focused regression programs pass.
- The existing request-reuse purpose keeps all 16 cache-behavior groups. Its
  obsolete requirement for the removed App warning-cache implementation is
  replaced by the original point-bound adapter requirement and prohibition on
  recreating the duplicate writer. The actual HTTP/cache controls above protect
  reuse; no required inventory entry or budget is removed.
- Attempted local WebKit 26 setup/launch is blocked before page start by missing
  GTK4/Graphene/WOFF2 libraries. No WebKit, Safari, physical iOS/Android,
  WidgetKit or VoiceOver acceptance is inferred. No privileges were added to
  install OS dependencies. Browser fixtures contain no live warning data.

The lower JS byte count is a build-size observation only. The correctness-
required new query for B is intentional; there is no claimed end-to-end
latency, memory, P50/P95 or net resource improvement.

## Integration boundary

Save this narrow delta as ref-free Git objects on the exact donor parent and
record it in #1307/#523. The one lead-owned #1308 recovery remains first.
Its ee4 Source50987260709/1 succeeds, but A/B50985854914/1 fails core1/B
Job157406450094 on seven missing original CSS sheets. Existing counts-only
failure does not prove GC as the sole native cause. The independently supplied
CSS-retention donor2973fdc00666d3d722818d6252ecc47a9102401d is a separate
lead intake; this warning package does not modify its helpers, root or gates.

After actual recovery promotion, re-read Stable, compose the mobile-P0/warning
lineage without overwriting later R6/R7/R8 work, and qualify fresh combined
Source/review/required A-B, bot merge, signer, consumers, Worker/Pages, Stable,
catalog and live-warning gates. Local testing/ref-free storage is not
integration, publication or live acceptance. Keep umbrella issues and donors open.

# Central event-weather consumer product – inactive intake #1505

28.12.2026 Europe/Berlin. Prepared for Zoch-Hub; not a target, Ready claim, active release train or publication. Base mid-stable 2026.12.27.7 `f9019ad3bf98915ca41552cd6953d05facd3468c`, tree `8f8f86dae71e12a5a64c2d714a64ea1216dd4969`. Existing active focuses #1488/#1503 remain with their owners. This completed consumer proposal is held for LC prioritization in the next available preparation slot.

## Purpose and scope

Zoch-Hub 2.6.2 already consumes native-widget-feed, forecast-fusion and forecast-core, but duplicates ERA5 calendar-day aggregation and EC46 scenario weights. This product exposes the existing canonical MID climate and EC46 calculations centrally. It adds no model family or scientific weighting scheme. Medium-range and hourly weather remain their existing MID products. Seasonal monthly scenarios beyond day 46 are outside this consumer profile; no daily seasonal forecast is invented.

`GET ?mode=event-weather&lat=50.77599&lon=7.07168&date=2027-02-08`

Response schema `mid.event-weather.v1` includes date, generatedAt, actual Worker version, units (°C/mm/kn), climate, subseasonal, and provenance with a sourceDigest. The digest includes the canonical source graph and exact bundled implementation/transport output. Zoch does not pin a scientific source commit; the next compatible, protected MID deployment automatically updates its source on subsequent cache refresh. This is data/API reuse, not importing arbitrary executable code into Zoch.

## Single calculation authority

`scripts/lib/buildEventWeatherProduct.mjs` directly bundles `fetchTravelClimatology` from `src/travelPlanner.ts` and `loadTravelForecastFusion` plus evidence functions from `src/travelForecastFusion.ts` / `src/travelForecastPeriodEvidence.ts`. Those canonical modules remain unchanged. The generated factory replaces browser network transports only. Browser medium/seasonal transports explicitly reject unsupported use; this product calls the fusion only in its EC46 range. No eval or dynamic code generation occurs in the Worker. Native weekly metadata/units/time-axis admission precedes the canonical parser.

`scripts/build-maintenance-aggregates.mjs` regenerates the runtime automatically before assembling both Worker mirrors. Future shared algorithm changes are therefore incorporated by the existing build and release process. The existing mandatory `test-travel-center-forecast-fusion-098429.mjs` imports both new verification modules; no existing test is removed, downgraded or reassigned to a different shard.

## Semantic contract

- Climate is the canonical 1991–2020 calendar-day reference, with independent per-field reference-year coverage; missing values serialize as null. Real 0 remains valid. Daily gust is distinct from mean/max wind; API gust units are knots.
- EC46 applies only to a full native Monday–Sunday UTC week wholly inside the 46-day request window. A partially covered target week returns `target-week-incomplete`, weekStart/weekEnd/eligibleOn/coverageEnd. Native missing anomaly returns `missing-week-signal`; invalid or unavailable provider returns `source-unavailable`.
- A temperature trend requires canonical `ec46DailyApplicability(...).temperature`. Cloud-only fusion must not qualify a temperature scenario. Model share and shifted temperature quantiles come directly from the canonical fusion.
- Daily precipitation amount, wet-day frequency and gust stay climatic in the weekly temperature scenario. Weekly fields are not seven daily event forecasts. Canonical GEFS corroboration and its independent mean/time-basis admission remain intact.
- Reference gaps, source failures and outside-horizon states stay distinct. No raw upstream errors, credentials, personal locations or organization data are returned or persisted.

## Operation

Read-only GET, strict finite coordinates and real calendar date. Fixed upstream host allowlist; canonical source AbortSignals are composed with a 30-second transport deadline and remain effective. No new binding, secret, paid plan, scheduler or production publisher. Product cache is bounded to 32 entries/in-flight operations, fresh for five minutes and at most 24 hours stale on provider failure; failures are damped for one minute. Edge and memory cache keys include actual Worker version, implementation digest, UTC date, target date and coordinates. Stale responses are marked; Zoch suppresses stale model scenarios and may show the explicitly stale central climate reference.

## Verified locally

- Canonical product: 22 assertions, including missing/zero, UTC window, complete week, native anomaly, provider rejection, climate reference and cloud-only negative case.
- Actual generated full Worker: 25 assertions, including method/input guards, cache/cooldown, generic errors and canonical source-abort propagation.
- Existing climate/fusion/request-budget regressions and complete TypeScript checks passed on .7 source. Build-generated Worker parses and mirrors match.
- Zoch consumer: 55 contract assertions including automatic changed version/digest/value after cache expiry, all roles, stale/malformed products and complete absence of local archive/EC46 algorithms. Full existing Zoch server/client/form suite passed.
- Browser: 32 standalone consumer states and 32 coupled full MID/Zoch states, 320/390/820/1440 px, light/dark, no overflow/runtime errors and no axe WCAG-tagged violations. This is automated Chromium evidence, not physical iOS/VoiceOver certification.
- Existing Zoch PWA suite: 105 assertions passed for actual login, role manifests, offline navigation and online recovery.
- Real public provider bodies: ERA5 797140 bytes, GEFS 23838 bytes, EC46 1192 bytes; local runtime produced a valid Feb 8 reference/incomplete-week state and an applied Feb 4 1.4 K anomaly / canonical ~24.9% share. These are actual provider data in a local runtime, not a production endpoint acceptance.

Independent review found cancellation loss, cloud-only temperature misclassification and a scratch-dependent browser harness. All three are corrected with dedicated checks. Standalone Zoch browser runs require no adjacent MID checkout; coupled runs explicitly set MID_SOURCE_DIR.

## Remaining release and acceptance gates

LC must prioritize this inactive intake without creating a third active preparation focus, refresh the exact Stable/heads/paths, integrate the exact producer paths and re-run all required native Source/review/build/Worker/signer/consumer/installer/Pages/Stable/catalog gates. No target, queue, Ready or publisher authority is granted here. Native Cloudflare cold/warm CPU, rate/cost envelope, actual provider delivery through the deployed Worker and cache invalidation still require qualification before activation. Local checks do not substitute for those gates.

After central promotion: verify live schema/date/digest/version, incomplete/available source states and actual origin. Then compare fresh Zoch production source with the 2.6.3 consumer candidate, deploy within existing Zoch authorization, and verify actual delivered version, public/protected APIs and UI/PWA updates. Until then production remains Zoch 2.6.2. No D1 migration or real registration/payment/planning changes are part of this package.

Rollback: the normal MID release rollback and the recorded previous Zoch Worker version; weather cache namespaces are distinct and no organization database data is migrated.

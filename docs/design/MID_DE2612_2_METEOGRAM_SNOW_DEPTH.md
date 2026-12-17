# PromptDE2612.2 · Schneehöhe ohne falsche Nullwerte

Completed narrow preparation / DEFERRED_CAPACITY. No active third focus, Ready/queue/release or new version reservation.

## Problem and resulting behavior

On promoted .620 the meteogram rounds 0.4 cm to `0 cm`, rounds 0.9 cm to `1 cm`, and appends `cm` to missing values. Malformed inputs accepted by generic Number coercion can produce false zeroes or curve points. The existing app-wide precision contract requires true zero `0 cm`, positive sub-centimetre values `<1 cm`, and missing `–`.

Reuse `formatWeatherValue` through the exact `formatWeatherAmount` adapter already present in APR #1148. Do not copy the APR snowfall/calculation changes. Adopt the snow-depth adapter from the ref-free candidate bb5a5fae796ede0756fcbc6eae1573e0c8223bd6 selectively on actual .620. Keep the original raw data and instantaneous time indexes; numeric strings retain existing semantics, invalid/negative/overflow values produce null before geometry. Precipitation bar SVG titles now use one equivalent text string, as required by React 19, instead of an unsupported child array discovered by actual SSR.

No new formatter policy, CSS owner, request, dependency, source scheduler, data authority or budget. Existing snow visibility threshold and whole-cm ticks remain unchanged. Other precipitation/phase `??0` paths are a separate unresolved APR issue; this is not app-wide Missing-data completion.

## Exact source and coordination

- Source repository: MeteoMartini/MID. Verified Main=mid-stable=ef126cd8537c26038de66a855513f91cbd3dce01; tree b65f492289d22711623a634392f0573a415125a8; package/baseline/registry/latest v0.9.85.620.
- Data Main: 38641fcc9af6018c67bf6f5d5205b3998b53740a; tree 17e3847528b3ff044530ec68c7439a05280e2273. This is repository context, not a new qualified production authority.
- Current .621 lead #1219 has disjoint security/CodeQL/governance paths. Maps #1220 appeared during qualification with three disjoint MapLibre/QA/documentation paths. Leave this completed design donor DEFERRED_CAPACITY behind the existing priorities, with no ongoing implementation, third active focus or productive train. Lead determines next intake after fresh identity/path checks.
- Existing broad design #1150 at 888aad245b63c30bc27ce1caa9f57ae48378626d and APR #1148 at 50dd20078c2f69535d2f4219bb491c9109455186 remain historical donors, not concurrent writers. Do not reapply the same snow-depth helper when later composing APR; retain its additional tests/scopes. Neither donor is closed before actual qualified Stable transfer.
- Eight active Rulesets read; permitted trusted integration zone only, production branch guard unchanged. AGENTS, baseline, source-of-truth, package, registry and applicable UI/precision/cross-platform/release contracts read.
- Design direction: promoted `MID_ATMOSPHERIC_PRECISION_APPWIDE_BLUEPRINT_2026_11_23.md`, #523 and #1003. Original full Design Evolution 1.0 transcript was not recovered; no claim to have reread it. Existing shared chart/text semantics take priority over a cosmetic redesign.

## Executed qualification

- Node 24.24.0 / npm 11.21.3 (within repository engines), exact npm ci lockfile, no package/lock changes.
- Existing registered precision test now executes 28 metre-input/display cases, 13 quantity/unit cases and the actual React chart SSR; zero/trace/missing titles, curve gaps, integer ticks and non-mutation checked. Existing assertions retained. The pictogram/snow-depth and German-format guards are migrated from obsolete Math.round spelling to the canonical formatter/adapter; axis and all other assertions retained.
- Existing precipitation/snow units, mobile interaction, UI standardization and responsive-handoff scripts pass. Full App/Node TypeScript pass; aggregate regeneration causes no source drift.
- 2,000 deterministic old/new series, 171,268 samples: converted values, exact SVG paths, axis ticks and visibility decision identical for valid numeric/numeric-string/null arrays. Invalid input cases are checked separately.
- Both .620 Stable and candidate production Vite builds pass. Main, feature/lazy and distribution/startup budget gates pass with unchanged limits. All built CSS asset SHA256s are identical. Initial CSS 1,753,581 B raw / 248,647 gzip-9 / 212,071 Brotli-6 in both. Candidate initial JS +130 B raw / +43 B gzip-9; total distribution +265 B raw / +32 B gzip-9; lazy Meteogram chunk +132 B raw / +39 B gzip-9. No measured latency/energy/heap improvement. Build identity files record the local base HEAD while product blobs are modified; these are local QA, not release-attested artifacts.
- Browser matrix results and remaining native/hosted limits are attached to the PR handoff. Existing 320px/200%-text chart-header clipping and missing Escape listener in AppPortalPointTooltip remain separate #1150 findings, not fixed or certified here; touch tooltips expire via their original timer. No physical iOS/WKWebView/VoiceOver or full WCAG certification.
- OpenRouter MID: exact Nvidia nvidia/nemotron-3.5-super-vl-20261015:free; request mid-de26122-snowdepth-review-20261217-01; gen-1797485244-oWqT9m1uyVYLG5PeSbeg; complete stop, verified 0 USD receipt. Independent assessment REJECTED (0.5625): response wrongly conflates zero/trace, misstates the cm visibility threshold as metres, and asserts checks passed without their execution. No external approval claimed; deterministic and browser checks govern.

## Required integration

Use one protected lead intake and requalify after .621 on actual promoted Stable; do not merge the whole historical APR/Design tree. Preserve combined formatter consumers and all source/bot/git-tree-v2/signer/consumer/installer/product gates. Synchronize version, user changelog and release notes only in the actual canonical lead release. Draft QA alone grants no Ready, merge, publishing, data authority or donor-closure permission.

References: [Open-Meteo](https://open-meteo.com/en/docs) defines snow_depth as instantaneous metres, snowfall as preceding-hour centimetres; [W3C SC 1.1.1](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) supports equivalent text alternatives. The exact MID rounding rule remains a UI convention, not a universal WMO accuracy claim.

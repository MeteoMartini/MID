# R4 health: DWD Pollen workspace preparation

This is the health part of the existing R4 preparation focus, alongside Current/places #1298. It is not a new release train, queue entry or separate release-target reservation. Actual baseline is promoted .652, 1a29f3e71f7d0d4b0a3c6fa6a4f7923252fbde91 / tree 9eb9529810d2dd33e7c0a77e967f6cfd3865a984. Maps #1299 owns the active .653 Source path. Requalify the complete combined R4 delta on the actual next promoted Stable before Source intake.

## Product behavior

Pollen uses the same semantic WeatherWorkspace shell as Current/places. Its heading, loading announcement, regional source/time metadata, native DWD burden, relevant pollen chips and expandable three-day matrix are separate and readable. The controlled detail target exists while closed, with expensive detail content still deferred. Source times explicitly use Europe/Berlin and MEZ/MESZ, including on devices in another timezone. The existing worker supplies productUpdatedAt as a UTC ISO instant; checked-at fallback remains separately labelled.

DWD severity/label/coverage helpers, original seven native categories, unknown sentinel handling, region selection, relevant-first/all-eight stages and the refresh/cache effect remain unchanged. Actual zero remains no burden; missing/unknown is a dash with an independent incomplete-data label. The source refresh remains ten-minute/foreground as before; no new fetch loop. Raw technical refresh errors are replaced only in the tooltip by a user-readable pending-update explanation.

Normal phone tables fit without horizontal scrolling. Under extreme text enlargement/narrow containers only the genuinely two-dimensional table scrolls, with a named keyboard-focusable region, native ArrowRight and a reachable last day. Text is not shrunk or cropped. Metadata and current burden reflow. Controls retain real 44px geometry on desktop/tablet as well as phones; scoped control specificity fixes a shared desktop-token override found during QA.

## Verification

- Actual component, actual Worker client and production CSS, controlled synthetic DWD JSON; no live provider or medical validation.
- 32 local Chromium141.0.7390.37 cases: 20 normal phone/tablet portrait/tablet landscape/desktop profiles in both themes and Classic/Next, four 200%-text/300px-panel profiles, six genuine-zero/missing/past cases, two summer-time cases. Loading announcement, first tap/Enter, disclosure and all-eight stages, row/column associations, source metadata, no page/cell overflow, keyboard table access, one data request and no runtime error.
- Device timezone is deliberately America/New_York; winter product time must remain 11:00 MEZ and summer 12:00 MESZ. Original provider timestamps and burdens are not rewritten.
- Minimum sampled actual text/surface contrast: 5.58:1 Light, 10.22:1 Dark. This is scoped browser evidence, not full WCAG/VoiceOver certification.
- Both TypeScript projects, full local unit suite 1649 PASS / 5 conditional SKIP (131 files PASS / 3 SKIP), native-category/coverage regression and historical CSS-consolidation regression pass.
- The exact historic .169 fingerprint and all117 approved declarations remain enforced. The new lazy Pollen CSS is bounded by an explicit old/new blob fixture; only the historical in-memory comparison reconstructs the original. Production keeps its existing lazy CSS boundary. No eager-to-lazy move, inventory, workflow, shard/planner or budget change.
- New UI cases join the existing mandatory heavy-browser-state slot via test-forecast-display-persistence-0985166.mjs. No additional top-level test or shard. The previous .652 Source heavy-browser-state job156673557106 took540s against its unchanged780s job limit; new full native runtime must still be measured and pass. The local browser checker has a bounded timeout, never a test skip.
- Full local build and all13 unchanged budgets pass. Compared with the same-host .652 baseline: initial CSS remains1756090B /249128B gzip-9, initial JS720538B gzip versus720540B (compression noise, not a speed improvement), total code/text2060076B gzip versus2058130B (+1946B),152 assets unchanged. This standalone preparation includes the shared workspace as a deferred Pollen dependency; do not add these costs to the Current-only numbers. Measure the combined candidate again.

The report records HEAD/tree, dirty paths and actual input blob hashes; final clean-checkout replay is tracked separately. Original failed fixture/geometry runs remain diagnostics: missing TSX extension/worker fixture setup, undersized tablet control and extreme-width cell overflow were corrected; no profile/assertion/threshold was removed.

## Provenance and remaining gates

WeatherWorkspace.tsx and its CSS were copied exactly from the independently native-qualified own e108a22049df2f9089630c5743c2ad5b27eb0984 preparation; those component blobs are not yet promoted. Source/DWD effect and helpers are checked against actual .652. This is source preparation only: final combined native Draft, Source, A/B, signer, consumers, deployment, Stable/catalog transfer remain required. No physical iOS/Android, Safari/WKWebView, Dynamic Type device, VoiceOver or WidgetKit acceptance. No data-authority or provider change, external model review, paid call, release target or productive action.

# MID Design Evolution 1.14 — reliable ensemble detail interactions

## Scope and lineage

Continue the existing design owner PR #1150. Starting source HEAD is
`ced06bc4ea7d090901034174a95bc454f743cc6d`, tree
`8ef6d76a87ce259cf1a87c1b98870cfb2d80020b`. At intake, main and mid-stable are
v0.9.85.604 at `ebbfab5b0250b9fb517bc51dd83ca962036c5d12` (tree
`8109041b2834c339ee7123261918d5185345c156`). This specialist draft does not reserve a
release version or enter the release queue. LW 1.20 coordinates the existing lead
release; a later stable promotion requires fresh integration and qualification.

The starting approach is the existing DE18 detail-card donor from
[#975 comment 7597370375](https://github.com/MeteoMartini/MID/issues/975#issuecomment-7597370375).
Only its common detail renderer and inline hazard context are selected. Its
separate summary/export work, DE17 hybrid-input work and native table migration
remain outside this change. The full DE1.0 conversation is not a verified source
artifact here; promoted repository contracts and the verified donor/handoffs govern.

## User-visible changes

- Forecast detail cards expose a named group containing native controls. The
  whole card is no longer announced as an additional close button.
- One native **Unsicherheitskontext** disclosure keeps all original hazard detail
  strings inside the current forecast card. Titles, symbols, rounded values,
  ordering, Best Match provenance and the limitation against automatically raising
  warning levels are preserved. No meteorological computation changes.
- The mobile card has an explicit **Schließen** action. Desktop retains its single
  existing close action. Both close targets and the disclosure are at least 44 CSS
  pixels high; the desktop close target is also 44 pixels wide and has reserved
  header space. Focus outlines and existing Light/Dark tokens are reused.
- Enter and Space operate the disclosure. Its keyboard events do not bubble into
  chart navigation or document dismissal. Only an unmodified, unhandled Escape
  outside IME composition dismisses from within the card.
- Opening a card under a touching finger does not let the same gesture activate
  its newly exposed background or controls. Touch release followed by pointerleave
  remains a valid completed gesture; cancellation and leaving while pressed do not.
- A stationary pointerenter caused by removing the desktop close button does not
  immediately reopen the card. Actual pointer movement, a new pointer selection
  and chart keyboard selection remain available.

The shared renderer serves temperature, precipitation and wind detail cards.
Only the temperature hazard-context content is replaced. No dependency, data
request, global event listener, release workflow or performance limit is added.

## Reproduced defects and causal verification

Real React/Recharts rendering with the existing deterministic day-3 synthetic
90-kt fixture reproduced the original issue with both 390-pixel touch input and
1440-pixel keyboard input: activating the nested InfoHint dismissed the parent
card and unmounted the intended explanation.

Two additional event traces justified the small interaction guards:

1. Desktop: close-button click, card removal, then pointerenter on the underlying
   chart at the same coordinates without pointermove. This defect also occurs in
   the original source.
2. 320-pixel touch: pointerdown on the plot, card appears under the finger, then
   the compatibility click is retargeted to the card heading. Card-owned gesture
   tracking prevents that opening gesture from immediately dismissing it.

The first experimental leave-reset guard also blocked real summary taps because
touch emitted pointerup, pointerleave with buttons=0, then click. The final guard
resets on leave only while a pointer remains pressed. The failed intermediate
experiment is retained in external QA evidence and is not reported as a PASS.

## Regression coverage and limits

`verify-ensemble-plot-browser-0952.mjs` retains every existing real SVG/geometry,
weather-band, axis, hazard, viewport-resize, no-NaN and external-request assertion.
It now uses the actual production `midPresentation.css` cascade and the reusable
`ensemble-detail-browser-qa.mjs` interaction check in the same existing matrix:
320, 390, 430, 834, 1024, 1440 and 1920 pixels; Light/Dark; double root text size at
390 and 1024 pixels. Native touch/mouse and keyboard actions exercise disclosure,
content interaction, explicit and background closing, Escape and reopening. IME,
already-handled and modifier Escape edge events are labelled synthetic probes.

Four existing source guards replace obsolete whole-card-button and nested-portal
literals with the new semantic contract. Their unrelated source, weather,
rounding, axes and availability assertions remain intact. Production TypeScript,
Vite and all existing distribution/startup, feature and main-bundle limits remain
unchanged. Exact final HEAD, tree, run IDs and measurements belong in the PR
handoff and external evidence; exploratory runs are not exact-HEAD CI evidence.

The historical CSS integrity guard separately pins the complete current and
predecessor owner blobs. It reverses only the six exactly reviewed new rules in
its historical AST, retains the immutable .169 fingerprint and verifies the real
production aggregate independently. Nine source/AST mutation controls reject
changed values, extra or duplicated rules and reordered declarations/rules.

This browser evidence does not establish native iOS/Android, WidgetKit, physical
devices, Safari/VoiceOver or full WCAG conformance. Double root text size is not a
claim of native Dynamic Type coverage. Existing chart-wide keyboard/focus-return
limitations remain a separate DE17 follow-up; no modal focus trap or global focus
fallback is introduced by this nonmodal detail-card change.

## Integration boundary

APR #1148 at `50dd20078c2f69535d2f4219bb491c9109455186` also owns
`EnsemblePanel.tsx`. Its precipitation-probability availability and finite-interval
guards must be retained. Verify selective text-delta commutativity against the
final design source; do not overwrite that file with an entire historical donor.
The scoped CSS owner is `midC18EnsembleInteractionPolish.css`; regenerate
`midPresentation.css` through the canonical aggregation command. No extra
stylesheet, renderer, dependency or publisher is introduced.

This remains a Draft / QA ONLY / NO QUEUE handoff. The lead integrates on actual
stable, repeats required combined gates and publishes through the protected
release chain. Donor issues are not closed until stable transfer is verified.

## Design references

- [Apple Weather: forecast and weather details](https://support.apple.com/en-asia/guide/iphone/iph1ac0b35f/27/ios/27): maintain a concise overview with directly reachable detail.
- [W3C APG tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/): distinguish passive tooltip content from content containing interactive controls. The pattern is informative and under development; this card is a nonmodal named group, not a claimed modal dialog.
- [Weathergraph FAQ](https://weathergraph.app/faq): consistent time-based weather visualization with contextual detail; no third-party graphics or implementation are copied.

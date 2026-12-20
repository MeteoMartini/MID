# MID Design Evolution 1.14 — accessible widget preview

## Source and coordination

This continues the existing design owner [PR #1150](https://github.com/MeteoMartini/MID/pull/1150),
following the independently qualified Ensemble detail-card slice. Its starting
head is `b53a5c13a45272dd52678ef9203642154d3be400`, tree
`3e3c061e429c31728f03ebd8de942ad3923bb788`.

Main and promoted mid-stable are v0.9.85.605 at
`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`, tree
`ee58f63b858e9fd5a203a0620a758b9170fdc698`. Local combined qualification uses the
authentic GitHub merge reference `99ac100992e50ae33a04e0e07385bc576f471529`, tree
`975d78b437f9065eadfaa5882632f854539689f9`, with those two parents. The source
handoff preserves both complete parents and the promoted .605 contracts and
version mirrors. It does not reserve a later release version.

The ownership chain remains #523 / #1003 and the preserved widget donors
#1138 → #1141 → #1146 → #1150. The lead's separate .606 candidate #1179
consolidates governance #1178 and the completed cards handoff #1173. Their
inspected paths do not overlap this widget slice. The shared historical guard in APR #1148 requires the explicit
composition described below. Specialist status remains **Draft / QA ONLY / NO
QUEUE**; admission and publication belong to the lead's existing release chain.

The complete DE1.0 conversation is not a verified source artifact here. Current
promoted contracts, verified source and the existing design lineage govern this
continuation.

## User-visible behavior

The interactive Widget/PNG generator now exposes its existing horizontal
preview as a named region, **Widget-Vorschau**, with an explicit `tabIndex=0`.
This provides one stable keyboard entry before any nested curve or Ensemble
controls. The label does not change whenever a display option changes.

Scrolling uses the browser's native behavior. There is no new keyboard handler,
event listener, observer, live announcement or dependency. Arrow keys move the
focused preview; Tab and Shift+Tab move to its existing neighboring controls.
Home/End on the preview retain their native document behavior. The existing
chart's own focused keyboard surface keeps its existing day-selection behavior.

The preview gets a two-pixel outline with a two-pixel offset, using the existing
opaque `--primary` token. The existing forced-colors focus rule also includes the
preview and uses `Highlight`. Other controls retain their original focus styling.
Both CSS aggregates are generated from the canonical sources.

The existing output-only `urlExport` path omits the new role, label and tab stop.
The inner `.weatherwidget` remains the export `ref`; render readiness, PNG and
clipboard code, content, values and intrinsic dimensions are unchanged. The
seven-day interactive widths remain 744 px for cards, 904 px for curves and
1180 px for Ensemble. No meteorological calculation or data request changes.

## Corrected overflow diagnosis

The earlier #975 report reproduced a 698-pixel document at a 320-pixel viewport
in an isolated module fixture. It was not sufficient evidence for a production
overflow correction: the fixture omitted the actual `CollapsibleModule` layout
context. Its old/current CSS comparison also kept the newer widget runtime
fixed; the absolute `WidgetTemperatureValue` accessibility spans do not exist on
promoted .605.

The real `index.html → main → App → Mehr → Widget` path was separately checked on
.605 and on .605 plus b53. At 320 and 1024 px the document remains within the
viewport and a real `window.scrollTo({left:200})` leaves root x at zero. Cards,
curves and the actual rendered Ensemble were checked on the combined source.

A controlled counterprobe on the same unchanged combined source gives:

| Widget embedding at 320 px | Document width | Actual root x |
| --- | ---: | ---: |
| Original isolated module fixture | 698 px | 200 px |
| Actual existing CollapsibleModule | 320 px | 0 px |

The furthest absolute temperature helper span ends at 697.859375 px in the bare
fixture and has BODY as its offset parent. The existing application wrapper
establishes `.module-shell-content` as the containing block. No product overflow
mask, changed containment or reduced export width is needed for this finding.

The existing module browser fixture therefore receives the actual
`.module-shell-content` context. Its strict document-overflow assertions remain.
It additionally checks actual root-scroll attempts, native preview access,
separate inner scrolling, unchanged intrinsic width and the last day's reachability.
Its `ensemblePanel=null` only exercises the preview shell; the real Ensemble
keyboard checks are supplied by the separate full-App probe.

## Measured accessibility and export evidence

The real App was exercised with Chromium 158, deterministic synthetic weather
responses, fresh contexts and blocked external traffic. Both 320 and 1024 px,
all three rendered views, expose the named region and reach its horizontal end
with actual ArrowRight key events:

| View | 320 px, reached/maximum scrollLeft | 1024 px, reached/maximum |
| --- | ---: | ---: |
| Cards | 526/526 | 229/229 |
| Curve | 686/686 | 389/389 |
| Ensemble | 962/962 | 665/665 |

Desktop chart Home/End still changes the selected day while the preview's
scrollLeft remains unchanged. The additional outer tab stop does not consume
nested chart events.

The initially reused translucent focus mix measured only 2.715:1 on the Light
widget background and was rejected. The final opaque token gives these measured
contrasts against the adjacent rendered background:

| Mode | Final contrast | Outline / offset |
| --- | ---: | ---: |
| Light | 4.078:1 | 2 px / 2 px |
| Dark | 5.662:1 | 2 px / 2 px |
| Emulated forced colors | 11.310:1 | 2 px / 2 px |

The figures use 120 identical straight-edge pixel rows, independently recalculated
from the PNG RGB values, and agree with ComputedStyle. The nearest clipping
ancestor has at least 16 px clearance outside the outline. This is a targeted
focus check, not an app-wide WCAG certification. Other users of the translucent
global focus mix remain a separate audit candidate; they are not changed here.

The actual URL-output route was compared with the same frozen five-day,
ECMWF/Light Malatya fixture. All three new attributes are absent and no preview
tab stop appears. The inner target remains 568 × 355.984375 px. Its browser-captured
PNG is byte-identical before and after the attribute change, SHA-256
`3e3f48b054f41f6596416e435a5767341bee4517f9bab22d4cdadbfb8e0600a1`.
The subsequent outer focus-color change is tied to the unchanged Widget source
and does not match the nonfocusable output wrapper. This does not claim an
end-to-end clipboard, html-to-image or native widget export test.

## Regression protection and performance

The historical guard admits only the exact new preview opening and the two
reviewed focus changes. It pins the full current and predecessor blobs, retains
the original golden and checks three JSX plus six source/AST mutations. The nine
existing Ensemble mutation controls also remain. Current/predecessor pins are:

- Widget: `bb305a9b418582eb5399b212755f21f0db4f3b24` →
  `ff1b2714d8e67424546c6035eb9e34d7ced5f7c4`.
- Focus CSS: `db6521db2ab54005e264d14cac2423299e0acfb2` →
  `af4ef9fc866f7a28db4b6fc1334c4e5513a7ccca`.

App and Node type checks, eight existing widget/export checks and the historical
guard passed locally. One initial export test could not read two sparse-checkout
files; they were restored byte-for-byte from the verified Git source, then that
test passed without a code or assertion change. The final existing module browser
matrix passed 80 cases in 16 viewport/theme contexts, including 48 region/Tab/focus
checks, 44 native horizontal movements and two complete last-day keyboard checks
at 320 px. It keeps a confirmed zero start for each directed movement probe and
waits for the native animation to settle before restoring a previous view's
scroll state. This fixes a reproduced test race; it does not change application
scrolling or relax timeout limits. The unconfigured reference comparison reports
zero parity snapshots.

This 80-case evidence is local and bound to the exact final product/script blobs.
The normal Draft preflight runs the historical CSS guard with
`GITHUB_ACTIONS=false`, so it does not automatically repeat this module browser
matrix in hosted CI. Hosted Unit/Types use the PR test-merge; hosted Targeted and
the existing real Ensemble browser use the source head. Their final run IDs and
identities are recorded separately in the PR handoff. Interrupted, mixed-source
or preliminary runs are not promoted to complete evidence.

A fresh Vite build of the final product files passes the unchanged distribution,
main bundle and feature budgets. Main JS is 1,472,156/1,500,000 bytes. Initial CSS
is 1,754,345/1,760,000 bytes, gzip-9 248,796 bytes and Brotli-6 212,158 bytes.
The remaining raw initial-CSS headroom is 5,655 bytes. Future styling should keep
using canonical rules and remove duplication rather than expand the budget.
These are artifact-size measurements, not network timings or device performance.

APR #1148 at `50dd20078c2f69535d2f4219bb491c9109455186` and the new 60 guard lines
commute exactly in both application orders. The hypothetical combined guard is
`d1d22a55df6dfe3c35c205edcefb7a9fc8501f9b`; it requires APR's accompanying
Mountain source `ac05bd90ed1c8aabb3dc43f58fac36e311f5e4db`. The candidate currently
retains `bc414e0619a3b5784c003cf94d2e5fa160cd26e8`. This is text composition evidence,
not an executed combined APR runtime or release admission.

## Independent review and boundaries

OpenRouter MID request `mid-de114-widget-20261212-preview-a11y-review-01` returned
a complete response with `REVIEW_COMPLETE`, finish `stop`, and a verified receipt
for 0 USD. The admitted model was `meta/muse-ember-1.1-20261208:free`, provider
Google. The review supported the native named-region approach and specifically
required actual focus contrast/clipping, inner-control and export checks. Its
original response is preserved separately; the measured Light failure and
subsequent color correction are the independent implementation decision. This
is not a formal GitHub approval.

Reference guidance: [MDN scroll-container accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow#accessibility),
[WAI accessible names](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/),
and [WCAG 2.2 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

Physical iPhone/iPad/Android, Safari, VoiceOver, WidgetKit, operating-system text
scaling, Service Worker behavior and production/live-data acceptance are outside
these local browser proofs. Full source-gate admission, refreshed Stable identity,
queue activation, consumer/installer gates and promotion remain with the lead.
No donor is closed before a verified Stable transfer.

A newly received Meteorology 1.15 handoff is preserved at
[#1150 comment 7661135263](https://github.com/MeteoMartini/MID/pull/1150#issuecomment-7661135263):
Current-UTCI/provider provenance donor `ef3c2a8053a8bcc18cee248d5e36b15f02bd35d6`,
tree `0157faf9a267380e35d449e25d12be8a4c2eba6a`, based on .605. Its five files are
disjoint from this widget slice; its small App hunks still intersect the broader
design package and need the later lead's selective intake and fresh combined QA.
That donor's reported runtime checks are not claimed as tests executed here.

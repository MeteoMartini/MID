# Warning source integrity and accessible status — 22 December 2026

Implemented supplement to the saved warning-startup donor
`85e7f409a490b2f30481676f47c333af38c680d8` (tree
`bc2a60ba46f3cb0b1710705c520e908cf4f8fb0f`). Its mobile parent
`abf7b1f45c5ae4570d4d6a975b16fb235805f991` remains intact. This is part of
the existing design/audit preparation in #1307, not a third preparation or an
independent release train. No release target or version is reserved here.

## Confirmed additional findings

| ID | Trigger and actual behavior | Required behavior and correction | Priority |
| --- | --- | --- | --- |
| WARN-STALE | A valid empty warning response is cached, then all sources fail after three minutes. The original shared adapter silently returns that response for up to 30 minutes through `stale-if-error`; its payload-only API discards the transport receipt. App callers can store it again as a newly checked result. | Keep the existing fresh cache and bounded transport; reject expired results on source failure. Set only this adapter's stale allowance to zero. No stale empty result can certify current all-clear. | P1 |
| WARN-SCHEMA | Named provider with missing/null alert data becomes `[]`; corrupt rows are silently removed, including a corrupt row beside a valid alert. | Require an actual array and nonempty string identifiers/headlines. Reject incomplete responses, preserving original valid alert text and severity. Missing data is not an authoritative empty feed. | P1 |
| WARN-PROVENANCE | The shared adapter accepts missing/blank/non-string providers or the unsupported-country `CAP` sentinel. This also reaches consumers outside the App header. | Validate named provider/coverage in the shared adapter; reject generic CAP case-insensitively. Keep the existing header guard for earlier App-cache values. This extends the existing provenance finding, rather than counting a duplicate. | P1 |
| WARN-CONTRAST | Actual production warning view, phone and desktop Light: the small AMTLICH label has foreground `#c97922` on `#f3f7fb`, contrast 3.12:1 for 11–11.5 px bold text. | Use the existing theme-aware neutral muted-text token in the canonical rule. Warning-level marker colors and original official severity remain intact. | P2 |
| WARN-LABEL | Actual status button has visible WARNLAGE/status text but an overriding accessible name; the automated WCAG label-in-name check fails in Light/Dark. | Derive the accessible name from visible content, describe extra source detail through `aria-describedby`, and hide the redundant decorative count/arrow from assistive technology. Existing keyboard and first-click navigation remain. | P2 |

The cache and schema failures reproduce on promoted .655's unchanged adapter
and on the warning-startup donor. The two accessibility failures reproduce on
the actual locally built warning-startup donor. The original startup,
forecast-independent navigation, pending timeline and provider findings remain
deduplicated in the preceding audit note; they are not new findings here.

Relevant primary guidance: [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
and [label in name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).
The existing three-minute transport cache is MID policy, not a claimed WMO/DWD
freshness standard. This change adds no meteorological calculation, warning
threshold, provider authority, endpoint, dependency, polling or scheduler.

## Reproducible checks and scope

- The new 25-case source-integrity suite executes the original TypeScript
  adapter together with the original Worker transport/cache in a VM. Only
  HTTP, clock and storage boundaries are controlled. Its final input table
  produces 19 failures and six passes against the unchanged old adapter;
  all 25 pass after correction. Covered: positive/empty feeds, the inclusive
  fresh-cache boundary, 180001 ms/4 min/29 min source outages, recovery,
  unsupported/missing source, malformed/partial arrays and abort isolation.
- Combined with the preceding 16-case actual App-closure/SSR suite: 41 cases
  pass. Full Vitest 5.0.2 under Node 22.23.5: 1721 pass, five existing skips.
  The maintained aggregates and both TypeScript projects build successfully.
- The existing warning timeline executes all 48 Classic/Next, compact/advanced,
  Light/Dark and viewport cases. Existing warning-center disclosure executes
  12 profiles, including original text, initially expanded details, collapse
  and reopen. Eighteen targeted existing regression programs pass; affected
  layout/aggregation/navigation/bundle checks are repeated after the final
  accessibility edits. No required check, case or budget is removed.
- Actual production bundle, Chromium 141.0.7390.37: 12 phone/tablet/desktop
  Light/Dark profiles with a long place name. Each proves an independent
  warning request while forecast transport fails, pending state, first-click
  warning navigation without forecast, and an official-only empty result.
  Additional reload states cover HTTP source failure, CAP sentinel, missing
  array and a real red official fixture with unchanged original text. Keyboard
  activation and page overflow are checked; status touch targets stay >=44 px.
- Eight warning-scoped axe-core/playwright 4.14.0 WCAG 2.2 A/AA scans
  (phone/desktop, Light/Dark, official-only/positive warning) have zero
  violations after correction. Each retains an incomplete contrast item
  requiring separate manual assessment; this is not full-app AA certification.
- The fixtures block external weather traffic; they are not live weather,
  forecast-skill, physical-device, WidgetKit or VoiceOver acceptance. Manual
  review of automated incomplete contrast checks remains separate from an
  overall WCAG 2.2 AA claim. No end-to-end performance improvement is claimed.

The earlier report's missing local browser access is superseded only for these
specific warning checks. It is not superseded for the whole application.
The current public production `/version.json` still identifies .655; the real
warning endpoint returns a named DWD provider, an array and canonical-source
metadata. Those read-only HTTP observations do not constitute acceptance of
this unpublished fix.

## Integration and remaining gates

The active lead-owned #1308 recovery is separate and stays first in the single
productive train. Its current candidate `d1318db7cbfeda5274465fbafaf16782393f8eb9`
has tree `ced9fb3dec29b80a4a18a334595140aba26c3b87`; promoted .655 is still
`fb649932b5598e84f420f1a77642c7b15fd99c88`, held Main is
`d8469d467cae820cbfabaef2e41385210abb56b9`. The new browser binding is being
qualified by its owner. No competing Root/Ref/Ready/Queue/claim/dispatch or
Installer action is performed by this audit.

Secure this small source delta as ref-free Git objects on the exact warning
donor and link it to #1307/#523. After actual recovery promotion, the lead must
re-read Stable and concurrent donors, compose the mobile-P0/warning changes
without overwriting later R6/R7/R8 work, and qualify fresh combined Source,
review, required A/B, bot merge, signer, all consumers, Worker/Pages, Stable
and catalog gates. Local PASS is not integration, publication or live acceptance.
Do not close the umbrella audit or design issues before their own completion.

OpenRouter's original request `mid-audit-warning-startup-20261221-01` was read
without replay. It still has no complete answer or verified matching cost
receipt. There is no accepted external review and no replacement inference.

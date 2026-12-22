# Warning startup and honest source status — audit 21 December 2026

Status: implemented and locally checked; no native Source/Installer/Stable or
post-publication acceptance. This is a narrow supplement to the existing
design/audit preparation, not a third preparation focus or a release activation.

## Verified inputs

- Promoted MID .655: `fb649932b5598e84f420f1a77642c7b15fd99c88`, tree
  `91cbf068811fe0affb816746c0eb93a413ef40a2`. All 4,840 non-tree entries
  independently match the full GitHub API tree, with a clean materialized copy.
- Held Main: `d8469d467cae820cbfabaef2e41385210abb56b9`, tree
  `0d35f34313ab1ff254ad6a4493bc0fe495fde94f`; original .656 Installer
  `50875951403/1` failed. Recovery remains in #1308, not this work.
- Preserve the entire newer mobile/design donor
  `abf7b1f45c5ae4570d4d6a975b16fb235805f991`, tree
  `e75bb04d2226cebf4a5c33d7878dd9148874c77b`, described in
  [#1307/7925190815](https://github.com/MeteoMartini/MID/pull/1307#issuecomment-7925190815).
  The local equivalent `eb2861cfedcaf268c2b7527e6dad17d9273972c0` has that same
  full tree; it is not misrepresented as the remote commit identity.
- Read the promoted navigation and warning contracts. The navigation contract
  explicitly forbids presenting source failure as all-clear.

## Confirmed P1 findings and correction

1. On a fresh .655 live load, the location header says `Keine Warnlage` and its
   accessible name asserts `Amtliche Lage und MID-Hinweise geprüft` while
   forecast loading is unresolved or fails. The actual warning fetch was below
   `await forecast`; the initial/loading-reset flags were false.
2. The same forecast gate prevents navigation to warning details with no weather
   object, even though warnings have their own transport and source authority.
3. The empty event timeline states that no warning events exist while the query
   is pending. With an absent forecast it also fails to distinguish unassessed
   MID advice from a checked absence.
4. The frontend invents `CAP` when provider metadata is absent. Separately, the
   existing Worker explicitly returns provider `CAP` for an unsupported or
   unresolved country (worker-src/00-core-observations.js); that sentinel is not
   proof of checked national warning coverage.

The existing one warning query/cache path now starts before the forecast await.
Sequence/abort guards, cache TTL/radius, forceFresh and transport settings stay
intact. Initial load and place changes are pending until that query settles.
Providerless/blank/generic-CAP results cannot certify source coverage. The header
requires forecast evidence before asserting a combined absence of official and
MID warnings; actual official alerts remain visible without a forecast. The
existing warning navigation target renders independently when selected. Existing
renderers distinguish pending, unavailable and official-only results. No new
endpoint, polling, scheduler, dependency or meteorological arithmetic is added.

## Verification and limits

- Original behavior: 11 deterministic countercases fail against the unchanged
  donor App. The new suite executes the actual TypeScript App load closure,
  warning-status callback and rendered timeline/navigation expressions. It does
  not copy a replacement state machine. An initial test-harness compiler import
  was corrected to the existing TypeScript-Strada API; that collection error is
  not counted as a product reproduction.
- Final focused suite: 16 cases, including pending/rejected forecast, existing
  official alerts, forceFresh/cache, missing/generic source, source failure,
  late old-place response, pending text, missing MID evidence and navigation.
- Final combined unit suite, both TypeScript projects, Vite production build,
  existing main/feature/13 distribution/startup budgets, 18 targeted regression
  purposes and the unchanged infrastructure suite are recorded in the audit
  handoff. No assertion, inventory or budget is relaxed.
- Live .655 browser observation is a desktop/cloud check, not a phone/device
  check. The cloud browser cannot open the executor's local candidate preview;
  corrected full-browser, mobile, native, VoiceOver and WidgetKit acceptance
  remain open. No forecast-skill, production-latency or leak result is claimed.
- One new public OpenRouter review request
  `mid-audit-warning-startup-20261221-01` produced no complete answer or verified
  receipt (provider rejection followed by body timeout). No external content
  approval, zero-dollar receipt or inference replay is claimed.

## Integration boundary

Keep #1307's remote head frozen and preserve both prior design/mobile commits.
Secure this three-file additive delta as ref-free Git objects on the exact donor
parent and record the full resulting commit/tree in #1307 and the audit issue.
No new PR/branch/target/queue/Ready/claim/retry/root/installer action.

The existing lead integration must first complete the incident-bound #1308
recovery. Re-read actual Stable, all preimages, concurrent work and protections;
selectively compose the saved delta into the existing canonical candidate and
run fresh combined Draft/Source/review/required A-B/signer/consumer/production/
Worker/Pages/Stable/catalogue gates. Local checks and ref-free storage are not
native release acceptance. Do not close umbrella audit/design issues on this
partial correction.

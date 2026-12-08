# Installer API contract compatibility

## Cause

The trusted installer adapter sent X-GitHub-Api-Version: 2026-03-10 for every endpoint while requiring pull-request merge_commit_sha. GitHub explicitly removed that field from PR response payloads in that API version. The same API version changed workflow dispatch from HTTP204 to HTTP200 with original workflow-run details.

Official references checked 2026-12-04:
- https://docs.github.com/en/rest/about-the-rest-api/breaking-changes
- https://docs.github.com/en/rest/pulls/pulls?apiVersion=2022-11-28

The old incident log retained only MID_INSTALL_DISPATCH_PR, so its original response cannot be reconstructed. This documented incompatibility deterministically violates the merge-SHA predicate under the selected contract; postmerge polling alone cannot repair it. The .567 diagnostics/visibility mitigation did not address this API contract.

## Live read-only evidence

Public authenticated-independent GETs for PR1092 on2026-12-04 selected each requested API version (verified X-GitHub-Api-Version-Selected), both HTTP200 and merged=true. API2022-11-28 returned merge_commit_sha=76d24cd77deac98cc57b43862882ef1ef317c40f; API2026-03-10 omitted the field. Version-specific benign query values and no-cache prevented an initial route cache from returning2022-11-28 to both requests. Only explicitly selected-version responses count as parity evidence. No writes or credentials were used. This confirms the live incompatible response shape; the original failed publisher body still remains unavailable.

## Fix and boundaries

Only exact GET pulls/{positive-number} uses supported API2022-11-28, preserving the original GitHub merge SHA and all twelve PR predicates. Dispatch POST and every other endpoint retain API2026-03-10, preserving the original HTTP200 execution receipt. There is no global downgrade, new request, extra mutation, fallback after POST, inferred merge SHA or bypass.

The30-request limit, shared two-probe PR budget, immutable-file cache, double mutable lineage fences, package-global atomic claim, private fsync receipt and original receipt upload remain unchanged. Missing merge SHA still holds immediately. Successful PR checks do not authorize releases independently of Installer/Worker/Pages/Stable/signature/consumer gates.

GitHub documents previous API versions as supported for at least24months after a successor release (2026-03-10 for this successor). Before that support ends, migrate PR merge identity to a documented replacement with exact SHA parity and negative tests; do not remove its predicate.

## Verification and release

Local Node suite:70/70 tests passed. New HTTP tests model the removed field, require the PR-detail compatibility header, preserve original dispatch receipt200 plus run ID/URLs, and prove nested PR/list/action/contents/POST endpoints retain2026-03-10. Existing missing/wrong merge SHA, bot/identity drift, unknown POST, one-shot claim, receipt persistence and request-budget tests remain green.

Synthetic tests are not native automatic dispatch or original artifact-upload evidence. The code only becomes trusted publisher code after normal Stable promotion; the candidate cannot replace the protected epoch during its own publication. Validate automatic dispatch with the next legitimate release, retain the original receipt artifact and independently verify Installer lineage and final consumers. Never retry a potentially accepted POST.

Actual recovery/successor effects, productive build/test reuse and historical queue contradictions remain separately gated (#526/#983).

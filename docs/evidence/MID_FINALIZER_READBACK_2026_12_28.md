# MID LC 2.55: Finalizer readback preparation

Current status: exact incident-scoped source and root candidates prepared.
Recovery target 2026.12.28.2 is proposed; no queue, Ready, recovery-root
activation, production write or publication authorization. Earlier sections
record their original intermediate qualification states.

## Verified incident

- Main and mid-stable: `8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385`,
  tree `08b0c8d4985355befe5d7f8e0d7afbf3bc98f2bc`, version `2026.12.28.1`.
  The ref has advanced; the release is not fully finalized/catalogued.
- Last complete catalogue: [v2026.12.27.8](https://github.com/MeteoMartini/MID/releases/tag/v2026.12.27.8),
  release 500175806, commit `ee4f96f7bc670527192136fffd8174615533ed6d`,
  tree `bc634d7488708ad2e9c05ad7cc574b565948c5c4`.
- Original [installer 52237425263/1](https://github.com/MeteoMartini/MID/actions/runs/52237425263):
  build, independent signer, ten consumer/regression jobs, Worker and Pages
  succeeded. [Finalizer 161544222258](https://github.com/MeteoMartini/MID/actions/runs/52237425263/job/161544222258)
  failed; catalogue 161544319365 skipped. Original failure remains unchanged.
- The successful non-force PATCH was confirmed at 06:24:38Z. The immediately
  following GET returned the exact old predecessor, and the shell exited 1.
  This proves an observed stale read, not a particular GitHub internal cause.
- Original workflow blob `6f77e77abc21cdae52cba4e5836bb6e524c80a02` broke its
  four-attempt GET loop on any nonempty successful response. Therefore the
  exact old predecessor was not observed again even within the existing limit.
- Live status has only `MID / release-candidate-quality=success`;
  `MID / stable-release-quality` and tag `v2026.12.28.1` are absent.
- Existing self-heal 52239134592/1 declined a foreign/stale installer;
  its green outcome is not recovery or publication.

Original prior LC diagnosis:
[#1511/8141994173](https://github.com/MeteoMartini/MID/pull/1511#issuecomment-8141994173).
Interactive continuation and exact scope:
[#1511/8142247700](https://github.com/MeteoMartini/MID/pull/1511#issuecomment-8142247700).

## Adopted plan and execution

The incident recipe in the prior LC diagnosis is retained, not redesigned:

- [x] Re-read original job inventory/log and current refs, catalogue, contracts,
  source tree, owner handoff and rulesets.
- [x] Extend the existing status regression with execution of the actual
  workflow shell; observe RED on old-then-new against the unmodified workflow.
- [x] Permit only the exact independently checked predecessor within the
  existing four GET attempts. Check Main before every observation. An
  unexpected SHA or Main drift fails immediately; expected release SHA is
  mandatory before the unchanged quality-status code.
- [x] Bind predecessor to `stable_guard.outputs.stable_before`, which the
  existing guard writes after its ancestry check. No extra PATCH is added.
- [x] Apply identically to the five existing active/native/browser/workflow
  mirrors. Historical independent-data-cutover and legacy fixtures unchanged.
- [x] Run focused regression, syntax, YAML/output-binding and mirror checks,
  then obtain independent read-only review.
- [ ] Qualify the entire candidate in native CI and the required A/B lane.
- [ ] Prepare and independently qualify an exact incident-scoped protected
  recovery/root admission, subject to the owner's actual privileged action.
- [ ] Only after authorized recovery, prove the complete finalizer, quality,
  tag/catalogue and successor chain. No generic retry or catalogue backfill.

## New evidence and limits

Node 24.24.0, Python 3.12.16. Source snapshots were read through GitHub and
checked against Git blob SHA before editing. Local clone failed certificate
validation; certificate checking was retained. This is a partial snapshot,
not a complete checkout or a full project test run.

`node scripts/test-stable-quality-status-retry-095573.mjs`: PASS.
Ten executed cases: immediate target; predecessor then target; four permanent
predecessors; foreign SHA; malformed SHA; four failed reads; failed read then
target; empty read then target; immediate Main drift; Main drift after the
first predecessor read. Successful cases emit exactly one bound status;
failed cases emit none. Fixtures accept only the two expected read endpoints;
no ref mutation is possible through these fixtures.

RED was the actual old-then-new assertion failure (old predecessor rejected),
after correcting a test-only shell extraction boundary. GREEN executes the
real finalizer shell, not a second implementation of its decision logic.
The existing status retry checks remain present.

`node --check scripts/test-stable-quality-status-retry-095573.mjs`: PASS.
All five workflow mirrors parse as YAML, are byte-identical, and pass the
predecessor output-binding check. Independent reviewer ran the ten cases and
reviewed the guard, env binding, shell and mirrors; no P0-P3 findings. Reviewer
did not independently fetch GitHub provenance or execute full native CI.

Full Source/A-B/installer/browser suites, actual stale-read timing, physical
devices, WidgetKit, VoiceOver and empirical forecast quality remain unverified
for this candidate. No gate success is transferred from the original release.
P50/P95 and recovery-duration evidence: n/a.

## Coordination and next action

Existing LC package continues under MID LC 2.55. The prior identical
`LC_HANDOFF_AUTOMATION 2026-12-28T00:46:50.952Z` marker was read in the knowledge
register and #1507/8134714462. New interactive activity was posted on #1511;
the existing automation's documented read-only/HOLD fence applies.
No automation settings or schedules were changed or claimed reconfigured.

#1488 remains the meteorology owner's disjoint preparation; its new local
model-budget work is not modified here. #1505/#1506 remain parked. Claude
redesign and runner work is not taken over. #422 remains open for its wider
audit scope; no product fusion or MOSMIX files changed in this preparation.

Protected root remains `413700f465691602a428cfae196705fad8febd9b`, tree
`d5c32ea8570ecfb5d0e844dde93aeb03c66bb6d2`. No incident-specific root approval
has been verified. Historic approvals do not authorize this incident. Only
the user may merge into that root and perform required personal environment
approvals. A request for those actions must bind the concrete reviewed
recovery candidate and challenge; this source-only fix is not that request.

MID-Data main remains `511508ab45f71b8f2a400ff753170bdb38a05808`, tree
`94858e46260ae173925f06979b9f386aee8acef8`. Latest independent Fast52242791362/1,
native Fast52242748565/1, watchdog52242703872/1 and native Full52241375625/1
report success. These workflow metadata are not fresh end-to-end live reader
or forecast-skill qualification. No data pin, publisher or authority changed.

Used: GitHub for originals, Git objects and handoff; Google Drive for register
read; local shell and isolated independent reviewer for focused verification.
No OpenRouter invocation, new cost, permission, monitor or publisher.


## Native qualification continuation in #1513 / QA-only #1514

Original source head aa6f78cdcdb80178e66f2c8a3294f1e45f47d6c0 is now a
canonical Draft #1513; #1514 is read-only full revision of exactly the same
sources. Neither is Ready/queued and neither has release authorization.
The branch name remains a proposal, not a reserved version.

Fresh original RUC QA52246247294/1 (job161566873976) correctly failed because
workflow blob7850a4e01dbdaf71fb20a779fa582e068285763b was not registered.
The original failure is preserved, not retried. Searching the entire live
repository for the promoted predecessor blob identified three active exact
registries: mid-installer-dispatch.mjs, resolve_fast_pages_base.py and
install_fast_pages.py. This continuation adds only the exact reviewed
successor SHA in those three places, retaining every historical profile.
It does not change weather/science data, job graph or activation authority.

The existing admission/Pages/Worker/isolation tests include the new exact
profile. Pages positive and adversarial signer/graph cases now execute it.
The browser-isolation test's normalized full-workflow digest is updated to
a322ca5b1e38812a28df92f4cab86187c860071b, representing exactly the former
normalized profile plus the bounded finalizer change, with no assertion
removed. No fixture, job inventory, timeout or safety predicate is relaxed.

Additional RED: actual profile observer rejected the new blob, and actual
Pages resolver failed two cases before registration. Local GREEN: Pages57,
endpoint8, Worker23, isolation44, focused profile admission19 and finalizer10.
The independent read-only reviewer repeated the relevant checks and found no
P0-P3 defect. Full local CLI and historical preflight subtests could not run
in the partial snapshot (missing mid-review-premerge-guard and historical
Pages test); this limitation is not a product failure or passing full suite.
Fresh native combined-head qualification remains mandatory.

This continuation has fourteen cumulative source paths; it is still the
source fix and compatibility registration, not a new protected recovery-root
admission. The owner's root and personal environment remain unchanged.


## Exact post-install incident admission and owner-root preparation

The first owner-pinned source scope contained exactly22 paths, including the previous fourteen and
five existing native admission/authority implementation/test paths, the target,
notes and operating-policy update. New exact PR1513 profile separates current
Installed/Main/Stable8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385, original
Merge/Installer1312e2ab79352195700b28b01fcc636b00f60f2b, and original
Base/Publisheree4f96f7bc670527192136fffd8174615533ed6d. Both parent chains and
Trees, the complete23 original jobs, exactly one failed finalizer step after
successful promotion, ten successful signed consumers and their receipts,
original successful Source/Publisher and signed claims are checked twice.
All prior incidents retain their original admission rules.

Correct original source-merge claim (distinct from the successor activation
claim mentioned in the earlier incident discussion):
refs/tags/mid-cd-claims/v2026.12.27.8/f9f2ac8ad1a5af60e3106cb67323923242559e9f731634d9bf55af1ec54fd39c
commit5e2370730fb2e69faab3d01583fb35c963800a95,
parent ee4f96f7bc670527192136fffd8174615533ed6d,
blob b93c8bede603dd7b1dbe83524f34c90db3503efe.
Original dispatch claim:
refs/tags/mid-cd-claims/installer-dispatch/48e080fe13981264d42f5b1e4bab0787ed574973c2fbfa0b542e3b524cfd4fcb
commit4e560b71809b8811c60b1414d1f1903076f22dee,
parent1312e2ab79352195700b28b01fcc636b00f60f2b,
blob bbd3f0263c3a4345b4993df82879464c15e5a75a.
Both original commit signatures and unchanged ref bindings were independently
read from GitHub. No claim is replenished, replayed or repurposed.

Local actual REDs: old qualifier rejects this incident with CONTEXT; old
authority rejects its v2 identity with SHAPE; old root rejects its context.
GREEN421 complete source-admission/authority tests plus108 root-context tests,
including new adversarial cases. A separate reviewer repeated all529 cases
and found no P0-P3 defect. Exact final pin metadata must still be independently
read back after source Git-object creation.

The shadow root adds only this incident to the existing worker context,
a22-blob finalizerReadback pin record and existing root tests. It checks the
two exact original finalizer log lines at original job161544222258 before all
other reads/imports. Controller, app-token permissions, approvals, Source/
review/A-B gates, create-only reservation and single native dispatch remain
unchanged. The actual protected root remains untouched until the user merges
the concrete root PR. A personal native approval is additionally required
later, using the exact challenge emitted by the trusted root run.

Native14-path source-only head6d983ef1e04d6fb423dcc090d9265f6b237c350f has
full revision52247505504/1 SUCCESS (10/10 shards, CodeQL, CI), Unit52247506409/1
SUCCESS, Ingress52247506350/1 SUCCESS, RUC52247505474/1 and52247506454/1 SUCCESS,
P2345 shadow52247505805/1 and52247506293/1 SUCCESS. A/B52247506549/1 still
running at this evidence checkpoint. These are historical source-fix results,
not qualification of the new22-path recovery combination or release approval.
Fresh complete combined-head checks remain required. Copilot review quota is
exhausted; the independently executed review above is not a Copilot approval.

Additional root-controller regression:142 original controller/request-budget/reservation tests plus108 root-context tests completed successfully in the verified partial root snapshot; controller source remains byte-identical to protected root. This is local execution, not a native privileged Root run.

## A/B Swift runtime boundary correction (24-path successor)

The user merged root PR1515 at2026-12-28T07:57:27Z. Actual root
2c9a4b570be3a80d620abacce285381d47389f18 / tree
f472453a05bb325edf9697efd70ac1a836949f25 exactly matched the reviewed
22-path candidate. Source59ea4fdec15cfcc10c786a7d24948cd2c620635d passed
full revision52249734333/1 (ten shards, CodeQL, CI) and Unit52249731048/1.
It did not pass A/B52249730960/1: both Core4 jobs161579576302 and161579576318
failed only scripts/test-local-site-profile-apple-widgets-0870.mjs with
`Native Swift Codable qualification requires the existing runner Swift compiler.`
Eighteen other regression jobs and independent build/input/byte parity passed;
the acceptance job was skipped. No retry or release approval follows.

Both A/B arms use the same immutable system-image digest
1a95f0b6386920ce7704484cfc7e4cebd311cd05856091821f51208bf2127fe3,
which has no Swift executable. The existing widget test recognized separation
only for the immutable browser profile, causing this deterministic environment
contract mismatch. The current Draft's focused selection had not compiled
Swift, so its successful summary is expressly not native Widget acceptance.

The correction adds only scripts/lib/native-widget-swift-runtime.mjs and
changes the existing widget regression, making the final source scope24 paths.
It separates Swift only on ENOENT and the exact MID pull-request A/B workflow,
job ab_regression, arm a/b, core-4/4 and immutable image digest. It does not
pretend this is the browser profile. Unknown/missing context, mutable images,
wrong digest, other jobs/arms/shards and compiler setup failures remain red.
The positive and adversarial runtime boundary cases execute inside the
existing widget regression; no additional test registration or shard is added.
All existing JavaScript/wire/parser/fusion assertions, the actual Swift driver,
legacy negative control, current positive control and timeouts remain unchanged.
A/B workflows, their mirrors and all five protected planners stay byte-identical.

Required before Ready: original logs from the new exact head's mandatory host
Draft execution showing Swift version, legacy RED and current
MID_SWIFT_WIND_CODABLE_PASS. Source/Installer Core4 must still execute those
same native checks. Container separation is not native acceptance; no earlier
head's compiler result is transferred. A missing host proof stays HOLD.

Local complete widget execution reproduced the old runtime classification RED;
both exact new A/B contexts passed all JavaScript/wire/fusion assertions.
A real executable returning compiler setup failure remained RED. All421
source admission/authority cases passed with the exact24-path profile.
This local environment has no Swift compiler and is not full build, physical
device, WidgetKit or VoiceOver acceptance. Fresh combined native gates remain
required. The previous Root pin is obsolete for any changed source head;
new exact source Head/Tree/24 blobs and user Root merge are required. No manual
Finalizer/Installer/Publisher replay, status/tag backfill or new authority.

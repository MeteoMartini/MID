# MID A+C+D — current operational handoff

Observed 2026-12-15T01:08:12.213Z. This is an isolated documentation checkpoint, not a promoted contract or release candidate. Earlier checkpoint commits remain immutable history.

## Current result

| Area | Verified state |
| --- | --- |
| Application | **0.9.85.613 promoted**; Main = mid-stable = `164b6395535c918c63243e70e4e648dc90ea0214`, tree `60d183e0c374593968fb9775eb276644a2a19747` |
| Data repository | Protected MID-Data main `2624e07d547db3bfc6b6687eb788186e09d3fe4f`, tree `a20547c0993d3c1f1af5279d5e26746b23e89b0e`; promoted application activationQualified=true matches |
| Productive app read | independent-v1; canonical WWW Full and Fast HTTP200; no app-bundled RUC dataset |
| Native Full computation | [49411145196/2](https://github.com/MeteoMartini/MID-Data/actions/runs/49411145196/attempts/2) **SUCCESS** |
| Native Full publication | [49417426122/2](https://github.com/MeteoMartini/MID-Data/actions/runs/49417426122/attempts/2) **SUCCESS** |
| Native Fast publication | [49411069866/2](https://github.com/MeteoMartini/MID-Data/actions/runs/49411069866/attempts/2) **SUCCESS** |
| GitHub production activation | MID_DATA_PRODUCTION_ENABLED=true has **not been saved/confirmed** |
| Cloudflare automatic native dispatch | **Blocked by existing PAT repository permission**, original403 proved; native version prepared but rolled back |
| Legacy productive MID workflows | Still active pending real automatic replacement coverage; their old publisher variable also drifts |

## Release and live application proof

Original native [Installer49419066865/1](https://github.com/MeteoMartini/MID/actions/runs/49419066865) SUCCESS:19 executing successes/four conditional skips, signed build, ten executing consumers, Worker, Pages attempt2, finalization and release catalog. No Installer rerun.

PR1198 signed source merge `1e0d81a65c534ede29d791ff9b356169539ed168`, sole parentD415/source treebc824. Final source head e301, Source49412129401/1 and A/B49411361756/2 (25jobs/2214executions) successful. Protected Recovery49416983490/1 and exact native owner approval succeeded.

Production proxy `mid-data-proxy`: deployment `e89c1d82-931e-4f5b-9d59-e71f7ee68180`, version `291b8d76-c15b-4754-a0ee-8271bca331d3`100%, created2026-12-14T23:42:07UTC. Cloudflare readback verifies independent-v1 and publisher2624. Previous93e01 Fast retention is one exact expired historical original, never a broad authority grant.

Explicitly approved BIC exception remains only GET/HEAD under /ruc/ on www.midwx.app and midwx.app. Global browser check remains on. Canonical WWW reads independently succeeded; apex canonical redirect is not claimed as direct200.

## Fresh post-promotion original data

Full and Fast now both model **2026-12-14T23:00 UTC**, decoder/promoted science164b/.613.

Full manifest `1e81df312da1863f699445be1f9172f711322afeb9900527a23842b264da24e9`; original public readback3087objects/509706999bytes. Fast preserved4300objects/85427750bytes, manifest `ab52783bf74a7e101c02242b11b250126f93716116ccb66989afcafab66a7f55`. Original full publication job152165482225 and tests152165484735 SUCCESS. Both real Chromium390x844 and WebKit1024x768 PASS with promoted shipped reader and old-wire equivalence; no physical-device QA claimed.

Independent fresh basic-transport canonical GETs (Firecrawl maxAge0, no cache):
- /ruc/latest.json HTTP200: run23UTC, snapshot.sha2561e81...,28times,542040points.
- /ruc/fast/publisher-proof.v3.json HTTP200: Data2624, decoder164b, run49411069866/attempt2,23UTC/ab527... manifest.
No OIDC token is copied here.

Native Full2 original plan152149548352 and prepare152149603407 SUCCESS; dispatch152164955061 skipped because publish=false. Own data16829489671/512520600bytes/digest8a0fecfd15c65c8eff880f2eca987a832b281692bd677628c968ae8e79442a55; rollback16830570388/digest2e8c1da3afb650ea22e2f9e859510b572bc83e657525577b27a680f7ed56740b; evidence16829907385/digest9ebb060d86537304e2015e8ce91005cae84605eabe89cfeefd1005258d412633.

Full publication2 qualification16830820398/digest1e6ef89a150cdc059a5fe081a251a272ade54ee0b0e193886a879943dbb4ac83; browser16831520621/digest667955b1716e18b3ee6a8270ece670f7552b90ab710b690e6ead7c3114a5d5a3; Pages16830930157/593614593bytes/digestb878840b7034b8a76e4877c3f6faf58e27b02bccf29c452b46304ebe0c7699e1.

Fast2 qualification16828900185/digest43009b62bdd45cca7b7c2f36c54000813825d922cebdb9cafd3fa2815ea35247; browser16828206379/digeste34f84b6ad07a8c44f7431bc9f181da14434655a5fa168bb7e844ac5a6a4adfa; Pages16828405532/digestdb2db097c286389c7b43f5757413f328d60d121f45cd569dc98be4c723942c61.

New digests were read from original GitHub metadata and original gates; no local rehash claimed while environment is unavailable. Earlier attempt1 originals remain separate (720cbb/.610, fingerprinta0d431...); do not relabel them. The two Data attempt2 runs were deliberate actual-new-science qualifications via authorized Actions rerun-job capability, not Installer retries. Own native_full.py binds exact actual positive attempt and immutable artifacts. **No further requalification or publication retry is currently needed.**

## Remaining actual blockers

Two work-environment restart attempts explicitly failed: environment_offline / Environment is not connected, then executor configuration capability failure. Browser and shell remain unavailable; GitHub/Cloudflare connectors work. No pending browser takeover.

**Cloudflare PAT403:** native watchdog version `5910d5ab-b9b4-4c34-97cb-00fc79b866f8` contains reviewed Data2624/produce.yml/main code, existing secret preserved, stale42m/cooldown18m. Activation deployment `de16decf-5d7c-4423-84d9-a56809514c89` at00:14:25UTC; actual00:20cron under that version failed GitHub403 **Resource not accessible by personal access token** at workflow dispatch. No new native production run from it.

Restored legacy watchdog version `781cd909-d01a-446f-ad92-7c071204cc4b` using verified deployment `04b64d25-9e86-4321-a806-16070a130b44` at00:23:05UTC. Existing */10cron unchanged; native5910 remains ready. Do not claim rollback alone restores successful publication.

**Old MID variable drift:** MID_RUC_DATA_PUBLISHER_SHA remains93e01... although promoted authority is2624. Old MID49423306121/1 calculate+prepare succeeded, handoff152142213710 failed MID_DATA_DISPATCH_AUTHORITY before token mint. Old GitHub watchdog49422178231/1 failed independent recovery authority for the same drift. Legacy active workflows are not proven healthy publication coverage. Never weaken their guard.

**Data automatic production not yet enabled:** latest Data watchdog49433677625/workflow_run completed SKIPPED at00:56:13UTC. No verified scheduled native producer coverage. Manual successful data runs above do not prove scheduler replacement.

## User actions already requested

1. At https://github.com/MeteoMartini/MID-Data/settings/variables/actions save **MID_DATA_PRODUCTION_ENABLED=true**.
2. At https://github.com/settings/personal-access-tokens edit the existing PAT used as **GITHUB_TOKEN** in **mid-ruc-schedule-watchdog**: add **only MID-Data** to selected repositories; retain existing Actions: Read and write; widen no other permissions. Never post a token value in chat.

No confirmed user completion received. These are concrete configuration actions after browser failure, not another blanket approval request. A previous reconnect request resulted in failed startups. Do not retry unchanged403.

## Exact remaining finish sequence

- Verify actual user-applied variable and token scope through real operations; refresh Main/Stable/Data identities and parallel work.
- Activate prepared existing watchdog5910 after PAT correction; verify actual native cron, successful Data Full/Fast dispatches and scheduled GitHub production coverage.
- Existing manual Full/Fast23UTC are fully qualified and published. Do not needlessly rerun them. Evaluate automatic freshness/no-op decisions honestly.
- Only after genuine replacement coverage disable productive MID workflows **345121594** (mid-ruc-preprocess.yml) and **346022357** (mid-ruc-schedule-watchdog.yml), then inspect/cancel remaining obsolete productive jobs as needed. Preserve read-only watches, QA and archives. Sync any still-used old MID_RUC_DATA_PUBLISHER_SHA configuration to2624; never bypass its authority guard.
- GitHub connector currently has authorized Actions rerun but no direct variable mutation, workflow dispatch or workflow disable. Browser absence prevents the settings changes here. Do not invent full completion.
- Keep future Draft PR1201 separate; no competing app train.

Prior detailed historical evidence: MID-ACD-Fortsetzung-2026-12-14.md saved version52, libfile_56547038f23c8191b6031ad88926fdaf. Immutable previous checkpoint commits50a545f...,3411f5f...,23b8ef6... retain the operational history.

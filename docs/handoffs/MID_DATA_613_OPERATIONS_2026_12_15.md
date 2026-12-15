# MID A+C+D operations handoff — 2026-12-15

Operational checkpoint only. No release target, queue, source authorization or second app train.

## Promoted application

- Version **0.9.85.613**; Main = mid-stable = `164b6395535c918c63243e70e4e648dc90ea0214`, tree `60d183e0c374593968fb9775eb276644a2a19747`.
- Original native Installer [49419066865/1](https://github.com/MeteoMartini/MID/actions/runs/49419066865) SUCCESS: 19 executing successes and four conditional skips; signed build, ten consumers, Worker, Pages attempt 2, finalization and release catalog all succeeded.
- Source PR #1198 merged as signed `1e0d81a65c534ede29d791ff9b356169539ed168`, source tree `bc8243e185e1617ec26da60c24c6fa0ee8569684`. Source49412129401/1 and A/B49411361756/2 fully successful, 2214 A/B executions. Protected Recovery49416983490/1 and exact native owner approval successful.
- Data publisher `2624e07d547db3bfc6b6687eb788186e09d3fe4f`, activationQualified=true, matches protected MID-Data main/tree `a20547c0993d3c1f1af5279d5e26746b23e89b0e`.
- Pages original log152124510310 verifies independent-v1, Full21UTC/32b933..., appDataBytes=0. No app-bundled RUC dataset.

## Proven original independent production

- Native MID-Data Full49411145196/1 and publication49417426122/1 SUCCESS: original21UTC manifest `32b933ad2a0e9181b7cdb8a6a33c6aad378ec2ba18470e7ac26f4f44d6a4e251`,3090objects,512397452physicalbytes,2914decodedparts,8742JSrecordchecks. Full public bytes, Chromium/WebKit passed.
- Fast publication49411069866/1 SUCCESS:22UTC manifest `b68e872bce8e4f1792f7d83e709ecc11fed11c179036848b183019cf8e3e00f8`; original native GRIB, RS256 issuer, public bytes and browsers verified.
- Those attempt-1 receipts use promoted science720cbb/.610, conservative fingerprint a0d431...; retain them unchanged.
- New qualification against promoted .613 science is now running: Full [49411145196/2](https://github.com/MeteoMartini/MID-Data/actions/runs/49411145196/attempts/2), original plan152149548352 SUCCESS and new prepare152149603407 active. Fast [49411069866/2](https://github.com/MeteoMartini/MID-Data/actions/runs/49411069866/attempts/2), tests152149562069 SUCCESS, data152149558728 active.
- These were deliberate new-science qualifications using existing authorized Actions rerun-job capability. Full plan reruns its dependents and repins actual current Stable; own native_full.py independently binds any positive exact original attempt and artifact names. **No Installer rerun**. Do not relabel prior attempts or artifacts.
- Full inputs remain force=false,publish=false. After attempt-2 Full actually completes, verify its own science SHA, fcc0... fingerprint, manifest, original artifacts and JS checks. Then requalify the existing Data publication job152108780678 in run49417426122 with unchanged producer ID49411145196; resolver must authenticate actual latest attempt2. Record publisher's actual attempt and all public gates. Do not trigger before successful preparation.

## Acceptance update 2026-12-15T00:35:10.475Z

- Fast49411069866/**2** fully SUCCESS. Promoted science/decoder `164b6395535c918c63243e70e4e648dc90ea0214`, native model2026-12-14T23:00, manifest `ab52783bf74a7e101c02242b11b250126f93716116ccb66989afcafab66a7f55`.
- Original public readback job152149558728:4300Fastobjects/85427750Fastbytes and3090Fullobjects/510479591Fullbytes verified. Chromium390x844 and WebKit1024x768 PASS with current promoted shipped reader and old-wire equivalence. Full21UTC preserved; not falsely relabeled.
- Independent fresh canonical same-origin GET `https://www.midwx.app/ruc/fast/publisher-proof.v3.json` returned HTTP200 using basic transport (Firecrawl maxAge0, no cache). Original JSON names Data2624, decoder164b, run49411069866/attempt2 and exact23UTC/ab527... manifest. No OIDC token copied into this handoff.
- Actual production proxy readback: `mid-data-proxy` deployment `e89c1d82-931e-4f5b-9d59-e71f7ee68180`, version `291b8d76-c15b-4754-a0ee-8271bca331d3`100%, created2026-12-14T23:42:07UTC. Bindings independent-v1 and Data2624 verified via Cloudflare API.
- Fast2 qualification16828900185 digest43009b62bdd45cca7b7c2f36c54000813825d922cebdb9cafd3fa2815ea35247; browser16828206379 digeste34f84b6ad07a8c44f7431bc9f181da14434655a5fa168bb7e844ac5a6a4adfa; Pages16828405532 digestdb2db097c286389c7b43f5757413f328d60d121f45cd569dc98be4c723942c61. These new digests were read from original GitHub metadata; no local rehash claimed while environment is unavailable.
- Full49411145196/2 is still calculating. User response to the two concrete GitHub configuration steps is still pending. Automation cutover and old workflow retirement remain unfinished.
- This checkpoint branch is path-disjoint documentation only; compare164b...50a verified exactly one added Markdown file. Main/Stable unchanged by the handoff.

## Native Full2 completed and publication started 2026-12-15T00:57:47.931Z

- **49411145196/2 fully SUCCESS**, original plan152149548352 and prepare152149603407; dispatch152164955061 conditionally skipped because publish=false. No source/attempt relabeling.
- Own data artifact16829489671,512520600bytes,digest8a0fecfd15c65c8eff880f2eca987a832b281692bd677628c968ae8e79442a55. Rollback16830570388,digest2e8c1da3afb650ea22e2f9e859510b572bc83e657525577b27a680f7ed56740b. Evidence16829907385,digest9ebb060d86537304e2015e8ce91005cae84605eabe89cfeefd1005258d412633. Original metadata checked, no local rehash claimed.
- Protected Stable164b and Data2624 rechecked immediately before mutation. Original own prepare and one exact nonexpired data/rollback artifact for attempt2 confirmed.
- Existing Data Full publication job152108780678 was rerun **once**, preserving inputs expectedPublisher2624/laneFull/producerRepositoryMID-Data/producerRun49411145196/publish=true/noRollback. It is now **publication49417426122/2**; verify its fresh original jobs and all gates. Resolver must admit actual latest producer attempt2 and current promoted scientific compatibility before any deploy.
- **Do not trigger publication again** just because preparation is complete. The attempt2 publication is already requested. Only observe it; any failure needs diagnosis.
- Two environment restart attempts have explicitly failed; browser remains unavailable. The two requested GitHub configuration actions have no confirmed user completion. Automation replacement and retirement of old productive workflows remain blocked.

## Actual remaining blockers

1. Work environment and browser unavailable; startup explicitly failed with environment_offline / Environment is not connected, then executor configuration capability failure. GitHub and Cloudflare connectors remain usable. No browser takeover is pending.
2. MID_DATA_PRODUCTION_ENABLED=true is **not yet saved** in MID-Data repository Actions variables. Prepared old browser form is not an applied setting.
3. Existing Cloudflare GITHUB_TOKEN PAT cannot dispatch MID-Data. Prepared watchdog version `5910d5ab-b9b4-4c34-97cb-00fc79b866f8` targets reviewed Data2624/produce.yml/main, preserves existing secret and42m/18m thresholds. Activated deployment `de16decf-5d7c-4423-84d9-a56809514c89` at00:14:25UTC. Original00:20cron under this exact version got GitHub403 **Resource not accessible by personal access token** at workflow dispatch; no new Data producer run. Do not claim replacement coverage.
4. Watchdog restored to legacy version `781cd909-d01a-446f-ad92-7c071204cc4b` via verified deployment `04b64d25-9e86-4321-a806-16070a130b44`,00:23:05UTC. Existing */10 cron unchanged. New5910 remains ready; no new scheduler/credential.
5. Old MID repository variable MID_RUC_DATA_PUBLISHER_SHA still93e01..., while promoted authority is2624. Original MID producer49423306121/1 calculate+prepare SUCCESS, data handoff152142213710 fails MID_DATA_DISPATCH_AUTHORITY before token mint. Old GitHub watchdog49422178231/1 fails independent recovery authority for the same variable drift. **Old active workflows are not proven healthy publication coverage**. Do not claim the rollback alone restores successful data publication.

## User input already requested

At https://github.com/MeteoMartini/MID-Data/settings/variables/actions save MID_DATA_PRODUCTION_ENABLED=true.

At https://github.com/settings/personal-access-tokens edit the existing PAT used as GITHUB_TOKEN in mid-ruc-schedule-watchdog: add **only MID-Data** to selected repositories; retain existing Actions: Read and write, do not widen other permissions. Never post a token value in chat.

These are concrete configuration actions, not another blanket approval request. Browser failure prevents executing them here. A prior reconnect request was followed by a failed environment startup. Wait for actual user completion, then verify, rather than retry unchanged403.

## Finish after access correction

- Reverify actual Main/Stable and Data main before mutations; do not interfere with separate future Draft PR1201.
- Activate existing watchdog5910 only after PAT correction; verify actual native cron, successful Data Full/Fast dispatches and scheduled GitHub producer coverage.
- Complete fresh own Data science qualification/publication, including public original bytes, issuer/native point and browsers. Read-only observers/QA must remain active.
- Only after genuine replacement coverage disable old productive MID workflows345121594 (mid-ruc-preprocess.yml) and346022357 (mid-ruc-schedule-watchdog.yml), then inspect/cancel remaining obsolete productive jobs if needed. Sync any still-used MID_RUC_DATA_PUBLISHER_SHA configuration to2624; never weaken its authority guard.
- GitHub connector currently provides Actions rerun but no direct variable mutation, workflow dispatch or workflow disable. Do not invent completion or bypass branch protection.
- Prior detailed immutable evidence: saved MID-ACD-Fortsetzung-2026-12-14.md, version52, libfile_56547038f23c8191b6031ad88926fdaf. This checkpoint is newer operational state, not a promoted contract.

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

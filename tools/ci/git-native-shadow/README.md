# MID Git-native release shadow — qualification donor only

Owner: #526, dependent recovery/provenance #983. User-authorized 2026-12-10. Base v0.9.85.598 aa952c418a2a9b431143c39b3829521a70b581a9. No release target, workflow modification, PR queue, publisher, or new version. Existing promoted contracts remain normative.

## Run locally (read-only)

From this directory: python -m unittest -v. For historical parity: python git_tree_zip_parity.py --repo /path/to/complete/checkout --merge EXACT_MERGE_SHA --package EXACT_PACKAGE_SHA. Both Git objects must already exist locally. No extraction, checkout, deployment, ref change, signature or release authorization. Local synthetic tests: 12/12 passed, including altered bytes/modes, wrong parent/paths, duplicate/traversal, unsupported symlink and floating refs. Git blob hashes match the locally tested files.

## Known qualification gaps

The tool compares the archive's metadata and tracked Git bytes, NOT the effective installed filesystem. Python extractall does not preserve executable modes in the tested fixture, so the real legacy rsync/restore/build path must also be compared. Protected .github paths are preserved by the legacy installer; dist and nested exclusions require explicit treatment. LFS/filter/EOL conversion, effective filesystem modes, native full-tree evidence, GitHub attestations, CI gates, real artifact transfer and end-to-end timing are not qualified. This prototype reads the archive into memory and spawns per-blob Git calls; benchmark and replace with bounded streaming/batch reads before considering any CI integration. A successful diagnostic is never a release gate.

## Migration reference map

- Canonical ci/github/workflows/agent-source-release.yml, install-mid.yml, deploy.yml, chatgpt-pr-gate.yml, attestation, recovery, successor and their installed mirrors: typed legacy-zip-v1 / git-tree-v2 identity, exact merge tree, existing permissions and native job/step contracts.
- tools/ci/release-snapshot.mjs, release-chain-integrity.mjs, installer-build-reuse.mjs, protected-installer-payload.mjs, mid-installer-dispatch.mjs, build-parity.mjs, gate-parity-observation.mjs, failed-release-evidence.mjs, post-install-recovery-evidence.mjs: audit all consumers, immutable inputs, signatures and negative cases; no ZIP-SHA aliases.
- tools/recovery/controller.mjs, tools/ruc/resolve_fast_pages_base.py, tools/release/publish-verified-release-catalog.mjs, workflow-patches, tests and monitoring: maintain historical ZIP provenance; qualify Git-tree mode separately. No dual publisher and no automatic fallback.
- AGENTS.md, MID_CHATGPT_GITHUB_CONTRACT.md, MID_BASELINE.json, MID_SOURCE_OF_TRUTH.md, contracts/index.json, docs/misc/MID_AGENT_RELEASE_CONTRACT.md, docs/releases/MID_RELEASE_TRAIN_PREPARATION.md, active setup/handoff/recovery/release docs and project instructions: update as a coordinated versioned source change only after equivalent security and native A/B qualification. Historic reports stay intact; brand asset ZIPs are unrelated. Current legacy path remains binding.

Full user-authorized work package: https://github.com/MeteoMartini/MID/issues/526#issuecomment-7592087179 .

# Installer build reuse: protected acceptance and implementation checkpoint

## Accepted production baseline

Main and mid-stable are `43b22c3f9dca35478e48d87cfa7bcb2db9811ffa`,
version `0.9.85.572`. PR #1098, native full A/B `47527633011/1`
(25/25), Source `47530451462`, Installer `47532150365` and protected
Signer `47533368406` succeeded. Both independent Source/Sigstore and full
A/B/original-byte/promoted-chain consumers succeeded. Successor observation
returned `NO_QUEUED_SUCCESSOR`. Public `version.json` returned HTTP 200/.572.
The original historical failed runs remain failures. No productive execution
reuse was enabled by these qualification-only observations.

## Prepared successor, not a released version

Integration branch `codex/v0.9.85.573-signed-installer-reuse` starts at that
accepted Stable. The existing premerge admission implementation was selectively
imported; no old generated version mirrors or release target were imported.
The premerge engine inspects original complete A/B evidence before the first
Source claim. Its first protected bootstrap still requires independent original
evidence before the single Ready event. No new PR, Ready, claim or dispatch has
been created for this branch at this checkpoint.

`prepareInstallerBuildInputs` uses the existing canonical prebuild, verifies the
immutable transport Git object, strict prepared version/lock/known mirrors, and
fingerprints every regular source input including ignored inputs. Only the
explicit transport, dist/iOS web outputs, dependency audit and cap-copy outputs
are excluded. Only validated `MID_IOS_STATUS.updatedAt` is normalized for
cross-job source comparison; exact per-execution metadata remains visible.
Symlinks, unknown source changes, index changes and bounded inventory violations
fail closed. These pure functions grant no signing, reuse or release authority.

Actually verified: Node 22.23.5 parity suite 518 PASS, one existing SKIP,
zero failures (519 cases, including 19 new Installer input cases).
The original native .572 source archive 15937717636 (26,620,146 bytes)
and built archive 15938216453 (40,632,179 bytes) were independently validated
against original API sizes/digests and every snapshot member before materializing
private QA roots. Canonical prebuild on the actual source and independent
inspection of the actual built snapshot give the same 4,200-file normalized
source inventory `f80971f95ed71e12feeb86439a6ec96f04e804f77bc0b4805ed87e3ee0043ddb`,
prepared tree `2fe1bc8708d98de8462ca388a48961268ebadedf1ec87d454458701524141e77`
and lock `e11b3e66ea887bf6e870ce26b642ef1d9c5644bb9b7403e0d7da8628c5e145a3`.
Exact iOS preparation timestamps differ; no toolchain parity or reuse authority
is inferred from that source-only comparison. Full canonical prepare plus
same-job verify was also executed successfully against the original source.

## Implemented successor, native acceptance still pending

The successor now contains the producer/evidence validators, fixed-name bounded
archive transport, protected four-mode native adapter and mirrored Installer
workflow. This is implemented source, not a productive acceptance. Native tests
execute the actual capture/seal/attest/consume CLI with private Git/NPM roots,
real ZIP/TAR bytes and an explicitly mocked GET-only gh/verification transport;
all eight cases passed before the final explicit github.com-host pin. Signature
and transport validators passed 144 cases after selective integration of the
parallel LW1.11 review. Those fixtures do not prove online Sigstore or deployment.

The review is independently preserved at
`3a7eb38f4b1132e4ef1bff7054c06bbc98a5490f`, patch blob
`e47df6998b1c4252cd3e17d5c7027a5061fc0bd9`. Three exact hunks were applied
selectively, preserving six newer collector tests; the reviewed validator matched
blob `b86b4cb5e75a148a2ef8f5538c15641f5ac3e4f4` before the explicit host pin.
It binds certificate Run/Attempt, protected workflow/config SHA, issuer, hosted
runner and trigger. Predicate invocation is only a consistency check. Verified
log/authority timestamps, rather than user-controlled predicate timestamps, are
also matched to original native signing/upload chronology. Format checked against
the original committed image attestation and GitHub's primary CLI documentation:
https://cli.github.com/manual/gh_attestation_verify#additional-policy-enforcement.

The source implementation follows this contract:

1. Capture protected native Core inputs before the real build and upload an
   immutable run/attempt artifact before the production-build step. Capture and
   native upload chronology must be independently observed, not self-asserted.
2. Seal the real build and a small dist payload; keep the existing full built
   snapshot and original build/audit/iOS checks.
3. An isolated protected read-only producer independently validates original
   Core job/steps, immutable artifacts, full snapshot source and payload bytes,
   then signs a fresh subject with minimal OIDC/attestations permissions.
   It never executes application code or receives deployment credentials.
4. Each Core/Heavy consumer independently verifies Sigstore, native producer
   identity/run/attempt, freshness, actual prepared source and toolchain/env,
   and every payload byte before installing the verified dist tree. All ten
   existing regression shards execute. Test results are never reused.
5. Provenance/signature/schema/byte errors stop. Only an authenticated input
   compatibility difference may select the existing full-build path.
6. Bind the new mandatory .574+ job/step profile to the explicit released version;
   preserve historical legacy inspection without allowing a modern downgrade.
   Synchronize active workflows only with the existing sync command and run all
   relevant native/pure/adversarial tests before one combined successor Draft.

No qualification-only false flag may be relabelled as productive authority.
No cross-run/cross-attempt/cache alias, extra publisher, claim retry/refund,
skipped gate, broad token, force/admin bypass or unmeasured savings claim.
The native Draft/Source/Installer/Sigstore tests remain prerequisites. The previous
long combined local test was interrupted by
an executor transport restart after case325, with no reported assertion failure;
that incomplete invocation is not a PASS. The repeated final combined suite on
the exact checkpoint tree subsequently completed on Node22.23.5: 671 PASS,
one existing SKIP, zero failures (672 cases). It includes all eight actual native
CLI fixture tests after the github.com host pin and signature chronology check.
The release-chain suite also passed 278 cases; the unchanged Source-contract
suite passed257 and Claim/Merge suite137; workflow bootstrap passed.
.573 has been repurposed as a compatibility-only bootstrap. Neither its promotion nor .574 activation is claimed at this checkpoint.

The normal npm build and every lifecycle hook remain unchanged. The canonical
prebuild may repeat; the dedicated post-build check allows only its already
documented validated iOS timestamp difference, keeps both exact executions
visible, and requires every normalized source/mode, prepared mirror, lock and
runtime input to stay identical. No extra timestamp or identity normalization.

The first rollout deliberately waits for Core and its independent signer before
starting the ten regression jobs. It saves ten repeated Installer builds when
inputs match, not Source tests or test executions. This can add startup latency;
no end-to-end speed improvement is claimed before measuring the native train.

## LC 1.87 activation overlay (unreleased, target-free)

Original checkpoint remains available on the protected backup branch. The current bootstrap Draft #1099 retains the previous Installer workflow. This overlay only prepares the successor source delta; it is not a PR, a version reservation, a Release Target, or a valid replacement for the future promoted Stable tree. Apply only the listed paths after a fresh .573 promotion and exact base/overlap/authority checks. The new read-only chain validator requires the signer starting at .574, recognizes .573 as a legitimate historical non-signer profile, and never ignores a present failed signer. Preserve the Bootstrap's exact 14/15 inert-push and 22/23 catalog-only profiles and parity regression when rebasing. Original three Installer workflow blobs remain byte-identical to 93ec7e7157a9ad98f0505f54ba2bd56f07267461. Update the release target and notes only after the actual Stable receipt is known. Native QA of this combined overlay remains outstanding.

## Actual .574 activation intake after verified .573 promotion

Fresh base main=mid-stable 21fa493dcac2bfdb24af37055a8560bdb1ed39a7, .573. Installer47556947963 and protected Source/A-B/independent consumers47558509318 succeeded; automatic dispatch47556839162 required no recovery. This candidate selectively imports exactly24 activation paths from overlay69689ef1de15385dde88c1a6f599ad2c40550b52, preserving all new Stable version mirrors, dist and bootstrap profiles. Target .573→.574 and fresh notes are supplied. No native .574 success or activated productive reuse is claimed before actual signed consumer receipts and the complete release chain.

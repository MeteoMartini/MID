# Native setup-node 7.2.0 preregistration (#1111)

## Why two protected releases are needed

Promoted basis: MID `0.9.85.605`,
`a5d9d4606a8ee954ce418fd4ba75f737d088ad2e`.
The existing publisher loads its dispatch adapter from `github.workflow_sha`,
not from candidate code. Changing the native Installer workflow and registering
its new blob only in the same source release would leave that already trusted
adapter unable to recognize the merged workflow. The premerge profile guard
also uses the installed registry.

This preparation registers one exact future native workflow in the existing
dispatch/premerge/inert-inventory and catalog-only registries. It retains the
original native and all historical Legacy profiles. It changes no operative or
staged workflow bytes, actions, installed Node version, request budget, claim,
signer, consumer, review, recovery or release gate. It creates no scheduler or
permission. The workflow upgrade remains a separate qualified successor after
this registration has actually been promoted.

## Exact source and byte derivation

The official [setup-node v7.2.0 release](https://github.com/actions/setup-node/releases/tag/v7.2.0)
and [six-commit source comparison](https://github.com/actions/setup-node/compare/949feb2413d6458794dcd2491c4babbbce0c15c1...8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce)
were read. The official v7.2.0 tag points to
`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`.
The update adds a raw manifest fallback for GitHub API rate limits, corrects
GitHub/mirror token selection and excludes prereleases from general aliases.
Alpha fallback is opt-in and defaults to false. The action runtime remains
Node 24; MID's installed Node pin stays `22.23.5`.

| Identity | Exact Git blob |
| --- | --- |
| Promoted native Installer; all three active mirrors and staged reference | `be39a205c29eef23481544b38c9b2534be924955` |
| Future native Installer with only six setup-node pins changed | `276f70cdf8e02c58b58a34c70200ca8b162cfeaf` |

Each of the six replacements changes exactly
`actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0`
to
`actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0`.
Reversing those replacements recovers the original bytes and Git blob.
Permissions, job graph, ten consumer lanes, positive Pages markers, signing
steps, concurrency and every other workflow byte remain identical. The older
`dc4cb28eda0c2bd579f5562b44d387c9f7e518f2` pin-only profile belongs to the
Legacy workflow and is deliberately not admitted as native.

## Regression scope

- The native runtime tests derive both exact blobs from the actual staged
  source, count six changes, reverse the transformation and reject mixed pins,
  changed permissions, Node version, concurrency or signer labels before claim
  or POST. Both the old and new exact profile retain the existing bounded
  dispatch protocol with `releaseAuthorized=false`.
- The premerge profile observer admits both immutable native profiles only
  through the original regular-file tree walk, without merge or release
  authority; all original wrong-path/tree/unknown-profile tests remain.
- The atomic-claim suite applies the complete existing inert-inventory positive
  and negative matrix to the new native profile. It does not accept a missing
  signer, duplicate/foreign/active job or executed inert step.
- Native recovery observes the future profile using actual raw Git bytes,
  original synthetic claims and the existing no-replay/no-release output.
  Historical native and Legacy observation tests remain intact.
- Python catalog-only recovery independently derives the same exact blobs and
  rejects unrelated bytes. The existing current-marker, full signed-job and
  negative-signer matrices now also cover the successor. This remains a
  read-only Pages baseline exception, not release authority.

These are local fixture/byte/behavior checks. They do not prove that the new
action has run in MID or that a native production release, recovery, signature
or promotion has succeeded. Full exact-HEAD Draft, Source, protected A/B,
Installer/signature/consumer/Worker/Pages/data/Stable/catalog gates still apply.

Local validation on the preparation based on the exact .605 source:

```sh
node --test tools/ci/cd-atomic-claim.test.mjs tools/ci/native-installer-runtime.test.mjs tools/ci/native-installer-observation.test.mjs tools/ci/installer-profile-preflight.test.mjs
python3 tools/ruc/test_resolve_fast_pages_base.py
git diff --check
```

Results: 157 Node tests passed with no failures or skips; 57 Python tests
passed, including all successor-profile subtest matrices; whitespace check
passed. No active/canonical/staged/template workflow changed.

## Subsequent integration

After this registration is promoted, project the original #1111 action change
onto the then-current Stable. Update canonical and active workflow mirrors,
existing `workflow-patches` mirrors, the exact approved pin in
`scripts/sync-github-workflows.mjs`, dependency policy and strict pin assertions
together. Preserve historical fixture bytes and actual release evidence. If
the future Installer has changed beyond these six pins, this exact registration
does not match; review and qualify that distinct profile first.

The current native successor recheck host additionally requires its candidate
`release-timing-audit.yml` bytes to equal Stable. A candidate that changes that
workflow cannot use that owner-comment host unchanged. Retain the guard and
check the existing protected successor procedures before queueing the actual
workflow update. This preparation leaves that workflow byte-identical.

No timing improvement, first automatic successor or #526 completion is claimed
by this registration. The useful #1111 update remains open until its actual
pin changes are promoted through the protected chain.

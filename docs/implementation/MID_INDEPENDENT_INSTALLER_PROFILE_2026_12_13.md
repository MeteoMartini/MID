# Independent installer profile derivation

This documents an exact future data-plane installer. Registration grants no
activation, merge or promotion authority and does not apply the independent-data
patch to active installer files. The separate .607 setup-node toolchain update
uses the normal 276f70 profile; independent-data 82a850 remains a future profile.

The reviewed patch in docs/evidence/independent-data-installer.patch is the exact
single-file diff from promoted .606 a00739ef38c4b976a2eab23265c60161b4d2a430 to
the independent-data candidate 3a69562f3bf7756d9464d0acdd6a270b18dd1027.
Base workflow blob: be39a205c29eef23481544b38c9b2534be924955.
Applying the patch produces 579a89bc1d9c3ef133d59033ca62c35a8fef5655.
Replacing exactly six setup-node 7.1.0 pins/comments by the already qualified
7.2.0 pin produces 82a850599d9645d89a7b622220000626d54f96a0.
The existing staged 276f70cdf8e02c58b58a34c70200ca8b162cfeaf profile is normalized
back to the exact promoted base before patch application.

The new derivation test verifies Git blob hashes over exact bytes, single-file
patch scope, clean strict patch application, and the six-pin-only second step.
It and the CSS countertests are unconditionally imported by the already mandatory
script scripts/test-build-parity-0985377.mjs, executed by Unit/Coverage and
Source/A-B gates. No new main program, budget or gate exclusion is introduced.

The patch binds unchanged signed job graph and transactional RUC route recovery.
Actual native source, independent full/Fast issuer, Worker/client and original
rollback acceptance remain prerequisites for the later independent-mode cutover.

## Future activation dependencies and trigger coverage

The derived installer profile is inactive in the preregistration release. Its
activation source must include tools/cloudflare/rollback_independent_routes.mjs,
ensure_same_origin_route.mjs and the versioned data authority together, and pass
original native Source/Installer/Worker gates. The implementation and executable
route-journal countercases are carried by #1182, not this preregistration.

The zero-context patch retains the original failure condition immediately after
the renamed route-rollback step. Actual reconstructed YAML has
`if: failure() && needs.install_build.outputs.worker_changed == 'true' && steps.staged_worker.conclusion == 'success'`
on that step; the subsequent Worker rollback additionally requires the route
rollback to succeed. Neither step runs on successful publication.

Both parity workflow mirrors now contain explicit trigger
paths for the reviewed patch, CSS diagnostic and two test modules. The historical
9fff13e38afbe5c650fabdfa61f19f6328fbc123 head passed exact-head A/B and byte
admission through its changed mandatory wrapper and registered paths; the new
metadata-fix head still requires its own complete native qualification. A later
patch-only change without A/B would fail protected premerge admission, not bypass
it. The derivation test also asserts its trigger coverage.

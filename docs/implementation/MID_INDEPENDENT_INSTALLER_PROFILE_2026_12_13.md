# Independent installer profile derivation

This preregisters an exact future data-plane installer; it grants no activation,
merge or promotion authority. Current active installer workflow bytes are unchanged.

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
